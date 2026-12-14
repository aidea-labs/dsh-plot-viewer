// Copyright (C) 2026 - Present Song Tan, Inc. All Rights Reserved
// 
// @Author : Song Tan
// @Email  : sepinetam@gmail.com
// 
// @Project: dsh-plot-viewer
// @File   : client/index.ts

// 吐槽下，DSH 的这个 rc 有点烦，API 一点都不稳定
import { createElement, Fragment, useSyncExternalStore } from 'react'
import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar-right/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'

import type { Plot } from '../shared/plot.js'
import {
  plotPath, plotSessionPath, restorePlotPath, PLOTS_RESOURCE, PLOT_EVENTS_RESOURCE,
  PLOT_EVENT, PLOT_REMOVED_EVENT, PLOT_RESTORED_EVENT, type PlotDeletion, type PlotRestoration
} from '../shared/protocol.js'
import { PlotViewer } from './PlotViewer.js'
import { LogoIcon } from './Logo.js'
import plotViewerStyles from './PlotViewer.css'
import { plotViewerMessages, plotViewerNamespace } from './i18n.js'
import type { PlotViewerTranslate } from './i18n.js'
import { createPlotStore, type PlotStore } from './store.js'

const plotViewerId = 'dsh-plot-viewer'
const idleTimeoutMs = 10 * 60 * 1000  // 10 分钟
const emptyStore = createPlotStore()

type SessionPlots = {
  store: PlotStore
  disconnect: () => void
  idleTimer?: ReturnType<typeof setTimeout>
}

export const name = 'plot-viewer-client'
export const description = plotViewerMessages.en.guideDescription

export const inject = [
  'locale',
  'slots',
  'sidebarRightTabs',
  'sidebarRight'
]

export function apply(ctx: Context) {
  const sessions = new Map<string, SessionPlots>()
  const storeListeners = new Set<() => void>()

  function subscribeToStores(listener: () => void) {
    storeListeners.add(listener)
    return () => { storeListeners.delete(listener) }
  }

  function notifyStoreChange() {
    for (const listener of storeListeners) listener()
  }
  const t = ctx.locale.bind(plotViewerNamespace)

  ctx.effect(() => ctx.locale.register(plotViewerNamespace, plotViewerMessages))

  ctx.effect(() => {
    const stylesheet = document.createElement('style')
    stylesheet.textContent = plotViewerStyles
    document.head.append(stylesheet)
    return () => stylesheet.remove()
  })

  // 注册右侧的 Sidebar
  ctx.effect(() =>
    ctx.sidebarRightTabs.register({
      id: plotViewerId,
      kind: 'plots',
      title: () => t('tabTitle'),
      guide: [
        {
          id: 'plots',
          order: 100,
          title: () => t('tabTitle'),
          description: () => t('guideDescription'),
          icon: LogoIcon
        }
      ]
    })
  )

  ctx.effect(() =>
    ctx.slots.inject('sidebar.right.pane.tab', () =>
      ctx.slots.register({
        name: 'sidebar.right.pane.tab',
        key: plotViewerId,
        locale: plotViewerNamespace,
        inject: sessionId => ({
          sessionId,
          getStore: () => sessions.get(sessionId)?.store ?? emptyStore,
          deletePlot: async (id: string): Promise<PlotDeletion | null> => {
            const response = await fetch(plotPath(sessionId, id), { method: 'DELETE' })
            if (!response.ok) throw new Error(`HTTP ${response.status}`)
            return response.json()
          },
          restorePlot: async (deletion: PlotDeletion): Promise<PlotRestoration | null> => {
            const response = await fetch(restorePlotPath(sessionId, deletion), { method: 'POST' })
            if (response.status === 409) return null
            if (!response.ok) throw new Error(`HTTP ${response.status}`)
            return response.json()
          }
        })
      }, ({ sessionId, getStore, deletePlot, restorePlot, t }: {
        sessionId: string
        getStore: () => PlotStore
        deletePlot: (id: string) => Promise<PlotDeletion | null>
        restorePlot: (deletion: PlotDeletion) => Promise<PlotRestoration | null>
        t: PlotViewerTranslate
      }) => {
        const store = useSyncExternalStore(subscribeToStores, getStore)
        return createElement(PlotViewer, { key: sessionId, store, deletePlot, restorePlot, t })
      })
    )
  )

  ctx.effect(() =>
    ctx.slots.inject('sidebar.right.pane.tab.title', () =>
      ctx.slots.register({
        name: 'sidebar.right.pane.tab.title',
        key: plotViewerId,
        locale: plotViewerNamespace
      }, ({ t }: { t: PlotViewerTranslate }) => createElement(
        Fragment,
        null,
        createElement(LogoIcon, { size: 16 }),
        t('tabTitle')
      ))
    )
  )

  ctx.effect(() => {
    const mounted = ctx.sidebarRight.mounted
    let activeSessionId: ReturnType<typeof mounted.getSnapshot>

    function connect(sessionId: NonNullable<typeof activeSessionId>): SessionPlots {
      const store = createPlotStore()
      const events = new EventSource(plotSessionPath(sessionId, PLOT_EVENTS_RESOURCE))
      let historyRequest: AbortController | undefined
      let disconnected = false

      events.onopen = async () => {
        if (disconnected) return
        historyRequest?.abort()
        const controller = new AbortController()
        historyRequest = controller
        const loadHistory = store.beginHistoryLoad()

        try {
          const response = await fetch(plotSessionPath(sessionId, PLOTS_RESOURCE), { signal: controller.signal })
          if (!response.ok) throw new Error(`HTTP ${response.status}`)

          const plots: Plot[] = await response.json()
          if (!controller.signal.aborted) loadHistory(plots)
        } catch (error) {
          if (!controller.signal.aborted) console.error('[plot-viewer]', error)
        }
      }

      events.addEventListener(PLOT_EVENT, event => {
        if (disconnected) return

        const active = mounted.getSnapshot() === sessionId
        const plot: Plot = JSON.parse(event.data)
        const added = store.add(plot, active)
        if (!active || !added) return

        try {
          ctx.sidebarRight.openTabIn(sessionId, 'plots')
        } catch (error) {
          console.error('[plot-viewer] Cannot open panel', error)
        }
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
        disconnect() {
          disconnected = true
          historyRequest?.abort()
          events.close()
        }
      }
    }

    function followSession() {
      const nextSessionId = mounted.getSnapshot()
      if (nextSessionId === activeSessionId) return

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
      } else {
        sessions.set(nextSessionId, connect(nextSessionId))
        notifyStoreChange()
      }
    }

    const unsubscribe = mounted.subscribe(followSession)
    followSession()

    return () => {
      unsubscribe()
      for (const session of sessions.values()) {
        clearTimeout(session.idleTimer)
        session.disconnect()
      }
      sessions.clear()
    }
  })
}
