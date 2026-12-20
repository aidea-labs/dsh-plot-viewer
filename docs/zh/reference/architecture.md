# 工作原理

本页帮助理解“为什么一段绘图代码会出现在右侧面板”，以及排查问题时应该检查哪一层。正常用户无需手动启动这些内部组件。

## 整体数据流

```text
DSH 会话执行 shell 命令
        ↓
插件为命令设置当前会话的图片目录和语言桥接
        ↓
Python / R / Stata / MATLAB 将 PNG 写入会话目录
        ↓
宿主读取历史图片，并监视该目录中的新文件
        ↓
前端通过 HTTP 加载历史，通过 SSE 接收新图
        ↓
当前会话的右侧绘图面板
```

## 1. DSH 插件加载

`cordis.patch.yml` 注册 `dsh-plot-viewer`，当前配置为空：

```yaml
- insert:
    - id: plot-viewer
      name: dsh-plot-viewer
      config: {}
```

宿主注册命令执行包装器和取图接口，浏览器注册右侧「绘图」标签。打开会话时，客户端按会话 ID 请求历史图片并订阅新图。

右侧栏的「绘图」入口卡片和顶部标签复用站点 Logo。打包时将 `docs/images/logo.svg` 嵌入前端产物。

因此插件没有独立的 `start` 命令，也不需要用户配置 HTTP 端口。

## 2. 运行时环境注入

插件包装 DSH 的 `shell.execute`，在命令执行前为不同语言准备桥接环境：

| 语言 | 主要机制 |
| --- | --- |
| Python | 将随包 `python/` 加入 `PYTHONPATH`，设置专用 Matplotlib backend 和可写的 `MPLCONFIGDIR` |
| R | 通过 `R_PROFILE_USER` 加载随包 profile，同时保留并尽量加载原用户 profile |
| Stata | 在非 Windows 环境扩展 `S_ADO`，安装图形钩子 |
| MATLAB | 在 macOS/Linux 找到真实程序后，将批处理包装器加入 `PATH` |

插件从 DSH shell 命令的执行策略拿到会话 ID，并通过 `DSH_PLOT_DIR` 把该会话的目录传给语言桥接代码。使用「工作区内修改」时，插件把这个目录加入该命令允许写入的位置。只读模式、缺少有效会话 ID 或存储目录准备失败时，命令按原样执行。

启用桥接时，插件会修改上表中的环境变量。它对该会话中符合条件的 shell 命令生效，即使该命令本身没有画图。

插件还会向 DSH system prompt 注册绘图指引。当前宿主始终调用 `loadPrompt('en')`，因此即使界面使用中文，这段指引仍为英文；它覆盖 Python、R 和 Stata，但不包含 MATLAB。智能体指引与 Viewer 自身的中英文界面本地化是两回事，也不会因此增加某个库的捕获支持。

插件卸载时会恢复被包装的 shell 执行函数。环境变量是内部实现，不是需要普通用户手动维护的配置界面。

## 3. 各语言生成 PNG

### Python

专用 Matplotlib backend 在 `FigureManager.show()` 时执行 `savefig(..., format="png")`。因此 Matplotlib 及其生态通常需要 `plt.show()`；仅创建 Figure 或在任意目录调用 `savefig()` 不会自动进入 Viewer。

Python 还会写入标题和时间戳元数据。标题可能来自总标题、单个子图标题；多子图无总标题时使用通用标题。

### R

R profile 使用图形设备和 task callback 记录、重放绘图结果，以 150 DPI 输出 PNG。Base R、ggplot2、lattice、patchwork 和 cowplot 共用这一思路，但依赖顶层语句结束后的检查，并非任意 R 进程都能捕获。

### Stata

Stata 适配器调用原有图形命名逻辑后导出 Graph 窗口内容，导出宽度为 1400 像素，并用内容校验避免重复发布。它依赖内部 `_gs_addgrname` 钩子，兼容性会受 Stata 版本和平台影响。

### MATLAB

包装器只拦截 `matlab -batch`，在原语句之后附加导出逻辑。批处理结束时，仍打开且包含内容的 Figure 以 150 DPI 导出；每张图独立处理，单张失败不阻止后续图片。

## 4. 图片目录与文件读取

每个会话的 PNG 保存在 `~/.dsh/plot-viewer/<sessionID>/`，或 DSH 宿主设置的 `$DSH_HOME/plot-viewer/<sessionID>/`。宿主扫描对应目录顶层的小写 `.png` 文件，读取标题和时间戳元数据，并将图片转成可随接口数据发送的 Base64 文本。文件名去掉 `.png` 后作为图片 ID；收到列表时，前端按 ID 合并去重。

## 5. 浏览器通信

| 接口 | 用途 |
| --- | --- |
| `/api/plot-viewer/<sessionID>/plots` | 从磁盘读取该会话的完整图片列表 |
| `/api/plot-viewer/<sessionID>/events` | 通过 SSE 推送该会话的新增、移除和恢复事件 |
| `DELETE /api/plot-viewer/<sessionID>/plots/<plotID>` | 关闭单张图 |
| `POST /api/plot-viewer/<sessionID>/plots/<plotID>/restore?ticket=…` | 撤销关闭 |

SSE 是浏览器接收服务端实时更新的一条连接。客户端等连接打开后再拉取历史。切走时保留连接和已加载的图片，10 分钟内切回可以继续使用；10 分钟未切回就关闭连接并释放图片缓存，仅在本次客户端运行期间保留已知图片 ID、待展示图片 ID 和选中图片 ID。再次返回时读取历史，识别期间生成的新图。绘图面板只在当前显示的会话中自动打开，包括当前会话生成新图和切回有待展示新图的会话两种情况。首次加载的既有历史图不会主动打开面板。

在面板中关闭图片时，宿主先把 PNG 移到会话目录下的 `.pending-deletion`，再通过 SSE 通知客户端移除缩略图。最近关闭的图片可在 5 秒内恢复到原位置，其余待删文件约 10 秒后清理。手动在磁盘上删 PNG 不会发送移除事件。历史列表目前一次性读取，没有分页。

## 6. 安全边界

HTTP/SSE 接口要求 DSH 使用 loopback 地址，将请求 `Host` 头与 DSH 配置的 origin 主机和端口进行比较，并校验 DSH 连接凭据；它不会另外检查 `Origin` 请求头。它不是面向公网独立部署的图片服务。

每个请求按路径里的会话 ID 选择目录。接口复用 DSH 的连接校验；磁盘文件的访问权限由操作系统管理。详见[图片存储与隐私](../guide/storage.md)。

## 源码入口

| 关注点 | 路径 |
| --- | --- |
| 宿主插件装配 | `src/index.ts` |
| 运行时环境 | `src/host/runtime.ts` |
| 会话存储 | `src/host/storage.ts` |
| 图片监视 | `src/host/watcher.ts` |
| HTTP/SSE | `src/host/server.ts` |
| 前端接入与状态 | `src/client/index.ts`、`src/client/store.ts` |
| 查看器 UI | `src/client/PlotViewer.tsx` |
| 语言桥接 | `python/`、`r/`、`stata/`、`matlab/` |
