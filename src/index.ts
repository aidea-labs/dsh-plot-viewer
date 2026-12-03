// Copyright (C) 2026 - Present Song Tan, Inc. All Rights Reserved
// 
// @Author : Song Tan
// @Email  : sepinetam@gmail.com
// 
// @Project: dsh-plot-viewer
// @File   : index.ts

import type { Context } from '@deepseek-ai/cordis'

import { setupRuntime, plotDir } from './host/runtime.js'
import { watchPlots } from './host/watcher.js'
import { PlotService } from './host/service.js'
import { setupServer } from './host/server.js'

export const name = 'plot-viewer'
export const version = "1.0.0"
export const author = [  // 悄咪咪：话说为啥 ts 没有 dict（也可能是我不知道）
  'Song Tan',
]

export const inject = ['shell', 'webServer', 'connection']

export function apply(ctx: Context) {
  setupRuntime(ctx)  // inject

  const plots = new PlotService()

  setupServer(ctx, plots)

  ctx.effect(() =>
    watchPlots(plotDir, (plot) => {
      plots.add(plot)

      // console.log(
      //   '[plot-viewer] Total plots:',
      //   plots.list().length
      // )
    })
  )
}
