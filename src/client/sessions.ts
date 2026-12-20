import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar-right/client'
import type { Plot } from '../shared/plot.js'
import {
  plotSessionPath, PLOTS_RESOURCE, PLOT_EVENTS_RESOURCE,
  PLOT_EVENT, PLOT_REMOVED_EVENT, PLOT_RESTORED_EVENT, type PlotDeletion
} from '../shared/protocol.js'
import { createPlotStore, createPlotTracking, type PlotStore } from './store.js'

const idleTimeoutMs = 10 * 60 * 1000
const retryDelayMs = 1000

type Sidebar = Pick<Context['sidebarRight'], 'mounted' | 'openTab' | 'active' | 'isExpanded'>
type SessionId = NonNullable<ReturnType<Sidebar['mounted']['getSnapshot']>>

export type SessionPlots = {
  store: PlotStore
  historyReady: () => boolean
  disconnect: () => void
  idleTimer?: ReturnType<typeof setTimeout>
}

export function followPlotSessions(sidebar: Sidebar, sessions: Map<string, SessionPlots>, notifyStoreChange: () => void) {
  const { mounted } = sidebar
  const tracking = new Map<SessionId, ReturnType<typeof createPlotTracking>>()
  let activeSessionId: SessionId | undefined
  let presentation: ReturnType<typeof setTimeout> | undefined

  function schedulePresentation(sessionId: SessionId, delay = 0) {
    if (mounted.getSnapshot() !== sessionId || presentation !== undefined) return
    const session = sessions.get(sessionId)
    if (!session?.historyReady() || !session.store.getPendingPlots().length) return

    // The mounted snapshot changes before DSH has rendered the arriving session.
    presentation = setTimeout(() => {
      presentation = undefined
      if (mounted.getSnapshot() !== sessionId || sessions.get(sessionId) !== session || !session.historyReady()) return
      const pending = session.store.getPendingPlots()
      const latest = pending.at(-1)
      if (!latest) return

      try {
        // Unlike openTabIn, openTab throws when the current surface is not ready.
        sidebar.openTab('plots')
        if (mounted.getSnapshot() !== sessionId) return
        if (sidebar.isExpanded() && sidebar.active()?.kind === 'plots') {
          session.store.select(latest.id)
          session.store.markPresented(pending.map(plot => plot.id))
          return
        }
      } catch (error) {
        if (delay === 0) console.error('[plot-viewer] Cannot open panel', error)
      }
      schedulePresentation(sessionId, retryDelayMs)
    }, delay)
  }

  function connect(sessionId: SessionId): SessionPlots {
    const state = tracking.get(sessionId) ?? createPlotTracking()
    tracking.set(sessionId, state)
    const store = createPlotStore(state)
    const events = new EventSource(plotSessionPath(sessionId, PLOT_EVENTS_RESOURCE))
    let historyRequest: AbortController | undefined
    let historyRetry: ReturnType<typeof setTimeout> | undefined
    let streamOpen = false
    let synchronized = false
    let disconnected = false

    async function syncHistory() {
      if (disconnected) return
      clearTimeout(historyRetry)
      historyRequest?.abort()
      const controller = new AbortController()
      historyRequest = controller
      const loadHistory = store.beginHistoryLoad()

      try {
        const response = await fetch(plotSessionPath(sessionId, PLOTS_RESOURCE), { signal: controller.signal })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)

        const plots: Plot[] = await response.json()
        if (controller.signal.aborted) return
        loadHistory(plots)
        synchronized = true
        schedulePresentation(sessionId)
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error('[plot-viewer]', error)
          historyRetry = setTimeout(syncHistory, retryDelayMs)
        }
      }
    }

    events.onopen = () => {
      streamOpen = true
      synchronized = false
      return syncHistory()
    }
    events.onerror = () => {
      if (disconnected) return
      streamOpen = false
      synchronized = false
      clearTimeout(historyRetry)
      historyRequest?.abort()
      if (mounted.getSnapshot() === sessionId) {
        clearTimeout(presentation)
        presentation = undefined
      }
    }

    events.addEventListener(PLOT_EVENT, event => {
      if (!disconnected && store.add(JSON.parse(event.data))) schedulePresentation(sessionId)
    })

    events.addEventListener(PLOT_REMOVED_EVENT, event => {
      if (disconnected) return
      const deletion: PlotDeletion = JSON.parse(event.data)
      store.close(deletion.plotId, deletion.sequence)
    })

    events.addEventListener(PLOT_RESTORED_EVENT, event => {
      if (!disconnected) store.restore(JSON.parse(event.data))
    })

    return {
      store,
      historyReady: () => streamOpen && (synchronized || !state.initialized),
      disconnect() {
        disconnected = true
        clearTimeout(historyRetry)
        historyRequest?.abort()
        events.close()
      }
    }
  }

  function followSession() {
    const nextSessionId = mounted.getSnapshot()
    if (nextSessionId === activeSessionId) return

    clearTimeout(presentation)
    presentation = undefined
    const previousSessionId = activeSessionId
    const previous = previousSessionId && sessions.get(previousSessionId)
    if (previous) {
      previous.idleTimer = setTimeout(() => {
        if (mounted.getSnapshot() === previousSessionId) return
        previous.disconnect()
        sessions.delete(previousSessionId)
        notifyStoreChange()
      }, idleTimeoutMs)
    }

    activeSessionId = nextSessionId
    if (!nextSessionId) return

    const next = sessions.get(nextSessionId)
    if (next) {
      clearTimeout(next.idleTimer)
      next.idleTimer = undefined
      if (next.historyReady()) schedulePresentation(nextSessionId)
    } else {
      sessions.set(nextSessionId, connect(nextSessionId))
      notifyStoreChange()
    }
  }

  const unsubscribe = mounted.subscribe(followSession)
  followSession()

  return () => {
    unsubscribe()
    clearTimeout(presentation)
    for (const session of sessions.values()) {
      clearTimeout(session.idleTimer)
      session.disconnect()
    }
    sessions.clear()
    tracking.clear()
  }
}
