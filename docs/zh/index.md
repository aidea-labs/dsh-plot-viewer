# DSH Plot Viewer

**DSH Plot Viewer** 是一个面向 DeepSeek Harness（DSH）的绘图查看插件。它会在智能体运行 Python、R、Stata 或 MATLAB 绘图代码时捕获生成的图片，并在对话旁的独立面板中展示，让“提出需求—运行代码—检查图表—继续修改”保持在一个工作流中。

![DSH Plot Viewer 在对话旁显示图表](../images/261204-example-of-usage.png)

## 三分钟开始

1. 在 DSH 的“插件”页面添加并安装 `dsh-plot-viewer`。
2. 新建会话，让智能体使用 Matplotlib 或 ggplot2 画一张图。
3. 打开右侧“绘图”面板，查看、缩放或下载图片。

详细步骤见[安装](getting-started/installation.md)与[快速上手](getting-started/quickstart.md)。如果已经写好绘图代码，也可以直接参考[示例库](guide/examples.md)。

## 能做什么

- **自动捕获图表**：无需在每张图后手动编写导出代码；常见绘图调用会转换为 PNG。
- **集中浏览结果**：通过缩略图切换已经捕获的图片，自动显示新图。
- **检查细节**：支持缩小、放大、适应窗口、原始尺寸和滚动查看。
- **保存图片**：将当前图片下载为 PNG，用于报告、论文或进一步处理。
- **适配 DSH 界面**：查看器文案会跟随 DSH 的语言设置。

## 支持的语言

| 语言 | 主要支持方式 |
| --- | --- |
| Python | Matplotlib，以及通过 Matplotlib 显示或导出为静态图片的常见库 |
| R | Base R、ggplot2、lattice、patchwork、cowplot 和部分 Plotly 图 |
| Stata | 会打开 Graph 窗口的绘图命令 |
| MATLAB | `matlab -batch` 结束时仍打开的 Figure |

完整的库清单、额外依赖和限制见[支持的语言与绘图库](guide/supported-libraries.md)。

## 当前边界

DSH Plot Viewer 目前以**静态 PNG 图片**为核心，不是通用可视化应用运行时。HTML 图表、交互式地图和 WebGL 场景不会以原生交互形式嵌入；部分库可以先渲染成 PNG 再显示。历史图片删除、会话间图片隔离和交互式图表支持仍在规划中，详见[路线图](project/roadmap.md)。

不同会话目前可能看到共享的图片历史，临时目录中的旧图也可能在重启后重新出现。需要保留、清理或处理敏感图表时，请直接查看[图片存储与隐私](guide/storage.md)。

## 获取帮助

- 图片没有出现：查看[故障排查](reference/troubleshooting.md)。
- 想初步检查 PATH 中的 Python 与 Matplotlib：查看 [CLI 与环境诊断](reference/cli.md)。
- 想参与开发：阅读[贡献指南](development/contributing.md)。
- 发现了问题：前往 [GitHub Issues](https://github.com/aidea-labs/dsh-plot-viewer/issues)。

本项目基于 [MIT License](https://github.com/aidea-labs/dsh-plot-viewer/blob/main/LICENSE) 开源。
