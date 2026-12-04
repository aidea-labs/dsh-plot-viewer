import { spawnSync } from 'node:child_process'

const pythonProbe = `
import sys
from importlib.metadata import PackageNotFoundError, version

try:
    matplotlib_version = version('matplotlib')
except PackageNotFoundError:
    matplotlib_version = 'Not installed'

print(f'Python: {sys.executable}')
print(f'Matplotlib: {matplotlib_version}')
`

export function doctor() {
  const title = 'Plot Viewer - Doctor'
  console.log(`${title}\n${'='.repeat(title.length)}\n`)

  for (const command of ['python3', 'python']) {
    const result = spawnSync(command, ['-c', pythonProbe], { encoding: 'utf8' })
    if (result.error && 'code' in result.error &&
      (result.error.code === 'ENOENT' || result.error.code === 'EACCES')) continue

    if (result.status !== 0) {
      console.error(result.error?.message || result.stderr?.trim() || 'Unable to run Python.')
      process.exitCode = 1
      return
    }

    process.stdout.write(result.stdout)
    return
  }

  console.log('Python: Not Found')
  process.exitCode = 1
}
