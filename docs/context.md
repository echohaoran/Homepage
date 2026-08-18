# Bootstrap Context

本项目是 Terminal-Blog，一个 Astro 终端风格博客。文章在开发和生产构建时从 `echohaoran/my-blog` 的 `src/content/posts/` sparse checkout 获取。

关键入口：

- `src/pages/index.astro`：博客首页
- `src/components/Terminal.astro`：终端命令解释器
- `src/components/BootLogin.astro`：启动欢迎界面
- `scripts/prepare-content.mjs`：内容准备
- `scripts/build-with-content.mjs`：带内容构建

修改前应阅读 `docs/README.md`、`docs/spec.md` 和 `docs/handoff.md`。
