// Copyright (C) 2026 - Present Song Tan, Inc. All Rights Reserved
// 
// @Author : Song Tan
// @Email  : sepinetam@gmail.com
// 
// @Project: dsh-plot-viewer
// @File   : client/store.ts

import type { Plot } from '../shared/plot.js'
import type { PlotRestoration } from '../shared/protocol.js'

export function createPlotStore() {
  let plots: Plot[] = []
  let selectedId: string | undefined
  const changes = new Map<string, { sequence: number; closed: boolean; index: number }>()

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

    beginHistoryLoad() {
      const previousPlots = new Set(plots)
      const previousChanges = new Map(changes)
      return (history: Plot[]) => {
        const byId = new Map(history.map(plot => [plot.id, plot]))
        // Keep live changes received while the history request was in flight.
        for (const [id, change] of changes) {
          if (change.closed && change !== previousChanges.get(id)) byId.delete(id)
        }
        for (const plot of plots) {
          if (!previousPlots.has(plot) || byId.has(plot.id)) byId.set(plot.id, plot)
        }
        for (const id of byId.keys()) {
          if (changes.get(id)?.closed) changes.delete(id)
        }
        plots = [...byId.values()].sort((a, b) => a.id.localeCompare(b.id))
        if (selectedId === undefined || !byId.has(selectedId)) selectedId = plots.at(-1)?.id
        notify()
      }
    },

    add(plot: Plot, select: boolean) {
      if (changes.get(plot.id)?.closed || plots.some(p => p.id === plot.id)) return false

      plots = [...plots, plot]

      if (select) selectedId = plot.id

      notify()
      return true
    },

    close(id: string, sequence = 0) {
      const previous = changes.get(id)
      if (previous && previous.sequence >= sequence) return

      const index = plots.findIndex(plot => plot.id === id)
      changes.set(id, { sequence, closed: true, index })
      if (index < 0) return

      plots = plots.filter(plot => plot.id !== id)
      if (selectedId === id) selectedId = (plots[index] ?? plots[index - 1])?.id
      notify()
    },

    restore({ plot, sequence }: PlotRestoration) {
      const previous = changes.get(plot.id)
      if (previous && (previous.sequence > sequence || (previous.sequence === sequence && !previous.closed))) return

      changes.set(plot.id, { sequence, closed: false, index: -1 })
      if (plots.some(item => item.id === plot.id)) return

      if (previous && previous.index >= 0) {
        plots = [...plots.slice(0, previous.index), plot, ...plots.slice(previous.index)]
      } else {
        plots = [...plots, plot].sort((a, b) => a.id.localeCompare(b.id))
      }
      selectedId ??= plot.id
      notify()
    },

    select(id: string) {
      selectedId = id
      notify()
    }
  }
}

export type PlotStore = ReturnType<typeof createPlotStore>
