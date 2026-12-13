# AGI 每日模型监测与 100 来源

- 日期：2026-12-13
- 需求：公开信息流由 43 增至 100 个来源；更新前沿模型候选；模型列表纳入每日 GitHub Actions，保持无常驻 server 的静态发布。
- 范围：增加 24 个官方 Hugging Face 组织与 33 个官方 GitHub Release 入口；每日扫描生成最近 180 天模型仓库快照，模型地图展示最新仓库并提供可搜索目录。人工判断的 SOTA 候选与自动发现的仓库分开标注。
- 取舍：仓库创建不等于模型发布，Release 不等于能力领先。自动任务不改写性能结论和许可判断。来源并发限制为 8，单组织信息流最多保留 5 条新仓库，目录扫描最多取最新 15 个；单项目 Release 最多 3 条。单个来源失败时保留已有条目，全部失败时报错。
- 模型核对：按 OpenAI 2026-12-11、Google 2026-12-08 与 Google DeepMind 2026-12-10 官方页面，更新 GPT-6.3 Astra、Nano Banana 3 与 Gemini Transcribe 1 / Live 1 候选及来源。
- 实现：`data/feed-sources.json`、`scripts/scan-feed.mjs`、`scripts/scan-models.mjs`、`data/feed.json`、`data/model-catalog.json`、`/models`、`/models/catalog`、每日 Actions 工作流。
- 初验：模型扫描 28/28 组织成功，生成 244 条最近 180 天扫描到的仓库；信息流扫描生成 487 条最近 45 天动态。对瞬时网络失败增加一次重试后，重复扫描达到 100/100 来源成功且数据文件无变化。历史保留修正后 20 项扫描测试、TypeScript 检查、生产构建、diff 检查通过；模型扫描重复执行无数据变化。
- 评审：默认 CLI 经本机 Ollama 转发两次遇 502；本次命令临时改用官方端点后评审运行成功，第一轮发现成功扫描会丢失 180 天内旧仓库，已修复；第二轮发现新目录页遗漏于显式站点地图，已补入；第三轮未发现待修复缺陷。全局 CLI 配置未改动。
- 预发：GitHub PR #4 的 Vercel Preview 部署 `dpl_7JbF3NM6AbeUBUpaaxUBVtcK4URJ` 为 Ready；通过 Vercel CLI 的受保护页面回读，`/updates` 显示 100 来源，`/models` 与 `/models/catalog` 显示 244 个仓库，`/sitemap.xml` 包含目录页，均返回 HTTP 200。
- Git 交付：功能提交 `358b3ac`、预发记录提交 `5d04fb0` 经 GitHub PR #4 合入 `main`，合并提交 `a0d19e8`。
- 发布：Vercel 生产部署 `dpl_GXDrbsS4S8Jkie2p2M1B9RbWzMoB` 为 Ready，别名包含 `agi.youngjunning.com`。
- 留观：手动触发 GitHub Actions 运行 `49087757712`，结果成功；20 项测试、生产构建通过，信息流 487 条、100/100 来源，模型目录 244 条、28/28 组织。两份数据均无变化，因此本次运行没有自动提交。
- 业务回读：生产域名下 `/updates`、`/models`、`/models/catalog`、`/sota` 与 `/sitemap.xml` 均返回 HTTP 200，100 来源、244 仓库、新模型和 sitemap 路径均可在响应中确认。浏览器视觉工具超时，未取得页面截图；HTML 与部署回读不代替视觉验收。
- 下一步：观察下一次产生新数据的定时运行，核对 Actions 自动提交、Vercel 后续部署与页面最新条目。
