// Copyright (C) 2026 - Present Song Tan, Inc. All Rights Reserved
// 
// @Author : Song Tan
// @Email  : sepinetam@gmail.com
// @File   : plot_bridge/backend.py

import type { Context } from '@deepseek-ai/cordis'
import type { ShellExecSpec } from '@deepseek-ai/dsh-shell'
import type {} from '@deepseek-ai/dsh-system-prompt'

import { resolve, delimiter } from 'node:path'
import { tmpdir } from 'node:os'
import { accessSync, constants, mkdirSync, readdirSync, realpathSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { loadPrompt } from './prompt.js'
import { isPlotSessionId, sessionPlotDirectory } from './storage.js'

// 这里设计的是 python 的入口，
const helperPath = fileURLToPath(
  // 完蛋，忘记 pull 主分支了，在飞机上没网（隔壁在吃哈尔滨红肠和啤酒，好香啊）
  // 一会下去再 check 这个路径对不对吧 QwQ
  new URL('../../python/', import.meta.url)
)
const rProfilePath = fileURLToPath(new URL('../../r/profile.R', import.meta.url))
const stataAdoPath = fileURLToPath(new URL('../../stata/', import.meta.url))
const defaultStataAdoPath = 'UPDATES;BASE;SITE;.;PERSONAL;PLUS;OLDPLACE'
const matlabLauncherDir = fileURLToPath(new URL('../../matlab/bin/', import.meta.url))
const matlabLauncher = resolve(matlabLauncherDir, 'matlab')

const mplConfigDir = resolve(tmpdir(), 'dsh-matplotlib')
const executeOwner = Symbol('plot-viewer shell wrapper')

function findMatlab(shellPath: string | undefined, workdir: string): string | undefined {
  const canLaunch = (path: string) => {
    try {
      accessSync(path, constants.X_OK)
      return statSync(path).isFile() && realpathSync(path) !== realpathSync(matlabLauncher)
    } catch {
      return false
    }
  }

  const fromPath = shellPath?.split(delimiter)
    .map(directory => resolve(workdir, directory, 'matlab'))
    .find(canLaunch)
  if (fromPath || process.platform !== 'darwin') return fromPath

  // MATLAB installs an app bundle on macOS and may leave its CLI off PATH.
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

function injectEnv(spec: ShellExecSpec): ShellExecSpec {
  const policy = spec.sandboxPolicy
  if (!policy || !isPlotSessionId(policy.sessionId) || policy.mode === 'read-only') return spec

  let directory: string
  try {
    directory = sessionPlotDirectory(policy.sessionId, true)
  } catch (error) {
    console.error('[plot-viewer] Cannot prepare plot storage', error)
    return spec
  }
  // 给这个注入 bridge 需要的 env，一个，感觉不是很优雅，后续看看有没有别的方案
  const stataSearchPath = spec.env?.S_ADO ?? process.env.S_ADO
  const shellPath = spec.env?.PATH ?? process.env.PATH
  const matlab = process.platform === 'darwin' || process.platform === 'linux'
    ? findMatlab(shellPath, spec.workdir)
    : undefined
  return {
    ...spec,
    sandboxPolicy: policy.mode === 'workspace-write'
      ? {
          ...policy,
          additionalWritableRoots: [...new Set([...(policy.additionalWritableRoots ?? []), directory])]
        }
      : policy,
    env: {
      ...spec.env,

      PYTHONPATH: [
        helperPath,
        spec.env?.PYTHONPATH ?? process.env.PYTHONPATH
      ].filter(Boolean).join(delimiter),

      MPLBACKEND: 'module://plot_bridge.backend',
      MPLCONFIGDIR: mplConfigDir,
      R_PROFILE_USER: rProfilePath,
      DSH_ORIGINAL_R_PROFILE_USER: spec.env?.R_PROFILE_USER ?? process.env.R_PROFILE_USER ?? '',
      ...(process.platform !== 'win32' && {
        S_ADO: `"${stataAdoPath}";${stataSearchPath || defaultStataAdoPath}`,
        DSH_STATA_UTC_OFFSET: String(new Date().getTimezoneOffset())
      }),
      ...(matlab && {
        PATH: [matlabLauncherDir, shellPath].filter(value => value !== undefined).join(delimiter),
        DSH_MATLAB_EXECUTABLE: matlab
      }),
      DSH_PLOT_DIR: directory
    }
  }
}

export function setupRuntime(ctx: Context) {
  mkdirSync(mplConfigDir, { recursive: true })

  ctx.inject(['systemPrompt'], (child) => {
    child.effect(() => child.systemPrompt.section({
      name: 'dsh-plot-viewer:usage',
      order: 100,
      text: loadPrompt('en')
    }))
  })

  const shell = ctx.shell
  ctx.effect(() => {
    const originalExecute = shell.execute
    const owner = {}
    let active = true
    const patchedExecute: typeof shell.execute = spec => {
      return originalExecute.call(shell, active ? injectEnv(spec) : spec)
    }

    // Cordis wraps methods on access, so comparing function references cannot identify our wrapper.
    Object.defineProperty(patchedExecute, executeOwner, { value: owner })
    shell.execute = patchedExecute

    return () => {
      active = false
      if (Reflect.get(shell.execute, executeOwner) === owner) {
        shell.execute = originalExecute
      }
    }
  })
}
