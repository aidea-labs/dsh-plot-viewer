# 更新日志

本页整理主要版本变化。权威提交链接和后续版本以仓库根目录的 [CHANGELOG.md](https://github.com/aidea-labs/dsh-plot-viewer/blob/main/CHANGELOG.md) 与 [GitHub Releases](https://github.com/aidea-labs/dsh-plot-viewer/releases) 为准。

## 1.1.1

发布日期：2026-12-04

### 修复

- 更新 DSH 包元数据与 bundle patch，完善插件作为可安装 bundle 的注册方式。

## 1.1.0

发布日期：2026-12-04

### 新功能

- 增加图片元数据支持。
- 将 `dsh-plot-viewer` 注册为可安装 bundle。
- 增加图片缩略图和缩放控制。
- 查看器文案跟随 DSH 语言设置。

### 修复

- 将 `MPLCONFIGDIR` 指向沙箱可写的临时目录，减少 Matplotlib 配置目录权限问题。
- 恢复 DSH Desktop 中的图片显示。

## 1.0.0

发布日期：2026-12-02

首个公开版本包含：

- DSH 客户端绘图面板和入口；
- 图片下载；
- 图片服务端与目录监视；
- Python Matplotlib 捕获后端；
- 运行时环境变量注入；
- 绘图结果在 DSH 中展示的基础链路。

完整变更记录：

- [1.1.1](https://github.com/aidea-labs/dsh-plot-viewer/compare/v1.1.0...v1.1.1)
- [1.1.0](https://github.com/aidea-labs/dsh-plot-viewer/compare/v1.0.0...v1.1.0)
