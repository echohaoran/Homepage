# AGENTS.md

## 当前架构（2026-10-28）

- 当前项目是 Astro 静态个人主页，源码位于 `site/`；博客文章和资讯分别跳转到外部博客与 AI-News。
- 旧版 `src/`、文章内容源与旧脚本仅作历史保留，不参与当前构建。以下历史项目约束中关于文章内容源、终端博客交互的描述不适用于新主页。
- Cloudflare Pages 构建命令为 `npm run build`，输出目录为 `dist`。


## Agent Entry

启动任务时优先读取：

1. `docs/agent/global_rules.md`
2. `docs/agent/workflow.md`
3. `docs/context.md`
4. `docs/todo.md`

## 项目约束

- 本项目是 Astro 终端风格博客，文章内容来自 `echohaoran/my-blog`。
- 修改前阅读相关源码和 `docs/` 文档，不根据文件名猜测实现。
- 保持现有终端交互、内容源和 Cloudflare 部署约定。
- 不覆盖已有文档；完成代码变更后同步必要的项目文档。
- 不提交 `.env`、Token、密钥或其他凭据。
