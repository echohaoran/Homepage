# 当前版本：EchoSpace 个人主页

当前首页通过 Three.js 立体盒子提供博客、AI-News、GitHub 等导航和信号收集互动。收集五个信号可进入支持 `ls`、`cat`、`cd`、`cd ~` 和 Tab 补全的 Shell。背景音乐和按钮音效使用 Tone.js，默认关闭，用户主动开启后才加载；主页与 Shell 都可静音。Astro 静态构建使用 `site/`，不再拉取文章内容。生产环境使用 Cloudflare Worker 的 Git 构建：`npm run build` 后通过 `npx wrangler deploy --assets ./dist --name terminal-blog --compatibility-date 2026-08-14` 发布。旧文章与 RSS 路径通过 `site/public/_redirects` 跳转至博客首页。

以下是旧博客的历史文档，不代表当前首页功能或构建方式。

---

# echo@space terminal blog

A terminal-inspired Astro blog. Article Markdown has one source of truth: [`echohaoran/my-blog`](https://github.com/echohaoran/my-blog).

The interface uses a GitHub Dark-inspired terminal palette and an `ECHO—SPACE` text wordmark that stays clear across monospace fonts.

![Terminal blog homepage](assets/terminal-home.png)

## Run

```bash
npm install
npm run dev
```

Build a production version with `npm run build`.

## Content source and automatic deployment

Both development and production use sparse Git checkout to download only `src/content/posts/` from [`echohaoran/my-blog`](https://github.com/echohaoran/my-blog), then render those Markdown files. This repository intentionally contains no post copies. `npm run dev` performs the checkout before starting Astro. If `my-blog` is private, add `MY_BLOG_READ_TOKEN` as a Cloudflare Pages environment variable; it needs read-only access to that repository.

When `my-blog` changes, its GitHub Actions workflow sends a repository-dispatch event to this repository. The resulting empty commit triggers Cloudflare Pages through the connected `main` branch. Configure `TERMINAL_BLOG_DISPATCH_TOKEN` in `my-blog` as a fine-grained GitHub token with **Contents: Read and write** on `echohaoran/Terminal-Blog`.

Cloudflare Workers Git-build settings: production branch `main`, build command `npm run build`, and deploy command `npx wrangler deploy --assets ./dist --name terminal-blog --compatibility-date 2026-08-14`. Add `MY_BLOG_READ_TOKEN` in **Settings → Environment variables** only when needed; never commit it. The project intentionally omits a platform-specific lockfile so Cloudflare installs the compatible Linux Rollup binary.

On first visit, the homepage presents a simulated Linux boot/welcome sequence. Double-press Enter, click “进入”, or click anywhere on the page to open the terminal blog for the current browser session. This is a visual interaction, not server-side authentication.

After entering, the homepage shows the 10 most recent article titles below the system-status message. Each title is a single-line button that opens the same fully rendered inline preview as `cat`.

The header also links to Bitwarden, Obsidian, Gitee, and the `./searXNG` search service.

Articles live in `my-blog/src/content/posts/` as Markdown. The collection supports `published`, `updated`, `category`, `image`, `tags`, and `draft` frontmatter.

## Images / Cloudflare R2

Article media uses the original public R2 custom domain: `https://images.echohaoran.top/my-blog/`. Migrated local image references now use the `my-blog/posts/` prefix, while original remote references remain unchanged.

1. Copy `.env.example` to `.env` and fill in Cloudflare R2 S3 API credentials.
2. Run `npm install` if the AWS SDK is not already available.
3. Run `npm run images:upload`.

The upload is idempotent: it stores a SHA-256 checksum in R2 object metadata and skips unchanged files. Do not commit `.env`.

## Commands

At the root run `ls`, then use `cd 文章` or `cd 归档`. `ls` lists posts or date folders; use `cat <filename>` to render the full Markdown article inline, including images and formatting. Other supported commands are `cd ..`, `pwd`, `clear`, `help`, `cat 关于我`, and `./RSS`.

## License

This project is released under the [MIT License](../LICENSE).
