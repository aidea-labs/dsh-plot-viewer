# Contributing Guide

Contributions to DSH Plot Viewer are welcome through Issues, documentation improvements, bug fixes, and new backend support. This page describes the local development workflow; before submitting, also read `CONTRIBUTING.md` in the repository root.

## Load the Local Plugin in DSH Desktop

Install Git, Node.js 24 (the version used by the release workflow), and the DeepSeek Harness desktop app. Then build the project:

```bash
git clone https://github.com/aidea-labs/dsh-plot-viewer.git
cd dsh-plot-viewer
npm ci
npm run build
pwd
```

Open **Plugins** in DSH. In **Add Plugin**, paste the absolute path printed by `pwd`. It is the repository root containing `package.json`. After changing the plugin, run `npm run build` again and reload the plugin so DSH picks up the updated build.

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
