# Roadmap

The following items come from the public plans in the repository README. They describe direction, not implemented features or committed release dates.

## Planned Improvements

- [ ] **Image isolation between Sessions**: Prevent images from different sessions from being mixed into the same view or storage scope.
- [ ] **Optimize storage of images captured by the Viewer**: Improve temporary files, lifecycle, and space management.
- [ ] **Delete historical images**: Provide the ability to delete historical results in the viewer.
- [ ] **Support dynamic, interactive charts**: Explore interactive visualizations beyond static PNG.
- [ ] **Support inserting images into context**: Enable agents to further read and use generated images.
- [ ] **Add plotting/editing-related Skills**: Develop more stable plotting and modification workflows.
- [ ] **Add a diagram tool**: Support natural-language modifications to specific regions or structures within an image.

## How to Interpret the Roadmap

The roadmap is not a support matrix. In particular:

- Image deletion, session isolation, and native interactive charts cannot currently be treated as available capabilities;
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
