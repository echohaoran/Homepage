# Cloud Rules

本项目使用 Cloudflare Pages/Workers 和 Cloudflare R2。

- 读取配置和查看构建状态可直接执行。
- 修改部署配置、CI/CD 或云资源前说明影响范围。
- 修改生产资源、删除资源、修改 Secret 或执行不可逆操作必须先确认。
- 不把 `.env`、R2 凭据或 Token 写入 Git、Markdown 或日志。
