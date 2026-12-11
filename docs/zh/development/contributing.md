# 贡献指南

欢迎通过 Issue、文档改进、缺陷修复和新后端支持参与 DSH Plot Viewer。本页介绍本地开发流程；提交前请同时阅读仓库根目录的 `CONTRIBUTING.md`。

## 准备环境

需要：

- Git；
- Node.js 20 或更新版本与 npm（发布工作流当前使用 Node.js 24）；
- 可用于调试的 DeepSeek Harness CLI；
- 至少一种绘图运行时。只做文档或前端修改时，不必一次安装全部语言环境。

克隆并安装依赖：

```bash
git clone https://github.com/aidea-labs/dsh-plot-viewer.git
cd dsh-plot-viewer
npm install
npm run build
```

如需更新 DSH CLI：

```bash
npm install -g @deepseek-ai/dsh
```

## 构建与监听

| 命令 | 用途 |
| --- | --- |
| `npm run build` | 编译 TypeScript 并打包浏览器客户端 |
| `npm run dev` | 监听 TypeScript 文件并持续编译；不会替代客户端打包步骤 |
| `npm test` | 当前只是“未配置测试”的占位命令，会返回失败 |

`npm run build` 会执行 `tsc` 和 `scripts/build-client.mjs`。修改 React 客户端后，应执行完整构建，不要只依赖 `tsc --watch`。

项目当前没有自动化测试套件，因此构建成功并不等于所有语言后端都验证通过。提交相关修改时，请至少用最小示例手工测试受影响的路径。

## 使用补丁启动 DSH

仓库中的 `cordis.patch.yml` 会把本地 `dsh-plot-viewer` 注册到 DSH：

```yaml
- insert:
    - id: plot-viewer
      name: dsh-plot-viewer
      config: {}
```

在项目根目录启动：

```bash
npm run build
dsh web --patch "$PWD/cordis.patch.yml"
```

随后在 DSH 会话中运行一个最小 Matplotlib 示例。修改服务端或客户端代码后，按需重新构建并重启/刷新调试实例。

## 准备 Python 测试环境

可使用 uv、venv 或 Conda。以下是使用 uv 的示例：

```bash
uv venv .venv
uv pip install --python .venv/bin/python matplotlib
```

让 DSH 实际使用这个解释器后，再运行最小示例：

```python
import matplotlib.pyplot as plt

plt.plot([1, 2, 3], [2, 4, 3])
plt.show()
```

其他后端按需安装，例如：

```bash
uv pip install --python .venv/bin/python seaborn pandas plotnine networkx
```

Plotly、Altair、Bokeh、Graphviz 和 PyVista 可能需要额外渲染依赖，安装 Python 包本身不一定足够。

## 代码结构

| 路径 | 内容 |
| --- | --- |
| `src/host/` | DSH 服务端插件、运行时环境注入和图片监视 |
| `src/client/` | React 绘图面板、样式和 DSH 客户端接入 |
| `src/shared/` | 前后端共享类型与常量 |
| `src/doctor/` | 环境诊断命令 |
| `python/` | Python 绘图捕获桥接代码 |
| `r/` | R profile 与图形捕获逻辑 |
| `stata/` | Stata 图形导出 ado 文件 |
| `matlab/` | MATLAB 批处理包装与 Figure 导出 |
| `scripts/` | 客户端构建脚本 |
| `docs/` | MkDocs 文档 |

架构和数据流说明见[工作原理](../reference/architecture.md)。

## 提交修改前

1. 执行 `npm run build`，确认 TypeScript 和客户端打包成功。
2. 用最小示例测试修改涉及的语言和库。
3. 修改 UI 时检查空状态、单图、多图、超长图片和加载失败状态。
4. 修改运行时时确认没有意外覆盖用户已有的环境变量或 profile。
5. 更新 README、支持矩阵、故障排查或 changelog 中受影响的内容。
6. 不要提交临时图片、虚拟环境、密钥或本地调试日志。

如果修改了文档，请按[文档维护](documentation.md)执行严格构建并检查中英文页面。

## 报告问题

一个容易定位的 Issue 应包含：

- DSH、插件、操作系统和语言运行时版本；
- 使用的绘图库及其版本；
- 最小可复现代码；
- 预期结果与实际结果；
- 终端错误、DSH 日志或 `doctor` 输出；
- 如果与图片有关，说明图片是否写入磁盘、是否只无法显示。

请移除数据文件、日志和截图中的个人信息、访问令牌及其他敏感内容。

## 发布

仓库使用 Release Please 和 GitHub Actions 发布 npm 包。常规贡献者不需要手动执行 `npm publish`；版本和发布说明由维护流程管理。项目使用 MIT License。
