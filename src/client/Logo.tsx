// Copyright (C) 2026 - Present Song Tan, Inc. All Rights Reserved
//
// @Author : Song Tan
// @Email  : sepinetam@gmail.com
//
// @Project: dsh-plot-viewer
// @File   : client/Logo.tsx

// esbuild 在打包时读取站点 logo，并把图片数据放进前端包。
import logo from '../../docs/images/logo.svg'

// 右侧栏引导卡片和顶部标签共用同一个图标，各自传入对应尺寸。
export function LogoIcon({ size = 24, className }: { size?: number | string; className?: string }) {
  return (
    <img
      src={logo}
      alt=""
      width={size}
      height={size}
      className={className}
    />
  )
}
