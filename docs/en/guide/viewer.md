# Using the Plot Viewer

The plot viewer is located in the DSH right sidebar. Its label is **Plots** in the English interface and **绘图** in the Chinese interface. It displays static PNGs captured by the plugin and provides controls for switching among images, zooming, and downloading.

## Open the Panel

Select the **Plots** tab on the right side of a DSH session. Before any images have been captured, the panel displays "No plots available." This usually means there are no results yet, not necessarily that the plotting code failed.

When a new plot is generated in the current session, the plugin opens its **Plots** tab and selects the image. Plots generated in a background session are saved without changing the session you are using. When you return to that session, the panel opens and selects the newest plot that has yet to be automatically displayed. If you close the panel and return again without any new plots, the viewer respects your panel layout. You can also open the panel manually to see saved plots. Existing history on your first visit to a session is available without automatically opening the panel.

!!! warning "An empty or stale panel is not conclusive"
    Initial list-request and SSE connection failures are currently written to the developer console rather than presented as a dedicated visible error. An empty panel or old history can therefore also indicate an authorization or network problem. If you expected a new plot, inspect the DSH logs and browser/developer-console messages instead of relying only on the empty-state text.

## Interface Overview

| Area | Function |
| --- | --- |
| Main preview | Displays the current image; scroll when the image extends beyond the visible area |
| Toolbar | Zoom, fit to window, original size, and download |
| Image information | Displays the original pixel width and height, and the PNG format |
| Thumbnail strip | Appears on the right and lets you switch between plots or close one |
| Empty/error states | Indicate that there are no plots or that the image cannot be previewed, respectively |

When the historical list is first loaded, the last image in the list is usually selected. When new plots are automatically displayed, the newest one is selected.

## Zoom Images

### Zoom Out and In

Click `−` or `+` to multiply the current scale by `0.8` or `1.25`, respectively. Manual zoom is limited to between 1% and 400%.

### Fit to Window

Click the fit-to-window icon to scale the image to the available width and height of the preview area. Small images are not enlarged beyond their original size. This button fits the image to the window; it is not a full-screen button.

### Original Size

Click `1:1` to display the image at 100%. Large images may extend beyond the viewport; use the preview area's scrollbars to inspect details.

Every change to the zoom mode resets the preview scroll position to the upper-left corner. Mouse-wheel zoom and drag-to-pan are not currently supported.

## Switch Among Multiple Images

Click any thumbnail to switch to it. The number to the left of a thumbnail indicates its position in the current list and does not necessarily correspond to a turn in the conversation.

Keyboard controls:

1. Use Tab to move focus to a thumbnail;
2. Press <kbd>↑</kbd> or <kbd>↓</kbd> to select the previous or next image;
3. The viewer scrolls the focused thumbnail into view.

Title metadata from Python images is used for thumbnail tooltips and accessibility labels, but the main preview area does not have a separate title bar. R, Stata, and MATLAB do not necessarily provide equivalent title metadata at present.

## Delete a Plot and Undo

Hover over a thumbnail in the right sidebar and click its `×`. You can also close the last remaining plot. The remaining plots are renumbered in order.

The notice at the top of the panel shows the plot’s number at the time it was closed, along with its title when available. Click **Undo** within five seconds. You can also press <kbd>⌘</kbd>+<kbd>Z</kbd> on macOS or <kbd>Ctrl</kbd>+<kbd>Z</kbd> on Windows/Linux while keyboard focus is in the Plots panel.

If you close several plots, only the most recently closed plot can be restored. Undoing that closure does not make earlier ones eligible again. If restoration fails, the panel shows “Could not restore the plot.” See [Image Storage and Privacy](storage.md) for when the file is removed from disk.

## Download Images

Click the download icon in the toolbar to save the **currently selected image** as a PNG. The filename comes from the image ID, not the chart title:

```text
<plot-id>.png
```

The download directory is determined by the DSH desktop environment or browser. Downloading does not delete the original file from the session directory or modify the original plotting script.

## Image Loading Failures

If the main area displays "Preview unavailable," or a thumbnail changes to a missing-image icon:

1. Select another image to determine whether the problem affects only one image;
2. Refresh or reload the DSH interface to request the image list again;
3. Check whether the generation process finished completely and whether the image is corrupt;
4. Test again with a minimal Matplotlib example;
5. Follow [Troubleshooting](../reference/troubleshooting.md) to collect diagnostic information.

## Operations Not Currently Available

The viewer does not yet support:

- Clearing all plot history at once;
- Copying images to the clipboard;
- Saving directly to a specified project directory;
- Rotation, full screen, drag-to-pan, or mouse-wheel zoom;
- Editing charts directly in the panel;
- Native Plotly-style interactions such as hover and filtering;
- Inserting images directly back into the conversation for the model to read.

To modify a chart, ask the agent in the conversation to change the code and regenerate it. For related plans, see the [Roadmap](../project/roadmap.md).
