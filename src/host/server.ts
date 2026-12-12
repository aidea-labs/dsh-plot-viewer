import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-connection'
import type {} from '@deepseek-ai/dsh-host-webserver'

import { PLOT_API_PATH, PLOTS_RESOURCE, PLOT_EVENTS_RESOURCE, PLOT_EVENT, PLOT_REMOVED_EVENT } from '../shared/protocol.js'
import { isPlotSessionId, sessionPlotDirectory } from './storage.js'
import { createPlotDeletionQueue, isPlotId } from './deletion.js'
import { listPlots, watchPlots } from './watcher.js'
import type { IncomingMessage, ServerResponse } from 'node:http'

export function setupServer(ctx: Context) {
  const clients = new Map<ServerResponse, { sessionId: string; closeWatcher: () => void }>()
  const deletions = createPlotDeletionQueue()

  function authorize(req: IncomingMessage, res: ServerResponse): boolean {
    // 127.0.0.1 和 ::1 都指向运行 DSH 的这台电脑。
    // TODO: 反向代理保留外部域名时，取图可能返回 403，等到时候出现了再说吧
    const isLocalServer = ['127.0.0.1', '::1'].includes(ctx.webServer.host)

    // 请求里写的主机和端口也要和 DSH 服务的地址一致。
    if (!isLocalServer || req.headers.host !== new URL(ctx.webServer.getOrigin()).host) {
      res.writeHead(403)
      res.end('Forbidden')
      return false
    }

    // 让 DSH 检查请求带的凭据，例如桌面版自动附上的 Cookie。
    const rejectionStatus = ctx.connection.requestRejection(req)
    // 返回 undefined 表示 DSH 已经放行，取图接口可以继续发送图片。
    if (rejectionStatus === undefined) {
      return true
    }

    // 如果 DSH 拒绝了请求，就回复对应的状态码，再返回 false 停止取图。
    res.writeHead(rejectionStatus)
    res.end(rejectionStatus === 401 ? 'Unauthorized' : 'Forbidden')
    return false
  }

  function handleError(res: ServerResponse, error: unknown) {
    console.error('[plot-viewer] Cannot open plot storage', error)
    if (!res.headersSent) res.writeHead(500)
    res.end()
  }

  ctx.effect(() =>
    ctx.webServer.register({
      kind: 'prefix',
      path: PLOT_API_PATH,
      async handler(req, res) {
        if (!authorize(req, res)) return

        const pathname = new URL(req.url ?? '/', 'http://localhost').pathname
        const [sessionId, resource, encodedPlotId, ...rest] = pathname.slice(PLOT_API_PATH.length + 1).split('/')
        if (rest.length || (resource !== PLOTS_RESOURCE && resource !== PLOT_EVENTS_RESOURCE) ||
            (resource === PLOT_EVENTS_RESOURCE && encodedPlotId !== undefined)) {
          res.writeHead(404)
          res.end('Not Found')
          return
        }
        if (!isPlotSessionId(sessionId)) {
          res.writeHead(400)
          res.end('Expected a valid session ID')
          return
        }

        const method = encodedPlotId === undefined ? 'GET' : 'DELETE'
        if (req.method !== method) {
          res.writeHead(405, { Allow: method })
          res.end('Method Not Allowed')
          return
        }

        try {
          if (encodedPlotId !== undefined) {
            let plotId: string
            try {
              plotId = decodeURIComponent(encodedPlotId)
            } catch {
              plotId = ''
            }
            if (!isPlotId(plotId)) {
              res.writeHead(400)
              res.end('Expected a valid plot ID')
              return
            }
            deletions.enqueue(sessionId, plotId)
            res.writeHead(202)
            res.end()
            const event = `event: ${PLOT_REMOVED_EVENT}\ndata: ${JSON.stringify(plotId)}\n\n`
            for (const [client, subscription] of clients) {
              if (subscription.sessionId === sessionId && client.headersSent) client.write(event)
            }
            return
          }

          if (resource === PLOTS_RESOURCE) {
            const plots = await listPlots(sessionPlotDirectory(sessionId))
            res.writeHead(200, {
              'Content-Type': 'application/json',
              'Cache-Control': 'no-store'
            })
            res.end(JSON.stringify(plots))
            return
          }

          const watcher = watchPlots(sessionPlotDirectory(sessionId, true), plot => {
            if (res.headersSent) {
              res.write(`event: ${PLOT_EVENT}\ndata: ${JSON.stringify(plot)}\n\n`)
            }
          })
          clients.set(res, { sessionId, closeWatcher: watcher.close })
          res.once('close', () => {
            watcher.close()
            clients.delete(res)
          })
          // The browser fetches history once the stream opens.
          await watcher.ready
          if (res.destroyed) return
          res.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache, no-transform',
            'Connection': 'keep-alive'
          })
          res.flushHeaders()
          res.write(': connected\n\n')
        } catch (error) {
          handleError(res, error)
        }
      }
    })
  )

  ctx.effect(() => {
    void deletions.resume().catch(error => console.error('[plot-viewer] Cannot resume pending plot deletions', error))
    const heartbeat = setInterval(() => {
      for (const client of clients.keys()) {
        if (client.headersSent) client.write(': heartbeat\n\n')
      }
    }, 15000)

    return () => {
      clearInterval(heartbeat)
      deletions.stop()
      for (const [client, { closeWatcher }] of clients) {
        closeWatcher()
        client.end()
      }
      clients.clear()
    }
  })
}
