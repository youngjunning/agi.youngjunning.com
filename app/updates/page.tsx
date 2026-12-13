import type { Metadata } from 'next';
import releases from '@/data/release-candidates.json';

export const metadata: Metadata = { title: '公开来源更新', description: '定时检查官方 GitHub Releases，保留原始版本、日期与链接。' };

export default function UpdatesPage() {
  const candidates = [...releases.candidates].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return <main id="model-main" className="agi-article agi-updates">
    <header className="agi-article-hero"><span className="agi-kicker">SOURCE WATCH</span><h1>看见变更，<br /><em>再判断意义。</em></h1><p>这里追踪公开项目的稳定 Release，只展示原始版本、发布时间和链接。它们是待核对线索，不代表本站已经验证性能、许可或适用性。</p></header>
    <section className="agi-article-section" aria-labelledby="updates-list"><span className="agi-kicker">LATEST RELEASES</span><h2 id="updates-list">各来源的最新稳定版本</h2><div className="agi-release-list">{candidates.map((candidate) => <article key={candidate.id}><div><span>{candidate.category} · {candidate.publishedAt.slice(0, 10)}</span><h3>{candidate.name}</h3><p>{candidate.repository}</p></div><a href={candidate.url} target="_blank" rel="noreferrer">{candidate.version} ↗</a></article>)}</div></section>
    <section className="agi-next"><strong>更新机制</strong><p>来源监测设计为由 GitHub Actions 定时比较官方 Release；有变化时提交待审 PR。审核原始内容后合并，Vercel 再部署新快照。模型排名与研究判断始终另行核对。</p></section>
  </main>;
}
