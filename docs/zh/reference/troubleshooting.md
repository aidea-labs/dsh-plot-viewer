# 故障排查

建议按“插件是否加载 → 代码是否执行 → 是否生成 PNG → 前端是否收到”的顺序定位，避免一开始就调整所有环境。

## 快速检查清单

1. DSH 插件页面中 `dsh-plot-viewer` 已安装并启用。
2. 在 DSH 会话中选择 **工作区内修改** 并运行绘图代码。**只读**模式下，插件不会捕获新图。
3. Python 使用 `plt.show()`；R 图形对象显式 `print()`。
4. 右侧存在“Plots / 绘图”标签。
5. 最小 Matplotlib 示例能够运行，且没有 Python 异常。
6. DSH 使用 loopback 地址访问，未经过不兼容的反向代理。

## 没有“绘图”标签或面板

可能原因：

- 插件未安装、未启用或加载失败；
- DSH 版本与插件所需右侧栏接口不兼容；
- 客户端资源未更新或界面状态异常。

处理步骤：

1. 在插件页面确认包名确实是 `dsh-plot-viewer`。
2. 重载窗口或重启 DSH。
3. 如果是源码开发，重新执行 `npm run build`，因为 `npm run dev` 不会重新打包浏览器客户端。
4. 检查 DSH 启动日志中的插件加载错误。

## Python 图片没有出现

### 只创建了 Figure，没有 show

```python
import matplotlib.pyplot as plt

plt.plot([1, 2, 3], [2, 4, 3])
plt.show()  # 必需的核心捕获触发点
```

只在工作目录调用 `plt.savefig("plot.png")` 不会自动让 Viewer 发现图片。

### DSH 使用的 Python 没有 Matplotlib

让 DSH 执行：

```python
import sys
print(sys.executable)
```

先将 DSH 输出的路径与 `npx dsh-plot-viewer doctor` 的 `Python` 行对照，再把缺少的依赖装到 DSH 实际使用的环境。

### 代码运行失败或被工具沙箱中断

先让智能体只运行最小示例并显示完整异常。绘图库导入失败、数据文件不存在、无显示服务器、权限不足或命令超时，都会发生在插件捕获之前。

### Matplotlib 配置目录权限问题

插件会把 `MPLCONFIGDIR` 设置到临时目录 `dsh-matplotlib`。若仍出现权限错误，请检查 DSH 进程的操作系统临时目录是否可写，以及安全软件是否限制写入。

## R 图片没有出现

如果 `doctor` 显示 ggplot2 为 `Not installed`，请在 DSH 会话实际使用的 R 里运行 `R.home()` 和 `.libPaths()`，核对 R 安装位置和包搜索路径。可运行 `packageVersion("ggplot2")` 确认该环境能否找到 ggplot2。


- 对 ggplot2、lattice、patchwork、cowplot 对象显式调用 `print(p)`。
- 确认代码作为顶层语句运行；当前捕获依赖 R task callback 和图形 hook。
- 检查原 `.Rprofile` 是否抛错。插件会尝试保留并加载原用户 profile，因此原有启动脚本问题也可能影响会话。
- 用最简单的 `plot(1:10)` 验证 Base R，再逐步增加包和组合图。

## Stata 图片没有出现

先看 `doctor` 的 `Stata` 行，确认当前终端能找到哪个可执行文件。


- 确认命令会打开 Graph 窗口，且 Stata 图形功能处于开启状态。
- 先用 `sysuse auto, clear` 和 `scatter price mpg` 测试。
- 当前适配器主要面向 macOS/Linux，并依赖 Stata 内部 `_gs_addgrname` 钩子；不同 Stata 版本可能存在兼容性差异。
- 推荐检查 Stata-MCP CLI 工作流是否正常运行，但 Stata-MCP 本身不由 `doctor` 检查。

## MATLAB 图片没有出现

先看 `doctor` 的 `MATLAB` 行，确认当前终端能找到哪个可执行文件。


- 使用 macOS/Linux 上的 `matlab -batch`，不要以交互式会话或 `-r` 方式代替。
- 确保 Figure 到 batch 结束时仍打开且包含图形内容。
- 确认 DSH 能找到 MATLAB，并通过插件注入的 PATH 包装器调用；直接调用真实二进制会绕过捕获。在 macOS 上，即使 `matlab` 不在 `PATH`，宿主也能查找标准的 `/Applications/MATLAB_Ryyyy[ab].app` 安装；该回退不会搜索其他位置。
- 注意图片是在 **batch 结束时**发布，不是每条绘图语句实时出现。

## Plotly、Altair、Bokeh 或 HTML 图表问题

这些库的原生交互不会保留在 Viewer 中。当前没有 Plotly/Altair/Bokeh 专用 Python 适配器，只把 PNG 保存到普通项目目录也不会自动显示。

请使用[示例库](../guide/examples.md)中的静态预览工作流：导出到明确路径，用 Matplotlib 读取 PNG，再调用 `plt.show()`。这条路径使用受支持的核心桥接，不需要访问插件内部捕获目录。如果导出本身就失败，应先排查渲染器依赖，再排查 Viewer。

同时检查对应渲染依赖：

| 库 | 常见依赖 |
| --- | --- |
| Plotly | Kaleido |
| Altair | vl-convert |
| Bokeh | Selenium、浏览器及驱动 |
| Graphviz | `dot` 可执行文件 |
| PyVista | 离屏渲染和图形系统支持 |

pyecharts 和 Folium 的 HTML 输出不会显示。若只需静态结果，可考虑将图片读入 Matplotlib 后用 `imshow()` 和 `plt.show()`。

## 中文、负号或特殊字符显示异常

这是字体和绘图库配置问题，通常不是图片传输问题。

- 确认当前操作系统安装了实际使用的中文字体；
- 在 Matplotlib/R/MATLAB 中选择存在的字体族；
- Matplotlib 可设置 `axes.unicode_minus = False` 处理部分负号缺字问题；
- 查看日志中的 `findfont`、missing glyph 等警告；
- 不要直接复制其他操作系统的字体名称并假定可用。

## 面板有历史图，但没有本次新图

面板可能显示当前会话之前保存的图片。先确认智能体本次运行的命令完成了，再看相应会话目录是否有新 PNG。目录位置见[图片存储与隐私](../guide/storage.md)。

手动覆盖同名 PNG 时，已经加载的条目可能继续显示旧图。每次导出使用新的文件名。

## 图片加载慢或占用较多内存

查看器会加载当前会话的完整图片列表，并在面板里保留图片数据。单个会话里的高分辨率图片越多，加载就越慢。可以先用一张尺寸较小的图确认能否正常显示。

## 图片请求返回 401、403 或 503

如果面板为空或只显示旧图，请在开发者控制台或 DSH 日志中查看图片请求的状态码。

- **401**：DSH 未接受当前连接凭据。请从 DSH 提供的地址重新打开会话。
- **403**：先在运行 DSH 的电脑上用 DSH 提供的本机地址访问。外部域名或反向代理可能导致请求的主机名或端口与 DSH 配置不一致。
- **503（`Authentication unavailable`）**：插件无法验证连接。使用 DSH 0.3 时，请确认插件已更新至 1.4.0 或更高版本。若仍报错，请记录 DSH 和插件版本。

不要为了测试而关闭安全检查或将接口直接暴露到公网。优先在本机通过 DSH 提供的地址访问。

## 提交 Issue 前收集这些信息

- 操作系统、DSH 版本和插件版本；
- Python/R/Stata/MATLAB 版本与实际解释器路径；
- 绘图库及可选渲染器版本；
- 最小可复现代码和完整错误文本；
- `npx dsh-plot-viewer doctor` 的输出（绘图环境问题）；
- 图片是否写入捕获目录，区分“没有生成”和“生成但未显示”；
- 是否使用远程环境、容器、代理或特殊沙箱。

提交到 [GitHub Issues](https://github.com/aidea-labs/dsh-plot-viewer/issues) 前，请移除敏感数据、令牌、私人路径和截图中的隐私内容。
