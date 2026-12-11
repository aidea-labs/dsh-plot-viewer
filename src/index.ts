// Copyright (C) 2026 - Present Song Tan, Inc. All Rights Reserved
// 
// @Author : Song Tan
// @Email  : sepinetam@gmail.com
// 
// @Project: dsh-plot-viewer
// @File   : index.ts

import type { Context } from '@deepseek-ai/cordis'
import packageInfo from '../package.json' with { type: 'json' }

import { setupRuntime } from './host/runtime.js'
import { setupServer } from './host/server.js'

export const name = packageInfo.name
export const version = packageInfo.version
export const author = packageInfo.author

export const inject = ['shell', 'webServer', 'connection']

export function apply(ctx: Context) {
  setupRuntime(ctx)
  setupServer(ctx)
}
