// Copyright (C) 2026 - Present Song Tan, Inc. All Rights Reserved
// 
// @Author : Song Tan
// @Email  : sepinetam@gmail.com
// 
// @Project: dsh-plot-viewer
// @File   : client/store.ts

import type { Plot } from '../shared/plot.js'

export function createPlotStore() {
  let plots: Plot[] = []
  let selectedId: string | undefined

  const listeners = new Set<() => void>()

  function notify() {
    for (const listener of listeners) {
      listener()
    }
  }

  return {
    getSnapshot: () => plots,

    getSelectedId: () => selectedId,

    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },

    load(history: Plot[]) {
      const byId = new Map(history.map(plot => [plot.id, plot]))
      for (const plot of plots) byId.set(plot.id, plot)
      plots = [...byId.values()].sort((a, b) => a.id.localeCompare(b.id))
      selectedId ??= plots.at(-1)?.id
      notify()
    },

    add(plot: Plot, select: boolean) {
      if (plots.some(p => p.id === plot.id)) return false

      plots = [...plots, plot]

      if (select) selectedId = plot.id

      notify()
      return true
    },

    select(id: string) {
      selectedId = id
      notify()
    }
  }
}

export type PlotStore = ReturnType<typeof createPlotStore>
