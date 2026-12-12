import { lstatSync, mkdirSync, mkdtempSync, readdirSync, renameSync, rmdirSync, unlinkSync } from 'node:fs'
import { readdir } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { undoPlotWindowMs, type PlotDeletion, type PlotRestoration } from '../shared/protocol.js'
import { readPlot } from './image.js'
import { isPlotSessionId, plotStorageRoot, sessionPlotDirectory } from './storage.js'

const gracePeriodMs = 10_000
const maxTimeoutMs = 2_147_483_647
const pendingDirectory = '.pending-deletion'

export function isPlotId(id: string): boolean {
  return id.length > 0 && !/[\u0000-\u001f\u007f/\\<>:"|?*]/u.test(id) && Buffer.byteLength(id + '.png') <= 255
}

function pendingPath(sessionId: string): string {
  const path = join(sessionPlotDirectory(sessionId), pendingDirectory)
  const info = lstatSync(path, { throwIfNoEntry: false })
  if (info && !info.isDirectory()) throw new Error('Expected a physical pending deletion directory')
  return path
}

export function createPlotDeletionQueue() {
  const timers = new Map<string, ReturnType<typeof setTimeout>>()
  const latest = new Map<string, PlotDeletion>()
  let sequence = 0
  let stopped = false

  function schedule(sessionId: string, ticket: string, deadline: number, retryDelay = 0) {
    const key = join(sessionId, ticket)
    if (stopped || timers.has(key)) return

    const delay = Math.min(maxTimeoutMs, Math.max(deadline - Date.now(), retryDelay))
    const timer = setTimeout(() => {
      timers.delete(key)
      if (Date.now() < deadline) {
        schedule(sessionId, ticket, deadline)
        return
      }
      if (latest.get(sessionId)?.ticket === ticket) latest.delete(sessionId)

      try {
        const directory = join(pendingPath(sessionId), ticket)
        const info = lstatSync(directory, { throwIfNoEntry: false })
        if (!info?.isDirectory()) return
        for (const entry of readdirSync(directory, { withFileTypes: true })) {
          if (entry.isFile() && entry.name.endsWith('.png')) unlinkSync(join(directory, entry.name))
        }
        rmdirSync(directory)
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') return
        console.error('[plot-viewer] Cannot delete pending plot', error)
        schedule(sessionId, ticket, deadline, gracePeriodMs)
      }
    }, delay)
    timers.set(key, timer)
  }

  return {
    enqueue(sessionId: string, plotId: string): PlotDeletion | null {
      if (!isPlotId(plotId)) throw new Error('Invalid plot ID')
      const filename = plotId + '.png'
      const source = join(sessionPlotDirectory(sessionId), filename)
      const info = lstatSync(source, { throwIfNoEntry: false })
      if (!info) {
        const previous = latest.get(sessionId)
        return previous?.plotId === plotId ? previous : null
      }
      if (!info.isFile() || info.nlink !== 1) throw new Error('Expected a regular plot file')

      const pending = pendingPath(sessionId)
      mkdirSync(pending, { recursive: true, mode: 0o700 })
      const now = Date.now()
      const deadline = now + gracePeriodMs
      // Each ticket keeps the original filename and persists the deadline across restarts.
      const directory = mkdtempSync(join(pending, deadline + '-'))
      try {
        renameSync(source, join(directory, filename))
      } catch (error) {
        rmdirSync(directory)
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null
        throw error
      }
      sequence = Math.max(now, sequence + 1)
      const deletion = { plotId, ticket: basename(directory), sequence, undoUntil: now + undoPlotWindowMs }
      latest.set(sessionId, deletion)
      schedule(sessionId, deletion.ticket, deadline)
      return deletion
    },

    async restore(sessionId: string, plotId: string, ticket: string | null): Promise<PlotRestoration | null> {
      const deletion = latest.get(sessionId)
      if (!deletion || deletion.plotId !== plotId || deletion.ticket !== ticket || Date.now() >= deletion.undoUntil) return null

      const directory = join(pendingPath(sessionId), ticket)
      if (!lstatSync(directory, { throwIfNoEntry: false })?.isDirectory()) return null
      const filename = plotId + '.png'
      const source = join(directory, filename)
      const destination = join(sessionPlotDirectory(sessionId), filename)

      try {
        const plot = await readPlot(source)
        // Reading the file yields to other requests. Recheck before moving it back.
        if (latest.get(sessionId) !== deletion || lstatSync(destination, { throwIfNoEntry: false })) return null
        if (!lstatSync(directory, { throwIfNoEntry: false })?.isDirectory()) return null
        renameSync(source, destination)
        latest.delete(sessionId)
        return { plot: { ...plot, path: destination }, sequence: deletion.sequence }
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null
        throw error
      }
    },

    async resume() {
      const root = plotStorageRoot()
      if (!lstatSync(root, { throwIfNoEntry: false })?.isDirectory()) return
      for (const session of await readdir(root, { withFileTypes: true })) {
        if (stopped) return
        if (!session.isDirectory() || !isPlotSessionId(session.name)) continue
        try {
          for (const entry of await readdir(pendingPath(session.name), { withFileTypes: true })) {
            const deadline = /^([0-9]{1,15})-[a-zA-Z0-9]{6}$/.exec(entry.name)
            if (entry.isDirectory() && deadline) schedule(session.name, entry.name, Number(deadline[1]))
          }
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
            console.error('[plot-viewer] Cannot resume pending plot deletions', error)
          }
        }
      }
    },

    stop() {
      stopped = true
      for (const timer of timers.values()) clearTimeout(timer)
      timers.clear()
      latest.clear()
    }
  }
}
