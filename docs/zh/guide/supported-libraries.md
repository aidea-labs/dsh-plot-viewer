# 支持的语言与绘图库

DSH Plot Viewer 支持多种绘图后端，但不同库的捕获路径并不相同。有些直接生成 Matplotlib 图，有些需要先导出静态 PNG，再交给查看器。下表反映当前项目文档和实现支持的范围。

## 自动捕获与平台边界

| 语言 | 自动捕获路径 | 平台与运行时边界 |
| --- | --- | --- |
| Python | Matplotlib 的 show 阶段，通常由 `plt.show()` 触发 | 取决于 DSH 实际使用的 Python 与 Matplotlib 环境 |
| R | 顶层绘图语句结束后的图形 hook 与 callback | 取决于 R 环境和已有 `.Rprofile`；图形对象建议显式 `print()` |
| Stata | 通过 `_gs_addgrname` 导出已打开的 Graph 窗口 | 当前适配器只在非 Windows 系统注入，主要面向 macOS/Linux |
| MATLAB | `matlab -batch` 结束时导出仍打开的 Figure | macOS/Linux；交互式 MATLAB 和 `-r` 不属于该捕获路径 |

这张表说明的是捕获路径，不代表所有语言或库版本都经过测试。需要修改代码或排查兼容性时，再查看对应语言的详细说明。

## Python

| 库 | 状态 | 推荐显示方式 | 额外依赖或说明 |
| --- | --- | --- | --- |
| Matplotlib | 支持 | `plt.show()` | 核心后端 |
| seaborn | 支持 | 绘图后调用 `plt.show()` | 已验证 `lineplot()`、`scatterplot()`、`regplot()`、`violinplot()` |
| pandas | 支持 | `DataFrame.plot()` / `Series.plot()` 后调用 `plt.show()` | 使用 Matplotlib 后端 |
| plotnine | 支持 | `ggplot.show()` | 不要只创建对象而不显示 |
| networkx | 支持 | `draw_networkx_nodes()` / `draw_networkx_edges()` 后调用 `plt.show()` | 静态网络图 |
| GeoPandas | 支持 | `GeoDataFrame.plot()` 后调用 `plt.show()` | 静态地图 |
| Graphviz | 支持 | `Digraph.pipe(format="png")` 后用 `imshow()` 和 `plt.show()` | 需要 Graphviz `dot` 可执行文件 |
| PyVista | 支持 | 离屏渲染、`Plotter.screenshot()`，再通过 Matplotlib 显示 | 需要可用的离屏渲染环境 |
| Plotly | 支持静态导出工作流 | 用 `write_image()` 导出，再通过 Matplotlib 的 `imshow()` 和 `plt.show()` 显示 PNG | 需要 Kaleido 和 Matplotlib；当前没有专用 Plotly 适配器 |
| Altair | 支持静态导出工作流 | 用 `Chart.save()` 导出，再通过 Matplotlib 显示 PNG | 需要 `vl-convert` 和 Matplotlib；当前没有专用 Altair 适配器 |
| Bokeh | 支持静态导出工作流 | 用 `export_png()` 导出，再通过 Matplotlib 显示 PNG | 需要 Selenium、可用浏览器驱动和 Matplotlib；当前没有专用 Bokeh 适配器 |
| pyecharts | 暂不支持 | — | HTML 导出会被查看器跳过 |
| Folium | 暂不支持 | — | HTML 地图导出会被查看器跳过 |
| Mayavi | 尚未验证可用 | — | macOS 测试环境中离屏渲染超时 |

### “支持”不等于“自动支持所有 API”

Matplotlib 生态的库通常共享 `plt.show()` 捕获链路，覆盖面较广。Plotly、Altair、Bokeh 等以 HTML/JavaScript 为主的库则可以先导出静态 PNG；缩放、悬停提示、筛选和动画不会带进 PNG。

当前 Python 专用桥接器只有 Matplotlib backend。只把 Plotly、Altair 或 Bokeh 图片保存到项目工作目录，并不会自动显示。推荐的公开工作流是：导出到你明确指定的路径，用 Matplotlib 读取该 PNG，再调用 `plt.show()`。这样可以通过核心桥接链路发送静态预览，无需使用插件内部捕获目录或环境变量。具体写法见 [Plotly 示例](examples.md)。

如果某个库未列出，优先尝试它是否提供 Matplotlib 后端或 PNG 导出。仍无法显示时，可以把它作为新后端需求提交到 GitHub，而不要假定所有 Python 可视化库都会自动工作。

## R

| 库或方式 | 状态 | 推荐写法 |
| --- | --- | --- |
| Base R graphics | 支持 | `plot(...)` 等绘图调用 |
| ggplot2 | 支持 | `print(p)` |
| lattice | 支持 | `print(xyplot(...))` |
| patchwork | 支持 | `print(wrap_plots(...))` |
| cowplot | 支持 | `print(plot_grid(...))` |
| Plotly | 支持静态导出 | 通过 `plotly_json()` 转为 JSON，用 Python Plotly 与 Kaleido 渲染 PNG，再通过 Matplotlib 显示 |

R 脚本运行时，显式 `print()` ggplot2、lattice、patchwork 或 cowplot 对象通常更可靠。

## Stata

支持会打开 Stata **Graph 窗口**的绘图命令，例如：

```stata
sysuse auto, clear
scatter price mpg
```

推荐与 [Stata-MCP](https://github.com/SepineTam/mcp-for-stata) 的 CLI 模式配合使用。插件通过 Stata 图形相关钩子导出图片，因此仅生成文本结果、没有打开 Graph 窗口的命令不属于图表捕获范围；Stata 的图形设置也需要保持开启。

当前实现依赖 Stata 内部 `_gs_addgrname` 钩子，并只在非 Windows 环境注入相关配置，主要面向 macOS/Linux。ado 文件声明了 `version 15`，并在发布完整 PNG 时使用 Unix 的 `/bin/mv` 工具。这些属于实现要求，不代表 Stata 15 或之后的所有版本都经过验证。不同 Stata 版本的内部行为可能变化，应使用实际安装版本测试兼容性。

## MATLAB

支持 macOS/Linux 上的 `matlab -batch` 工作流。批处理结束时仍然打开、包含图形内容的 Figure 会导出为 PNG：

```bash
matlab -batch "x = 0:0.1:10; plot(x, sin(x));"
```

在 macOS 上，如果 `PATH` 中找不到 `matlab`，宿主还会查找 `/Applications/MATLAB_Ryyyy[ab].app/bin/matlab` 并选择匹配的可执行文件。这个回退不适用于其他平台或非标准安装位置。

已经关闭或没有图形内容的 Figure 不会在结束时导出。交互式 MATLAB、使用 `-r` 启动或绕过包装器直接调用真实 MATLAB 二进制，都不属于当前自动捕获路径。

## 通用限制

- 查看器只扫描捕获目录顶层的**小写 `.png` 文件**，不支持 `.PNG`、JPEG、SVG、PDF、GIF、WebP 或 HTML，也不递归扫描子目录。

- 查看器面向静态图片，不支持直接嵌入任意 HTML 或 JavaScript 图表。
- 图片捕获依赖 DSH 注入的运行环境；在插件之外的普通终端运行代码不会自动进入查看器。
- 需要额外渲染器的库，除了安装 Python/R 包，还可能需要浏览器、Graphviz、Kaleido、Selenium 或图形系统库。
- 无显示器的 Linux 环境可能需要离屏渲染、虚拟显示或额外的 OpenGL 配置。
- 中文字体、负号和特殊字符由语言环境及其字体配置决定，插件不会自动安装字体。

可复制运行的完整代码见[示例库](examples.md)。出现问题时，先退回到最简单的 Matplotlib 或 ggplot2 示例，以区分插件问题和特定库的渲染问题。
