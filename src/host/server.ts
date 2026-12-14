import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-connection'
import type { WebRoute } from '@deepseek-ai/dsh-host-webserver'

import {
  PLOT_API_PATH, PLOTS_RESOURCE, PLOT_EVENTS_RESOURCE, PLOT_EVENT,
  PLOT_REMOVED_EVENT, PLOT_RESTORED_EVENT, PLOT_RESTORE_RESOURCE, LOGO_PATH
} from '../shared/protocol.js'
import { isPlotSessionId, sessionPlotDirectory } from './storage.js'
import { createPlotDeletionQueue, isPlotId } from './deletion.js'
import { listPlots, watchPlots } from './watcher.js'
import { readLogoSvg } from './assets.js'
import type { IncomingMessage, ServerResponse } from 'node:http'

export function setupServer(ctx: Context) {
  const clients = new Map<ServerResponse, { sessionId: string; closeWatcher: () => void }>()
  const deletions = createPlotDeletionQueue()

  function authorize(req: IncomingMessage, res: ServerResponse, peer: unknown): boolean {
    // 127.0.0.1 和 ::1 都指向运行 DSH 的这台电脑。
    // TODO: 反向代理保留外部域名时，取图可能返回 403，等到时候出现了再说吧
    const isLocalServer = ['127.0.0.1', '::1'].includes(ctx.webServer.host)

    // 请求里写的主机和端口也要和 DSH 服务的地址一致。
    if (!isLocalServer || req.headers.host !== new URL(ctx.webServer.getOrigin()).host) {
      res.writeHead(403)
      res.end('Forbidden')
      return false
    }

    // DSH 0.3 admits the request before the route handler and supplies the authenticated peer.
    if (peer != null) return true

    // DSH 0.2 leaves credential checks to the route handler.
    const connection = ctx.connection
    if (!('requestRejection' in connection) || typeof connection.requestRejection !== 'function') {
      res.writeHead(503)
      res.end('Authentication unavailable')
      return false
    }

    const rejectionStatus = connection.requestRejection(req)
    // 返回 undefined 表示 DSH 已经放行，取图接口可以继续发送图片。
    if (rejectionStatus === undefined) {
      return true
    }

    // 如果 DSH 拒绝了请求，就回复对应的状态码，再返回 false 停止取图。
    res.writeHead(rejectionStatus)
    res.end(rejectionStatus === 401 ? 'Unauthorized' : 'Forbidden')
    return false
  }

  function handleError(res: ServerResponse, error: unknown, message = 'Cannot open plot storage') {
    console.error(`[plot-viewer] ${message}`, error)
    if (!res.headersSent) res.writeHead(500)
    res.end()
  }

  function sendJson(res: ServerResponse, status: number, data: unknown) {
    res.writeHead(status, {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store'
    })
    res.end(JSON.stringify(data))
  }

  function announce(sessionId: string, name: string, data: unknown) {
    const event = `event: ${name}\ndata: ${JSON.stringify(data)}\n\n`
    for (const [client, subscription] of clients) {
      if (subscription.sessionId === sessionId && client.headersSent) client.write(event)
    }
  }

  ctx.effect(() => {
    // 站点 logo：随包发布的 docs/images/logo.svg 原样发给前端。
    // 路径是精确匹配，所以不会落进下面按会话分派的接口里。
    const route = {
      kind: 'exact',
      path: LOGO_PATH,
      auth: 'required',
      async handler(req, res, peer?: unknown) {
        if (!authorize(req, res, peer)) return
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          res.writeHead(405, { Allow: 'GET, HEAD' })
          res.end('Method Not Allowed')
          return
        }
        try {
          const svg = await readLogoSvg()
          res.writeHead(200, {
            'Content-Type': 'image/svg+xml; charset=utf-8',
            'Cache-Control': 'private, max-age=86400'
          })
          res.end(svg)
        } catch (error) {
          handleError(res, error, 'Cannot read the logo file')
        }
      }
    } satisfies WebRoute & { auth: 'required' }
    return ctx.webServer.register(route)
  })

  ctx.effect(() => {
    const route = {
      kind: 'prefix',
      path: PLOT_API_PATH,
      // Older WebServer versions ignore this field and do not pass a peer.
      auth: 'required',
      async handler(req, res, peer?: unknown) {
        if (!authorize(req, res, peer)) return

        const url = new URL(req.url ?? '/', 'http://localhost')
        const [sessionId, resource, encodedPlotId, action, ...rest] = url.pathname.slice(PLOT_API_PATH.length + 1).split('/')
        if (rest.length || (action !== undefined && action !== PLOT_RESTORE_RESOURCE) ||
            (resource !== PLOTS_RESOURCE && resource !== PLOT_EVENTS_RESOURCE) ||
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

        const method = encodedPlotId === undefined ? 'GET' : action === PLOT_RESTORE_RESOURCE ? 'POST' : 'DELETE'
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
            if (action === PLOT_RESTORE_RESOURCE) {
              const restoration = await deletions.restore(sessionId, plotId, url.searchParams.get('ticket'))
              if (!restoration) {
                res.writeHead(409)
                res.end('The plot can no longer be restored')
                return
              }
              sendJson(res, 200, restoration)
              announce(sessionId, PLOT_RESTORED_EVENT, restoration)
              return
            }
            const deletion = deletions.enqueue(sessionId, plotId)
            sendJson(res, 202, deletion)
            if (deletion) announce(sessionId, PLOT_REMOVED_EVENT, deletion)
            return
          }

          if (resource === PLOTS_RESOURCE) {
            const plots = await listPlots(sessionPlotDirectory(sessionId))
            sendJson(res, 200, plots)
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
    } satisfies WebRoute & { auth: 'required' }
    return ctx.webServer.register(route)
  })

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
