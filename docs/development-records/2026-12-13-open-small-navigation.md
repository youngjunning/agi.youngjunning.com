# 开源小模型入口位置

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

## 用户纠正与本轮修复

- 纠正：用户要的是模型栏目内部直达入口，不是全站顶栏独立项。此前 PR #5 对位置的理解有误。
- 实现：撤去顶栏“开源小模型”，恢复 `/open-small` 归属“模型”的高亮；将 `/models` 首屏第二个按钮改为“开源小模型”。下方目录卡片继续保留。
- 初验：Next.js 生产构建与 `git diff --check` 通过；本地生产服务的 `/models` 顶栏没有独立“开源小模型”项，首屏按钮可进入 `/open-small`，该页归属“模型”导航。390px 窄屏下按钮完整可见；桌面与手机截图已由 joy-spotlight 私有归档。
- 评审：独立首轮发现 `/models/catalog` 未被“模型”导航高亮；修正后复审未发现需要修复的问题，生产构建与 TypeScript 检查通过。
- Git 交付：修正提交 `0847c62` 经 GitHub PR #6 合入 `main`，合并提交 `df2bae2`；主 checkout 已快进同步。
- 预发：Vercel Preview `dpl_4dA5X1M5drBegfsJ6JrtFBTn5tT7` 为 Ready；`/models` 与 `/open-small` 均返回 HTTP 200，模型首屏按钮指向 `/open-small`，顶栏保持六个原有栏目。
- 发布与回读：Vercel 生产部署 `dpl_3a3dMwJC6b1R27CfKFUf9KEiAcYs` 为 Ready，别名包含 `agi.youngjunning.com`。生产浏览器从 `/models` 首屏点击按钮到达 `/open-small`；桌面与 390px 手机宽度下入口可见且顶栏无独立项。`/models/catalog` 回读仍高亮“模型”。桌面与手机结果截图已由 joy-spotlight 私有归档。
