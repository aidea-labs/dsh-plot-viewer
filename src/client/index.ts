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

import {
  plotPath, restorePlotPath, type PlotDeletion, type PlotRestoration
} from '../shared/protocol.js'
import { PlotViewer } from './PlotViewer.js'
import { LogoIcon } from './Logo.js'
import plotViewerStyles from './PlotViewer.css'
import { plotViewerMessages, plotViewerNamespace } from './i18n.js'
import type { PlotViewerTranslate } from './i18n.js'
import { createPlotStore, type PlotStore } from './store.js'
import { followPlotSessions, type SessionPlots } from './sessions.js'

const plotViewerId = 'dsh-plot-viewer'
const emptyStore = createPlotStore()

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

  ctx.effect(() => followPlotSessions(ctx.sidebarRight, sessions, notifyStoreChange))
}
