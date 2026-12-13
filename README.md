# AGI 地图

独立站点：[agi.youngjunning.com](https://agi.youngjunning.com)。首页按模型能力、Agent 系统、评测证据与运行基础组织内容；原模型宇宙保留在 `/models`。站内资料是按页面日期固定的公开来源快照；选型时请打开条目来源核对最新版本、价格和许可。

## 本地运行

```bash
npm ci
npm run dev
```

`npm run build` 构建站点。站点部署在 Vercel，域名解析由阿里云管理。原硅基紫升 `/models` 页面在新站上线后撤出，不设置跳转。

## 来源更新

`npm run scan:sources` 从 `data/source-watch.json` 中列出的公开 GitHub 仓库读取最新稳定 Release，只把版本、日期和原始链接写入 `data/release-candidates.json`。相同结果不会修改文件；任一来源失败时整次扫描失败，不发布部分结果。`npm run test:scan` 检查来源 URL 和日期的边界。

`.github/workflows/scan-sources.yml` 计划在北京时间每周一 09:17 运行，也支持手动触发。发现变更后创建待审 GitHub PR；审核原始 Release 内容后合并，Vercel 的 Git 集成再部署。扫描结果只是线索，不自动修改模型排名、评测结论或许可证判断。仓库的 GitHub Actions「允许创建 PR」设置必须启用，且工作流需要 `contents: write`、`pull-requests: write`；未启用前，扫描可运行但创建 PR 会失败。
