# 工作原理

本页帮助理解“为什么一段绘图代码会出现在右侧面板”，以及排查问题时应该检查哪一层。正常用户无需手动启动这些内部组件。

## 整体数据流

```text
DSH Agent 执行 shell 命令
        │
        ▼
宿主插件注入语言运行时环境
        │
        ▼
Python / R / Stata / MATLAB 捕获并发布 PNG
        │
        ▼
操作系统临时目录 / dsh-plots
        │
        ▼
目录扫描与 fs.watch 监视
        │
        ▼
读取 PNG、提取元数据、转为 Base64
        │
        ▼
PlotService（宿主内存）
        │
        ├── HTTP：初始图片列表
        └── SSE：新图片事件
        │
        ▼
浏览器 PlotStore → 右侧 PlotViewer
```

## 1. DSH 插件加载

`cordis.patch.yml` 注册 `dsh-plot-viewer`，当前配置为空：

```yaml
- insert:
    - id: plot-viewer
      name: dsh-plot-viewer
      config: {}
```

宿主端依次安装运行时环境注入、图片服务、HTTP/SSE 接口和目录监视器。浏览器端注册右侧“Plots / 绘图”标签，并请求图片数据。

因此插件没有独立的 `start` 命令，也不需要用户配置 HTTP 端口。

## 2. 运行时环境注入

插件包装 DSH 的 `shell.execute`，在命令执行前为不同语言准备桥接环境：

| 语言 | 主要机制 |
| --- | --- |
| Python | 将随包 `python/` 加入 `PYTHONPATH`，设置专用 Matplotlib backend 和可写的 `MPLCONFIGDIR` |
| R | 通过 `R_PROFILE_USER` 加载随包 profile，同时保留并尽量加载原用户 profile |
| Stata | 在非 Windows 环境扩展 `S_ADO`，安装图形钩子 |
| MATLAB | 在 macOS/Linux 找到真实程序后，将批处理包装器加入 `PATH` |

!!! warning "注入会作用于每条被包装的 shell 命令"
    包装器不会先判断命令是否与绘图有关。每次执行都会收到桥接环境：`MPLBACKEND` 和 `MPLCONFIGDIR` 会被替换，`R_PROFILE_USER` 会指向随包 profile，`PYTHONPATH` 和非 Windows 下的 `S_ADO` 会被扩展，找到 MATLAB 时还可能把包装器目录加到 `PATH` 前部。当前没有按命令启用的机制。原 R profile 会单独保留并尽量加载，但自定义 Matplotlib backend 不会保留。因此，与绘图无关的命令也可能受影响，尤其是依赖自身 backend 或启动配置的命令。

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

## 4. 目录监视与图片服务

宿主启动时先扫描已有文件，再使用 `fs.watch` 发现新文件。当前只处理：

- `dsh-plots` 顶层文件；
- 小写 `.png` 扩展名；
- 尚未按文件名处理过的图片。

每张图片会完整读入内存，转为 Base64，并以文件名作为 ID。服务按 ID 排序，没有数量上限或分页。

## 5. 浏览器通信

| 接口 | 用途 |
| --- | --- |
| `/api/plot-viewer/plots` | 获取包含 Base64 数据的完整图片列表 |
| `/api/plot-viewer/events` | 通过 Server-Sent Events 接收新图片 |

SSE 事件名为 `plot`，并定期发送 heartbeat。EventSource 重连后，客户端会重新拉取完整列表；收到新图时加入 store 并选中新图。

这个设计简单直接，但图片很多或很大时，会增加宿主内存、浏览器内存和传输成本。图片文件被外部删除后，已加载到内存的数据也不会自动同步删除。

## 6. 安全边界

HTTP/SSE 接口要求 DSH 使用 loopback 地址，将请求 `Host` 头与 DSH 配置的 origin 主机和端口进行比较，并校验 DSH 连接凭据；它不会另外检查 `Origin` 请求头。它不是面向公网独立部署的图片服务。

当前图片目录和内存列表没有 Session 维度，所以不同会话之间没有图片隔离。更多影响见[图片存储与隐私](../guide/storage.md)。

## 源码入口

| 关注点 | 路径 |
| --- | --- |
| 宿主插件装配 | `src/index.ts` |
| 运行时环境 | `src/host/runtime.ts` |
| 图片监视 | `src/host/watcher.ts` |
| HTTP/SSE | `src/host/server.ts` |
| 前端接入与状态 | `src/client/index.ts`、`src/client/store.ts` |
| 查看器 UI | `src/client/PlotViewer.tsx` |
| 语言桥接 | `python/`、`r/`、`stata/`、`matlab/` |
