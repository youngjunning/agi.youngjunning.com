import type { Metadata } from 'next';
import Link from 'next/link';

const constraints = [
  { title: '容量', detail: '权重之外，还要给上下文、KV cache、系统和并发留空间。' },
  { title: '响应', detail: '首字延迟与持续吞吐要分别测量；单请求成绩不能代表多人使用。' },
  { title: '可恢复', detail: '部署要有健康检查、失败重试、版本回退和观测记录。' },
  { title: '成本', detail: '把设备、托管调用、空闲容量和工程维护放在同一账本。' },
];

export const metadata: Metadata = { title: '运行基础', description: '从容量、响应、可恢复性与成本判断模型系统的部署边界。' };

export default function InfrastructurePage() {
  return <main id="model-main" className="agi-article">
    <header className="agi-article-hero"><span className="agi-kicker">04 / RUNTIME</span><h1>跑得起来，<br /><em>还要能持续运行。</em></h1><p>选型不止看参数量与一次输出。设备内存、推理吞吐、故障恢复和总成本，决定能力能否进入长期使用。</p></header>
    <section className="agi-article-section" aria-labelledby="infra-constraints"><span className="agi-kicker">OPERATING ENVELOPE</span><h2 id="infra-constraints">四项部署约束</h2><div className="agi-step-grid">{constraints.map((constraint, index) => <article key={constraint.title}><span>0{index + 1}</span><h3>{constraint.title}</h3><p>{constraint.detail}</p></article>)}</div></section>
    <section className="agi-article-split" aria-labelledby="infra-sources"><div><span className="agi-kicker">PRIMARY SOURCES</span><h2 id="infra-sources">把运行时说明与实测分开</h2></div><div><p>模型框架负责定义和加载模型，推理服务负责把请求稳定地送进模型。两者的版本、量化格式与硬件支持需要分别核对。</p><div className="agi-source-links"><a href="https://huggingface.co/docs/transformers/index" target="_blank" rel="noreferrer">Transformers 文档 ↗</a><a href="https://docs.vllm.ai/en/latest/serving/online_serving/" target="_blank" rel="noreferrer">vLLM 在线服务文档 ↗</a></div></div></section>
    <section className="agi-next"><strong>需要在 Mac 本地运行？</strong><p>按内存档位与候选模型看紧凑部署的边界。</p><Link href="/open-small">查看本地模型候选 →</Link></section>
  </main>;
}
