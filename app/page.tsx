import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { agiAreas } from '@/lib/agi-map';
import releases from '@/data/release-candidates.json';
import feed from '@/data/feed.json';

export const metadata: Metadata = {
  title: { absolute: 'AGI 地图 | 俊宁' },
  description: '沿模型能力、Agent 系统、评测证据与运行基础观察 AGI 的工程进展。',
};

export default function HomePage() {
  const recent = [...releases.candidates].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 3);
  const signals = feed.items.slice(0, 4);
  return <main id="model-main" className="agi-home">
    <section className="agi-hero">
      <div className="agi-hero-grid" aria-hidden="true" />
      <div className="agi-hero-copy">
        <span className="agi-kicker">AGI / RESEARCH & ENGINEERING MAP</span>
        <h1>从模型能力，<br /><em>走向能工作的系统。</em></h1>
        <p>模型只是起点。这里把能力、Agent、评测与运行约束放在一张地图上：先问任务是什么，再看系统如何完成、证据能否复验，以及部署需要付出什么代价。</p>
        <div className="agi-actions"><Link href="/agents">从 Agent 系统开始 <ArrowUpRight size={17} aria-hidden="true" /></Link><Link href="/models">浏览模型目录 →</Link></div>
      </div>
      <div className="agi-hero-map" aria-label="从模型能力到真实任务的四层关系">
        {agiAreas.map((area) => <div key={area.id}><span>{area.number} / {area.english}</span><strong>{area.label}</strong></div>)}
      </div>
    </section>
    <section className="agi-area-section" aria-labelledby="agi-areas-title">
      <header><span className="agi-kicker">FOUR QUESTIONS</span><h2 id="agi-areas-title">用四个问题读 AGI</h2><p>每个方向都有自己的证据和边界，沿着当前问题进入即可。</p></header>
      <div className="agi-area-grid">{agiAreas.map((area) => <Link href={area.href} key={area.id} className="agi-area-card"><span>{area.number} / {area.english}</span><h3>{area.label}</h3><strong>{area.question}</strong><p>{area.description}</p><ArrowUpRight size={18} aria-hidden="true" /></Link>)}</div>
    </section>
    <section className="agi-update-teaser" aria-labelledby="agi-updates-title">
      <div><span className="agi-kicker">DAILY SIGNALS</span><h2 id="agi-updates-title">每天从公开来源捕捉变化</h2><p>GitHub Actions 每天读取官方资讯、论文、模型仓库与工程项目更新，生成站内静态信息流。每条都能回到原始来源。</p><Link href="/updates">浏览每日动态 →</Link></div>
      <ul>{signals.length ? signals.map((signal) => <li key={signal.id}><span>{signal.category} · {signal.publishedAt.slice(0, 10)}</span><strong>{signal.title}</strong><a href={signal.url} target="_blank" rel="noreferrer">来源 ↗</a></li>) : recent.map((release) => <li key={release.id}><span>{release.category} · {release.publishedAt.slice(0, 10)}</span><strong>{release.name}</strong><a href={release.url} target="_blank" rel="noreferrer">{release.version} ↗</a></li>)}</ul>
    </section>
  </main>;
}
