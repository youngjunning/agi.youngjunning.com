#!/usr/bin/env bash
set -euo pipefail

if [[ "${GITHUB_ACTIONS:-}" != "true" ]]; then
  echo 'This script only runs in GitHub Actions.' >&2
  exit 1
fi

if git diff --quiet -- data/release-candidates.json; then
  echo 'No source release changes.'
  exit 0
fi

existing="$(gh pr list --state open --json headRefName --jq '[.[] | select(.headRefName | startswith("automation/agi-sources-"))] | length')"
if [[ "$existing" != "0" ]]; then
  echo 'An AGI source update PR is already open; wait for its review before proposing another.'
  exit 0
fi

branch="automation/agi-sources-${GITHUB_RUN_ID}"
git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
git switch -c "$branch"
git add data/release-candidates.json
git commit -m 'chore: refresh AGI source release candidates'
git push origin "HEAD:$branch"
gh pr create --draft --base main --head "$branch" \
  --title '公开来源更新候选' \
  --body 'GitHub Actions 发现所监测项目有新的稳定 Release。请打开各原始链接核对变更内容、适用范围和日期；此 PR 只更新来源版本候选，不自动改写模型排名或研究结论。确认后合并，Vercel 将部署新快照。'
