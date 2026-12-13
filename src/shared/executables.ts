import { accessSync, constants, readdirSync, realpathSync, statSync } from 'node:fs'
import { delimiter, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const matlabLauncherDir = fileURLToPath(new URL('../../matlab/bin/', import.meta.url))
const matlabLauncher = resolve(matlabLauncherDir, 'matlab')

function isExecutable(path: string): boolean {
  try {
    accessSync(path, constants.X_OK)
    return statSync(path).isFile()
  } catch {
    return false
  }
}

export function findExecutable(
  commands: readonly string[],
  path: string | undefined,
  workdir = process.cwd(),
  matches = isExecutable
): string | undefined {
  const extensions = process.platform === 'win32'
    ? (process.env.PATHEXT || '.COM;.EXE;.BAT;.CMD').split(';')
    : ['']
  const directories = path?.split(delimiter) ?? []
  for (const command of commands) {
    for (const directory of directories) {
      for (const extension of extensions) {
        const candidate = resolve(workdir, directory, command + extension)
        if (matches(candidate)) return candidate
      }
    }
  }
}

export function findMatlab(path: string | undefined, workdir?: string): string | undefined {
  const canLaunch = (candidate: string) => {
    try {
      return isExecutable(candidate) && realpathSync(candidate) !== realpathSync(matlabLauncher)
    } catch {
      return false
    }
  }

  const fromPath = findExecutable(['matlab'], path, workdir, canLaunch)
  if (fromPath || process.platform !== 'darwin') return fromPath

  // A macOS app bundle can provide MATLAB even when it is missing from PATH.
  try {
    return readdirSync('/Applications')
      .filter(name => /^MATLAB_R\d{4}[ab]\.app$/.test(name))
      .sort()
      .reverse()
      .map(name => resolve('/Applications', name, 'bin', 'matlab'))
      .find(canLaunch)
  } catch {
    return undefined
  }
}
