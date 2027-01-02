# 当前项目上下文

## 2027-01-02 平铺等距 CD 画廊与 EchoNote「AI 百科全书」口径统一

- 2027-01-02 翻面增强：VOL.01（个人介绍）与 VOL.04（联系与合作）改为点击原地 3D 翻面卡片（`perspective` + `preserve-3d` + `backface-visibility: hidden` + `rotateY(180deg)`），撤除页面下方 `#about` / `#contact` 大面板。个人简介/技术栈徽标收纳进 VOL.01 封底；邮箱复制、社媒入口与公众号/QQ 二维码按钮收纳进 VOL.04 封底，二维码点击弹出居中大图（`Esc` / 遮罩 / 关闭按钮关闭）。底部标题右侧改为翻转图标，支持独立翻面、点击返回按钮/底部标题或 `Esc` 翻回。

- 彻底移除 Three.js WebGL 轮盘/旋转、拖拽与前后翻页/封底翻盖切换机制（移除 `site/scripts/home.js` 引用并删除该脚本），改为纯 CSS 亚克力 CD 陈列架。
- 全部 5 张 CD 在静态 HTML 中直接平铺完整展示（桌面 1440px 为 5 列等宽等间距居中，<1280px 为 3 列、<768px 为 2 列居中，末行自动对称居中，无横向溢出）。每张 CD 保留原狸花猫封面、亚克力盒高光/转轴/书脊、右侧光盘露出、柔和投影与明暗双主题。
- Hover 仅做一次性微抬升、光盘轻滑出与高光/阴影增强（无持续旋转），入场交错上浮淡入，主题切换平滑过渡，均支持 `prefers-reduced-motion`。
- 每张 CD 正下方等高显示「页面名称」与「一句话简介」，点击整卡直达：个人介绍（`#about`）、EchoBlog · 技术实测博客、EchoNote · AI 百科全书、联系与合作（`#contact`）、开发项目 · 开源实验室（GitHub 仓库页）。下方保留个人简介与联系面板（含邮箱、友链、公众号/QQ 二维码 popover）以承接 `#about` / `#contact` 锚点。
- 保留 `/` 与 `/en/` 独立静态英文站、语言切换真实互跳、明暗主题记忆、`hreflang` 三向互指、CF Web Analytics（`spa: true`）单份 token、`ads.txt` 与 AdSense 验证 meta（0 `adsbygoogle.js`）、`sitemap.xml` / `robots.txt` / `llms.txt`。
- EchoNote 定位关键词统一为「AI 百科全书」（英文「AI Encyclopedia」），覆盖可见卡片文案、页脚/友链、meta description/keywords、JSON-LD（`Person`/`WebSite`/`ItemList`）与 `llms.txt`。

## 2027-01-01 三站导流与中英独立路由升级

- 页面结构抽离至共享组件 `site/components/HomePage.astro`（`locale="zh" | "en"`），由 `site/pages/index.astro`（`/`）与 `site/pages/en/index.astro`（`/en/`）分别静态直出。两页各自固定 `html lang` 与 `data-page-lang`，语言切换按钮与页脚语言链接在 `/` 与 `/en/` 之间真实跳转，并同步 `localStorage.echo_lang` 供舞台内文案使用。
- `<head>` 注入 Cloudflare Web Analytics beacon（`spa: true`，无 Cookie 弹窗），声明完整 `title` / `description` / OG / Twitter / JSON-LD，以及互相指向的 `hreflang="zh-CN"`、`hreflang="en"`、`hreflang="x-default"`。
- 视觉层保持 EchoHome 纯粹的居中 Three.js 透明亚克力 1:1 CD 舞台（已撤除首屏左侧价值主张文案卡、84/1,062/23 数字条与 CTA、顶部新增胶囊导航、下方三站矩阵与底部大页脚），相机与封底翻开定位回归 `abfa512` 的纯居中取景，适配桌面/移动与明暗主题。页面正文仅保留 1 个 1×1 `sr-only` 单行 `<h1>`（无段落与链接列表、无 `display:none` 隐藏文案），底部原语言按钮 `#lang-toggle` 真实跳转 `/` ↔ `/en/`。
- 白帽 SEO/GEO 由 `<head>` 元信息、完整 JSON-LD（`Person` + `WebPage` + `WebSite` + `ItemList`，写明 84 篇技术文章 / 1,062 条 AI 词条 / 23 个在线工具，并附 EchoBlog 代表长文、EchoNote `/tools/`、`/mcps/` 与 `/mcp` 真实 URL）、`sitemap.xml`（含 `/` 与 `/en/` 及 `xhtml:link` 语言互指）、`robots.txt`（放行 OAI-SearchBot / GPTBot / ClaudeBot / PerplexityBot 等）与 `llms.txt` 承载。

主页为 `site/` 下的 Astro 静态个人品牌门面与三站导流页，遵循共享 miHoYo OpenDesign 设计令牌（雾白画布、6px 圆角、2px 交互蓝选中描边、`#141820` 黑底页脚）。统一顶部导航连接首页、`blog.echohaoran.top` 与 `ai.echohaoran.top`。

`site/pages/index.astro` 维护导航、三大切换板块、邮箱、服务范围与社交渠道数据。`site/scripts/home.js` 处理移动端汉堡菜单和无障碍标签切换（无 JS 时全部板块顺序展开）。`QrDisclosure.astro` 提供公众号与 QQ 群二维码弹层，`ContactFooter.astro` 提供黑底三站页脚。`site/styles/home.css` 管理响应式布局与减少动态效果偏好；原创天台插画、猫咪头像、`project-icons/` 和 `footer-assets/` 继续复用，静态部署约定未变。

## 上一版：项目目录

汪多多是只猫 · 个人项目导航使用 Astro 静态渲染，入口为 `site/pages/index.astro`，排版位于 `site/styles/home.css`。Hero 与项目目录之间的独立置顶导航以带 favicon 的卡片展示 LQD Linux 快速部署、个人技术博客和 Github。目录还包含 Gitee、CNB、小红书与微信公众号。邮箱和 QQ 群也在项目目录中。页脚 `site/components/ContactFooter.astro` 提供微信和支付宝打赏二维码。

生产环境使用 Cloudflare Pages 项目 `homepage`，连接 `echohaoran/Homepage` 的 `main` 分支，构建命令为 `npm run build`，输出目录为 `dist`。正式域名为 `echohaoran.top`，默认地址为 `homepage-4cu.pages.dev`。

## 历史版本（2026-10-28）

EchoSpace 是 Astro 静态个人主页。源码入口为 `site/pages/index.astro`，样式为 `site/styles/home.css`，Three.js 六面盒子与按需加载的 Tone.js 互动位于 `site/scripts/box.js`，进场与矩阵代码雨位于 `site/scripts/effects.js`。Banner 只展示可拖动的立体盒子：正面为信号收集游戏，四个侧面连接博客、AI 资讯、GitHub 和开源项目，背面为个人介绍。下方提供选面按钮和直接链接。主页引导访问 `blog.echohaoran.top`、`news.echohaoran.top` 与 GitHub。公开身份为 EchoHaoRan，各平台媒体账号统一使用「AI喵实验室」；公开介绍聚焦创作方向，不包含个人敏感信息。

收集五个信号后进入 Shell 视图，逻辑位于 `site/scripts/shell.js`。支持 `ls`、`cat`、`cd <入口>`、`cd ~`、`help`、`clear`、命令历史与 Tab 补全；返回主页时重置信号。站点跳转只使用预定义的公开入口。

主页与 Shell 共用 `site/components/ContactFooter.astro`，联系方式与微信支付、支付宝收款码集中在页脚；二维码图片存放在 `site/public/footer-assets/`，与博客和 AI-News 的公开资源一致，更新时需同步维护。

`site/scripts/audio.js` 在访客主动开启声音后按需加载 Tone.js，生成循环背景音乐、节拍事件与按钮音效；主页和 Shell 的开关同步。背景页面暂停播放，回到页面后恢复。

`npm run build` 生成可供 Cloudflare 静态托管的 `dist/`，无需文章仓库、服务端或密钥。当前生产环境是连接 GitHub `main` 的 Cloudflare Worker `terminal-blog`：构建命令为 `npm run build`，部署命令为 `npx wrangler deploy --assets ./dist --name terminal-blog --compatibility-date 2026-08-14`。旧文章和 RSS 不再生成；静态重定向将旧路径指向博客首页。`src/` 和旧脚本保留为历史资料，不参与当前构建。

---

以下为旧项目上下文。

# Bootstrap Context

本项目是 Terminal-Blog，一个 Astro 终端风格博客。文章在开发和生产构建时从 `echohaoran/my-blog` 的 `src/content/posts/` sparse checkout 获取。

关键入口：

- `src/pages/index.astro`：博客首页
- `src/components/Terminal.astro`：终端命令解释器
- `src/components/BootLogin.astro`：启动欢迎界面
- `scripts/prepare-content.mjs`：内容准备
- `scripts/build-with-content.mjs`：带内容构建

修改前应阅读 `docs/README.md`、`docs/spec.md` 和 `docs/handoff.md`。
