import type { Context } from '@deepseek-ai/cordis'
import type { WebRoute } from '@deepseek-ai/dsh-host-webserver'

import {
  PLOT_API_PATH, PLOTS_RESOURCE, PLOT_EVENTS_RESOURCE, PLOT_EVENT,
  PLOT_REMOVED_EVENT, PLOT_RESTORED_EVENT, PLOT_RESTORE_RESOURCE
} from '../shared/protocol.js'
import { isPlotSessionId, sessionPlotDirectory } from './storage.js'
import { createPlotDeletionQueue, isPlotId } from './deletion.js'
import { listPlots, watchPlots } from './watcher.js'
import type { ServerResponse } from 'node:http'

export function setupServer(ctx: Context) {
  const clients = new Map<ServerResponse, { sessionId: string; closeWatcher: () => void }>()
  const deletions = createPlotDeletionQueue()

  function handleError(res: ServerResponse, error: unknown) {
    console.error('[plot-viewer] Cannot open plot storage', error)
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
    const route = {
      kind: 'prefix',
      path: PLOT_API_PATH,
      auth: 'required',
      async handler(req, res, peer) {
        const isLocalServer = ['127.0.0.1', '::1'].includes(ctx.webServer.host)
        if (!isLocalServer || req.headers.host !== new URL(ctx.webServer.getOrigin()).host) {
          res.writeHead(403)
          res.end('Forbidden')
          return
        }

        // DSH supplies a peer after authenticating the request.
        if (peer == null) {
          res.writeHead(503)
          res.end('Authentication unavailable')
          return
        }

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
    } satisfies WebRoute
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
