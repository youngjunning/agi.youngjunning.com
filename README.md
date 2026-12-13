# AGI 地图

独立站点：[agi.youngjunning.com](https://agi.youngjunning.com)。首页按模型能力、Agent 系统、评测证据与运行基础组织内容；原模型宇宙保留在 `/models`。站内资料是按页面日期固定的公开来源快照；选型时请打开条目来源核对最新版本、价格和许可。

## 本地运行

```bash
npm ci
npm run dev
```

`npm run build` 构建站点。站点部署在 Vercel，域名解析由阿里云管理。原硅基紫升 `/models` 页面在新站上线后撤出，不设置跳转。

## 来源更新

`npm run scan:feed` 从 `data/feed-sources.json` 中列出的官方 RSS、Anthropic sitemap 与文章元数据、官方 Hugging Face 模型组织、GitHub Releases 读取条目，只把标题、来源、领域、日期和原始链接写入 `data/feed.json`。`/updates` 展示最近 45 天的静态信息流，可按领域筛选和搜索，并公开来源目录。来源覆盖模型与研究、评测、编码 Agent、Browser Agent、Computer Use、Agent Runtime 和 AI Infra。arXiv cs.AI、cs.CL、cs.CV、cs.LG 按标题关键词各取每次扫描最多 8 条；这是论文线索抽样，不是完整论文索引。Hugging Face 条目记录模型仓库创建，不代表正式发布。来源失败时保留该来源已有条目；全部来源失败时扫描失败，不覆盖数据。相同结果不会修改文件。

`npm run scan:models` 使用同一来源配置中的 28 个官方 Hugging Face 组织，每次最多读取各组织最新 15 个仓库，生成 `data/model-catalog.json` 并保留近 180 天扫描到的记录；初次扫描不保证补齐全部历史。`/models` 展示最新仓库，`/models/catalog` 可按模型或组织搜索。仓库创建时间不能当作模型正式发布日期，也不能推断性能或许可。人工核对的 `/sota` 候选仍是带日期的编辑快照。

`npm run scan:sources` 可手动更新官方稳定 Release 快照，独立于每日信息流。`.github/workflows/scan-sources.yml` 每天北京时间 08:37 运行 100 个来源的信息流扫描和模型仓库扫描，也支持手动触发。工作流先运行测试、采集与构建；任一数据文件变化后用 `GITHUB_TOKEN` 提交到 `main`，Vercel 的 Git 集成随新提交部署。无需常驻 server、数据库、额外密钥或自动创建 PR 权限。扫描结果只是来源线索，不自动修改模型排名、评测结论或许可证判断。GitHub 定时任务可能延迟，工作流失败时应查看 Actions 日志。若本机使用代理，运行扫描命令前可设置 `NODE_USE_ENV_PROXY=1`。
