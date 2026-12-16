# Roadmap

This page tracks completed and planned items from the repository README.

## Completed

- [x] [Save plots separately for each session](../guide/storage.md).
- [x] [Delete individual plots and undo](../guide/viewer.md) in the viewer.

## Planned Improvements

- [ ] **Optimize storage of images captured by the Viewer**: Improve automatic cleanup and disk space management.
- [ ] **Support dynamic, interactive charts**: Explore interactive visualizations beyond static PNG.
- [ ] **Support inserting images into context**: Enable agents to further read and use generated images.
- [ ] **Add plotting/editing-related Skills**: Develop more stable plotting and modification workflows.
- [ ] **Add a diagram tool**: Support natural-language modifications to specific regions or structures within an image.

## How to Interpret the Roadmap

The roadmap is not a support matrix. In particular:

- Native interactive charts are still planned;
- Planned "images in context" support does not mean agents can automatically see images in the viewer today;
- New backends and interactive support may require changes to the host, client, and language bridge layers together.

For actually supported features, refer to [Supported Languages and Plotting Libraries](../guide/supported-libraries.md), released versions, and the changelog.

## Join the Discussion

If your use case is affected by any of the limitations above, describe the following in [GitHub Issues](https://github.com/aidea-labs/dsh-plot-viewer/issues):

1. The language, libraries, and DSH environment you use;
2. The workflow you want to accomplish;
3. Current workarounds and their shortcomings;
4. Your specific expectations for interaction, storage, or context capabilities.

Before submitting code, we recommend discussing major architectural changes in an Issue first.
