# Memory

- The previous imported artifact was already absent when the rebuild began; leftover build cache files were relocated out of this workspace to `/Users/echowang/git/terminal-blog-previous-artifacts`.
- The workspace now holds an Astro terminal blog. Articles use the `posts` content collection under `src/content/posts/`, with generated post pages and RSS.
- Homepage navigation now follows a virtual filesystem: root → `文章` or `归档` → date folders, with `cat` previews; `./RSS` opens the feed and `cat 关于我` opens a native dialog.
- Migrated the original `/Users/echowang/git/my-blog` content: 600 Markdown posts, 117 local post images, and original remote image references. The target's Astro schema supports the original `published` / `updated` frontmatter fields alongside the new aliases.
- The root page now starts at a client-side simulated Linux welcome screen. Double-press Enter, click “进入”, or click the page to continue; it stores that state in sessionStorage and is presentation-only, not real access control.
- Image workflow follows the source blog's R2 convention: `https://images.echohaoran.top/my-blog/`. The 117 migrated local images use `my-blog/posts/` keys; `npm run images:upload` uploads source files from `public/images` using R2 S3 API credentials in `.env` and skips matching SHA-256 metadata.
- Terminal `ls` now presents each migrated post's original Markdown filename, which is the canonical and unique argument for `cat`.
- `ls` output items are now clickable buttons routed through the same command interpreter as keyboard input.
- Article listings display human-readable post titles, paginate at 10 entries, and use a clickable `more` continuation while retaining original filenames internally for unambiguous `cat` actions.
- Article listing pages are single-column; the last row provides clickable previous/next navigation instead of an inline more marker.
- The terminal now uses a GitHub Dark-inspired palette (`#0d1117` background, `#c9d1d9` text, `#58a6ff` actions) with a CSS `ECHO—SPACE` wordmark rather than pixel glyph art.
- Project documentation lives in `/docs`.
- The ECHO—SPACE wordmark links to `https://blog.echohaoran.top`.
- `docs/README.md` includes a browser-captured homepage screenshot at `docs/assets/terminal-home.png`.
- Terminal Tab completion now cycles all context-aware candidates; Shift+Tab reverses and typing resets the completion state.
- The command hint footer is a clickable quick-action bar: no-argument commands execute, while `cd` and `cat` prepare the prompt for guided entry.
- Terminal output appends now scroll the active prompt into view; `clear` does the same after removing output.
- Browser smoke testing used ego-browser. It confirmed entry, filesystem navigation, rendered `cat`, archive folders, and the about modal. BaseLayout now imports global CSS instead of linking to an unavailable `/styles/global.css` static URL.
