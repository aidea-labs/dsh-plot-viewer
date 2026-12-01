// Copyright (C) 2026 - Present Song Tan, Inc. All Rights Reserved
// 
// @Author : Song Tan
// @Email  : sepinetam@gmail.com
// 
// @Project: dsh-plot-viewer
// @File   : client/store.ts

export interface Plot {
  id: string
  path: string
  data: string
  createdAt: number
}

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

    add(plot: Plot, select = true) {
      if (plots.some(p => p.id === plot.id)) return

      plots = [...plots, plot]

      if (select) {
        selectedId = plot.id
      }

      notify()
    },

    select(id: string) {
      selectedId = id
      notify()
    }
  }
}

export type PlotStore = ReturnType<typeof createPlotStore>
