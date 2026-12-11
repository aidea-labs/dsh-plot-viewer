# Supported Languages and Plotting Libraries

DSH Plot Viewer supports multiple plotting backends, but the capture path differs between libraries. Some generate Matplotlib figures directly, while others must first export a static PNG for the viewer. The tables below reflect the scope currently supported by the project documentation and implementation.

## Automatic Capture and Platform Boundaries

| Language | Automatic capture path | Platform and runtime boundary |
| --- | --- | --- |
| Python | Matplotlib's show phase, normally triggered by `plt.show()` | Depends on the Python and Matplotlib environment actually used by DSH |
| R | Graphics hooks and callbacks after top-level plotting statements | Depends on the R environment and any existing `.Rprofile`; explicit `print()` is recommended for graphics objects |
| Stata | Export from an open Graph window through `_gs_addgrname` | The current adapter is injected only on non-Windows systems and primarily targets macOS/Linux |
| MATLAB | Export of open Figures when `matlab -batch` finishes | macOS/Linux; interactive MATLAB and `-r` are not part of this capture path |

This table describes capture paths, not a claim that every language or library version has been tested. Consult the language-specific details when modifying code or investigating compatibility.

## Python

| Library | Status | Recommended display method | Additional dependencies or notes |
| --- | --- | --- | --- |
| Matplotlib | Supported | `plt.show()` | Core backend |
| seaborn | Supported | Call `plt.show()` after plotting | `lineplot()`, `scatterplot()`, `regplot()`, and `violinplot()` verified |
| pandas | Supported | Call `plt.show()` after `DataFrame.plot()` / `Series.plot()` | Uses the Matplotlib backend |
| plotnine | Supported | `ggplot.show()` | Do not merely create the object without displaying it |
| networkx | Supported | Call `plt.show()` after `draw_networkx_nodes()` / `draw_networkx_edges()` | Static network graphs |
| GeoPandas | Supported | Call `plt.show()` after `GeoDataFrame.plot()` | Static maps |
| Graphviz | Supported | Use `imshow()` and `plt.show()` after `Digraph.pipe(format="png")` | Requires the Graphviz `dot` executable |
| PyVista | Supported | Render off-screen, call `Plotter.screenshot()`, then display through Matplotlib | Requires a working off-screen rendering environment |
| Plotly | Static export workflow supported | Export with `write_image()`, then display the PNG through Matplotlib `imshow()` and `plt.show()` | Requires Kaleido and Matplotlib; there is currently no dedicated Plotly adapter |
| Altair | Static export workflow supported | Export with `Chart.save()`, then display the PNG through Matplotlib | Requires `vl-convert` and Matplotlib; there is currently no dedicated Altair adapter |
| Bokeh | Static export workflow supported | Export with `export_png()`, then display the PNG through Matplotlib | Requires Selenium, a working browser driver, and Matplotlib; there is currently no dedicated Bokeh adapter |
| pyecharts | Not currently supported | — | HTML exports are skipped by the viewer |
| Folium | Not currently supported | — | HTML map exports are skipped by the viewer |
| Mayavi | Not yet verified | — | Off-screen rendering timed out in the macOS test environment |

### "Supported" Does Not Mean "Every API Is Automatically Supported"

Matplotlib ecosystem libraries generally share the `plt.show()` capture path, providing broad coverage. HTML/JavaScript-focused libraries such as Plotly, Altair, and Bokeh can instead export a static PNG first. Zooming, hover tooltips, filtering, and animations are not preserved in the PNG.

The only Python-specific bridge at present is the Matplotlib backend. Saving a Plotly, Altair, or Bokeh image to the project working directory does not display it automatically. The recommended public workflow is to export to an explicit path, read that PNG with Matplotlib, and call `plt.show()`; this sends a static preview through the core bridge without requiring you to use the plugin's internal capture directory or environment variables. See the [Plotly example](examples.md).

If a library is not listed, first check whether it provides a Matplotlib backend or PNG export. If it still cannot be displayed, submit a request for a new backend on GitHub rather than assuming that every Python visualization library will work automatically.

## R

| Library or method | Status | Recommended usage |
| --- | --- | --- |
| Base R graphics | Supported | Plotting calls such as `plot(...)` |
| ggplot2 | Supported | `print(p)` |
| lattice | Supported | `print(xyplot(...))` |
| patchwork | Supported | `print(wrap_plots(...))` |
| cowplot | Supported | `print(plot_grid(...))` |
| Plotly | Static export supported | Convert to JSON with `plotly_json()`, render to PNG with Python Plotly and Kaleido, then display through Matplotlib |

When running R scripts, explicitly calling `print()` on ggplot2, lattice, patchwork, or cowplot objects is generally more reliable.

## Stata

Plotting commands that open a Stata **Graph window** are supported, for example:

```stata
sysuse auto, clear
scatter price mpg
```

Use with the CLI mode of [Stata-MCP](https://github.com/SepineTam/mcp-for-stata) is recommended. The plugin exports images through Stata graphics-related hooks, so commands that produce only text output without opening a Graph window are outside the scope of plot capture. Stata's graphics setting must also remain enabled.

The current implementation relies on Stata's internal `_gs_addgrname` hook and injects the related configuration only on non-Windows systems, primarily targeting macOS/Linux. The ado file declares `version 15` and uses the Unix `/bin/mv` utility when publishing a completed PNG. These are implementation requirements, not a claim that Stata 15 or every later version has been verified. Because internal behavior may differ between Stata versions, compatibility should be tested with the installed release.

## MATLAB

The `matlab -batch` workflow on macOS/Linux is supported. Figures that remain open and contain graphical content when the batch finishes are exported as PNG:

```bash
matlab -batch "x = 0:0.1:10; plot(x, sin(x));"
```

On macOS, if `matlab` is not on `PATH`, the host also looks for `/Applications/MATLAB_Ryyyy[ab].app/bin/matlab` and selects a matching executable. This fallback does not apply to other platforms or nonstandard installation locations.

Figures that have been closed or contain no graphical content are not exported when the batch finishes. Interactive MATLAB, startup with `-r`, and direct invocation of the real MATLAB binary that bypasses the wrapper are not part of the current automatic capture path.

## General Limitations

- The viewer scans only **lowercase `.png` files** at the top level of the capture directory. It does not support `.PNG`, JPEG, SVG, PDF, GIF, WebP, or HTML, and it does not recursively scan subdirectories.

- The viewer is designed for static images and does not support directly embedding arbitrary HTML or JavaScript charts.
- Image capture depends on the runtime environment injected by DSH; code run in a regular terminal outside the plugin does not automatically appear in the viewer.
- Libraries that require additional renderers may need a browser, Graphviz, Kaleido, Selenium, or graphics system libraries in addition to their Python/R packages.
- Headless Linux environments may require off-screen rendering, a virtual display, or additional OpenGL configuration.
- Chinese fonts, minus signs, and special characters depend on the language environment and its font configuration; the plugin does not install fonts automatically.

For complete, copy-and-run code, see the [Example Gallery](examples.md). If you encounter a problem, first return to the simplest Matplotlib or ggplot2 example to distinguish a plugin issue from a library-specific rendering issue.
