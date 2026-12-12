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
  const closedIds = new Set<string>()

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

    load(history: Plot[], previousIds = new Set<string>()) {
      const byId = new Map(history.filter(plot => !closedIds.has(plot.id)).map(plot => [plot.id, plot]))
      // An event can arrive while the history request is in flight.
      for (const plot of plots) {
        if (!previousIds.has(plot.id) || byId.has(plot.id)) byId.set(plot.id, plot)
      }
      plots = [...byId.values()].sort((a, b) => a.id.localeCompare(b.id))
      if (selectedId === undefined || !byId.has(selectedId)) selectedId = plots.at(-1)?.id
      notify()
    },

    add(plot: Plot, select: boolean) {
      if (closedIds.has(plot.id) || plots.some(p => p.id === plot.id)) return false

      plots = [...plots, plot]

      if (select) selectedId = plot.id

      notify()
      return true
    },

    close(id: string) {
      closedIds.add(id)
      const index = plots.findIndex(plot => plot.id === id)
      if (index < 0) return

      plots = plots.filter(plot => plot.id !== id)
      if (selectedId === id) selectedId = (plots[index] ?? plots[index - 1])?.id
      notify()
    },

    select(id: string) {
      selectedId = id
      notify()
    }
  }
}

export type PlotStore = ReturnType<typeof createPlotStore>
