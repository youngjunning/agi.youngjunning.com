import type { Metadata } from 'next';
import Link from 'next/link';
import { systemSteps } from '@/lib/agi-map';

export const metadata: Metadata = { title: 'Agent 系统', description: '从任务、上下文、工具到校验与接管，观察 Agent 如何完成工作。' };

export default function AgentsPage() {
  return <main id="model-main" className="agi-article">
    <header className="agi-article-hero"><span className="agi-kicker">02 / SYSTEM</span><h1>一次回答之后，<br /><em>工作怎样继续？</em></h1><p>Agent 的价值要在完整任务中判断：它获得什么上下文，能调用哪些工具，失败后怎样恢复，最终由谁确认结果。</p></header>
    <section className="agi-article-section" aria-labelledby="agent-chain"><span className="agi-kicker">EXECUTION CHAIN</span><h2 id="agent-chain">把一次任务拆成可检查的四层</h2><div className="agi-step-grid">{systemSteps.map((step, index) => <article key={step.title}><span>0{index + 1}</span><h3>{step.title}</h3><p>{step.detail}</p></article>)}</div></section>
    <section className="agi-article-split" aria-labelledby="agent-boundary"><div><span className="agi-kicker">DECISION BOUNDARY</span><h2 id="agent-boundary">固定流程，还是让模型决定下一步？</h2></div><div><p>步骤已知、结果规则明确时，先用固定工作流。任务路径无法事先列完、需要模型在工具反馈中调整时，再考虑 Agent。两者都需要工具权限、执行记录和可恢复的失败状态。</p><p>这个划分沿用 Anthropic 对工作流与 Agent 的定义；具体系统仍要用自己的任务与评测决定复杂度。</p><a href="https://www.anthropic.com/engineering/building-effective-agents" target="_blank" rel="noreferrer">阅读 Anthropic 原文 ↗</a></div></section>
    <section className="agi-next"><strong>下一步：证明它真的完成任务</strong><p>记录输入、工具调用、交付物和失败样例，再进入评测。</p><Link href="/evaluation">查看评测证据 →</Link></section>
  </main>;
}
