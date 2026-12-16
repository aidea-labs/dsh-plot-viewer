# DSH Plot Viewer

**DSH Plot Viewer** is a plotting viewer plugin for DeepSeek Harness (DSH). It captures images generated when an agent runs Python, R, Stata, or MATLAB plotting code and displays them in a separate panel beside the conversation, keeping the entire "request a plot—run code—inspect the chart—make further changes" workflow in one place.

![DSH Plot Viewer displaying a plot beside the conversation](../images/261204-example-of-usage.png)

## Get Started in Three Minutes

1. Add and install `dsh-plot-viewer` on the DSH **Plugins** page.
2. Start a new session and ask the agent to create a plot with Matplotlib or ggplot2.
3. Open the **Plots** panel on the right to view, zoom, or download the image.

For detailed steps, see [Installation](getting-started/installation.md) and [Quickstart](getting-started/quickstart.md). If you already have plotting code, you can also go straight to the [Example Gallery](guide/examples.md).

## What It Can Do

- **Capture plots automatically**: No need to write export code after every plot; common plotting calls are converted to PNG.
- **Browse results in one place**: Switch among captured images using thumbnails, with new plots displayed automatically.
- **Inspect details**: Zoom out, zoom in, fit to window, view at original size, and scroll.
- **Save images**: Download the current image as a PNG for reports, papers, or further processing.
- **Fit the DSH interface**: The viewer follows DSH’s language and light or dark theme settings.

## Supported Languages

| Language | Primary support |
| --- | --- |
| Python | Matplotlib, plus common libraries that display or export static images through Matplotlib |
| R | Base R, ggplot2, lattice, patchwork, cowplot, and some Plotly charts |
| Stata | Plotting commands that open a Graph window |
| MATLAB | Figures that remain open when `matlab -batch` finishes |

For the complete library list, additional dependencies, and limitations, see [Supported Languages and Plotting Libraries](guide/supported-libraries.md).

## Plot History and Formats

Plots are stored locally by session. Reopen a session after restarting DSH to see the images still on disk. Click `×` on a thumbnail to [delete a plot](guide/viewer.md). You have 5 seconds to undo. See [Image Storage and Privacy](guide/storage.md) for the location and cleanup steps.

The viewer displays static PNGs. You can export interactive charts such as Plotly to PNG for viewing. Hover and filtering remain available in the original chart.

## Get Help

- No image appears: See [Troubleshooting](reference/troubleshooting.md).
- Check your plotting environment: See [CLI and Environment Diagnostics](reference/cli.md).
- Interested in contributing: Read the [Contributing Guide](development/contributing.md).
- Found a problem: Visit [GitHub Issues](https://github.com/aidea-labs/dsh-plot-viewer/issues).

This project is open source under the [MIT License](https://github.com/aidea-labs/dsh-plot-viewer/blob/main/LICENSE).
