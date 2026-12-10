import { watch } from 'node:fs'
import { readdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import type { Plot } from '../shared/plot.js'
import { readPlot } from './image.js'

async function scanPlots(directory: string, seen: Set<string>, onPlot: (plot: Plot) => void) {
  const entries = await readdir(directory, { withFileTypes: true }).catch(error => {
    if (error.code === 'ENOENT') return []
    throw error
  })

  entries.sort((a, b) => a.name.localeCompare(b.name))
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.png') || seen.has(entry.name)) continue

    const plot = await readPlot(resolve(directory, entry.name)).catch(() => undefined)
    if (!plot) continue
    seen.add(entry.name)
    onPlot(plot)
  }
}

export async function listPlots(directory: string): Promise<Plot[]> {
  const plots: Plot[] = []
  await scanPlots(directory, new Set(), plot => plots.push(plot))
  return plots
}

export function watchPlots(directory: string, onPlot: (plot: Plot) => void) {
  const seen = new Set<string>()
  let initial = true
  let pending = true
  let scanning = false
  let closed = false

  async function flush() {
    if (closed || scanning) return
    scanning = true
    try {
      while (pending && !closed) {
        pending = false
        await scanPlots(directory, seen, plot => {
          if (!closed && !initial) onPlot(plot)
        })
      }
    } catch (error) {
      console.error('[plot-viewer] Cannot scan plot directory', error)
    } finally {
      scanning = false
    }
  }

  const watcher = watch(directory, () => {
    pending = true
    void flush()
  })
  watcher.on('error', error => console.error('[plot-viewer] Cannot watch plot directory', error))

  const ready = flush().then(() => { initial = false })

  return {
    ready,
    close() {
      closed = true
      watcher.close()
    }
  }
}
