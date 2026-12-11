# 安装

本页介绍从 DSH 插件市场安装 DSH Plot Viewer 的常规方式，以及源码安装和环境检查方法。

## 前置条件

正常使用插件需要：

- 可运行的 **DeepSeek Harness（DSH）**，并带有插件管理功能；
- 至少一种绘图语言环境，例如 Python、R、Stata 或 MATLAB；
- 你要使用的绘图库已经安装在 **DSH 实际调用的语言环境**中。

通过插件市场安装时，不需要单独克隆仓库，也不需要手动执行 TypeScript 构建。Python、R、Stata 和 MATLAB 都是按需选择的：只用 Matplotlib 时，不必安装其余三种语言。

!!! note "注意解释器环境"
    系统里“已经安装 Matplotlib”不等于 DSH 使用的 Python 环境也安装了它。使用 `venv`、`uv`、Conda 等工具时，请确认绘图代码和依赖安装发生在同一个环境中。

## 方式一：从插件市场安装（推荐）

1. 打开 DeepSeek Harness，进入左侧 **插件** 页面。
2. 点击右上角 **添加插件**。
3. 在输入框中填写包名：

    ```text
    dsh-plot-viewer
    ```

4. 根据需要选择可用的安装源，点击 **安装**。
5. 等待安装完成，并确认插件已启用。

![在 DSH 中安装 DSH Plot Viewer](../../images/261204-install-guidance.png)

安装完成后不需要额外编写配置文件。新建或继续使用一个会话，即可按照[快速上手](quickstart.md)生成第一张图。

## 方式二：从源码安装

需要调试未发布版本或参与开发时，可以构建本地包。源码安装还需要 Git、Node.js 20 或更新版本，以及 npm：

```bash
git clone https://github.com/aidea-labs/dsh-plot-viewer.git
cd dsh-plot-viewer
npm install
npm run build
```

随后在 DSH 的“添加插件”对话框中输入**仓库根目录**，也就是包含 `package.json` 的 `dsh-plot-viewer/` 目录，而不是 `dist/`。`dist/` 只是构建产物目录。

也可以按照贡献指南中的补丁方式启动 DSH。完整的本地调试流程见[贡献指南](../development/contributing.md)。

## 可选：初步检查 Python 环境

如果只想验证插件能否出图，可以直接进入[快速上手](quickstart.md)，不必先运行诊断命令。

本机有 Node.js 20 或更新版本时，可以通过 `npx` 运行插件包附带的 `doctor`：

```bash
npx dsh-plot-viewer doctor
```

它查找 PATH 中首个可运行的 `python3`（必要时尝试 `python`），并报告该解释器路径及 Matplotlib 包元数据。它不检查 DSH 实际使用的解释器，也不检查 R、Stata、MATLAB、DSH 版本或真实绘图是否成功。因此，`doctor` 只是初步检查；完整链路仍以一次真实绘图为准。

查看版本和帮助：

```bash
npx dsh-plot-viewer --version
npx dsh-plot-viewer --help
npx dsh-plot-viewer doctor --help
```

命令输出说明见[CLI 与环境诊断](../reference/cli.md)。

## 更新与卸载

在 DSH 插件页面检查插件状态。若当前版本没有提供直接更新入口，先卸载旧版本，再按相同包名安装新版本。

卸载插件只影响插件本身，不一定删除已经捕获到临时目录的图片，也不会自动卸载你自行安装的 Matplotlib、ggplot2 等语言依赖。图片的保存位置和清理注意事项见[图片存储与隐私](../guide/storage.md)。

## 兼容范围

项目目前没有声明最低受支持的 DSH 版本，也没有提供经过完整验证的操作系统与绘图库版本矩阵。DSH 版本需要提供插件所使用的插件管理、shell、Web Server 和右侧栏接口。如果插件已经安装但没有“绘图”标签，应先检查 DSH 兼容性，再排查绘图库。

各语言的自动捕获路径、平台边界和额外依赖集中在[支持的语言与绘图库](../guide/supported-libraries.md)中查询。

## 安装后没有“绘图”面板？

按以下顺序检查：

1. 插件是否安装并启用；
2. 当前 DSH 版本是否支持该插件所需的右侧栏接口；
3. 是否已经在 **DSH 会话中**执行了受支持的绘图代码；
4. 重载或重启 DSH 后再次尝试。

仍无法解决时，携带 `doctor` 输出、DSH 版本和最小复现代码，按照[故障排查](../reference/troubleshooting.md)继续定位。
