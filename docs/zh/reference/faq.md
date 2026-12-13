# 常见问题

## DSH Plot Viewer 是独立看图软件吗？

不是。它是 DSH 插件，依赖 DSH 的 shell、Web Server、连接和右侧栏接口。图片捕获发生在 DSH 会话执行命令时，查看器位于对话旁。

## 安装后需要运行 `dsh-plot-viewer start` 吗？

不需要，也没有这个子命令。DSH 会自动加载插件。CLI 当前只提供版本、帮助和 `doctor`。

## 为什么普通终端运行 `python plot.py` 后没有图片？

普通终端没有经过插件对 DSH `shell.execute` 注入的运行时环境。请让 DSH 会话中的智能体执行代码。

## Matplotlib 代码还需要 `plt.show()` 吗？

需要。当前 Python 核心桥接器在 show 阶段保存 PNG。只创建 Figure、返回 Figure 对象，或把 PNG 保存到任意工作目录，都不会自动进入 Viewer。

## ggplot2 为什么建议 `print(p)`？

脚本和非交互环境中，创建 ggplot 对象不保证触发插件依赖的顶层绘图行为。显式 `print(p)` 是最清晰的显示方式，同样适用于 lattice、patchwork 和 cowplot 对象。

## 支持 JPEG、SVG、PDF 或 HTML 吗？

Viewer 当前只消费捕获目录顶层的小写 `.png` 文件。其他格式即使成功写入磁盘，也不会自动显示。论文需要 PDF/SVG 时，可以在绘图代码中额外导出一份到项目目录，同时使用 Viewer 检查 PNG 预览。

## 支持 Plotly 交互吗？

不支持原生交互。Plotly、Altair、Bokeh 等只能通过静态 PNG 工作流呈现，悬停、筛选、动态缩放和动画会丢失。当前这些库也没有类似 Matplotlib 的专用 Python 自动捕获适配器。不需要使用插件内部目录的导出与显示写法见[静态 PNG 示例](../guide/examples.md)。

## 可以把图片输出目录改到项目里吗？

可以在绘图代码里额外保存一份到项目目录。查看器的捕获目录由插件按会话管理，目前没有公开设置或 `--output` 参数。

## 重启 DSH 后还能看到原来的图吗？

可以。打开原会话，查看器会重新加载还在磁盘上的 PNG。

## 如何删除历史图片？

在绘图面板中把鼠标移到缩略图上，点击 `×`。误删时可以在 5 秒内点击「撤销」。批量清理和磁盘文件说明见[图片存储与隐私](../guide/storage.md)。

## 不同会话能看到各自的图片吗？

可以。打开哪个会话，右侧面板就显示哪个会话的绘图历史。

## 插件会把图片上传到第三方吗？

插件通过 DSH 的本地接口读取图表，PNG 保存在本机。

## 为什么远程或通过代理访问会返回 403？

服务端要求 loopback 绑定、请求 `Host` 头与 DSH 配置的 origin 主机和端口一致，以及有效 DSH 凭据；不会另外检查 `Origin` 请求头。它不是面向公网的图片服务。优先通过本机 DSH 地址访问，不要为了绕过限制暴露接口。

## `doctor` 成功是否表示所有功能正常？

不是。它只查找首个可运行 Python 并报告 Matplotlib 版本，不检查 DSH、R、Stata、MATLAB、扩展绘图库、渲染器或网络链路。Matplotlib 显示 `Not installed` 时命令也可能正常退出，所以必须读输出。

## 有用户配置项吗？

当前 `cordis.patch.yml` 的 `config` 为空，没有公开的用户配置 schema。源码中的 `DSH_PLOT_DIR`、`MPLBACKEND`、`R_PROFILE_USER` 等属于内部桥接机制，不建议当作稳定配置接口。

## 查看器支持暗色模式吗？

当前查看器样式明确使用浅色配色，并未完整适配 DSH 暗色主题。文档站本身的明暗模式与插件 UI 是两套独立功能。

## 如何修改一张已生成的图？

在 DSH 对话中描述修改，让智能体改代码并重新生成。Viewer 当前不是图像编辑器，也不能把图片直接插回模型上下文；每次修改通常会作为新图片出现。

## 在哪里报告问题或建议新后端？

使用 [GitHub Issues](https://github.com/aidea-labs/dsh-plot-viewer/issues)。附上环境、最小复现代码和实际错误，并先移除敏感内容。参与代码或文档修改见[贡献指南](../development/contributing.md)。
