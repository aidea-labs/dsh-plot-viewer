# CLI 与环境诊断

`dsh-plot-viewer` npm 包附带一个很小的命令行工具。正常使用时插件由 DSH 自动加载，CLI 主要用于查看版本和诊断 Python 环境。通过 `npx` 或本地安装运行当前 CLI，需要 Node.js 20 或更新版本。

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
| `doctor` | 检查首个可运行 Python 及 Matplotlib |
| `doctor --help` | 输出 doctor 帮助 |

当前没有 `start`、`config`、`set`、`clean`、`clear` 子命令，也没有 `--output`、`--port` 或 `--format` 选项。绘图服务由 DSH 插件系统管理。

## doctor 检查什么

诊断器按顺序尝试：

```text
python3 -c <内置探针>
python  -c <内置探针>
```

只有 `python3` 不存在或不可执行时，才继续尝试 `python`。找到第一个能够运行探针的解释器后就停止，不会枚举所有虚拟环境。

典型输出形式：

```text
Python: /path/to/python3
Matplotlib: 3.x.x
```

如果 Matplotlib 不存在，版本位置会显示：

```text
Matplotlib: Not installed
```

探针通过 `importlib.metadata.version("matplotlib")` 读取包发行元数据，**不会**导入 Matplotlib、加载绘图 backend 或渲染测试图。因此，损坏或不兼容的安装也可能显示版本号。请把该输出视为包元数据，并使用最小 Matplotlib 示例验证真实捕获。

## 如何解读结果

### 找到了 Python，但不是 DSH 使用的那个

`doctor` 只报告 PATH 中首个可运行解释器。它无法证明 DSH 会话使用同一个 Python，也不会比较 `python3` 和 `python` 两个环境。

解决方法是在 DSH 中让智能体输出实际解释器路径：

```python
import sys
print(sys.executable)
```

再把绘图依赖安装到该环境。

### 显示 Matplotlib: Not installed

在当前 DSH 使用的 Python 环境安装 Matplotlib。例如使用 uv：

```bash
uv pip install --python /path/to/python matplotlib
```

注意：当前探针在 Matplotlib 缺失时仍可能正常退出，因此 **doctor 返回成功不代表 Matplotlib 已安装**，必须阅读文本输出。

### doctor 失败

如果找不到可运行 Python，或探针执行失败，命令会以非零状态退出。请检查 Python 安装、PATH、执行权限以及解释器是否能正常运行 `python3 -c "print('ok')"`。

### doctor 成功但 Viewer 仍没有图片

doctor 不检查完整插件链路。继续检查：

1. 绘图是否由 DSH 会话执行；
2. 代码是否调用 `plt.show()`；
3. 右侧“绘图”面板是否存在；
4. 临时捕获目录是否生成 PNG；
5. DSH 是否通过非 loopback 地址或反向代理访问。

## doctor 不检查什么

当前版本不检查：

- DSH 或插件是否正确安装、版本是否兼容；
- R、Stata、MATLAB；
- seaborn、plotnine、GeoPandas 等扩展库；
- Kaleido、vl-convert、Selenium、Graphviz、浏览器驱动；
- 临时目录权限、图片 watcher、HTTP/SSE 接口；
- 中文字体和离屏图形环境。

因此它适合作为 Python 基础排查的第一步，而不是完整的“全环境体检”。

## DSH 开发命令与插件 CLI 的区别

贡献指南中的：

```bash
dsh web --patch "$PWD/cordis.patch.yml"
```

是 **DSH 宿主命令**，用于本地加载补丁；不是 `dsh-plot-viewer` 子命令。普通用户从插件市场安装后不需要执行它。
