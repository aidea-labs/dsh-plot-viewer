// Copyright (C) 2026 - Present Song Tan, Inc. All Rights Reserved
//
// @Author : Song Tan
// @Email  : sepinetam@gmail.com
//
// @Project: dsh-plot-viewer
// @File   : host/assets.ts

// 随包发布的静态资源。路径按包根目录解析（dist/host/assets.js → 包根），
// 和 python/、r/、stata/ 这些目录的取法一致。

import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

/** 站点 logo，跟 docs 站点用的是同一个文件。 */
const logoPath = fileURLToPath(new URL('../../docs/images/logo.svg', import.meta.url))

let logoCache: Promise<string> | undefined

/**
 * 读取站点 logo 的内容，进程内只读一次。
 * @returns logo 的 SVG 文本。
 */
export function readLogoSvg(): Promise<string> {
  logoCache ??= readFile(logoPath, 'utf8')
  return logoCache
}
