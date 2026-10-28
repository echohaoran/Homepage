# EchoSpace 个人主页

这是一个面向公众的终端风格个人主页，提供博客、AI-News 和 GitHub 导航，以及 Three.js 六面盒子和信号收集互动。站点由 Astro 静态构建，不需要拉取文章内容或任何服务端密钥。

```bash
npm install
npm run dev
npm run build
```

生产环境使用 Cloudflare Worker Git 构建：构建命令 `npm run build`，部署命令 `npx wrangler deploy --assets ./dist --name terminal-blog --compatibility-date 2026-08-14`。静态产物位于 `dist`，也可部署到 Cloudflare Pages；旧 `/posts/*` 和 `/rss.xml` 路径重定向到博客首页。

当前源码入口为 `site/pages/index.astro`，交互位于 `site/scripts/box.js`，样式位于 `site/styles/home.css`。下方保留旧版项目说明作为历史记录；其内容源和构建方式不再适用于当前主页。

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
