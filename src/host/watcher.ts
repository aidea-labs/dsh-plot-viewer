import { watch, mkdirSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

export interface Plot {
  id: string
  path: string
  data: string
  createdAt: number
}

// Wolf! Watch!
export function watchPlots(
  plotDir: string,
  onPlot: (plot: Plot) => void
) {
  mkdirSync(plotDir, { recursive: true })

  const seen = new Set<string>()

  async function scan() {
    const files = await readdir(plotDir)

    for (const filename of files) {
      // 好像 Python 那边就是 PNG.先盯着 PNG，后续再加上 PDF，JPG 之类的格式，
      if (!filename.endsWith('.png')) continue
      if (seen.has(filename)) continue

      seen.add(filename)
      console.log(
        '[plot-viewer.watchPlots] find plot:',
        filename
      )

      try {
        const path = resolve(plotDir, filename)
        const buffer = await readFile(path)

        onPlot({
          id: filename.replace(/\.png$/, ''),
          path,
          data: buffer.toString('base64'),
          createdAt: Date.now()
        })
      } catch {
        seen.delete(filename)
      }
    }
  }

  const watcher = watch(plotDir, () => {
    void scan().catch(console.error)
  })

  void scan().catch(console.error)

  return () => watcher.close()
}
