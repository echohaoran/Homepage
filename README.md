EchoHome 是汪多多是只猫（EchoHaoRan）的个人主页与数字 CD 专辑陈列架，采用 **平铺等距亚克力 CD 画廊**（桌面 5 列等距横排、平板 3 列、移动端 2 列，自动居中对称，无旋转轮盘与自动播放）。全部 5 张狸花猫封面 CD 一次性完整静态直出（1 张个人介绍、EchoBlog 技术实测博客、EchoNote AI 百科全书、联系方式、开发项目），支持柔和微抬升与光盘滑出 Hover、入场交错淡入、明暗主题持久化切换、中英文独立静态页 `/` 与 `/en/` 双向真实跳转，并遵循 `prefers-reduced-motion`。
VOL.01（个人介绍）与 VOL.04（联系与合作）支持原地 3D 翻面（`rotateY(180deg)`），个人简介与技能标签、邮箱复制/社媒链接/二维码大图弹窗分别收纳在两张 CD 封底中，其余 3 张 CD 点击直达外部站点。

- 页面与文案：`site/components/HomePage.astro`（`locale="zh" | "en"`），由 `site/pages/index.astro` 与 `site/pages/en/index.astro` 渲染。
- 样式：`site/styles/home.css`（纯 CSS 亚克力盒、光盘露出、高光反射与过渡动画，无 Three.js / WebGL / 旋转定时器）。
- SEO/GEO：仅保留白帽元信息、JSON-LD、`sitemap.xml`、`robots.txt`、`llms.txt` 与 Cloudflare Web Analytics（`bfde6549e5c24066af4153cfff6a88f5`，`spa: true`），保留 `ads.txt` 与 AdSense 验证 meta（0 广告脚本、0 广告位）。

```bash
npm install
npm run build
```

生产环境使用 Cloudflare Pages 项目 `homepage`，连接 `echohaoran/Homepage` 的 `main` 分支，构建命令为 `npm run build`，输出目录为 `dist`。正式域名为 `echohaoran.top`，默认地址为 `homepage-4cu.pages.dev`。旧 `/posts/*` 和 `/rss.xml` 路径重定向到博客首页。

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
