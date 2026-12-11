import { constants } from 'node:fs'
import { open } from 'node:fs/promises'
import { basename } from 'node:path'
import ExifReader from 'exifreader'
import type { Plot, PlotMetadata } from '../shared/plot.js'

/**
 * 读取一个 PNG 文件，生成前端使用的 Plot 对象。
 * 文件名去掉 `.png` 后用作 ID，图片字节转成 Base64，文件里的元数据放进 `metadata`。
 * `createdAt` 是图片生成时写入的时间戳，单位从纳秒转换为毫秒。缺少时间戳时为 `null`。
 *
 * @param path PNG 文件路径。
 * @returns 包含图片数据和元数据的完整 Plot。
 * @throws 文件无法读取，或已有的时间戳无法解析。
 */
export async function readPlot(path: string): Promise<Plot> {
  const file = await open(path, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | (constants.O_NONBLOCK ?? 0))
  let png: Buffer
  try {
    const stat = await file.stat()
    if (!stat.isFile() || stat.nlink !== 1) throw new Error('Expected a regular PNG file')
    png = await file.readFile()
  } finally {
    await file.close()
  }
  if (png.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') {
    throw new Error('Invalid PNG signature')
  }
  const metadata = readPngMetadata(png)
  const { timestamp } = metadata

  return {
    id: basename(path).replace(/\.png$/, ''),
    path,
    data: png.toString('base64'),
    metadata,
    createdAt: timestamp ? Number(BigInt(timestamp) / 1_000_000n) : null
  }
}

/**
 * 用 ExifReader 读取 Matplotlib 写入 PNG 的 `Title` 和 `timestamp`。
 *
 * @param png 整个 PNG 文件的字节。
 * @returns 成功读到的标题和原始纳秒时间戳。两个字段都缺失或元数据无法解析时返回空对象。
 */
function readPngMetadata(png: Buffer): PlotMetadata {
  try {
    const tags = ExifReader.load(png, { includeTags: { png: ['Title', 'timestamp'] } })

    const title = typeof tags.Title?.value === 'string' ? tags.Title.value.trim() : ''
    const timestamp = typeof tags.timestamp?.value === 'string' ? tags.timestamp.value.trim() : ''

    const metadata: PlotMetadata = {}
    if (title) metadata.title = title
    if (timestamp) metadata.timestamp = timestamp
    return metadata
  } catch {
    // 图片仍可交给预览区，元数据用空对象表示。
    return {}
  }
}
