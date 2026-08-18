# Smoke Logs

## 2026-08-17

- 本次变更：增加项目级 Agent 框架文件结构。
- `scripts/check_project.sh`：通过。
- `bash -n scripts/check_project.sh scripts/init_project.sh`：通过。
- `git diff --check`：通过。
- 首次 `npm run build`：因 HTTPS 内容源认证失败，改用 SSH 内容源验证。
- `npm install`：通过；生成的临时 `package-lock.json` 已按项目约定移除。
- `MY_BLOG_REPOSITORY=git@github.com:echohaoran/my-blog.git npm run build`：通过，构建 606 个页面。
- 构建后的 `.astro` 缓存变更已清理，`git diff --check`：通过。
