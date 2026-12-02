import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-host-webserver'

import type { PlotService } from './service.js'
import type { IncomingMessage, ServerResponse } from 'node:http'

export function setupServer(ctx: Context, plots: PlotService) {
  const clients = new Set<ServerResponse>()

  function authorize(req: IncomingMessage, res: ServerResponse) {
    const allowed =
      ['127.0.0.1', '::1'].includes(ctx.webServer.host) &&
      req.headers['sec-fetch-site'] === 'same-origin' &&
      req.headers.host === new URL(ctx.webServer.getOrigin()).host

    if (!allowed) {
      res.writeHead(403)
      res.end('Forbidden')
    }

    return allowed
  }

  ctx.effect(() =>
    ctx.webServer.register({
      kind: 'exact',
      path: '/api/plot-viewer/plots',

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
      path: '/api/plot-viewer/events',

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
        `event: plot\ndata: ${JSON.stringify(plot)}\n\n`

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
