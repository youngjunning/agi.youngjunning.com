# 开源小模型顶栏直达

- 日期：2026-12-13
- 需求：`/open-small` 已上线，但 AGI 地图顶栏没有直接入口。
- 取舍：沿用现有全站导航，在“模型”之后加入“开源小模型”；该页面只高亮自己的入口，模型的其他子页仍由“模型”标识。
- 实现：更新 `app/navigation.tsx` 的导航项与当前页判断。
- 初验：Next.js 生产构建、TypeScript 检查与 diff 检查通过；本地浏览器从首页点击顶栏“开源小模型”进入 `/open-small`，该项 `aria-current="page"` 且“模型”不同时高亮。390px 窄屏下入口完整落在导航可见范围内。现状、窄屏与点击结果截图已由 joy-spotlight 私有归档。
- 评审：独立 `codex review --uncommitted` 复查导航状态、路由与开发记录，未发现待修复问题。
- Git 交付：功能提交 `75c7960` 经 GitHub PR #5 合入 `main`，合并提交 `2440447`。
- 预发：Vercel Preview `dpl_2xdJBKGwDUJgj4P8L99vmFPGGg5a` 为 Ready；首页与 `/open-small` 均返回 HTTP 200，导航入口和当前页状态符合预期。
- 发布：Vercel 生产部署 `dpl_4hSSzgrbnGVbScLnkqhVx3GBTdAR` 为 Ready，别名包含 `agi.youngjunning.com`。
- 业务回读：生产浏览器从首页点击“开源小模型”到达 `/open-small`，该项独占 `aria-current="page"`；390px 窄屏下入口完整可见且高亮正确。结果与窄屏截图已由 joy-spotlight 私有归档。
