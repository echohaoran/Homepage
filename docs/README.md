# echo@studio terminal blog

A terminal-inspired Astro blog, using original identity and content. Articles are managed as Markdown files under `src/content/posts/`.

The interface uses a GitHub Dark-inspired terminal palette and an `ECHO—SPACE` text wordmark that stays clear across monospace fonts.

![Terminal blog homepage](assets/terminal-home.png)

## Run

```bash
npm install
npm run dev
```

Build a production version with `npm run build`.

## Content source and automatic deployment

Production builds use sparse Git checkout to download only `src/content/posts/` from [`echohaoran/my-blog`](https://github.com/echohaoran/my-blog), then render those Markdown files. The local fallback remains `src/content/posts/`, so `npm run dev` works without a clone. If `my-blog` is private, add `MY_BLOG_READ_TOKEN` as a Cloudflare Pages environment variable; it needs read-only access to that repository.

When `my-blog` changes, its GitHub Actions workflow sends a repository-dispatch event to this repository. The resulting empty commit triggers Cloudflare Pages through the connected `main` branch. Configure `TERMINAL_BLOG_DISPATCH_TOKEN` in `my-blog` as a fine-grained GitHub token with **Contents: Read and write** on `echohaoran/Terminal-Blog`.

Cloudflare Pages settings: production branch `main`, build command `npm run build`, output directory `dist`. Add `MY_BLOG_READ_TOKEN` in **Settings → Environment variables** only when needed; never commit it. The project intentionally omits a platform-specific lockfile so Cloudflare installs the compatible Linux Rollup binary.

On first visit, the homepage presents a simulated Linux boot/welcome sequence. Double-press Enter, click “进入”, or click anywhere on the page to open the terminal blog for the current browser session. This is a visual interaction, not server-side authentication.

Articles live in `src/content/posts/` as Markdown. The current collection was migrated from the original blog and supports its `published`, `updated`, `category`, `image`, `tags`, and `draft` frontmatter.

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
