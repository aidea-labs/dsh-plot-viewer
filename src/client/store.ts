// Copyright (C) 2026 - Present Song Tan, Inc. All Rights Reserved
// 
// @Author : Song Tan
// @Email  : sepinetam@gmail.com
// 
// @Project: dsh-plot-viewer
// @File   : client/store.ts

import type { Plot } from '../shared/plot.js'
import type { PlotRestoration } from '../shared/protocol.js'

// Keep only IDs and selection when an idle session releases its image cache.
export function createPlotTracking() {
  return {
    known: new Set<string>(),
    pending: new Set<string>(),
    initialized: false,
    selectedId: undefined as string | undefined
  }
}

export function createPlotStore(tracking = createPlotTracking()) {
  let plots: Plot[] = []
  const initialHistoryIds = new Set<string>()
  const changes = new Map<string, { sequence: number; closed: boolean; index: number }>()

  const listeners = new Set<() => void>()

  function notify() {
    for (const listener of listeners) {
      listener()
    }
  }

  return {
    getSnapshot: () => plots,

    getSelectedId: () => tracking.selectedId,

    getPendingPlots: () => plots.filter(plot => tracking.pending.has(plot.id))
      .sort((a, b) => a.id.localeCompare(b.id)),

    markPresented(ids: string[]) {
      for (const id of ids) tracking.pending.delete(id)
    },

    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },

    beginHistoryLoad() {
      if (tracking.initialized) initialHistoryIds.clear()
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
        for (const plot of plots) {
          if (tracking.known.has(plot.id)) continue
          tracking.known.add(plot.id)
          if (tracking.initialized) tracking.pending.add(plot.id)
          else initialHistoryIds.add(plot.id)
        }
        tracking.initialized = true
        for (const id of tracking.pending) {
          if (!byId.has(id)) tracking.pending.delete(id)
        }
        if (tracking.selectedId === undefined || !byId.has(tracking.selectedId)) {
          tracking.selectedId = plots.at(-1)?.id
        }
        notify()
      }
    },

    add(plot: Plot) {
      if (changes.get(plot.id)?.closed) return false

      // A live event may arrive just after its image was loaded in the initial history.
      const newPlot = initialHistoryIds.delete(plot.id) || !tracking.known.has(plot.id)
      tracking.known.add(plot.id)
      if (newPlot) tracking.pending.add(plot.id)

      if (!plots.some(item => item.id === plot.id)) {
        plots = [...plots, plot].sort((a, b) => a.id.localeCompare(b.id))
        notify()
      }
      return newPlot
    },

    close(id: string, sequence = 0) {
      const previous = changes.get(id)
      if (previous && previous.sequence >= sequence) return

      const index = plots.findIndex(plot => plot.id === id)
      changes.set(id, { sequence, closed: true, index })
      tracking.known.add(id)
      tracking.pending.delete(id)
      initialHistoryIds.delete(id)
      if (index < 0) return

      plots = plots.filter(plot => plot.id !== id)
      if (tracking.selectedId === id) tracking.selectedId = (plots[index] ?? plots[index - 1])?.id
      notify()
    },

    restore({ plot, sequence }: PlotRestoration) {
      const previous = changes.get(plot.id)
      if (previous && (previous.sequence > sequence || (previous.sequence === sequence && !previous.closed))) return

      changes.set(plot.id, { sequence, closed: false, index: -1 })
      tracking.known.add(plot.id)
      tracking.pending.delete(plot.id)
      initialHistoryIds.delete(plot.id)
      if (plots.some(item => item.id === plot.id)) return

      if (previous && previous.index >= 0) {
        plots = [...plots.slice(0, previous.index), plot, ...plots.slice(previous.index)]
      } else {
        plots = [...plots, plot].sort((a, b) => a.id.localeCompare(b.id))
      }
      tracking.selectedId ??= plot.id
      notify()
    },

    select(id: string) {
      tracking.selectedId = id
      notify()
    }
  }
}

export type PlotStore = ReturnType<typeof createPlotStore>
