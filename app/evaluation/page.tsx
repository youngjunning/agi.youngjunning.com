import type { Metadata } from 'next';
import Link from 'next/link';
import { evidenceSteps } from '@/lib/agi-map';

export const metadata: Metadata = { title: '评测证据', description: '区分公开基准、复现实验和真实任务验收，记录完整的结果与限制。' };

export default function EvaluationPage() {
  return <main id="model-main" className="agi-article">
    <header className="agi-article-hero"><span className="agi-kicker">03 / EVIDENCE</span><h1>能力的主张，<br /><em>要落到证据上。</em></h1><p>公开基准回答“在这套题和条件下怎样”，产品验收回答“在我的任务里是否可用”。两者可以互相提示，不能直接互相替代。</p></header>
    <section className="agi-article-section" aria-labelledby="eval-check"><span className="agi-kicker">EVALUATION CONTRACT</span><h2 id="eval-check">比较之前先固定四件事</h2><div className="agi-step-grid">{evidenceSteps.map((step, index) => <article key={step.title}><span>0{index + 1}</span><h3>{step.title}</h3><p>{step.detail}</p></article>)}</div></section>
    <section className="agi-article-split" aria-labelledby="eval-levels"><div><span className="agi-kicker">THREE LEVELS</span><h2 id="eval-levels">从榜单到业务，证据逐层收紧</h2></div><div><ol className="agi-evidence-list"><li><strong>公开基准</strong><span>查看任务定义、样本与评分方法。</span></li><li><strong>可复现实验</strong><span>固定模型、工具和预算，保留完整运行记录。</span></li><li><strong>目标任务验收</strong><span>用真实输入、权限边界和产物标准复核。</span></li></ol><p>OpenAI 的评测指南也强调任务特定案例、持续评估，以及用人工反馈校准自动评分。</p><a href="https://developers.openai.com/api/docs/guides/evaluation-best-practices" target="_blank" rel="noreferrer">阅读 OpenAI 评测指南 ↗</a></div></section>
    <section className="agi-next"><strong>模型排名有自己的口径</strong><p>任务、版本、工具和预算改变时，SOTA 的含义也会改变。</p><Link href="/method">查看模型评测口径 →</Link></section>
  </main>;
}
