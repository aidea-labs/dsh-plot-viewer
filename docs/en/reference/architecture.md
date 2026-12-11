# How It Works

This page explains why plotting code produces an image in the right-hand panel and which layer to inspect when troubleshooting. Regular users do not need to start these internal components manually.

## Overall Data Flow

```text
DSH Agent executes a shell command
        │
        ▼
Host plugin injects the language runtime environment
        │
        ▼
Python / R / Stata / MATLAB capture and publish PNG
        │
        ▼
Operating system temporary directory / dsh-plots
        │
        ▼
Directory scan and fs.watch monitoring
        │
        ▼
Read PNG, extract metadata, convert to Base64
        │
        ▼
PlotService (host memory)
        │
        ├── HTTP: initial image list
        └── SSE: new image events
        │
        ▼
Browser PlotStore → right-hand PlotViewer
```

## 1. DSH Plugin Loading

`cordis.patch.yml` registers `dsh-plot-viewer` with an empty configuration:

```yaml
- insert:
    - id: plot-viewer
      name: dsh-plot-viewer
      config: {}
```

The host installs runtime environment injection, the image service, HTTP/SSE endpoints, and the directory watcher in sequence. The browser registers the right-hand **Plots / 绘图** tab and requests image data.

As a result, the plugin has no separate `start` command and does not require users to configure an HTTP port.

## 2. Runtime Environment Injection

The plugin wraps DSH's `shell.execute` and prepares the bridge environment for each language before command execution:

| Language | Primary mechanism |
| --- | --- |
| Python | Adds the packaged `python/` directory to `PYTHONPATH`, sets a dedicated Matplotlib backend and a writable `MPLCONFIGDIR` |
| R | Loads the packaged profile through `R_PROFILE_USER`, while preserving and attempting to load the original user profile |
| Stata | Extends `S_ADO` and installs graphics hooks on non-Windows systems |
| MATLAB | Adds the batch wrapper to `PATH` after locating the real program on macOS/Linux |

!!! warning "Injection applies to every wrapped shell command"
    The wrapper does not first detect whether a command is related to plotting. Every execution receives the bridge environment: `MPLBACKEND` and `MPLCONFIGDIR` are replaced, `R_PROFILE_USER` is pointed to the packaged profile, `PYTHONPATH` and non-Windows `S_ADO` are extended, and the MATLAB wrapper directory may be prepended to `PATH`. There is no per-command opt-in. The original R profile is preserved separately and loaded where possible, but a custom Matplotlib backend is not. Commands unrelated to plotting can therefore also be affected, particularly when they depend on their own backend or startup configuration.

The plugin also registers plotting guidance in the DSH system prompt. The current host always calls `loadPrompt('en')`, so this guidance is English even when the interface is Chinese. It covers Python, R, and Stata, but not MATLAB. This agent guidance is separate from the Viewer's English/Chinese interface localization and does not itself add capture support for another library.

When the plugin is unloaded, it restores the wrapped shell execution function. These environment variables are internal implementation details, not a configuration interface that regular users need to maintain manually.

## 3. Generating PNGs in Each Language

### Python

The dedicated Matplotlib backend runs `savefig(..., format="png")` during `FigureManager.show()`. Matplotlib and its ecosystem therefore generally require `plt.show()`; merely creating a Figure or calling `savefig()` in an arbitrary directory does not automatically bring it into the Viewer.

Python also writes title and timestamp metadata. The title may come from the overall title or an individual subplot title; when there are multiple subplots and no overall title, a generic title is used.

### R

The R profile uses graphics devices and task callbacks to record and replay plotting results, producing PNG at 150 DPI. Base R, ggplot2, lattice, patchwork, and cowplot share this approach, but it depends on checks after top-level statements finish and cannot capture from every arbitrary R process.

### Stata

After invoking the original graphics naming logic, the Stata adapter exports the Graph window content at a width of 1400 pixels and uses content validation to avoid publishing duplicates. It relies on the internal `_gs_addgrname` hook, so compatibility depends on the Stata version and platform.

### MATLAB

The wrapper intercepts only `matlab -batch` and appends export logic after the original statement. When the batch finishes, Figures that remain open and contain content are exported at 150 DPI. Each figure is handled independently, so a failure for one figure does not prevent subsequent images from being processed.

## 4. Directory Watching and the Image Service

The host scans existing files at startup and then uses `fs.watch` to discover new files. It currently processes only:

- Top-level files in `dsh-plots`;
- Lowercase `.png` extensions;
- Images whose filenames have not already been processed.

Each image is read fully into memory, converted to Base64, and assigned its filename as its ID. The service sorts by ID, with no count limit or pagination.

## 5. Browser Communication

| Endpoint | Purpose |
| --- | --- |
| `/api/plot-viewer/plots` | Retrieves the complete image list, including Base64 data |
| `/api/plot-viewer/events` | Receives new images through Server-Sent Events |

The SSE event is named `plot`, and heartbeats are sent periodically. After EventSource reconnects, the client fetches the complete list again; when a new image arrives, it is added to the store and selected.

This design is simple and direct, but many or very large images increase host memory, browser memory, and transfer costs. If an image file is deleted externally, data already loaded into memory is not automatically removed in sync.

## 6. Security Boundaries

The HTTP/SSE endpoints require DSH to use a loopback address, compare the request `Host` header with the configured DSH origin's host and port, and validate DSH connection credentials. They do not inspect a separate `Origin` request header. This is not an image service intended for independent public deployment.

The current image directory and in-memory list have no Session dimension, so images are not isolated between sessions. For further implications, see [Image Storage and Privacy](../guide/storage.md).

## Source Code Entry Points

| Area | Path |
| --- | --- |
| Host plugin assembly | `src/index.ts` |
| Runtime environment | `src/host/runtime.ts` |
| Image watching | `src/host/watcher.ts` |
| HTTP/SSE | `src/host/server.ts` |
| Frontend integration and state | `src/client/index.ts`, `src/client/store.ts` |
| Viewer UI | `src/client/PlotViewer.tsx` |
| Language bridges | `python/`, `r/`, `stata/`, `matlab/` |
