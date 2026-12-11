# Documentation Maintenance

The project documentation is built with [MkDocs](https://www.mkdocs.org/), [Material for MkDocs](https://squidfunk.github.io/mkdocs-material/), and [mkdocs-static-i18n](https://ultrabug.github.io/mkdocs-static-i18n/).

## Directory Conventions

```text
docs/
├── en/
│   ├── index.md                     # Default language: English
│   ├── getting-started/
│   ├── guide/
│   ├── reference/
│   ├── development/
│   └── project/
├── zh/
│   ├── index.md                     # Simplified Chinese homepage
│   ├── getting-started/             # Same structure as English
│   ├── guide/
│   ├── reference/
│   ├── development/
│   └── project/
└── images/                          # Images shared by both languages
```

`mkdocs.yml` uses `docs_structure: folder`. English source files live in `docs/en/` and are built at the site root as the default language; Chinese source files live in `docs/zh/` and are built under `/zh/`. When switching languages, the i18n plugin looks for a page with the same relative path in the other language.

## Start a Preview

You do not need to add MkDocs to the project dependencies; use a temporary uv environment instead:

```bash
DYLD_LIBRARY_PATH=/opt/homebrew/lib uvx --from 'mkdocs-material[imaging]' \
  --with mkdocs-static-i18n \
  python -m mkdocs serve -a 127.0.0.1:8000
```

Social cards require the Cairo graphics library. `DYLD_LIBRARY_PATH` above is for the current macOS Homebrew environment; it can be omitted on other platforms, but the corresponding Cairo system library must be installed.

Open <http://127.0.0.1:8000/dsh-plot-viewer/>. The Chinese homepage is at <http://127.0.0.1:8000/dsh-plot-viewer/zh/>. The path prefix comes from `site_url` in `mkdocs.yml`; update that setting when deploying to a different address.

After changing Markdown or `mkdocs.yml`, the server normally rebuilds and refreshes automatically. If the port is already in use, change the port after `-a`.

## Build Check

```bash
DYLD_LIBRARY_PATH=/opt/homebrew/lib uvx --from 'mkdocs-material[imaging]' \
  --with mkdocs-static-i18n \
  python -m mkdocs build
```

`mkdocs.yml` already sets `strict: true`, so normal builds also treat warnings as failures. This helps catch broken links, missing pages, and navigation errors. The static site is output to `site/`, which should not be committed to version control.

The social plugin generates Open Graph / Twitter sharing cards for every English and Chinese page under `site/assets/images/social/`. Cards use `Noto Sans SC` so that Chinese titles and descriptions render correctly.

## Add or Modify Pages

1. Add the English page under `docs/en/<appropriate-directory>/`.
2. Add the Chinese page at the same relative path under `docs/zh/`.
3. If adding a new page, register it in `nav` in `mkdocs.yml`.
4. Add the corresponding navigation translation to `nav_translations` for Chinese.
5. Run the strict build and check both languages, in-page links, and language switching in a browser.

A page available in only one language can temporarily fall back to the default language, but readers of the other language will suddenly see untranslated content. Both versions should be completed before formal release whenever possible.

## Images and Links

Place shared images in `docs/images/`:

- Pages in both `docs/en/` and `docs/zh/` use paths relative to the source file, such as `../images/example.png` from either homepage;
- Deeper directories need additional `../` levels accordingly.

Prefer relative source-file links ending in `.md` for internal links, so MkDocs can check their targets at build time and generate the correct multilingual URLs.

## Writing Conventions

- English pages use clear, natural, concise English; Chinese pages use clear, direct Simplified Chinese. Keep command and API names unchanged.
- UI button labels should match the current DSH text, with differences between versions noted where relevant.
- Examples must correspond to supported capture methods; HTML export must not be described as interactive chart support.
- When adding library support, update the support matrix, examples, and required additional dependencies together.
- Do not describe planned features as already implemented.
- Do not include private data, tokens, or sensitive local paths in documentation, screenshots, or logs.
