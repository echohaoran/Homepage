# 当前交接（2026-10-28）

主页已切换到 `site/`，运行 `npm run dev` 开发、`npm run build` 生成纯静态 `dist/`。生产环境实际使用 Cloudflare Worker `terminal-blog` 的 Git 构建，生产分支为 `main`，构建命令为 `npm run build`，部署命令为 `npx wrangler deploy --assets ./dist --name terminal-blog --compatibility-date 2026-08-14`。旧 `/posts/*` 和 `/rss.xml` 通过 `site/public/_redirects` 跳转至博客首页。

2026-10-28 已将页面与联系方式页脚发布至 `https://echohaoran.top`；内容提交 `4e71127` 的 Cloudflare 版本 `52fa92e9` 状态为就绪，线上主页、Shell、图标、收款二维码及旧路径跳转均已验证。原生产版本 `d5d6d28d` 保留在 Cloudflare 部署历史中，可用于回滚。

首页六面盒子、信号互动与回退逻辑在 `site/scripts/box.js`；默认静音，音效由用户开启。项目不需要在构建时克隆内容仓库。原 `src/` 和旧脚本仅作历史保留，不参与构建；旧文章派发工作流已改为静态构建检查。

收集完五个信号后播放过场并打开 Shell；命令解析与 Tab 补全在 `site/scripts/shell.js`，`cd ~` 返回盒子并重置游戏。切换到 Shell 时停止后台 Three.js 与代码雨动画，返回后恢复。

声音由 `site/scripts/audio.js` 负责：用户启用后以 Tone.js 合成背景音乐和交互提示音，并通过节拍事件驱动视觉脉动。Shell 与主页共用开关，切换标签页时暂停播放。

---

以下为旧版博客的历史交接。

# Handoff

## Status

Implemented a Bash-style filesystem interface for the Astro Markdown blog.

Added a Linux-style boot/welcome landing screen. It introduces EchoSpace and Echo HaoRan, then unlocks the terminal homepage after a double-Enter, “进入” click, or click anywhere on the welcome screen. The simulated session uses `sessionStorage`.

Migrated local image references now point to the existing R2 public domain at `https://images.echohaoran.top/my-blog/posts/...`. Added a checksum-aware S3-compatible R2 upload command for `public/images/`.

Terminal article listings use original Markdown filenames rather than ASCII-slugged titles, avoiding collisions among Chinese article names.

Items emitted by `ls` are interactive buttons: users can click folders, articles, RSS, or 关于我 instead of typing the equivalent command.

Long article listings now show 10 titles per page; the clickable `-- 更多 --` control runs `more` to load the next ten.

Article titles now render one per line. The final list row exposes previous and next page controls.

Tab completion now cycles matching candidates on repeated Tab, with Shift+Tab for reverse cycling, similar to fish.

The footer command hint is now fully clickable. `ls`, `pwd`, `clear`, `help`, and `RSS` execute immediately; `cd` and `cat` prefill the prompt for the next selection.

Every command now scrolls the active prompt into view, including after `clear`.

The header is now a responsive `ECHO—SPACE` wordmark rather than unreliable pixel/block glyphs. The interface palette and type stack use GitHub Dark conventions.

Project documentation (`README.md`, `spec.md`, `handoff.md`, and `memory.md`) has been consolidated in `docs/`.

The entire ECHO—SPACE header is now a keyboard-accessible link to the visual blog at `https://blog.echohaoran.top`.

Added terminal-style header buttons for Bitwarden, Obsidian, and Gitee. Each opens its service in a new tab.

Added the `./searXNG` header button, opening `https://search.echohaoran.top` in a new tab.

Added a root `LICENSE` using the MIT License (copyright 2026 Echo HaoRan).

The terminal identity is `echo@space` across the prompt, rendered command history, welcome copy, article metadata, and README.

The homepage now shows the ten most recent article titles immediately below the system-status line. Each title is a single-line terminal item and opens its full inline `cat` preview directly from the root.

Configured source-content automation: `npm run dev` and `npm run build` both perform a sparse checkout of only `echohaoran/my-blog/src/content/posts` into a temporary ignored directory and render from it. No post copies remain in this repository. `repository_dispatch` events make an empty `main` commit to trigger Cloudflare Pages. The source workflow needs a `TERMINAL_BLOG_DISPATCH_TOKEN` secret; Cloudflare only needs `MY_BLOG_READ_TOKEN` when the source repo is private.

Verified `https://echohaoran.top` after its root-domain binding: its welcome screen reported 600 indexed Markdown posts, terminal entry worked, and `ls` inside `文章` displayed the source titles including `Suno宣布为AI歌曲加水印`.

Cloudflare Pages uses `npm install` without a committed platform-specific lockfile, ensuring the correct Linux Rollup optional binary is installed.

Cloudflare Workers Git builds must deploy the already generated `dist` directory with `npx wrangler deploy --assets ./dist --name terminal-blog --compatibility-date 2026-08-14`. Do not use the auto-detected Astro deploy command: it runs a second local-content build after `npm run build` and produces an empty article collection.

Production verification on 2026-08-14 passed after this fix: `echohaoran.top` shows the 10 recent article titles, the `./searXNG` link, and `cd 文章` → `ls` renders source-backed articles with `下一页 → (10/600)`.

Captured a browser-verified homepage screenshot at `docs/assets/terminal-home.png` and embedded it in `docs/README.md`.

Migrated 600 original Markdown posts (plus the existing starter post) and 117 locally hosted post images. Remote image URLs remain intact, as in the source posts.

## Files

- `src/components/Terminal.astro` — terminal filesystem command interpreter
- `src/components/BootLogin.astro` — boot messages, welcome content, and entry interactions
- `src/pages/index.astro` — terminal blog home
- `.content-source/src/content/posts/` — temporary, ignored checkout of the Markdown article collection
- `public/images/posts/` — copied local article media
- `scripts/upload-r2-images.mjs` — idempotent Cloudflare R2 uploader
- `.env.example` — required R2 environment variables (without secrets)
- `src/pages/posts/[...slug].astro` — generated article pages
- `src/pages/rss.xml.js` — RSS feed

## Verification

`npm run build` completed successfully, generating 601 article pages plus the homepage and RSS feed. `cat` retrieves the article page and injects its fully rendered `[data-post-content]` markup into the terminal.

The final build after adding the login screen completed successfully (602 generated pages).

The final build after switching local media URLs to R2 completed successfully. Upload was not executed because R2 credentials were not supplied.

## Smoke test

Ran browser smoke tests for welcome entry, root `ls`, article and archive navigation, full `cat` rendering, and the about dialog. Corrected the discovered `/styles/global.css` development 404 by importing the stylesheet through Astro's module pipeline.
