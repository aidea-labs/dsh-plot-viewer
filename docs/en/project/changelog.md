# Changelog

This page summarizes major version changes. For authoritative commit links and subsequent releases, refer to [CHANGELOG.md](https://github.com/aidea-labs/dsh-plot-viewer/blob/main/CHANGELOG.md) in the repository root and [GitHub Releases](https://github.com/aidea-labs/dsh-plot-viewer/releases).

## 1.1.1

Release date: 2026-12-04

### Fixes

- Updated DSH package metadata and the bundle patch to improve registration of the plugin as an installable bundle.

## 1.1.0

Release date: 2026-12-04

### Features

- Added image metadata support.
- Registered `dsh-plot-viewer` as an installable bundle.
- Added image thumbnails and zoom controls.
- Viewer text now follows the DSH language setting.

### Fixes

- Pointed `MPLCONFIGDIR` to a sandbox-writable temporary directory, reducing Matplotlib configuration directory permission issues.
- Restored image display in DSH Desktop.

## 1.0.0

Release date: 2026-12-02

The first public release included:

- DSH client plotting panel and entry point;
- Image downloads;
- Image server and directory watching;
- Python Matplotlib capture backend;
- Runtime environment variable injection;
- The basic workflow for displaying plotting results in DSH.

Full change records:

- [1.1.1](https://github.com/aidea-labs/dsh-plot-viewer/compare/v1.1.0...v1.1.1)
- [1.1.0](https://github.com/aidea-labs/dsh-plot-viewer/compare/v1.0.0...v1.1.0)
