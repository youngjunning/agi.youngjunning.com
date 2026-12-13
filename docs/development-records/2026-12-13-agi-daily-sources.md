# AGI 每日来源扩充

- 日期：2026-12-13
- 需求：扩大每日公开来源覆盖，保持 GitHub Actions 采集静态 JSON、Vercel 发布的无服务端链路。
- 范围：来源由 9 个扩至 27 个，补充官方新闻与研究博客、arXiv cs.AI 与 cs.CL、官方 Hugging Face 模型组织、METR、Browser Agent、Computer Use、Agent Runtime 和工程项目 Release；页面公开来源目录，并为动态列表增加分页。
- 取舍：arXiv 只按标题关键词每天每类最多收录 8 条；Hugging Face 模型条目只表示仓库创建；不把自动收录用作排名、评测结论或正式发布判断。需要密钥的评测 API 未接入。
- 实现版本：`fc65c97`，经 GitHub PR #2 合入 `main`，合并提交 `32db311`。
- 测试：14 项扫描测试、TypeScript 检查、生产构建和 diff 检查通过；桌面与手机布局、筛选、搜索和分页经过浏览器初验。
- 评审：独立复查发现 Anthropic sitemap 修改时间会挤掉近期文章，以及 METR RSS 标题含数字 HTML 实体；两处均修复并用实际来源与测试复验。
- 预发：PR #2 的 Vercel Preview 检查通过。
- 发布：Vercel 生产部署 `dpl_3j4oLjXwC5nnmxaTymXJ9beukmdu` 为 Ready，别名包含 `agi.youngjunning.com`。
- 留观：手动触发 GitHub Actions 运行 `49080407440`，结果为 27/27 来源成功、287 条、无数据变更，测试和构建通过。
- 业务回读：上述结果证明 GitHub runner 能采集、构建并维持现有快照；当扫描产生新数据时自动提交并触发再次部署的分支尚未在本轮实跑中触发。站点自定义域名的页面访问未在当前网络环境直接验收。
- 下一步：观察下一次出现新增条目的定时运行，核对自动提交、Vercel 新部署和页面条目；按来源质量调整关键词与采样上限。
