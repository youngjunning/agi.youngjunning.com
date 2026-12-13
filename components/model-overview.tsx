import Link from 'next/link';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { modelSnapshotDate, modelTracks } from '@/lib/model-landscape';
import modelCatalog from '@/data/model-catalog.json';
import { macModelCandidates } from '@/lib/macos-model-guide';
import { systemOneCandidates } from '@/lib/system-one-guide';

const orbitLabels = ['REASON', 'CODE', 'VISION', 'VIDEO', 'VOICE', 'DECIDE'];
const allModels = modelTracks.flatMap((track) => track.models);
const uniqueSources = new Set(allModels.map((model) => model.source.href)).size;

function ModelStats() {
  return <section className="model-stats" aria-label="模型地图概览">
    <div><strong>{modelTracks.length}</strong><span>能力方向</span></div>
    <div><strong>{allModels.length}</strong><span>前沿候选</span></div>
    <div><strong>{macModelCandidates.length}</strong><span>Mac 模型候选</span></div>
    <div><strong>{uniqueSources}</strong><span>原始来源</span></div>
  </section>;
}

export function ModelOverview() {
  const sections = [
    { href: '/sota', code: '01 / SOTA', title: '模型前沿雷达', description: `${modelTracks.length} 个方向，按任务、证据和部署约束筛选。` },
    { href: '/system-one', code: '02 / DECIDE', title: 'System One', description: `${systemOneCandidates.length} 个决策模型与服务，覆盖托管、开放权重和多模态。` },
    { href: '/open-small', code: '03 / LOCAL', title: '开源小模型', description: `${macModelCandidates.length} 个本地与小模型条目，关注设备、量化与许可证。` },
    { href: '/method', code: '04 / METHOD', title: '评测口径', description: '理解 SOTA 的任务、证据、预算和业务实测边界。' },
    { href: '/models/catalog', code: '05 / DAILY', title: '官方模型仓库', description: '每天扫描官方组织的新建仓库，追踪模型动向与原始来源。' },
  ];

  return <main className="model-atlas" id="model-main">
    <section className="model-hero">
      <div className="model-grid" aria-hidden="true" />
      <div className="model-beam model-beam-one" aria-hidden="true" />
      <div className="model-beam model-beam-two" aria-hidden="true" />
      <div className="model-hero-copy">
        <div className="model-live"><i aria-hidden="true" /><span>MODEL ATLAS / SNAPSHOT {modelSnapshotDate.replaceAll('-', '.')}</span></div>
        <h1><span>模型的前沿，</span><br /><em>不止一条线。</em></h1>
        <p>把综合推理、Coding Agent、多模态、图像、视频、语音、音乐、检索、System One 和开源小模型放进同一套可追踪地图。每个方向都有自己的页面和判断口径。</p>
        <div className="model-hero-actions"><Link href="/sota">进入模型雷达 <span aria-hidden="true">↘</span></Link><Link href="/method">查看 SOTA 口径 <span aria-hidden="true">→</span></Link></div>
        <div className="model-hero-proof"><ShieldCheck size={15} aria-hidden="true" /><span>每个候选均附原始来源；排名随基准、版本和任务变化。</span></div>
      </div>
      <div className="model-orbit" aria-label="模型能力方向示意图">
        <div className="model-orbit-glow" aria-hidden="true" />
        <div className="model-orbit-ring model-orbit-ring-one" aria-hidden="true" />
        <div className="model-orbit-ring model-orbit-ring-two" aria-hidden="true" />
        <div className="model-orbit-core"><span>SOTA</span><small>MULTI-FRONTIER</small></div>
        {orbitLabels.map((label, index) => <span className={`model-orbit-node model-orbit-node-${index + 1}`} key={label}><i aria-hidden="true" />{label}</span>)}
      </div>
      <div className="model-scroll-hint" aria-hidden="true"><span>EXPLORE</span><i /></div>
    </section>
    <ModelStats />
    <section className="model-directory" aria-labelledby="model-directory-title">
      <header><span className="model-section-kicker">EXPLORE THE ATLAS</span><h2 id="model-directory-title">选择一个方向，进入独立页面。</h2><p>子站导航用于页面切换；总览只负责建立地图，不再把所有内容堆进一个长页面。</p></header>
      <div>{sections.map((section) => <Link href={section.href} key={section.href}><span>{section.code}</span><strong>{section.title}</strong><p>{section.description}</p><ArrowUpRight size={18} aria-hidden="true" /></Link>)}</div>
    </section>
    <section className="model-daily" aria-labelledby="model-daily-title"><header><span className="model-section-kicker">DAILY MODEL WATCH</span><h2 id="model-daily-title">最近出现的模型仓库</h2><p>每日扫描官方组织。这里展示仓库创建记录；能力判断请看带来源的模型雷达。</p></header><div className="model-daily-grid">{modelCatalog.items.slice(0, 6).map((item) => <a key={item.id} href={item.url} target="_blank" rel="noopener noreferrer"><span>{item.source} · <time dateTime={item.publishedAt}>{item.publishedAt.slice(0, 10)}</time></span><strong>{item.title} ↗</strong></a>)}</div><Link className="model-daily-more" href="/models/catalog">查看全部 {modelCatalog.items.length} 个仓库 →</Link></section>
  </main>;
}
