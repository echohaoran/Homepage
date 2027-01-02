# 当前任务（2026-12-18）

- [x] 2027-01-02：改为平铺等距亚克力 CD 画廊（去除全部旋转/轮盘/Three.js 逻辑），保留 Hover/入场/主题过渡动画与 CD 名称简介，统一 EchoNote 为「AI 百科全书 / AI Encyclopedia」。
- [x] 2027-01-01：按 Echo 要求撤回首屏文案块、数字条与底部三站矩阵可见区块，还原居中纯 3D CD 舞台与封底交互；保留 `/en/`、`/` ↔ `/en/` 跳转、CF Web Analytics（`bfde6549e5c24066af4153cfff6a88f5`，`spa: true`）、完整 meta/OG/Twitter/`hreflang` 与增强版 JSON-LD，仅留 1 条 1×1 `sr-only` 单行 `h1`。已通过构建断言与无头 Chrome 桌面/移动/明暗/封底/跳转验证。
- [x] 2027-01-01：接入 Cloudflare Web Analytics、`/en/` 英文静态页与完整 `hreflang` 互指，更新 `sitemap.xml`、`robots.txt`、`llms.txt`。
- [x] 重构横竖屏首屏，按最新要求移除短片和项目展示，导航仅保留联系方式与个人账号。
- [x] 本地验证 Astro 构建与 Chromium 桌面、触摸、键盘及减少动态效果体验。未发布。

## 历史任务（2026-10-28）

- [x] 增加随节拍变化的背景音乐和按钮音效，并同步主页与 Shell 的声音开关。
- [x] 收集信号后进入 Shell，支持导航、介绍、返回主页与 Tab 补全。
- [x] 重构为六面互动盒子，并让盒子占据整个 Banner。
- [x] 保留代码雨与扫描线，并恢复黑金配色。
- [x] 重设计为单页布局，加入启动过场、数字流和文字解密。
- [x] 更新 EchoHaoRan 和「AI喵实验室」的频道介绍。
- [x] 将主页重构为面向公众的静态导航空间。
- [x] 加入 Three.js 信号互动与可选 Tone.js 音效。
- [x] 验证静态构建、桌面和移动端布局、链接、互动与重置。
- [x] 推送主页和已确认的页脚，验证 Cloudflare Worker 构建、正式域名和静态重定向。

---

以下为历史任务记录。

# Todo

## 当前任务

- [x] 阅读模板仓库结构
- [x] 为项目增加 Agent 框架目录和入口文件
- [x] 运行 `npm run build` 验证结构变更（使用 SSH 内容源完成）

## 最近完成

- 保留并接入原有博客项目文档。
- 增加 `docs/agent/` 规则模块和 `docs/templates/` 模板目录。
- 已通过 `scripts/check_project.sh`、`git diff --check` 和完整 Astro 构建。

仅保留最近 10 个任务记录。
