'use client';

import { useMemo, useState } from 'react';
import { ArrowUpRight, Search, ShieldCheck } from 'lucide-react';
import { systemOneCandidates, systemOneEvaluationAxes, systemOneFilters, systemOneSelectionPaths, systemOneSnapshotDate, systemOneStatusLabels, type SystemOneFilter } from '@/lib/system-one-guide';

export function ModelSystemOne() {
  const [filter, setFilter] = useState<SystemOneFilter>('全部');
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const filtered = useMemo(() => systemOneCandidates.filter((model) => {
    const matchesFilter = filter === '全部'
      || (filter === '托管服务' && model.access.includes('API'))
      || (filter === '开放权重' && model.access.includes('开放权重'))
      || (filter === '本地运行' && model.access.includes('本地运行'))
      || (filter === '多模态' && model.modalities.some((item) => item !== '文本' && item !== 'JSON'))
      || (filter === '研究与归档' && (model.status === 'experimental' || model.status === 'archived'));
    if (!matchesFilter) return false;
    if (!query) return true;
    return `${model.name} ${model.version} ${model.maker} ${model.role} ${model.architecture} ${model.modalities.join(' ')} ${model.primitives.join(' ')} ${model.contract} ${model.license} ${model.limitation}`.toLowerCase().includes(query);
  }), [filter, query]);
  const layaClassic = systemOneCandidates.find((model) => model.id === 'laya-classic')!;
  const layaNext = systemOneCandidates.find((model) => model.id === 'laya-0-5')!;

  return <main className="model-atlas model-subpage system-one-guide" id="model-main">
    <section className="system-one-hero" aria-labelledby="system-one-title">
      <div className="model-grid" aria-hidden="true" />
      <div className="system-one-copy">
        <span className="model-section-kicker">TYPED PROBABILISTIC DECISION LAYER</span>
        <h1 id="system-one-title">从状态到概率，<br /><em>不必生成一段答案。</em></h1>
        <p>System One 不是所有“快模型”的统称。这里收录的是接受调用方有界问题、直接返回 Choice、Score、Noul 或 Predicate 概率的模型与服务。</p>
        <div className="system-one-stats" aria-label="System One 目录概览">
          <span><strong>{systemOneCandidates.length}</strong> 个候选</span>
          <span><strong>{systemOneCandidates.filter((model) => model.access.includes('开放权重')).length}</strong> 个开放权重</span>
          <span><strong>{systemOneCandidates.filter((model) => model.modalities.some((item) => ['图像', '音频', '视频'].includes(item))).length}</strong> 个多模态路径</span>
        </div>
      </div>
      <aside className="system-one-laya" aria-label="Laya 版本边界">
        <div className="system-one-laya-head"><span>OPEN DECISION MODEL</span><strong>Laya</strong><small>必须按版本阅读</small></div>
        <a href={layaClassic.source.href} target="_blank" rel="noopener noreferrer">
          <span>Classic</span><strong>{layaClassic.scale}</strong><p>ModernBERT encoder · 文本 · Apache-2.0</p><ArrowUpRight size={15} aria-hidden="true" />
        </a>
        <a href={layaNext.source.href} target="_blank" rel="noopener noreferrer">
          <span>0.5</span><strong>{layaNext.scale}</strong><p>可插拔 reader · 多模态 · 快速演进</p><ArrowUpRight size={15} aria-hidden="true" />
        </a>
        <p>两条记录不能合并成一个静态规格；协议兼容也不等于模型质量相同。</p>
      </aside>
    </section>

    <section className="system-one-contract" aria-labelledby="system-one-contract-title">
      <div><span className="model-section-kicker">DECISION CONTRACT</span><h2 id="system-one-contract-title">模型只给判断，<br />业务代码保留权力。</h2></div>
      <div className="system-one-flow" aria-label="System One 类型化决策流程">
        <div><small>01 / STATE</small><strong>消息、页面、JSON</strong><span>事实与候选由应用提供</span></div><i aria-hidden="true">→</i>
        <div><small>02 / QUESTION</small><strong>Choice · Score · Noul</strong><span>问题和边界预先定义</span></div><i aria-hidden="true">→</i>
        <div className="system-one-flow-core"><small>03 / PROBABILITY</small><strong>Laya · Jev · OneJev</strong><span>单次前向或专用决策面</span></div><i aria-hidden="true">→</i>
        <div><small>04 / GATE</small><strong>Act · Escalate · Review</strong><span>阈值与回退留在代码里</span></div>
      </div>
    </section>

    <section className="system-one-catalog" aria-labelledby="system-one-catalog-title">
      <header>
        <div><span className="model-section-kicker">MODEL & SERVICE CATALOG</span><h2 id="system-one-catalog-title">当前候选、研究对照与历史归档</h2></div>
        <p>不把不同数据集上的准确率排成一列。先比较输入模态、决策原语、协议、开放程度和诚实限制，再回到自己的冻结样本。</p>
      </header>
      <div className="system-one-controls">
        <div className="system-one-filter-tabs" role="group" aria-label="按 System One 类型筛选">
          {systemOneFilters.map((item) => <button type="button" key={item} aria-pressed={item === filter} onClick={() => setFilter(item)}>{item}</button>)}
        </div>
        <label className="system-one-search"><Search size={16} aria-hidden="true" /><span className="sr-only">搜索 System One 模型</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="搜索模型、厂商、协议或模态" /></label>
        <span className="system-one-count" aria-live="polite">{filtered.length} / {systemOneCandidates.length}</span>
      </div>
      {filtered.length > 0 ? <div className="system-one-table-wrap"><table className="system-one-table">
        <caption className="sr-only">System One 决策模型与服务目录</caption>
        <thead><tr><th scope="col">模型 / 版本</th><th scope="col">定位与限制</th><th scope="col">输入 / 原语</th><th scope="col">协议 / 获取</th><th scope="col">状态</th></tr></thead>
        <tbody>{filtered.map((model) => <tr key={model.id} data-status={model.status}>
          <td><a href={model.source.href} target="_blank" rel="noopener noreferrer"><strong>{model.name}</strong><span>{model.version} · {model.maker}</span><ArrowUpRight size={13} aria-hidden="true" /></a></td>
          <td><strong>{model.role}</strong><p>{model.limitation}</p></td>
          <td><span>{model.modalities.join(' · ')}</span><small>{model.primitives.join(' · ')}</small></td>
          <td><span>{model.contract}</span><small>{model.access.length ? model.access.join(' · ') : '权重未发布'} · {model.license}</small></td>
          <td><i data-status={model.status}>{systemOneStatusLabels[model.status]}</i><small>{model.scale}</small></td>
        </tr>)}</tbody>
      </table></div> : <div className="system-one-empty"><Search size={20} aria-hidden="true" /><strong>没有匹配的决策模型</strong><p>保留了当前搜索条件；可以放宽关键词或清空筛选。</p><button type="button" onClick={() => { setFilter('全部'); setSearch(''); }}>清空筛选</button></div>}
    </section>

    <section className="system-one-selection" aria-labelledby="system-one-selection-title">
      <header><span className="model-section-kicker">CHOOSE A PATH</span><h2 id="system-one-selection-title">先按部署和输入选择，<br />再谈谁更强。</h2></header>
      <div>{systemOneSelectionPaths.map((path, index) => <article key={path.title}><span>0{index + 1}</span><h3>{path.title}</h3><strong>{path.models}</strong><p>{path.note}</p></article>)}</div>
    </section>

    <section className="system-one-evaluation" aria-labelledby="system-one-evaluation-title">
      <header><div><span className="model-section-kicker">EVIDENCE BEFORE RANKING</span><h2 id="system-one-evaluation-title">六个维度，替代一个失真的总分。</h2></div><p>有概率输出不等于已经校准；速度、准确率和成本必须在同硬件、同问题数量与同输入上比较。</p></header>
      <ol>{systemOneEvaluationAxes.map(([index, title, note]) => <li key={index}><span>{index}</span><div><h3>{title}</h3><p>{note}</p></div></li>)}</ol>
      <footer><ShieldCheck size={17} aria-hidden="true" /><p>数据快照：{systemOneSnapshotDate}。页面记录公开候选与来源，实际效果仍需按使用场景验证；模型判断也不授权工具执行、付款或高风险写操作。</p></footer>
    </section>
  </main>;
}
