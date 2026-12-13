# Frequently Asked Questions

## Is DSH Plot Viewer a Standalone Image Viewer?

No. It is a DSH plugin that depends on DSH's shell, Web Server, connection, and right-sidebar interfaces. Images are captured when commands are executed in a DSH session, and the viewer sits beside the conversation.

## Do I Need to Run `dsh-plot-viewer start` After Installation?

No, and that subcommand does not exist. DSH loads the plugin automatically. The CLI currently provides only version, help, and `doctor` commands.

## Why Is There No Image After Running `python plot.py` in a Regular Terminal?

A regular terminal does not use the runtime environment that the plugin injects into DSH's `shell.execute`. Have the agent in a DSH session run the code.

## Does Matplotlib Code Still Need `plt.show()`?

Yes. The current core Python bridge saves the PNG during the show phase. Merely creating a Figure, returning a Figure object, or saving a PNG to an arbitrary working directory does not automatically bring it into the Viewer.

## Why Is `print(p)` Recommended for ggplot2?

In scripts and non-interactive environments, creating a ggplot object does not guarantee the top-level plotting behavior on which the plugin depends. Explicitly calling `print(p)` is the clearest way to display it, and the same applies to lattice, patchwork, and cowplot objects.

## Are JPEG, SVG, PDF, or HTML Supported?

The Viewer currently consumes only lowercase `.png` files at the top level of the capture directory. Other formats are not displayed automatically even if they are successfully written to disk. If a paper requires PDF/SVG, you can export an additional copy to the project directory in the plotting code while using the Viewer to inspect the PNG preview.

## Are Plotly Interactions Supported?

Native interactions are not supported. Plotly, Altair, Bokeh, and similar libraries can be presented only through a static PNG workflow; hover, filtering, dynamic zoom, and animations are lost. These libraries also currently lack a dedicated automatic Python capture adapter like the one for Matplotlib. For an export-and-display workflow that does not use internal plugin directories, see the [static PNG examples](../guide/examples.md).

## Can I Change the Image Output Directory?

Save an extra copy from your plotting code to any project directory. The plugin manages its capture directory by session and has no public setting or `--output` option for it.

## Can I Still See My Plots After Restarting DSH?

Yes. Reopen the same session and the viewer loads the PNGs still on disk.

## How Do I Delete Old Plots?

Hover over a thumbnail in the Plots panel and click its `×`. You can click **Undo** within five seconds. See [Image Storage and Privacy](../guide/storage.md) for disk storage and manual cleanup.

## Does Each Session Have Its Own Plot History?

Yes. The right sidebar shows the plot history of the session you open.

## Does the Plugin Upload Images to Third Parties?

The plugin reads plots through DSH’s local interface, and PNGs are stored on your machine.

## Why Does Remote or Proxied Access Return 403?

The server requires a loopback binding, a request `Host` header matching the configured DSH origin's host and port, and valid DSH credentials. It does not perform a separate `Origin` request-header check. It is not an image service intended for public access. Prefer using the local DSH address, and do not expose the endpoints to bypass these restrictions.

## Does a Successful `doctor` Result Mean Everything Works?

No. It only finds the first working Python and reports the Matplotlib version. It does not check DSH, R, Stata, MATLAB, extension plotting libraries, renderers, or the network path. The command may also exit normally when Matplotlib displays `Not installed`, so you must read the output.

## Are There User Configuration Options?

The `config` in `cordis.patch.yml` is currently empty, and there is no public user configuration schema. `DSH_PLOT_DIR`, `MPLBACKEND`, `R_PROFILE_USER`, and similar variables in the source are internal bridge mechanisms and should not be treated as stable configuration interfaces.

## Does the Viewer Support Dark Mode?

The current viewer styles explicitly use a light color scheme and do not fully support the DSH dark theme. The documentation site's light/dark mode and the plugin UI are two independent features.

## How Do I Modify an Existing Plot?

Describe the change in the DSH conversation and have the agent modify the code and regenerate the plot. The Viewer is not currently an image editor and cannot insert an image directly back into the model context; each modification usually appears as a new image.

## Where Can I Report Problems or Suggest a New Backend?

Use [GitHub Issues](https://github.com/aidea-labs/dsh-plot-viewer/issues). Include your environment, minimal reproduction code, and the actual error, removing sensitive content first. To contribute code or documentation changes, see the [Contributing Guide](../development/contributing.md).
