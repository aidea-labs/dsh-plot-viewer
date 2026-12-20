# How It Works

This page explains why plotting code produces an image in the right-hand panel and which layer to inspect when troubleshooting. Regular users do not need to start these internal components manually.

## Overall Data Flow

```text
A DSH session runs a shell command
        ↓
The plugin sets the session’s plot directory and language bridges
        ↓
Python / R / Stata / MATLAB writes PNGs into the session directory
        ↓
The host reads saved images and watches the directory for new files
        ↓
The client loads history over HTTP and receives new plots over SSE
        ↓
The current session’s right-hand plot viewer
```

## 1. DSH Plugin Loading

`cordis.patch.yml` registers `dsh-plot-viewer` with an empty configuration:

```yaml
- insert:
    - id: plot-viewer
      name: dsh-plot-viewer
      config: {}
```

The host registers a shell wrapper and the plot endpoints. The browser registers the right-hand **Plots** tab and uses the session ID to request history and subscribe to new plots.

The guide card and the Plots tab title reuse the site logo in `docs/images/logo.svg`. The client build embeds it in the browser bundle.

As a result, the plugin has no separate `start` command and does not require users to configure an HTTP port.

## 2. Runtime Environment Injection

The plugin wraps DSH's `shell.execute` and prepares the bridge environment for each language before command execution:

| Language | Primary mechanism |
| --- | --- |
| Python | Adds the packaged `python/` directory to `PYTHONPATH`, sets a dedicated Matplotlib backend and a writable `MPLCONFIGDIR` |
| R | Loads the packaged profile through `R_PROFILE_USER`, while preserving and attempting to load the original user profile |
| Stata | Extends `S_ADO` and installs graphics hooks on non-Windows systems |
| MATLAB | Adds the batch wrapper to `PATH` after locating the real program on macOS/Linux |

The plugin takes the session ID from the DSH shell execution policy and passes the corresponding directory to the language bridges as `DSH_PLOT_DIR`. In **Workspace Write** mode, it adds that directory to the locations the command can write to. The shell command runs unchanged in read-only mode, without a valid session ID, or if plot storage cannot be prepared.

When enabled, the bridge sets the environment variables listed above for eligible shell commands, including commands that do not draw plots.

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

## 4. Plot Directories and File Reads

Each session has its own directory under `~/.dsh/plot-viewer/<sessionID>/`, or under `$DSH_HOME/plot-viewer/<sessionID>/` when the DSH host uses a custom home. The host scans lowercase `.png` files at the top level of that directory. It reads title and timestamp metadata and converts the image to Base64 text for transfer. The filename without `.png` is the plot ID, which the client uses to merge and deduplicate results.

## 5. Browser Communication

| Endpoint | Purpose |
| --- | --- |
| `/api/plot-viewer/<sessionID>/plots` | Reads the session’s complete plot list from disk |
| `/api/plot-viewer/<sessionID>/events` | Streams plot additions, removals, and restorations for the session through SSE |
| `DELETE /api/plot-viewer/<sessionID>/plots/<plotID>` | Closes an individual plot |
| `POST /api/plot-viewer/<sessionID>/plots/<plotID>/restore?ticket=…` | Restores a closed plot |

SSE is the browser’s live connection for receiving updates from the server. The client loads history after the stream opens. When you switch away, the viewer keeps the connection and loaded plots for 10 minutes. After that it disconnects and releases the cached images, retaining known plot IDs, pending plot IDs, and the selected ID until the client reloads. The next history load detects plots generated during the gap. The viewer only opens automatically for the session on screen, immediately for a new plot or upon returning to a session with pending plots. Initial history alone never opens the viewer.

When a plot is closed in the panel, the host moves its PNG into `.pending-deletion` under the session directory and broadcasts its removal over SSE. The most recently closed plot can be moved back within five seconds. Pending files are normally removed after about ten seconds. Manually deleting a PNG does not send a removal event. History is currently loaded in one request, without pagination.

## 6. Security Boundaries

The HTTP/SSE endpoints require DSH to use a loopback address, compare the request `Host` header with the configured DSH origin's host and port, and validate DSH connection credentials. They do not inspect a separate `Origin` request header. This is not an image service intended for independent public deployment.

The session ID in the request path determines which directory the host reads. The endpoint uses DSH connection authorization, and access to files on disk depends on operating system permissions. See [Image Storage and Privacy](../guide/storage.md).

## Source Code Entry Points

| Area | Path |
| --- | --- |
| Host plugin assembly | `src/index.ts` |
| Runtime environment | `src/host/runtime.ts` |
| Session storage | `src/host/storage.ts` |
| Image watching | `src/host/watcher.ts` |
| HTTP/SSE | `src/host/server.ts` |
| Frontend integration and state | `src/client/index.ts`, `src/client/store.ts` |
| Viewer UI | `src/client/PlotViewer.tsx` |
| Language bridges | `python/`, `r/`, `stata/`, `matlab/` |
