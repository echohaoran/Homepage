# 汪多多是只猫 · 个人品牌门面

采用 miHoYo OpenDesign 浅色设计系统的个人门面与导流页。首屏提供「教程与文案」和「AI 精选广场」入口；中部通过方形标签切换博客、AI 精选广场、代表项目与服务三大板块；下方包含愿景、付费代部署/排错咨询/定制自动化/商单合作范围、三组邮箱、社交渠道与二维码，以及黑底三站页脚。跨站统一顶部导航包含首页、教程与文案、AI 精选广场、联系与合作。站点由 Astro 静态构建，不需要拉取文章内容或任何服务端密钥。

```bash
npm install
npm run dev
npm run build
```

生产环境使用 Cloudflare Pages 项目 `homepage`，连接 `echohaoran/Homepage` 的 `main` 分支，构建命令为 `npm run build`，输出目录为 `dist`。正式域名为 `echohaoran.top`，默认地址为 `homepage-4cu.pages.dev`。旧 `/posts/*` 和 `/rss.xml` 路径重定向到博客首页。

页面和链接数据位于 `site/pages/index.astro`，交互位于 `site/scripts/home.js`，样式位于 `site/styles/home.css`。二维码与邮箱弹层分别位于 `site/components/QrDisclosure.astro` 和 `site/components/ContactFooter.astro`。下方保留旧版项目说明作为历史记录；其内容源和构建方式不再适用于当前主页。

---

# Terminal-Blog

基于 Astro 的终端风格博客，文章内容从 [`echohaoran/my-blog`](https://github.com/echohaoran/my-blog) 构建时获取。

## 项目文档

- 项目说明：[`docs/README.md`](docs/README.md)
- 功能规格：[`docs/spec.md`](docs/spec.md)
- 当前交接：[`docs/handoff.md`](docs/handoff.md)
- Agent 入口：[`AGENTS.md`](AGENTS.md)
- Agent 项目上下文：[`docs/context.md`](docs/context.md)
- 任务清单：[`docs/todo.md`](docs/todo.md)

## 开发

```bash
npm install
npm run dev
```

生产构建：

```bash
npm run build
```

项目级 Agent 规则和状态文档位于 `docs/agent/` 与 `docs/`，详见 `AGENTS.md`。
