# 当前项目上下文

主页为 `site/` 下的 Astro 静态个人联系页。`site/pages/index.astro` 中的 `channels` 和 `emails` 统一维护顶部导航及联系区的信息。`QrDisclosure.astro` 和 `ContactFooter.astro` 分别提供公众号、QQ 群二维码及邮箱弹层。无作品区、短片或赞赏入口。

`site/components/Skyline.astro` 分层绘制天台与围巾，`site/scripts/home.js` 处理手机菜单、动效开关和场景切换。`site/styles/home.css` 管理响应式布局与减少动态效果偏好。`site/public/` 中的 `moonrise`、`sundown`、`orbit` 和 `rooftop` 是原创横屏与 `-portrait` 竖屏插画，`portrait.webp` 是原头像的优化版本。静态部署约定未变。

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
