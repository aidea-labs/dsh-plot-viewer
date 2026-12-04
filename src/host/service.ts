import type { Plot } from '../shared/plot.js'

// 给 Server 服务然后给前端 UI 通信的（算是 Protocol？），
// 虽然 UI 那边还没写（），UI 这种东西回头找个 framework 写
export class PlotService {
  private plots = new Map<string, Plot>()

  private listeners = new Set<(plot: Plot) => void>()

  add(plot: Plot): void {
    // 如果 private plots 有这个 Plot 了就 pass
    if (this.plots.has(plot.id)) return

    this.plots.set(plot.id, plot)  // 加上这个新的玩意

    for (const listener of this.listeners) {
      listener(plot)
    }
  }

  // 列出来这个 plots 里都有啥玩意，诶，这个如果我花特别多的图的话呢？
  // 突然想到另一个点，就是如果我没有用 plt.show() 的话，这图是不是就出不来了
  list(): Plot[] {
    return [...this.plots.values()].sort(
      (a, b) => a.id.localeCompare(b.id)
    )
  }

  subscribe(listener: (plot: Plot) => void): () => void {
    this.listeners.add(listener)

    return () => {
      this.listeners.delete(listener)
    }
  }
}
