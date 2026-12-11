# Contributing Guide

Contributions to DSH Plot Viewer are welcome through Issues, documentation improvements, bug fixes, and new backend support. This page describes the local development workflow; before submitting, also read `CONTRIBUTING.md` in the repository root.

## Prepare Your Environment

You need:

- Git;
- Node.js 20 or newer and npm (the release workflow currently uses Node.js 24);
- A DeepSeek Harness CLI suitable for debugging;
- At least one plotting runtime. For documentation- or frontend-only changes, you do not need to install every language environment at once.

Clone the repository and install dependencies:

```bash
git clone https://github.com/aidea-labs/dsh-plot-viewer.git
cd dsh-plot-viewer
npm install
npm run build
```

To update the DSH CLI:

```bash
npm install -g @deepseek-ai/dsh
```

## Build and Watch

| Command | Purpose |
| --- | --- |
| `npm run build` | Compiles TypeScript and bundles the browser client |
| `npm run dev` | Watches TypeScript files and compiles continuously; does not replace the client bundling step |
| `npm test` | Currently a placeholder for "no tests configured" and returns a failure |

`npm run build` runs `tsc` and `scripts/build-client.mjs`. After modifying the React client, run a full build rather than relying only on `tsc --watch`.

The project does not currently have an automated test suite, so a successful build does not mean all language backends have been verified. When submitting related changes, manually test at least the affected paths with minimal examples.

## Start DSH with the Patch

The repository's `cordis.patch.yml` registers the local `dsh-plot-viewer` with DSH:

```yaml
- insert:
    - id: plot-viewer
      name: dsh-plot-viewer
      config: {}
```

Start from the project root:

```bash
npm run build
dsh web --patch "$PWD/cordis.patch.yml"
```

Then run a minimal Matplotlib example in a DSH session. After modifying server or client code, rebuild and restart/refresh the debugging instance as needed.

## Prepare a Python Test Environment

You can use uv, venv, or Conda. Here is an example using uv:

```bash
uv venv .venv
uv pip install --python .venv/bin/python matplotlib
```

After making DSH actually use this interpreter, run the minimal example:

```python
import matplotlib.pyplot as plt

plt.plot([1, 2, 3], [2, 4, 3])
plt.show()
```

Install other backends as needed, for example:

```bash
uv pip install --python .venv/bin/python seaborn pandas plotnine networkx
```

Plotly, Altair, Bokeh, Graphviz, and PyVista may require additional rendering dependencies; installing the Python package alone may not be enough.

## Code Structure

| Path | Contents |
| --- | --- |
| `src/host/` | DSH server-side plugin, runtime environment injection, and image watching |
| `src/client/` | React plotting panel, styles, and DSH client integration |
| `src/shared/` | Types and constants shared by frontend and backend |
| `src/doctor/` | Environment diagnostic command |
| `python/` | Python plotting capture bridge |
| `r/` | R profile and graphics capture logic |
| `stata/` | Stata graphics export ado files |
| `matlab/` | MATLAB batch wrapper and Figure export |
| `scripts/` | Client build scripts |
| `docs/` | MkDocs documentation |

For architecture and data flow details, see [How It Works](../reference/architecture.md).

## Before Submitting Changes

1. Run `npm run build` and confirm that TypeScript compilation and client bundling succeed.
2. Test the languages and libraries affected by your changes with minimal examples.
3. For UI changes, check the empty state, single image, multiple images, very tall images, and loading failure states.
4. For runtime changes, confirm that existing user environment variables and profiles are not overwritten unexpectedly.
5. Update affected content in the README, support matrix, troubleshooting guide, or changelog.
6. Do not commit temporary images, virtual environments, secrets, or local debugging logs.

If you modify the documentation, follow [Documentation Maintenance](documentation.md) to run a strict build and check both the English and Chinese pages.

## Report Issues

An Issue that is easy to diagnose should include:

- DSH, plugin, operating system, and language runtime versions;
- Plotting libraries used and their versions;
- Minimal reproduction code;
- Expected and actual results;
- Terminal errors, DSH logs, or `doctor` output;
- For image-related issues, whether the image was written to disk or only failed to display.

Remove personal information, access tokens, and other sensitive content from data files, logs, and screenshots.

## Releases

The repository uses Release Please and GitHub Actions to publish the npm package. Regular contributors do not need to run `npm publish` manually; versions and release notes are managed by the maintenance workflow. The project uses the MIT License.
