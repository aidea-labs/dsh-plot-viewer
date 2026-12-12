import { lstatSync, mkdirSync, realpathSync } from 'node:fs'
import { homedir } from 'node:os'
import { resolve } from 'node:path'

export function isPlotSessionId(value: string | null | undefined): value is string {
  return typeof value === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(value)
}

export function plotStorageRoot(): string {
  return resolve(process.env.DSH_HOME || resolve(homedir(), '.dsh'), 'plot-viewer')
}

export function sessionPlotDirectory(sessionId: string, create = false): string {
  if (!isPlotSessionId(sessionId)) throw new Error('Invalid plot session ID')

  const root = plotStorageRoot()
  const directory = resolve(root, sessionId)

  const rootInfo = lstatSync(root, { throwIfNoEntry: false })
  const directoryInfo = lstatSync(directory, { throwIfNoEntry: false })
  if ((rootInfo && !rootInfo.isDirectory()) || (directoryInfo && !directoryInfo.isDirectory())) {
    throw new Error('Plot storage must use physical directories')
  }

  if (create && !directoryInfo) mkdirSync(directory, { recursive: true, mode: 0o700 })

  return create || directoryInfo ? realpathSync(directory) : directory
}
