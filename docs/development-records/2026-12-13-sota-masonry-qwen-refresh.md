# SOTA 瀑布流与本地小模型更新

- 日期：2026-12-13
- 需求：修复 `/sota` 双列模型卡片之间的大块空白；更新 `/open-small` 中过时的 Qwen 本地候选。
- 原因：SOTA 使用 CSS Grid，较高的卡片会撑开整行，另一列留下空白；本地候选仍以 Qwen3 为主。
- 实现：SOTA 按原有编号顺序放入高度自适应的双列，在窄屏回到单列；小模型清单加入 Qwen3.8 27B Q4、Qwen3.5 9B Q4、Qwen3.5 4B Q4，按内存档更新推荐次序，保留有明确版本号的旧模型。
- 来源：[Ollama Qwen3.8 27B Q4](https://ollama.com/library/qwen3.8:27b-q4_K_M)、[Ollama Qwen3.5 9B Q4](https://ollama.com/library/qwen3.5:9b-q4_K_M)、[Ollama Qwen3.5 4B Q4](https://ollama.com/library/qwen3.5:4b-q4_K_M)。制品大小是权重下载量，不是运行时内存承诺；本机内存档建议保留系统和上下文余量。
- 本地初验：`git diff --check` 与 `npm run build` 通过。浏览器在 1265px 宽度下测得 SOTA 编号按页面顺序由上到下排列，两列相邻卡片间隔约 18–24px；首轮实现的 390px 单列间隔为 18px，最终实现以 CSS 单列规则覆盖。`/open-small` 32GB 档将 Qwen3.8 27B 标为“紧凑”，48GB 档首位显示该模型。两页最终本地截图已由 joy-spotlight 私有归档。
- 评审：首轮发现 CSS 分栏打乱编号与键盘焦点顺序，且 32GB 档把“紧凑”的 27B 写进“稳妥”范围；已改为保序的自适应网格，并将 27B 留在 32GB 的探索范围。第二轮发现高度测量前卡片可能重叠，已改为默认保留可读网格、测量后才启用瀑布流。第三轮独立评审未发现待修复问题。
- Git 交付：功能提交 `3c540e9` 经 GitHub PR #7 合入 `main`，合并提交 `41f485a`；主 checkout 已快进同步。
- 预发：Vercel Preview `https://agi-youngjunning-pl7sqgvs4-zisheng.vercel.app` 为 Ready；`/sota` 与 `/open-small` 均返回 HTTP 200。
- 生产回读：Vercel 生产部署 `dpl_5rVzRRJqbMLYffjFZtUgqnsgdBLe` 为 Ready，别名包含 `agi.youngjunning.com`。正式域名 `/sota` 与 `/open-small` 均返回 HTTP 200；SOTA HTML 包含 Qwen3.8，本地模型页包含 2026.12.13 快照及 Qwen3.5。浏览器连接在最终保护改动后不可用，生产动态布局未再次截图。
