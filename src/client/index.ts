// Copyright (C) 2026 - Present Song Tan, Inc. All Rights Reserved
// 
// @Author : Song Tan
// @Email  : sepinetam@gmail.com
// 
// @Project: dsh-plot-viewer
// @File   : client/index.ts

// 吐槽下，DSH 的这个 rc 有点烦，API 一点都不稳定
import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar-right/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'

import { PLOTS_PATH, PLOT_EVENTS_PATH, PLOT_EVENT } from '../shared/protocol.js'
import { PlotViewer } from './PlotViewer.js'
import plotViewerStyles from './PlotViewer.css'
import { createPlotStore } from './store.js'
import type { Plot } from './store.js'

export const name = 'plot-viewer-client'
export const description = 'View generated Matplotlib plots.'

export const inject = [
  'slots',
  'sidebarRightTabs',
  'sidebarRight'
]

export function apply(ctx: Context) {
  const store = createPlotStore()

  ctx.effect(() => {
    const stylesheet = document.createElement('style')
    stylesheet.textContent = plotViewerStyles
    document.head.append(stylesheet)
    return () => stylesheet.remove()
  })

  // 注册右侧的 Sidebar
  ctx.effect(() =>
    ctx.sidebarRightTabs.register({
      id: 'dsh-plot-viewer',
      kind: 'plots',
      title: () => 'Plots',
      guide: [
        {
          id: 'plots',
          order: 100,
          title: () => 'Plots',
          description: () => description
        }
      ]
    })
  )

  ctx.effect(() =>
    ctx.slots.inject('sidebar.right.pane.tab', () =>
      ctx.slots.register({
        name: 'sidebar.right.pane.tab',
        key: 'dsh-plot-viewer',
        inject: () => ({ store })
      }, PlotViewer)
    )
  )

  ctx.effect(() => {
    const controller = new AbortController()

    async function loadPlots() {
      // TODO: Share the Plot type between the host and client.
      const response = await fetch(PLOTS_PATH, {
        signal: controller.signal
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      const plots: Plot[] = await response.json()

      for (const plot of plots) {
        store.add(plot, false)
      }
    }

    const events = new EventSource(PLOT_EVENTS_PATH)

    events.onopen = () => {
      void loadPlots().catch(error => {
        if (!controller.signal.aborted) {
          console.error('[plot-viewer]', error)
        }
      })
    }

    events.addEventListener(PLOT_EVENT, event => {
      const plot: Plot = JSON.parse(event.data)

      store.add(plot)

      if (ctx.sidebarRight.mounted.getSnapshot()) {
        try {
          ctx.sidebarRight.openTab('plots')
        } catch (error) {
          console.error('[plot-viewer] Cannot open panel', error)
        }
      }
    })

    return () => {
      controller.abort()
      events.close()
    }
  })
}
