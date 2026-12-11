# 快速上手

安装插件后，最简单的使用方式就是在 DSH 对话中直接描述想看的图。智能体负责编写并运行代码，插件负责把生成的图片带到右侧“绘图”面板。

## 生成第一张图

1. 在一个 DSH 会话中发送：

    > 请用 Python 和 Matplotlib 画一张折线图，展示一周内每天的阅读量，加上标题、坐标轴名称和网格，最后调用 `plt.show()` 显示图片。

2. 等待智能体运行完成。Matplotlib 代码最后需要调用 `plt.show()`。
3. 打开或切换到右侧 **绘图** 面板。

成功时，你应该看到一张包含七天阅读量的折线图；新图片通常会被自动选中。接下来可以直接缩放或下载，不需要先理解插件的内部捕获机制。

??? "可选：查看这次绘图对应的 Python 代码"
    ```python
    import matplotlib.pyplot as plt

    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    reads = [120, 180, 165, 240, 310, 280, 350]

    fig, ax = plt.subplots(figsize=(8, 4.5))
    ax.plot(days, reads, marker="o", linewidth=2)
    ax.set(title="Weekly reads", xlabel="Day", ylabel="Reads")
    ax.grid(alpha=0.25)
    plt.tight_layout()
    plt.show()
    ```

## 想用 R：ggplot2

在 DSH 会话中发送：

> 请用 R 的 ggplot2 画 iris 数据集的散点图，横轴为 Sepal.Length，纵轴为 Petal.Length，按 Species 着色，最后 `print()` 这个 ggplot 对象。

对于 ggplot2 对象，最后需要显式使用 `print(p)`。成功后同样在右侧 **绘图** 面板查看结果。

??? "可选：查看对应的 R 代码"
    ```r
    library(ggplot2)

    p <- ggplot(
      iris,
      aes(x = Sepal.Length, y = Petal.Length, color = Species)
    ) +
      geom_point(size = 2) +
      theme_minimal()

    print(p)
    ```

## 通过对话迭代图表

可以直接在对话中提出修改，例如：

- “把配色改成色盲友好的配色。”
- “改成横向柱状图，并按数值从大到小排序。”
- “把标题和坐标轴文字改成中文，注意字体不要变成方框。”
- “输出一张适合论文使用的高分辨率图。”

每次成功执行受支持的绘图代码，都可能产生一张新图片。通过右侧缩略图比较修改前后的结果；插件当前不会把多轮修改自动合并为同一个版本。

## 查看与下载

在绘图面板中可以：

1. 点击缩略图切换图片；
2. 使用 `−` / `+` 缩放；
3. 点击“适应窗口”或 `1:1` 切换显示比例；
4. 图片大于视口时滚动查看；
5. 点击下载按钮保存当前 PNG。

更多操作和键盘导航见[使用绘图查看器](../guide/viewer.md)。

## 怎样描述需求更容易得到好图

给智能体的提示词最好包含四类信息：

| 信息 | 示例 |
| --- | --- |
| 数据 | “使用当前目录的 `sales.csv`” |
| 图形 | “画分面折线图，每个地区一个子图” |
| 编码 | “横轴日期，纵轴收入，颜色表示渠道” |
| 展示要求 | “中文标题、简洁主题、宽 10 英寸、300 DPI” |

如果图没有显示，请明确补一句“**最后调用 `plt.show()` 显示图片**”或“**最后 `print()` 这个 ggplot 对象**”。仍无结果时，查看[故障排查](../reference/troubleshooting.md)。

!!! tip "直接运行脚本与在 DSH 中运行不同"
    在普通系统终端中自行执行 `python plot.py`，不会经过插件注入的 DSH 运行环境。要让插件捕获图片，应让 DSH 会话中的智能体执行代码，或使用项目提供的本地补丁启动方式。
