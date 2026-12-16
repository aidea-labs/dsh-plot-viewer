# DSH Plot Viewer

[![Documentation](https://img.shields.io/badge/docs-dsh_plot_viewer-blue)](https://aidea-labs.github.io/dsh-plot-viewer/)
[![npm version](https://img.shields.io/npm/v/dsh-plot-viewer)](https://www.npmjs.com/package/dsh-plot-viewer)

A plot viewer plugin for DeepSeek Harness. 

![DSH Plot Viewer displaying plots beside the conversation](docs/images/261204-example-of-usage.png)

## Quick Start
1. Open your DeepSeek Harness and click `Plugins`.
2. Click `Add plugin`, type `dsh-plot-viewer` in the box, then click `Install`.
3. In any chat session, ask the agent to make a figure with `matplotlib` in Python or `ggplot2` in R.

![Figure Guidance to installing DSH Plot Viewer](docs/images/261204-install-guidance.png)

Run `npx dsh-plot-viewer doctor` to check plotting tools in your current shell.

## Supported Command

### Python
- [x] `matplotlib`
- [x] `seaborn` (`lineplot()`, `scatterplot()`, `regplot()`, and `violinplot()` via `plt.show()`)
- [x] `networkx` (`draw_networkx_nodes()` and `draw_networkx_edges()` via `plt.show()`)
- [x] `geopandas` (static maps via `GeoDataFrame.plot()` and `plt.show()`)
- [x] `graphviz` (render with `dot` via `Digraph.pipe(format="png")`, then display with `imshow()` and `plt.show()`)
- [x] `pyvista` (render off-screen, capture with `Plotter.screenshot()`, then display with `imshow()` and `plt.show()`)
- [x] `pandas` (`DataFrame.plot()` and `Series.plot()` via `plt.show()`)
- [x] `plotnine` (`ggplot.show()`)
- [x] `plotly` (Plotly Express, static PNG via `write_image()` and Kaleido)
- [x] `altair` (static PNG via `Chart.save()` and vl-convert)
- [x] `bokeh` (static PNG via `export_png()` and Selenium)
- [ ] `pyecharts` (HTML exports are skipped by the Viewer)
- [ ] `folium` (HTML map exports are skipped by the Viewer)
- [ ] `mayavi` (off-screen rendering timed out in the macOS test environment)

### R
- [x] Base R graphics (`plot()`)
- [x] `ggplot2`
- [x] `lattice` (`print(xyplot(...))`)
- [x] `plotly` (static PNG rendered from `plotly_json()` using Python Plotly and Kaleido)
- [x] `patchwork` (`print(wrap_plots(...))`)
- [x] `cowplot` (`print(plot_grid(...))`)

### Stata
- [x] Any graph commands (any Stata command that opens the Graph window is supported), recommended for use with [Stata-MCP](https://github.com/sepinetam/mcp-for-stata) in CLI mode.

### MATLAB
- [x] `matlab -batch` (exports figures still open at the end of the batch as PNGs). 

## Roadmap
- [x] 按会话隔离并保存图片
- [ ] 改进图片自动清理与磁盘空间管理
- [x] 在查看器中删除单张历史图片
- [ ] 支持动态可交互的图
- [ ] 支持将图片插入上下文
- [ ] 增加画图/改图相关 Skill
- [ ] 增加框图工具等以用自然语言改图

## License
[MIT License](LICENSE)
