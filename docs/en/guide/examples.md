# Example Gallery

The following examples can be used to verify the capture path or handed directly to a DSH agent to run. Unless otherwise noted, the Python examples depend only on the listed plotting libraries; the R examples require the corresponding packages to be installed in the current R environment.

## Python

### Matplotlib: One Plot

```python
import matplotlib.pyplot as plt

x = [1, 2, 3, 4, 5]
y = [2, 5, 4, 8, 7]

plt.figure(figsize=(7, 4))
plt.plot(x, y, marker="o")
plt.xlabel("Time")
plt.ylabel("Value")
plt.title("A simple line chart")
plt.grid(alpha=0.25)
plt.tight_layout()
plt.show()
```

This is the recommended minimal example for troubleshooting. If it does not display, check the plugin and Python environment first rather than immediately investigating more complex plotting libraries.

### Matplotlib: Multiple Plots in One Run

```python
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(0, 2 * np.pi, 300)

for amplitude in [1, 2, 3]:
    plt.figure(figsize=(7, 4))
    plt.plot(x, amplitude * np.sin(x))
    plt.title(f"Sine wave: amplitude = {amplitude}")
    plt.xlabel("x")
    plt.ylabel("y")
    plt.tight_layout()
    plt.show()
```

Each `plt.show()` call may produce one result. Use the thumbnails to switch between results.

### seaborn: Regression Plot

```python
import matplotlib.pyplot as plt
import seaborn as sns

tips = sns.load_dataset("tips")
sns.regplot(data=tips, x="total_bill", y="tip")
plt.title("Total bill and tip")
plt.tight_layout()
plt.show()
```

The first run of `sns.load_dataset("tips")` may require internet access to download the example data. In an offline environment, use a local DataFrame instead.

### pandas: DataFrame Plotting

```python
import matplotlib.pyplot as plt
import pandas as pd

sales = pd.DataFrame({
    "month": ["Jan", "Feb", "Mar", "Apr"],
    "online": [120, 150, 180, 240],
    "store": [160, 155, 170, 190],
})

sales.plot(x="month", y=["online", "store"], kind="bar")
plt.ylabel("Sales")
plt.tight_layout()
plt.show()
```

### networkx: Network Graph

```python
import matplotlib.pyplot as plt
import networkx as nx

graph = nx.Graph()
graph.add_edges_from([("A", "B"), ("A", "C"), ("B", "D"), ("C", "D")])
positions = nx.spring_layout(graph, seed=42)

plt.figure(figsize=(6, 5))
nx.draw_networkx_nodes(graph, positions, node_color="skyblue", node_size=900)
nx.draw_networkx_edges(graph, positions, width=2)
nx.draw_networkx_labels(graph, positions)
plt.axis("off")
plt.tight_layout()
plt.show()
```

### plotnine: ggplot Style

```python
from plotnine import aes, geom_point, ggplot, theme_minimal
from plotnine.data import mtcars

p = (
    ggplot(mtcars, aes("wt", "mpg", color="factor(cyl)"))
    + geom_point(size=3)
    + theme_minimal()
)
p.show()
```

### Plotly, Altair, and Bokeh: Static PNG Preview

These libraries do not have dedicated automatic capture adapters. A practical workflow is to export a PNG to a path you choose, then display that file through the core Matplotlib bridge. First define this helper in the same script:

```python
import matplotlib.pyplot as plt


def display_png(path):
    image = plt.imread(path)
    height, width = image.shape[:2]
    dpi = 150

    fig, ax = plt.subplots(figsize=(width / dpi, height / dpi), dpi=dpi)
    fig.subplots_adjust(left=0, right=1, bottom=0, top=1)
    ax.imshow(image)
    ax.axis("off")
    plt.show()
    plt.close(fig)
```

Then use one of the following export examples in that script:

=== "Plotly"

    ```python
    import plotly.express as px

    plotly_fig = px.scatter(
        px.data.iris(),
        x="sepal_width",
        y="sepal_length",
        color="species",
        title="Iris measurements",
    )
    plotly_fig.write_image("plotly-scatter.png", scale=2)
    display_png("plotly-scatter.png")
    ```

    This example requires `plotly`, `kaleido`, and `matplotlib`. The Iris data is bundled with Plotly and does not require a separate download.

=== "Altair"

    ```python
    import altair as alt
    import pandas as pd

    data = pd.DataFrame({
        "width": [5.1, 4.9, 6.2, 5.9, 6.7],
        "length": [3.5, 3.0, 3.2, 3.0, 3.1],
    })
    chart = alt.Chart(data).mark_circle(size=100).encode(
        x=alt.X("width", title="Sepal width"),
        y=alt.Y("length", title="Sepal length"),
    )
    chart.save("altair-scatter.png")
    display_png("altair-scatter.png")
    ```

    This example requires `altair`, `pandas`, `vl-convert-python` (which provides the `vl-convert` renderer), and `matplotlib`.

=== "Bokeh"

    ```python
    from bokeh.io import export_png
    from bokeh.plotting import figure

    bokeh_fig = figure(width=700, height=400, title="Sine wave")
    bokeh_fig.line([0, 1, 2, 3, 4], [0, 1, 0, -1, 0], line_width=2)
    export_png(bokeh_fig, filename="bokeh-line.png")
    display_png("bokeh-line.png")
    ```

    This example requires `bokeh`, `selenium`, a working browser and driver, and `matplotlib`.

Saving the intermediate PNG alone does not send it to the Viewer; `display_png()` and its `plt.show()` call perform that step. The exported file remains at the path you chose for archiving or further processing. The Viewer receives only a static rendering, so hover tooltips, filtering, animations, and other native interactions are not preserved. You do not need to access `DSH_PLOT_DIR` or any other internal plugin setting.

## R

### Base R

```r
{
  x <- seq(0, 2 * pi, length.out = 200)
  plot(
    x,
    sin(x),
    type = "l",
    lwd = 2,
    col = "#4255D4",
    main = "Sine wave",
    xlab = "x",
    ylab = "sin(x)"
  )
  grid()
}
```

The braces keep `plot()` and `grid()` in one top-level expression. Because the R bridge checks the canvas after each top-level statement, running them separately can produce one image before the grid and another after it.

### ggplot2

```r
library(ggplot2)

p <- ggplot(mpg, aes(displ, hwy, color = class)) +
  geom_point(alpha = 0.75) +
  labs(
    title = "Engine displacement and highway mileage",
    x = "Displacement",
    y = "Highway MPG"
  ) +
  theme_minimal()

print(p)
```

### lattice

```r
library(lattice)

p <- xyplot(
  Petal.Length ~ Petal.Width | Species,
  data = iris,
  groups = Species,
  auto.key = TRUE
)
print(p)
```

### patchwork: Combined Plots

```r
library(ggplot2)
library(patchwork)

p1 <- ggplot(mtcars, aes(wt, mpg)) + geom_point()
p2 <- ggplot(mtcars, aes(factor(cyl), mpg)) + geom_boxplot()
print(wrap_plots(p1, p2, ncol = 2))
```

## Stata

```stata
sysuse auto, clear
scatter price mpg, title("Price and mileage") ///
    xtitle("Mileage (mpg)") ytitle("Price")
```

The command must open a Graph window. Using it with Stata-MCP CLI mode is recommended; see [Supported Languages and Plotting Libraries](supported-libraries.md) for the specific support boundaries.

## MATLAB

```matlab
x = linspace(0, 2*pi, 200);
figure;
plot(x, sin(x), 'LineWidth', 1.5);
title('Sine wave');
xlabel('x');
ylabel('sin(x)');
grid on;
```

Have DSH run the script through `matlab -batch`, and keep the Figure open until the batch finishes. The plugin exports Figures that are still open at that stage.

## Images for Papers or Reports

You can ask the agent to set a higher DPI, appropriate dimensions, and readable fonts in the plotting code. For example, in Matplotlib:

```python
import matplotlib.pyplot as plt

plt.rcParams.update({
    "figure.dpi": 150,
    "savefig.dpi": 300,
    "font.size": 11,
    "axes.unicode_minus": False,
})
```

If the image needs Chinese text, you should also install a suitable Chinese font on the current system and set the corresponding font family in the plotting environment. Font names vary by operating system; merely changing `font.family` without the font installed on the system can still produce boxes or missing-glyph warnings.
