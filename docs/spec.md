# Terminal blog filesystem

Build an Astro-powered terminal blog whose homepage behaves like a small Bash filesystem.

## Requirements

- `ls` at root lists `文章/`、`归档/`、`RSS*`、`关于我`.
- `cd 文章` lists every Markdown post and `cat <filename>` previews it.
- `cd 归档`, then `cd YYYY-MM`, exposes date-grouped posts with the same preview command.
- `./RSS` opens the generated RSS feed; `cat 关于我` opens an internal modal.
- Support `pwd`, `cd ..`, `clear`, `help`, history, and tab completion.
- Render Markdown posts and associated local assets directly from `echohaoran/my-blog`. `cat` must embed the fully rendered Astro article, including Markdown formatting and images.
- Before entering the homepage, simulate a Linux boot and welcome sequence. Show the blog and author introduction; double-press Enter, click “进入”, or click the welcome screen to continue for the browser session.
- Store article images in Cloudflare R2 and reference the public custom domain from Markdown. Provide a repeatable, checksum-aware upload workflow without placing R2 credentials in source control.
- Preserve original Markdown filenames in terminal listings so every migrated article has a unique `cat` target, including Chinese titles.
- Make every item emitted by `ls` mouse-accessible: directories run `cd`, files run `cat`, and RSS opens the feed.
- Long post listings show 10 article titles at a time and expose a clickable, Bash-like `more` continuation.
- Post lists render one title per line, with an explicit final-row previous/next pagination control.
- Tab completion follows fish-like cycling: repeated Tab rotates matching candidates and Shift+Tab rotates backwards; changing input resets the cycle.
- Provide clickable quick commands for non-shell users: execute safe no-argument commands directly and prefill `cd` / `cat` for guided interaction.
- After every command, automatically scroll the terminal prompt into view so subsequent input is never hidden below accumulated output.
- Homepage branding must read `ECHO-SPACE` as a stable text mark (not pixel glyph art), with GitHub Dark colors and a GitHub-style system monospace stack.
- Documentation is maintained under `docs/` only.
- The complete `ECHO—SPACE` header links to `https://blog.echohaoran.top` for the visual blog.
- Header service buttons open Bitwarden, Obsidian, Gitee, and searXNG in a new tab.
- The interactive terminal identity and prompt are `echo@space`.
- The homepage shows the ten most recent article titles immediately below the system-status line; each title opens the same fully rendered `cat` preview.
- Development and production builds must clone `echohaoran/my-blog` and render its `src/content/posts`; this repository must not retain copied post Markdown. A push in that source repository triggers a Pages rebuild through GitHub repository dispatch.
