# Contributing to DSH Plot Viewer

You can help by reporting a bug, improving the documentation, fixing a problem, or adding support for a plotting library.

## Run the plugin locally

Install Git, Node.js 24 (the version used by the release workflow), and the DeepSeek Harness desktop app.

Clone and build the plugin:

```sh
git clone https://github.com/aidea-labs/dsh-plot-viewer.git
cd dsh-plot-viewer
npm ci
npm run build
pwd
```

1. Copy the absolute path printed by `pwd`. Use the repository root, the directory containing `package.json`.
2. Open DeepSeek Harness and go to **Plugins**.
3. Enter that absolute path in **Plugins** to add the local checkout.

After editing the plugin, run `npm run build` again so DSH can load the updated build.

## Verify that a plot appears

For a quick check on macOS or Linux, use Python 3 to create a virtual environment in the checkout and install Matplotlib:

```sh
python3 -m venv .venv
.venv/bin/python -m pip install matplotlib
printf '%s\n' "$PWD/.venv/bin/python"
```

Open a DSH session with this checkout as its workspace. Ask the agent to run the command below in its shell, replacing `/absolute/path/to/.venv/bin/python` with the path printed above:

```sh
"/absolute/path/to/.venv/bin/python" -c 'import matplotlib.pyplot as plt; plt.plot([1, 2, 3], [2, 4, 3], marker="o"); plt.title("DSH Plot Viewer smoke test"); plt.show()'
```

Open the **Plots** tab in the right sidebar. You should see a line chart titled **DSH Plot Viewer smoke test**. Run the plotting command inside DSH so the plugin can capture `plt.show()`. Keep the local virtual environment out of your commits.

## Open a pull request

Describe what changed and how you checked it. For code changes, run `npm run build` and exercise the affected behavior in DSH. For plotting changes, include a minimal example using the affected library. For UI changes, describe what you checked in the viewer and include a screenshot when it helps explain the change.

For documentation changes, see the maintenance guide in [English](docs/en/development/documentation.md) or [简体中文](docs/zh/development/documentation.md). For an overview of the source files, see the project layout in [English](docs/en/development/contributing.md#code-structure) or [简体中文](docs/zh/development/contributing.md#代码结构).

## Report a problem

[Open a GitHub issue](https://github.com/aidea-labs/dsh-plot-viewer/issues/new) with the steps to reproduce, what you expected, and what happened. Include your operating system and the versions of DSH, the plugin, and the plotting tools involved. If you already have a PNG, a screenshot, or an error log, attach the relevant part after removing private information.
