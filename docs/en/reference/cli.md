# CLI and Environment Diagnostics

The `dsh-plot-viewer` npm package includes a very small command-line tool. During normal use, DSH loads the plugin automatically; the CLI is primarily used to view the version and check plotting environments. Running the current CLI through `npx` or a local installation requires Node.js 20 or newer.

## Command Overview

If the command is not directly on your PATH, you can invoke it through `npx`:

```bash
npx dsh-plot-viewer --help
npx dsh-plot-viewer --version
npx dsh-plot-viewer doctor
```

With a local package or global installation, you can also run it directly:

```bash
dsh-plot-viewer --help
dsh-plot-viewer -v
dsh-plot-viewer doctor
```

| Command | Description |
| --- | --- |
| `dsh-plot-viewer` | Prints help |
| `-h`, `--help` | Prints help |
| `-v`, `--version` | Prints the plugin package version |
| `doctor` | Checks plotting environments in the current shell |
| `doctor --help` | Prints doctor help |

There are currently no `start`, `config`, `set`, `clean`, or `clear` subcommands, and no `--output`, `--port`, or `--format` options. The plotting service is managed by the DSH plugin system.

## What doctor Checks

`doctor` checks the plotting environment from your current shell. Here is an example.

```text
Plot Viewer - Doctor
====================

Python        /path/to/python3
  Matplotlib  3.9.4
  seaborn     Not installed
  pandas      2.3.3
R             /path/to/Rscript
  ggplot2     4.0.4
Stata         Not found
MATLAB        Not found

Checked from the current shell.
```

| Runtime | What is checked |
| --- | --- |
| Python | Tries `python3`, then `python` if the probe fails. Reports the first successful interpreter’s path and installed versions of Matplotlib, seaborn, and pandas. |
| R | Looks for `Rscript` first, then `R`. Reports the executable path and the ggplot2 version in that environment. |
| Stata | Reports the executable path found on `PATH`. |
| MATLAB | Reports the executable path. On macOS it also looks for standard MATLAB installations under `/Applications`. |

## How to Read the Results

- `Not found` means the command could not be located.
- `Not installed` means a package is missing from the environment being checked. If Python or R is unavailable, its package version rows are omitted.
- `Check failed` means a version check could not complete. Read the command output and check that the interpreter runs in your shell.
- The command exits with status 1 only when none of the four runtime checks finds a usable Python interpreter or a matching R, Stata, or MATLAB executable. Read each row even when it exits successfully.

If DSH uses a different Python or R environment, confirm the actual path in the DSH session before installing missing packages there. See [Troubleshooting](troubleshooting.md) for the commands.

`doctor` reads package versions for Python and R and locates the Stata and MATLAB executables. To verify plot capture and display, run a minimal [Quickstart](../getting-started/quickstart.md) example in a DSH session.
