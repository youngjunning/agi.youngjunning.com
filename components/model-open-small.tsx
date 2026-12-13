'use client';

import { useState } from 'react';
import { ArrowUpRight, Cpu, Gauge, Laptop, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { macChipTiers, macMemoryTiers, macModelCandidates, macModelSnapshotDate, macModelTasks, type MacModelTask } from '@/lib/macos-model-guide';

export function ModelOpenSmall() {
  const [memoryGb, setMemoryGb] = useState(24);
  const [chipTierId, setChipTierId] = useState<(typeof macChipTiers)[number]['id']>('pro');
  const [task, setTask] = useState<'全部' | MacModelTask>('全部');
  const tier = macMemoryTiers.find((item) => item.memoryGb === memoryGb)!;
  const chipTier = macChipTiers.find((item) => item.id === chipTierId)!;
  const selectChipTier = (nextChipTier: (typeof macChipTiers)[number]) => {
    setChipTierId(nextChipTier.id);
    if (!nextChipTier.memoryOptions.includes(memoryGb)) setMemoryGb(nextChipTier.defaultMemoryGb);
  };
  const featured = tier.candidateIds
    .map((id) => macModelCandidates.find((model) => model.id === id))
    .filter((model): model is (typeof macModelCandidates)[number] => Boolean(model))
    .filter((model) => task === '全部' || model.tasks.includes(task));
  const compatible = macModelCandidates.filter((model) => model.minimumMemoryGb <= memoryGb && (task === '全部' || model.tasks.includes(task)));

  return <main className="model-atlas model-subpage mac-model-guide" id="model-main">
    <section className="mac-model-hero" aria-labelledby="mac-model-title">
      <div className="model-grid" aria-hidden="true" />
      <div className="mac-model-copy">
        <span className="model-section-kicker">APPLE SILICON / LOCAL MODEL FINDER</span>
        <h1 id="mac-model-title">你的 Mac，<br /><em>能把多大的模型留在本地？</em></h1>
        <p>先用统一内存判断“装不装得下”，再用芯片档判断“跑得是否顺手”。这里收录开放权重候选，不把不同许可证都叫作 OSI 开源；量化制品、上下文、系统余量决定容量，芯片代际、GPU 规模与内存带宽决定速度。</p>
        <div className="mac-model-badges" aria-label="适用范围">
          <span><Laptop size={14} aria-hidden="true" />Apple Silicon</span>
          <span><ShieldCheck size={14} aria-hidden="true" />工程建议，不是厂商保证</span>
          <span>SNAPSHOT {macModelSnapshotDate.replaceAll('-', '.')}</span>
        </div>
      </div>
      <div className="mac-memory-console">
        <div className="mac-console-head"><span>CAPACITY + THROUGHPUT</span><strong>选择你的 Mac 配置</strong></div>
        <div className="mac-memory-selector" role="group" aria-label="选择 Mac 统一内存">
          {macMemoryTiers.map((item) => <button type="button" aria-pressed={item.memoryGb === memoryGb} disabled={!chipTier.memoryOptions.includes(item.memoryGb)} onClick={() => setMemoryGb(item.memoryGb)} key={item.memoryGb}><strong>{item.memoryGb}</strong><span>GB</span></button>)}
        </div>
        <div className="mac-chip-head"><span>CHIP CLASS</span><small>容量选项为历代合集 · 带宽为当前代参考</small></div>
        <div className="mac-chip-selector" role="group" aria-label="选择 Apple Silicon 芯片性能档">
          {macChipTiers.map((item) => <button type="button" aria-pressed={item.id === chipTierId} onClick={() => selectChipTier(item)} key={item.id}><strong>{item.label}</strong><span>{item.examples}</span></button>)}
        </div>
        <div className="mac-tier-readout" aria-live="polite">
          <div className="mac-tier-number"><span>{tier.label}</span><strong>{tier.memoryGb}<small>GB</small></strong></div>
          <dl>
            <div><dt>稳妥区</dt><dd>{tier.safeModelClass}</dd></div>
            <div><dt>探索区</dt><dd>{tier.stretchModelClass}</dd></div>
            <div><dt>适合任务</dt><dd>{tier.primaryUse}</dd></div>
            <div className="mac-chip-summary"><dt>速度档</dt><dd><strong>{chipTier.label} · {chipTier.speedLabel}</strong><span>{chipTier.currentReference}</span><a href={chipTier.source.href} target="_blank" rel="noopener noreferrer">{chipTier.source.label} ↗</a></dd></div>
            <div><dt>体验侧重</dt><dd>{chipTier.bestFor}</dd></div>
          </dl>
          <p><Gauge size={15} aria-hidden="true" />{tier.caveat}</p>
          <p className="mac-chip-note"><Cpu size={15} aria-hidden="true" />{chipTier.note} MLX / llama.cpp 的常见 GPU 路径不能用 Neural Engine 核数直接换算速度。</p>
        </div>
      </div>
    </section>

    <section className="mac-candidate-lab" aria-labelledby="mac-candidate-title">
      <header>
        <div><span className="model-section-kicker">FITS YOUR MAC</span><h2 id="mac-candidate-title">{memoryGb}GB 配置的候选模型</h2></div>
        <p>候选只按统一内存过滤；芯片档用于解释速度差异，不会把“跑得更快”误写成“能装下更大的模型”。“紧凑”表示能加载但要收紧上下文或关闭重型应用。</p>
      </header>
      <div className="mac-task-tabs" role="group" aria-label="按任务筛选模型">
        {macModelTasks.map((item) => <button type="button" aria-pressed={item === task} onClick={() => setTask(item)} key={item}>{item}</button>)}
      </div>
      {featured.length > 0 ? <div className="mac-featured-models">
        {featured.map((model, index) => {
          const comfortable = model.comfortableMemoryGb <= memoryGb;
          return <a href={model.source.href} target="_blank" rel="noopener noreferrer" key={model.id}>
            <span className="mac-model-index">0{index + 1}</span>
            <div><small>{model.family}</small><strong>{model.variant}</strong><p>{model.note}</p></div>
            <div className="mac-model-fit"><span data-fit={comfortable ? 'ready' : 'tight'}>{comfortable ? '稳妥' : '紧凑'}</span><b>{model.artifact}</b><ArrowUpRight size={15} aria-hidden="true" /></div>
          </a>;
        })}
      </div> : <div className="mac-filter-empty"><Search size={18} aria-hidden="true" /><strong>这个任务在代表候选里暂无结果</strong><p>下方完整清单仍会显示当前配置可部署的同类模型。</p></div>}

      <div className="mac-model-table-wrap">
        <div className="mac-table-head"><strong>当前配置可部署的完整清单</strong><span>{compatible.length} 个候选 · 按建议内存从高到低</span></div>
        <table className="mac-model-table">
          <caption className="sr-only">{memoryGb}GB Mac 可部署模型</caption>
          <thead><tr><th scope="col">模型</th><th scope="col">任务</th><th scope="col">制品</th><th scope="col">运行路径</th><th scope="col">许可</th><th scope="col">状态</th></tr></thead>
          <tbody>{[...compatible].sort((a, b) => b.comfortableMemoryGb - a.comfortableMemoryGb).map((model) => {
            const comfortable = model.comfortableMemoryGb <= memoryGb;
            return <tr key={`table-${model.id}`}>
              <td><a href={model.source.href} target="_blank" rel="noopener noreferrer"><strong>{model.family}</strong><small>{model.variant} · {model.parameters}</small><ArrowUpRight size={13} aria-hidden="true" /></a></td>
              <td>{model.tasks.join(' · ')}</td>
              <td>{model.artifact}</td>
              <td>{model.route}</td>
              <td>{model.license}</td>
              <td><i data-fit={comfortable ? 'ready' : 'tight'}>{comfortable ? '稳妥' : '紧凑'}</i></td>
            </tr>;
          })}</tbody>
        </table>
      </div>
    </section>

    <section className="mac-memory-map" aria-labelledby="mac-memory-map-title">
      <header><span className="model-section-kicker">MEMORY LADDER</span><h2 id="mac-memory-map-title">从 8GB 到 512GB，<br />每一档多出来的是什么？</h2></header>
      <div>{macMemoryTiers.map((item) => <button type="button" aria-pressed={item.memoryGb === memoryGb} disabled={!chipTier.memoryOptions.includes(item.memoryGb)} onClick={() => setMemoryGb(item.memoryGb)} key={`map-${item.memoryGb}`}><span>{item.memoryGb}GB</span><strong>{item.safeModelClass}</strong><small>{item.primaryUse}</small></button>)}</div>
    </section>

    <section className="mac-runtime-paths" aria-labelledby="mac-runtime-title">
      <header><div><span className="model-section-kicker">RUN IT YOUR WAY</span><h2 id="mac-runtime-title">模型、制品和运行时，<br />是三件不同的事。</h2></div><p>同一个模型可能同时有 MLX 和 GGUF 制品。选 Mac 不是只选参数规模，也是在选一条可维护的运行路径。</p></header>
      <div className="mac-runtime-grid">
        <article><span>01 / EASIEST</span><Cpu size={22} aria-hidden="true" /><h3>Ollama / LM Studio</h3><p>下载、管理和对话最快。适合先验证模型是否适合你的任务。</p><strong>低门槛 · 本地服务 · GUI</strong></article>
        <article><span>02 / APPLE NATIVE</span><Sparkles size={22} aria-hidden="true" /><h3>MLX / MLX-LM</h3><p>面向 Apple Silicon 的训练与推理路径，适合开发、量化和更深的 Mac 优化。</p><strong>Apple Silicon · Python · 可微调</strong></article>
        <article><span>03 / PORTABLE</span><Gauge size={22} aria-hidden="true" /><h3>llama.cpp / GGUF</h3><p>跨平台、可控、生态成熟。适合命令行、嵌入式服务和细粒度参数调优。</p><strong>GGUF · 跨平台 · 可控</strong></article>
      </div>
      <a className="mac-runtime-article" href="https://youngjunning.com/blog/c112dc1ed2e51604"><span>继续阅读</span><strong>ONNX Runtime、llama.cpp、MLX、Ollama 与 LM Studio 怎么选</strong><ArrowUpRight size={16} aria-hidden="true" /></a>
    </section>

    <section className="mac-evidence-note">
      <div><ShieldCheck size={20} aria-hidden="true" /><strong>怎样读这张表</strong></div>
      <p>制品体积来自官方模型页或官方分发目录；“最低 / 舒适内存”是基于制品大小、系统余量与上下文开销给出的工程推断。统一内存回答容量，芯片档回答速度；同为 48GB，Pro、Max 与不同代际的首字延迟和持续生成速度仍可能明显不同。开放权重不自动等于 OSI 开源，商业使用前要回到每个模型的许可证核对。Intel Mac 不适用这套统一内存分档，也不能走 MLX 的 Apple Silicon 路径。</p>
    </section>
  </main>;
}
