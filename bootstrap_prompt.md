# Bootstrap Prompt

用于初始化本项目的 Agent 工作上下文。

启动时读取 `AGENTS.md`、`GLOBAL_AGENT.md`、`docs/agent/` 中的相关规则、`docs/context.md`、`docs/todo.md` 和当前 Git 状态。理解现有 Astro 博客后再执行任务，完成后进行构建或相关测试并同步文档。
