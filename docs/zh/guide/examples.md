# 示例库

以下示例用于验证捕获链路，也可以直接交给 DSH 智能体运行。除特别说明外，Python 示例只依赖列出的绘图库，R 示例需要在当前 R 环境中安装相应包。

## Python

### Matplotlib：一张图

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

这是排查问题时最推荐的最小示例。如果它不能显示，先检查插件与 Python 环境，不要立即排查更复杂的绘图库。

### Matplotlib：一次生成多张图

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

每次 `plt.show()` 都可能生成一个结果，使用缩略图在结果之间切换。

### seaborn：回归图

```python
import matplotlib.pyplot as plt
import seaborn as sns

tips = sns.load_dataset("tips")
sns.regplot(data=tips, x="total_bill", y="tip")
plt.title("Total bill and tip")
plt.tight_layout()
plt.show()
```

`sns.load_dataset("tips")` 首次运行可能需要联网下载示例数据。离线环境可改用本地 DataFrame。

### pandas：DataFrame 绘图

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

### networkx：网络图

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

### plotnine：ggplot 风格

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

### Plotly、Altair、Bokeh：静态 PNG 预览

这些库没有专用的自动捕获适配器。实用的工作流是先把 PNG 导出到你选择的路径，再通过 Matplotlib 核心桥接显示该文件。先在同一个脚本中定义这个辅助函数：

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

然后在该脚本中使用以下任一导出示例：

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

    此示例需要 `plotly`、`kaleido` 和 `matplotlib`。Iris 数据由 Plotly 自带，不需要另行下载。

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

    此示例需要 `altair`、`pandas`、`vl-convert-python`（提供 `vl-convert` 渲染器）和 `matplotlib`。

=== "Bokeh"

    ```python
    from bokeh.io import export_png
    from bokeh.plotting import figure

    bokeh_fig = figure(width=700, height=400, title="Sine wave")
    bokeh_fig.line([0, 1, 2, 3, 4], [0, 1, 0, -1, 0], line_width=2)
    export_png(bokeh_fig, filename="bokeh-line.png")
    display_png("bokeh-line.png")
    ```

    此示例需要 `bokeh`、`selenium`、可用的浏览器与驱动，以及 `matplotlib`。

只保存中间 PNG 并不会把它发送到 Viewer；`display_png()` 中的 `plt.show()` 才会完成这一步。导出的文件仍保留在你选择的路径中，便于归档或后续处理。Viewer 收到的只是静态渲染，悬停提示、筛选、动画和其他原生交互不会保留。你不需要访问 `DSH_PLOT_DIR` 或其他插件内部设置。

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

大括号让 `plot()` 和 `grid()` 位于同一个顶层表达式中。R 桥接器会在每条顶层语句结束后检查画布；分开运行时，可能分别生成加网格前和加网格后的两张图片。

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

### patchwork：组合图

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

命令需要打开 Graph 窗口。推荐配合 Stata-MCP CLI 模式使用，具体支持边界见[支持的语言与绘图库](supported-libraries.md)。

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

让 DSH 通过 `matlab -batch` 执行脚本，并保持 Figure 打开到批处理结束。插件会在该阶段导出仍打开的 Figure。

## 面向论文或报告的图片

可以让智能体在绘图代码中设置更高 DPI、合适的尺寸和可读字体。例如 Matplotlib：

```python
import matplotlib.pyplot as plt

plt.rcParams.update({
    "figure.dpi": 150,
    "savefig.dpi": 300,
    "font.size": 11,
    "axes.unicode_minus": False,
})
```

如果图片中需要中文，还应在当前系统安装可用中文字体，并在绘图环境中设置对应字体族。字体名称因操作系统而异；仅修改 `font.family` 而系统没有该字体，仍可能出现方框或缺字警告。
