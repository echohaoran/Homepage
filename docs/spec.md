# 当前规格：EchoSpace 静态主页（2026-10-28）

- 单页终端风格主页采用黑金配色，以及黑客帝国风格的代码雨与扫描线；桌面以单屏呈现，移动端优先展示导航入口。
- 访问时呈现短暂启动过场，主页展示文字解密和数字流；减少动态效果时直接显示静态内容。
- 明确链接至博客、AI-News 和 GitHub，以及公开项目仓库；不展示个人敏感资料。
- 主页和 Shell 页脚统一提供公开联系方式、站点链接及自愿支持入口；二维码可通过鼠标、触屏和键盘查看。
- Three.js 立体盒子支持拖动旋转和按键选面；正面保留信号收集，侧面点击可访问对应入口，背面显示公开个人介绍。提供键盘可用的收集、重置及可选音效控制。
- 收集五个信号后播放过场并进入 Shell；`ls` 列出入口，`cat` 查看介绍，`cd <名称>` 跳转，`cd ~` 返回主页。支持命令历史以及 Tab / Shift+Tab 补全。
- Tone.js 背景音乐和按钮音效默认关闭，用户启用后按需加载；音乐节拍驱动代码雨光效，主页和 Shell 均可静音。支持减少动态效果，WebGL 不可用时可通过按钮继续互动。
- 使用 Astro 静态构建并发布到 Cloudflare Pages；旧文章和 RSS 只重定向到博客首页。

---

以下为旧版博客的历史规格，不再适用于首页。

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
