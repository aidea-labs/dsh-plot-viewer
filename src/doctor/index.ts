import { spawnSync } from 'node:child_process'
import { findExecutable, findMatlab } from '../shared/executables.js'

const pythonProbe = `
import json
import sys
from importlib.metadata import PackageNotFoundError, version

try:
    matplotlib_version = version('matplotlib')
except PackageNotFoundError:
    matplotlib_version = 'Not installed'

print(json.dumps([sys.executable, matplotlib_version]))
`

type PythonCheck =
  | { executable: string; matplotlib: string }
  | { error?: string }

function checkPython(): PythonCheck {
  let error: string | undefined
  for (const command of ['python3', 'python']) {
    const result = spawnSync(command, ['-c', pythonProbe], { encoding: 'utf8', timeout: 5_000 })
    const code = (result.error as NodeJS.ErrnoException | undefined)?.code
    if (code === 'ENOENT' || code === 'EACCES') continue

    if (result.status !== 0) {
      error ??= result.error?.message || result.stderr.trim() || 'Unable to run ' + command + '.'
      continue
    }

    try {
      const [executable, matplotlib] = JSON.parse(result.stdout.trim().split('\n').at(-1) ?? '')
      if (typeof executable === 'string' && executable && typeof matplotlib === 'string') return { executable, matplotlib }
    } catch {
      // Some launchers may print output without actually running the probe.
    }
    error ??= 'Unexpected output from ' + command + '.'
  }
  return { error }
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
    row('  Matplotlib', python.matplotlib)
  } else {
    row('Python', python.error ? 'Check failed' : 'Not found')
    if (python.error) console.error(python.error)
  }
  row('R', r)
  row('Stata', stata)
  row('MATLAB', matlab)
  console.log('\nChecked from the current shell.')

  if (!('executable' in python) && !r && !stata && !matlab) process.exitCode = 1
}
