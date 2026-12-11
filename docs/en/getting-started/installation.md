# Installation

This page covers the standard way to install DSH Plot Viewer from the DSH plugin marketplace, as well as source installation and environment checks.

## Prerequisites

To use the plugin, you need:

- A working **DeepSeek Harness (DSH)** installation with plugin management;
- At least one plotting language environment, such as Python, R, Stata, or MATLAB;
- The plotting libraries you want to use installed in the **language environment that DSH actually invokes**.

Installing from the plugin marketplace does not require cloning the repository separately or manually running a TypeScript build. Python, R, Stata, and MATLAB are all optional: if you only use Matplotlib, you do not need to install the other three languages.

!!! note "Check the interpreter environment"
    Having Matplotlib installed on your system does not mean it is installed in the Python environment used by DSH. When using tools such as `venv`, `uv`, or Conda, make sure your plotting code and dependencies are installed in the same environment.

## Option 1: Install from the Plugin Marketplace (Recommended)

1. Open DeepSeek Harness and go to **Plugins** in the left sidebar.
2. Click **Add Plugin** in the upper-right corner.
3. Enter the package name:

    ```text
    dsh-plot-viewer
    ```

4. Select an available installation source as needed, then click **Install**.
5. Wait for installation to finish and confirm that the plugin is enabled.

![Installing DSH Plot Viewer in DSH](../../images/261204-install-guidance.png)

No additional configuration file is required after installation. Start a new session or continue an existing one, then follow the [Quickstart](quickstart.md) to create your first plot.

## Option 2: Install from Source

To debug an unreleased version or contribute to development, you can build a local package. Source installation additionally requires Git, Node.js 20 or newer, and npm:

```bash
git clone https://github.com/aidea-labs/dsh-plot-viewer.git
cd dsh-plot-viewer
npm install
npm run build
```

In the DSH **Add Plugin** dialog, enter the **repository root**: the `dsh-plot-viewer/` directory containing `package.json`, not `dist/`. The `dist/` directory contains build output only.

You can also start DSH using the patch method described in the contributing guide. For the complete local debugging workflow, see the [Contributing Guide](../development/contributing.md).

## Optional: Check the Python Environment

If you only want to verify that the plugin can display a plot, go directly to the [Quickstart](quickstart.md); there is no need to run a diagnostic command first.

With Node.js 20 or newer installed, you can invoke the package's `doctor` command through `npx`:

```bash
npx dsh-plot-viewer doctor
```

It finds the first working `python3` on PATH (trying `python` if necessary) and reports that interpreter's path and Matplotlib package metadata. It does not check the interpreter actually used by DSH, R, Stata, MATLAB, the DSH version, or whether a real plot can render. Use it only as a preliminary check; a real plot remains the end-to-end verification.

To view the version and help:

```bash
npx dsh-plot-viewer --version
npx dsh-plot-viewer --help
npx dsh-plot-viewer doctor --help
```

For command output details, see [CLI and Environment Diagnostics](../reference/cli.md).

## Update and Uninstall

Check the plugin status on the DSH Plugins page. If the current version does not provide a direct update option, uninstall the old version and then install the new version using the same package name.

Uninstalling the plugin affects only the plugin itself. It may not delete images already captured in the temporary directory, and it does not automatically uninstall language dependencies such as Matplotlib or ggplot2 that you installed yourself. For image locations and cleanup considerations, see [Image Storage and Privacy](../guide/storage.md).

## Compatibility Scope

The project does not currently declare a minimum supported DSH version or a fully verified matrix of operating systems and plotting-library versions. The DSH release must provide the plugin, shell, web server, and right-sidebar interfaces used by the plugin. If the plugin installs but no **Plots** tab appears, check DSH compatibility before investigating plotting libraries.

Language-specific capture paths, platform boundaries, and additional dependencies are collected in [Supported Languages and Plotting Libraries](../guide/supported-libraries.md).

## No Plots Panel After Installation?

Check the following in order:

1. Is the plugin installed and enabled?
2. Does the current DSH version support the right-sidebar interface required by the plugin?
3. Have you run supported plotting code **in a DSH session**?
4. Try again after reloading or restarting DSH.

If the problem persists, follow [Troubleshooting](../reference/troubleshooting.md) with your `doctor` output, DSH version, and minimal reproduction code.
