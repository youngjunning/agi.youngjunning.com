'use client';

import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowUpRight, Cpu, Search, Sparkles } from 'lucide-react';
import { modelCategories, modelSnapshotDate, modelTracks, type ModelAccess, type ModelCategory, type ModelEntry, type ModelTrack } from '@/lib/model-landscape';

type CategoryFilter = '全部' | ModelCategory;
type AccessFilter = '全部' | ModelAccess;
const accessFilters: AccessFilter[] = ['全部', 'API', '开放权重', '本地运行', '产品'];

function visibleModels(track: ModelTrack, access: AccessFilter, query: string) {
  const accessModels = access === '全部' ? track.models : track.models.filter((model) => model.access.includes(access));
  if (!query) return accessModels;
  const trackMatches = `${track.title} ${track.english} ${track.category} ${track.verdict} ${track.benchmark}`.toLowerCase().includes(query);
  return trackMatches ? accessModels : accessModels.filter((model) => `${model.name} ${model.maker} ${model.role} ${model.note} ${model.scale || ''}`.toLowerCase().includes(query));
}

function ModelRow({ model }: { model: ModelEntry }) {
  return <article className="model-entry">
    <div className="model-entry-head">
      <div><span className="model-maker">{model.maker}</span><h3>{model.name}</h3></div>
      {model.scale && <span className="model-scale">{model.scale}</span>}
    </div>
    <div className="model-entry-meta"><strong>{model.role}</strong>{model.access.map((item) => <span key={item}>{item}</span>)}</div>
    <p>{model.note}</p>
    <a href={model.source.href} target="_blank" rel="noopener noreferrer"><span>{model.evidence}</span><b>{model.source.label}</b><ArrowUpRight size={14} aria-hidden="true" /></a>
  </article>;
}

function TrackCard({ track, models }: { track: ModelTrack; models: ModelEntry[] }) {
  return <section className="model-track-card" style={{ '--track-accent': track.accent } as CSSProperties}>
    <header className="model-track-head">
      <div className="model-track-index"><span>{track.number}</span><i aria-hidden="true" /></div>
      <div><span className="model-track-category">{track.category} / {track.english}</span><h2>{track.title}</h2></div>
    </header>
    <p className="model-track-verdict">{track.verdict}</p>
    <div className="model-track-signal"><Sparkles size={14} aria-hidden="true" /><span>{track.signal}</span></div>
    <div className="model-track-benchmark"><span>观察维度</span><p>{track.benchmark}</p></div>
    <div className="model-entry-list">{models.map((model) => <ModelRow model={model} key={`${track.id}-${model.name}`} />)}</div>
  </section>;
}

function ModelPageIntro({ kicker, title, children }: { kicker: string; title: ReactNode; children: ReactNode }) {
  return <header className="model-page-intro">
    <div className="model-grid" aria-hidden="true" />
    <span className="model-section-kicker">{kicker}</span>
    <h1>{title}</h1>
    <p>{children}</p>
  </header>;
}

export function ModelSotaRadar() {
  const trackGridRef = useRef<HTMLDivElement>(null);
  const [category, setCategory] = useState<CategoryFilter>('全部');
  const [access, setAccess] = useState<AccessFilter>('全部');
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const filteredTracks = useMemo(() => modelTracks.flatMap((track) => {
    if (category !== '全部' && track.category !== category) return [];
    const models = visibleModels(track, access, query);
    return models.length ? [{ track, models }] : [];
  }), [access, category, query]);

  useLayoutEffect(() => {
    const grid = trackGridRef.current;
    if (!grid || typeof ResizeObserver === 'undefined') return;
    const sizeCard = (card: Element) => {
      const wrapper = card.parentElement;
      if (wrapper) wrapper.style.gridRowEnd = `span ${Math.ceil((card.getBoundingClientRect().height + 18) / 8)}`;
    };
    const cards = grid.querySelectorAll('.model-track-card');
    cards.forEach(sizeCard);
    grid.dataset.masonryReady = 'true';
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) sizeCard(entry.target);
    });
    cards.forEach((card) => observer.observe(card));
    return () => {
      observer.disconnect();
      grid.removeAttribute('data-masonry-ready');
    };
  }, [filteredTracks]);

  return <main className="model-atlas model-subpage" id="model-main">
    <ModelPageIntro kicker={`SOTA RADAR / ${modelSnapshotDate}`} title={<>按方向看前沿，<br />按约束做选择。</>}>这里记录“在哪个任务上领先”，不制造一张失真的总榜。筛选开放权重或本地运行，可直接切换到可控部署视角。</ModelPageIntro>
    <section className="model-radar">
      <div className="model-controls" aria-label="模型筛选">
        <div className="model-category-tabs" role="group" aria-label="按能力方向筛选">
          {modelCategories.map((item) => <button type="button" key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}
        </div>
        <div className="model-control-row">
          <label className="model-search"><Search size={16} aria-hidden="true" /><span className="sr-only">搜索模型</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="搜索模型、厂商或任务" /></label>
          <div className="model-access-tabs" role="group" aria-label="按获取方式筛选">{accessFilters.map((item) => <button type="button" key={item} aria-pressed={access === item} onClick={() => setAccess(item)}>{item}</button>)}</div>
        </div>
        <div className="model-result-count" aria-live="polite"><span>{String(filteredTracks.length).padStart(2, '0')} 个方向</span><i aria-hidden="true" /><span>{filteredTracks.reduce((sum, item) => sum + item.models.length, 0)} 个候选</span></div>
      </div>
      {filteredTracks.length ? <div className="model-track-grid" ref={trackGridRef}>{filteredTracks.map(({ track, models }) => <div key={track.id}><TrackCard track={track} models={models} /></div>)}</div> : <div className="model-empty"><Cpu size={34} aria-hidden="true" /><h2>没有匹配的模型</h2><p>换一个方向、获取方式或关键词。</p><button type="button" onClick={() => { setCategory('全部'); setAccess('全部'); setSearch(''); }}>清空筛选</button></div>}
    </section>
  </main>;
}
