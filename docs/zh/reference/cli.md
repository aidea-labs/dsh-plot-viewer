# CLI 与环境诊断

`dsh-plot-viewer` npm 包附带一个很小的命令行工具。正常使用时插件由 DSH 自动加载，CLI 主要用于查看版本和检查绘图环境。通过 `npx` 或本地安装运行当前 CLI，需要 Node.js 20 或更新版本。

## 命令总览

如果命令没有直接位于 PATH，可以通过 `npx` 调用：

```bash
npx dsh-plot-viewer --help
npx dsh-plot-viewer --version
npx dsh-plot-viewer doctor
```

本地包或全局安装后，也可以直接运行：

```bash
dsh-plot-viewer --help
dsh-plot-viewer -v
dsh-plot-viewer doctor
```

| 命令 | 说明 |
| --- | --- |
| `dsh-plot-viewer` | 输出帮助 |
| `-h`, `--help` | 输出帮助 |
| `-v`, `--version` | 输出插件包版本 |
| `doctor` | 检查当前终端的绘图环境 |
| `doctor --help` | 输出 doctor 帮助 |

当前没有 `start`、`config`、`set`、`clean`、`clear` 子命令，也没有 `--output`、`--port` 或 `--format` 选项。绘图服务由 DSH 插件系统管理。

## doctor 检查什么

`doctor` 从当前终端检查绘图环境。下面是一份示例。

```text
Plot Viewer - Doctor
====================

Python        /path/to/python3
  Matplotlib  3.9.4
  seaborn     Not installed
  pandas      2.3.3
R             /path/to/Rscript
  ggplot2     4.0.4
Stata         Not found
MATLAB        Not found

Checked from the current shell.
```

| 环境 | 检查内容 |
| --- | --- |
| Python | 先试 `python3`，探测失败再试 `python`。报告首个成功的解释器路径，以及 Matplotlib、seaborn、pandas 的安装版本。 |
| R | 优先找 `Rscript`，其次是 `R`。报告找到的路径和该环境中的 ggplot2 版本。 |
| Stata | 报告在 `PATH` 中找到的命令路径。 |
| MATLAB | 报告命令路径。macOS 上还会查找 `/Applications` 下的标准 MATLAB 安装。 |

## 如何解读结果

- `Not found` 表示未找到对应的命令。
- `Not installed` 表示当前检查的环境里缺少这个包。Python 或 R 未找到时，对应的包版本行会省略。
- `Check failed` 表示版本检查未能完成。查看工具输出，并确认相应解释器能正常运行。
- 如果 Python 探测失败，而且也找不到 R、Stata 或 MATLAB 的可执行文件，命令会返回状态码 1。即使命令正常退出，也请逐行看结果。

如果 DSH 用的是另一个 Python 或 R 环境，请在 DSH 会话里确认实际路径，再为那个环境安装缺少的包。排查命令见[故障排查](troubleshooting.md)。

`doctor` 读取 Python 和 R 的包版本，只定位 Stata 和 MATLAB 的可执行文件。要验证插件能捕获并显示图片，请在 DSH 会话中运行[快速开始](../getting-started/quickstart.md)里的最小绘图示例。
