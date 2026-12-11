# Troubleshooting

We recommend diagnosing problems in this order: **is the plugin loaded → did the code run → was a PNG generated → did the frontend receive it**. This avoids changing every part of the environment at once.

## Quick Checklist

1. `dsh-plot-viewer` is installed and enabled on the DSH Plugins page.
2. The plotting code runs **in a DSH session**, not in a regular system terminal.
3. Python uses `plt.show()`; R graphics objects are explicitly printed with `print()`.
4. The **Plots / 绘图** tab exists on the right.
5. The minimal Matplotlib example runs without a Python exception.
6. DSH is accessed through a loopback address and not through an incompatible reverse proxy.

## No Plots Tab or Panel

Possible causes:

- The plugin is not installed, not enabled, or failed to load;
- The DSH version is incompatible with the right-sidebar interface required by the plugin;
- Client assets have not been updated or the interface is in an abnormal state.

Steps to resolve:

1. Confirm on the Plugins page that the package name is exactly `dsh-plot-viewer`.
2. Reload the window or restart DSH.
3. If developing from source, run `npm run build` again, because `npm run dev` does not rebuild the browser client bundle.
4. Check the DSH startup logs for plugin loading errors.

## Python Images Do Not Appear

### A Figure Was Created, but show Was Not Called

```python
import matplotlib.pyplot as plt

plt.plot([1, 2, 3], [2, 4, 3])
plt.show()  # Required core capture trigger
```

Calling only `plt.savefig("plot.png")` in the working directory does not make the Viewer discover the image automatically.

### The Python Used by DSH Does Not Have Matplotlib

Have DSH run:

```python
import sys
print(sys.executable)
```

Then install the dependency for that interpreter rather than only into another system Python. You can also run `npx dsh-plot-viewer doctor` for preliminary information, but it checks only the first working Python on PATH.

### The Code Failed or Was Interrupted by the Tool Sandbox

First have the agent run only the minimal example and display the full exception. Plotting library import failures, missing data files, no display server, insufficient permissions, and command timeouts all occur before plugin capture.

### Matplotlib Configuration Directory Permissions

The plugin sets `MPLCONFIGDIR` to the `dsh-matplotlib` temporary directory. If permission errors still occur, check whether the operating system temporary directory is writable by the DSH process and whether security software restricts writes.

## R Images Do Not Appear

- Explicitly call `print(p)` on ggplot2, lattice, patchwork, and cowplot objects.
- Make sure the code runs as top-level statements; current capture depends on R task callbacks and graphics hooks.
- Check whether the original `.Rprofile` throws an error. The plugin attempts to preserve and load the original user profile, so problems in the existing startup script can also affect the session.
- Verify Base R with the simplest `plot(1:10)` example, then gradually add packages and combined plots.

## Stata Images Do Not Appear

- Confirm that the command opens a Graph window and that Stata graphics are enabled.
- Test first with `sysuse auto, clear` and `scatter price mpg`.
- The current adapter primarily targets macOS/Linux and relies on Stata's internal `_gs_addgrname` hook; compatibility may differ between Stata versions.
- We recommend checking whether the Stata-MCP CLI workflow runs correctly, but `doctor` does not check Stata-MCP itself.

## MATLAB Images Do Not Appear

- Use `matlab -batch` on macOS/Linux, not an interactive session or `-r`.
- Make sure the Figure remains open and contains graphical content when the batch finishes.
- Confirm that DSH can find MATLAB and invokes it through the PATH wrapper injected by the plugin; directly invoking the real binary bypasses capture. On macOS, the host can also find a standard `/Applications/MATLAB_Ryyyy[ab].app` installation when `matlab` is not on `PATH`; other locations are not searched by this fallback.
- Note that images are published **when the batch finishes**, not in real time after each plotting statement.

## Plotly, Altair, Bokeh, or HTML Chart Issues

Native interactions from these libraries are not preserved in the Viewer. There are currently no dedicated Python adapters for Plotly, Altair, or Bokeh, and saving a PNG to an ordinary project directory does not display it automatically.

Use the static preview workflow in the [Example Gallery](../guide/examples.md): export to an explicit path, read the PNG with Matplotlib, and call `plt.show()`. This uses the supported core bridge and does not require access to the plugin's internal capture directory. If export itself fails, investigate the renderer dependency before investigating the Viewer.

Also check the corresponding rendering dependencies:

| Library | Common dependencies |
| --- | --- |
| Plotly | Kaleido |
| Altair | vl-convert |
| Bokeh | Selenium, a browser, and a driver |
| Graphviz | `dot` executable |
| PyVista | Off-screen rendering and graphics system support |

HTML output from pyecharts and Folium is not displayed. If you only need a static result, consider loading the image into Matplotlib and using `imshow()` and `plt.show()`.

## Chinese Text, Minus Signs, or Special Characters Display Incorrectly

This is a font and plotting library configuration issue, usually not an image transfer problem.

- Confirm that the Chinese font actually used is installed on the current operating system;
- Select an installed font family in Matplotlib/R/MATLAB;
- In Matplotlib, setting `axes.unicode_minus = False` can resolve some missing minus-sign glyph issues;
- Check logs for warnings such as `findfont` and missing glyph;
- Do not copy font names directly from another operating system and assume they are available.

## The Panel Shows Historical Plots, but No New Plot from This Run

The image directory is not currently isolated by session, and old plots are reloaded at startup. If a new plot does not appear, check whether this run successfully generated a PNG rather than treating the presence of images as proof that the current execution succeeded.

A newly arrived image is usually selected, but some interface states require manually opening the **Plots** panel. You can also use the thumbnails to check the end of the list.

If you manually replaced a capture file but kept the same basename, the Viewer will not update that entry during the current host process lifetime. Filenames are image IDs and duplicates are ignored. Publish a uniquely named file, or close DSH, clean up the old file and in-memory state, and restart before reusing the name.

## Images Fail to Load, Performance Is Slow, or Memory Usage Is High

The current implementation converts complete PNGs to Base64, retains them in both host and browser memory, and requests the complete list without pagination or a count limit.

Recommendations:

- Reduce the number of high-resolution images generated in a single session;
- After downloading the results you want to keep, close DSH, clean the temporary capture directory, and restart;
- Avoid repeatedly calling `show()` on very large Figures;
- When an image fails to load, use the minimal example to distinguish a single corrupt image from an overall connection problem.

Manually deleting PNGs does not immediately clear images already loaded into memory.

## HTTP 403 or Remote Access Failures

The image API accepts only DSH loopback deployments, compares the request `Host` header with the configured DSH origin's host and port, and performs DSH credential checks. Non-loopback bindings, external domain names, or reverse proxies may trigger 403 responses.

Initial list-request and SSE failures currently appear only in the developer console, so the panel may look empty or continue to show stale history. Inspect the DSH logs and browser/developer console for the actual HTTP or connection error.

Do not disable security checks or expose the endpoints directly to the public internet for testing. Prefer accessing DSH locally through the address it provides.

## Information to Collect Before Filing an Issue

- Operating system, DSH version, and plugin version;
- Python/R/Stata/MATLAB versions and actual interpreter paths;
- Plotting library and optional renderer versions;
- Minimal reproduction code and the complete error text;
- `npx dsh-plot-viewer doctor` output for Python issues;
- Whether the image was written to the capture directory, distinguishing "not generated" from "generated but not displayed";
- Whether you are using a remote environment, container, proxy, or special sandbox.

Before submitting to [GitHub Issues](https://github.com/aidea-labs/dsh-plot-viewer/issues), remove sensitive data, tokens, private paths, and private content in screenshots.
