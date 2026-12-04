import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-connection'
import type {} from '@deepseek-ai/dsh-host-webserver'

import { PLOTS_PATH, PLOT_EVENTS_PATH, PLOT_EVENT } from '../shared/protocol.js'
import type { PlotService } from './service.js'
import type { IncomingMessage, ServerResponse } from 'node:http'

export function setupServer(ctx: Context, plots: PlotService) {
  const clients = new Set<ServerResponse>()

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

  ctx.effect(() =>
    ctx.webServer.register({
      kind: 'exact',
      path: PLOTS_PATH,

      handler(req, res) {
        if (!authorize(req, res)) return

        res.writeHead(200, {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store'
        })

        res.end(JSON.stringify(plots.list()))
      }
    })
  )

  ctx.effect(() =>
    ctx.webServer.register({
      kind: 'exact',
      path: PLOT_EVENTS_PATH,

      handler(req, res) {
        if (!authorize(req, res)) return

        res.writeHead(200, {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache, no-transform',
          'Connection': 'keep-alive'
        })

        res.flushHeaders()
        res.write(': connected\n\n')

        clients.add(res)

        res.on('close', () => {
          clients.delete(res)
        })
      }
    })
  )

  ctx.effect(() => {
    const unsubscribe = plots.subscribe(plot => {
      const message =
        `event: ${PLOT_EVENT}\ndata: ${JSON.stringify(plot)}\n\n`

      for (const client of clients) {
        client.write(message)
      }
    })

    const heartbeat = setInterval(() => {
      for (const client of clients) {
        client.write(': heartbeat\n\n')
      }
    }, 15000)

    return () => {
      unsubscribe()
      clearInterval(heartbeat)

      for (const client of clients) {
        client.end()
      }

      clients.clear()
    }
  })
}
