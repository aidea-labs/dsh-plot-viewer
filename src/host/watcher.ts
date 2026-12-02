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

      // TODO: 发现个问题，后面有时间了搞一下
      // 就是每次启动的时候控制台都会嗖嗖嗖地把之前这个目录里的文件都走一遍。
      // 我感觉是不是可以直接和 python 通信，那边生图了这边直接能收到消息
      // 但这样重启 dsh 的时候是不是会让上次跑的就没了，这个状态没办法保证
      // 诶，那我如果关机重启电脑，是不是这个 tmp 的图也没了就
      // 蒜鸟，后面请伟大的 GPT 大人帮我解决这个问题吧。。。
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
