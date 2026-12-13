import { spawnSync } from 'node:child_process'
import { basename, extname } from 'node:path'
import { findExecutable, findMatlab } from '../shared/executables.js'

const probeTimeoutMs = 5_000
const pythonPackages = ['Matplotlib', 'seaborn', 'pandas']

const pythonProbe = `
import json
import sys
from importlib.metadata import PackageNotFoundError, version

def package_version(name):
    try:
        return version(name)
    except PackageNotFoundError:
        return 'Not installed'

print(json.dumps([sys.executable, [package_version(name) for name in sys.argv[1:]]]))
`

const ggplot2Probe = `
if (length(find.package("ggplot2", quiet = TRUE))) {
  cat(as.character(utils::packageVersion("ggplot2")), "\\n", sep = "")
} else {
  cat("Not installed\\n")
}
`

type PythonCheck =
  | { executable: string; versions: string[] }
  | { error?: string }

function checkPython(): PythonCheck {
  let error: string | undefined
  for (const command of ['python3', 'python']) {
    const result = spawnSync(command, ['-c', pythonProbe, ...pythonPackages], { encoding: 'utf8', timeout: probeTimeoutMs })
    const code = (result.error as NodeJS.ErrnoException | undefined)?.code
    if (code === 'ENOENT' || code === 'EACCES') continue

    if (result.status !== 0) {
      error ??= result.error?.message || result.stderr.trim() || 'Unable to run ' + command + '.'
      continue
    }

    try {
      const [executable, versions] = JSON.parse(result.stdout.trim().split('\n').at(-1) ?? '')
      if (typeof executable === 'string' && executable && Array.isArray(versions) &&
          versions.length === pythonPackages.length && versions.every(version => typeof version === 'string')) {
        return { executable, versions }
      }
    } catch {
      // Some launchers may print output without actually running the probe.
    }
    error ??= 'Unexpected output from ' + command + '.'
  }
  return { error }
}

function checkGgplot2(executable: string): string {
  const isR = basename(executable, extname(executable)).toLowerCase() === 'r'
  const args = isR ? ['--slave', '--no-save', '--no-restore', '-e', ggplot2Probe] : ['-e', ggplot2Probe]
  const result = spawnSync(executable, args, { encoding: 'utf8', timeout: probeTimeoutMs })
  if (result.status !== 0) return 'Check failed'

  const version = result.stdout.trim().split('\n').at(-1)
  return version === 'Not installed' || (version && /^\d+(?:[.-]\d+)+$/.test(version)) ? version : 'Check failed'
}

export function doctor() {
  const title = 'Plot Viewer - Doctor'
  const python = checkPython()
  const path = process.env.PATH
  const r = findExecutable(['Rscript', 'R'], path)
  const stata = findExecutable(['stata-mp', 'stata-se', 'stata', 'StataMP-64', 'StataSE-64', 'StataBE-64'], path)
  const matlab = findMatlab(path)
  const row = (label: string, value = 'Not found') => console.log(label.padEnd(14) + value)

  console.log(`${title}\n${'='.repeat(title.length)}\n`)
  if ('executable' in python) {
    row('Python', python.executable)
    pythonPackages.forEach((name, index) => row('  ' + name, python.versions[index]))
  } else {
    row('Python', python.error ? 'Check failed' : 'Not found')
    if (python.error) console.error(python.error)
  }
  row('R', r)
  if (r) row('  ggplot2', checkGgplot2(r))
  row('Stata', stata)
  row('MATLAB', matlab)
  console.log('\nChecked from the current shell.')

  if (!('executable' in python) && !r && !stata && !matlab) process.exitCode = 1
}
