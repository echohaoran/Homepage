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
