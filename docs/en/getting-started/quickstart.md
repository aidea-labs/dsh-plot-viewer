# Quickstart

After installing the plugin, the easiest way to use it is to describe the plot you want directly in a DSH conversation. The agent writes and runs the code, and the plugin brings the resulting image to the **Plots** panel on the right.

## Create Your First Plot

1. Send the following in a DSH session:

    > Use Python and Matplotlib to create a line chart showing daily reads over one week. Add a title, axis labels, and a grid, then call `plt.show()` to display the plot.

2. Wait for the agent to finish. Matplotlib code must end by calling `plt.show()`.
3. Open or switch to the **Plots** panel on the right.

When successful, you should see a line chart of reads over seven days, normally with the new image selected. You can now zoom or download it without first learning how the plugin captures images internally.

??? "Optional: View the Python code for this plot"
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

## Using R: ggplot2

Send the following in a DSH session:

> Use R and ggplot2 to create a scatter plot of the iris dataset, with Sepal.Length on the x-axis, Petal.Length on the y-axis, and points colored by Species. Print the ggplot object at the end.

Explicitly call `print(p)` for the ggplot object. When successful, view the result in the same **Plots** panel on the right.

??? "Optional: View the corresponding R code"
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

## Iterate Through Conversation

You can request changes directly in the conversation, for example:

- "Change to a colorblind-friendly palette."
- "Change it to a horizontal bar chart and sort the values from largest to smallest."
- "Change the title and axis labels to Chinese, and make sure the fonts do not appear as boxes."
- "Produce a high-resolution plot suitable for a paper."

Each successful execution of supported plotting code may produce a new image. Use the thumbnails on the right to compare results before and after your changes; the plugin does not currently merge multiple rounds of changes into a single version automatically.

## View and Download

In the Plots panel, you can:

1. Click a thumbnail to switch images;
2. Use `−` / `+` to zoom;
3. Click **Fit to Window** or `1:1` to change the display scale;
4. Scroll when the image is larger than the viewport;
5. Click the download button to save the current PNG.

For more controls and keyboard navigation, see [Using the Plot Viewer](../guide/viewer.md).

## How to Describe Your Request for Better Plots

Ideally, your prompt to the agent should include four kinds of information:

| Information | Example |
| --- | --- |
| Data | "Use `sales.csv` in the current directory" |
| Chart | "Create a faceted line chart with one subplot per region" |
| Encoding | "Date on the x-axis, revenue on the y-axis, and color for channel" |
| Presentation | "Chinese title, minimal theme, 10 inches wide, 300 DPI" |

If the plot does not appear, explicitly add "**Call `plt.show()` at the end to display the plot**" or "**Call `print()` on the ggplot object at the end**." If there is still no result, see [Troubleshooting](../reference/troubleshooting.md).

!!! tip "Running a script directly is different from running it in DSH"
    Running `python plot.py` yourself in a regular system terminal does not use the DSH runtime environment injected by the plugin. For the plugin to capture images, have the agent in a DSH session run the code, or use the local patch-based startup method provided by the project.
