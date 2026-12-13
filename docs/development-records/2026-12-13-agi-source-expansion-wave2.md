# AGI 每日来源第二轮扩充

- 日期：2026-12-13
- 需求：继续扩大公开信息流对研究、论文、编码 Agent、浏览器自动化和 AI Infra 的覆盖，沿用每日 GitHub Actions 与 Vercel 的静态发布链路。
- 范围：来源由 27 个增至 43 个。新增 Microsoft Research、NVIDIA AI、arXiv cs.CV 与 cs.LG，以及 Codex、Claude Code、Gemini CLI、Stagehand、Cline、Goose、Puppeteer、MCP Servers、SGLang、Ollama、LiteLLM、Ray 的官方 Release。
- 取舍：只采集可公开读取、可回到发布方的 RSS、论文和稳定 Release。部分多包仓库按标签前缀筛选对应产品；高频 Release 每次最多保留 5 条。arXiv 每类每次扫描按标题关键词最多取 8 条，不把它当作完整论文索引。
- 实现：新增 16 个来源配置、前缀过滤测试与 365 条初始快照；Goose 使用迁移后的官方仓库，Codex 的大响应单独放宽大小上限。微软、NVIDIA 与两类论文的初始条目取自公开原始接口，之后由每日扫描更新。
- 验证：15 项扫描测试、TypeScript 检查、生产构建、diff 检查通过；静态快照 365 条、40 个来源有近期条目，无无效 URL 或重复条目；本地重复扫描无变化。桌面页面与来源目录已浏览器初验。
- 评审：独立复查服务连续失败，尚无评审结论；用户明确授权本轮跳过该门禁并部署。测试与构建结果不等同于独立评审通过。
- Git 交付：功能提交 `5b414c6` 经 GitHub PR #3 合入 `main`，合并提交 `808ce98`。
- 预发：PR #3 的 Vercel Preview 检查通过。
- 发布：Vercel 生产部署 `dpl_FikrugS6Frb3vqMEfhnEogYgXkJY` 为 Ready，别名包含 `agi.youngjunning.com`。
- 留观：手动触发 GitHub Actions 运行 `49082979413`，结果为 43/43 来源成功、365 条、无数据变更，测试和构建通过。
- 业务回读：上述结果证明 GitHub runner 可完成全量采集和静态构建；因为快照没有变化，本轮没有触发自动提交与随后的再次部署。自定义域名的页面访问未在当前网络环境直接验收。
- 下一步：观察首次产生新条目的定时运行，核对自动提交、Vercel 新部署和页面数据。
