# 文档维护

项目文档使用 [MkDocs](https://www.mkdocs.org/)、[Material for MkDocs](https://squidfunk.github.io/mkdocs-material/) 和 [mkdocs-static-i18n](https://ultrabug.github.io/mkdocs-static-i18n/) 构建。

## 目录约定

```text
docs/
├── en/
│   ├── index.md                     # 默认语言：English
│   ├── getting-started/
│   ├── guide/
│   ├── reference/
│   ├── development/
│   └── project/
├── zh/
│   ├── index.md                     # 简体中文首页
│   ├── getting-started/             # 与英文保持相同结构
│   ├── guide/
│   ├── reference/
│   ├── development/
│   └── project/
└── images/                          # 两种语言共享的图片
```

`mkdocs.yml` 使用 `docs_structure: folder`。英文源文件位于 `docs/en/`，作为默认语言构建到站点根路径；中文源文件位于 `docs/zh/`，构建到 `/zh/`。切换语言时，i18n 插件会寻找另一语言中相同相对路径的页面。

## 启动预览

无需把 MkDocs 安装进项目依赖，可使用 uv 的临时环境：

```bash
DYLD_LIBRARY_PATH=/opt/homebrew/lib uvx --from 'mkdocs-material[imaging]' \
  --with mkdocs-static-i18n \
  python -m mkdocs serve -a 127.0.0.1:8000
```

社交卡片依赖 Cairo 图像库。上述 `DYLD_LIBRARY_PATH` 用于当前 macOS Homebrew 环境；其他平台可省略，但需要自行安装对应的 Cairo 系统库。

打开 <http://127.0.0.1:8000/dsh-plot-viewer/>。中文首页位于 <http://127.0.0.1:8000/dsh-plot-viewer/zh/>。路径前缀来自 `mkdocs.yml` 中的 `site_url`；部署到其他地址时应同步调整该配置。

修改 Markdown 或 `mkdocs.yml` 后，服务通常会自动重新构建并刷新。端口被占用时，更换 `-a` 后的端口。

## 构建检查

```bash
DYLD_LIBRARY_PATH=/opt/homebrew/lib uvx --from 'mkdocs-material[imaging]' \
  --with mkdocs-static-i18n \
  python -m mkdocs build
```

`mkdocs.yml` 已设置 `strict: true`，因此普通构建也会把警告视为失败，适合发现失效链接、缺失页面和导航配置错误。静态站点输出到 `site/`，该目录不应提交到版本库。

社交插件会为每个中英文页面生成 Open Graph / Twitter 分享卡片，输出到 `site/assets/images/social/`。卡片使用 `Noto Sans SC`，以避免中文标题和描述出现方框。

## 添加或修改页面

1. 在 `docs/en/<对应目录>/` 添加英文页面。
2. 在 `docs/zh/` 下以相同相对路径添加中文页面。
3. 如果增加了新页面，在 `mkdocs.yml` 的 `nav` 中注册。
4. 在中文语言的 `nav_translations` 中补充对应导航译文。
5. 运行严格构建，并在浏览器中检查两种语言、页面内链接和语言切换。

暂时只提供一种语言的页面虽然可以回退到默认语言，但会让另一种语言的读者突然看到未翻译内容，正式发布前应尽量补齐。

## 图片与链接

共享图片放在 `docs/images/`：

- `docs/en/` 和 `docs/zh/` 中的页面都使用相对于源文件的路径，例如两种语言首页均使用 `../images/example.png`；
- 更深的目录需要相应增加 `../` 层级。

内部链接优先使用以 `.md` 结尾的相对源文件链接，让 MkDocs 在构建时检查目标并生成正确的多语言 URL。

## 写作约定

- 中文页面使用清晰、直接的简体中文，命令和 API 名称保留原文。
- 用户界面按钮以当前 DSH 实际文案为准，并注明不同版本可能存在的差异。
- 示例必须对应受支持的捕获方式；没有把 HTML 导出描述成交互式图表支持。
- 新增库支持时同步更新支持矩阵、示例和所需额外依赖。
- 不把规划中的功能写成已经实现。
- 不在文档、截图和日志中放入私人数据、令牌或本机敏感路径。
