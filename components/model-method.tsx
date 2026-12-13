import type { ReactNode } from 'react';
import { modelSnapshotDate } from '@/lib/model-landscape';

function ModelPageIntro({ kicker, title, children }: { kicker: string; title: ReactNode; children: ReactNode }) {
  return <header className="model-page-intro">
    <div className="model-grid" aria-hidden="true" />
    <span className="model-section-kicker">{kicker}</span>
    <h1>{title}</h1>
    <p>{children}</p>
  </header>;
}

export function ModelMethod() {
  return <main className="model-atlas model-subpage" id="model-main">
    <ModelPageIntro kicker="READING THE MAP" title={<>SOTA 是带条件的结论。</>}>比较模型前，先固定任务、证据、预算和运行环境；最终选择仍要回到自己的业务数据。</ModelPageIntro>
    <section className="model-method">
      <div><span className="model-section-kicker">EVALUATION CONTRACT</span><h2>先限定问题，<br />再讨论领先。</h2></div>
      <ol>
        <li><span>01</span><div><h3>先问任务</h3><p>通用推理、代码、视频、语音和决策模型使用不同输入、输出和评价方式，不能直接混排。</p></div></li>
        <li><span>02</span><div><h3>再看证据</h3><p>厂商自报、公开榜单与业务实测分别标记；官方资料是候选依据，不是跨模型胜负的最终结论。</p></div></li>
        <li><span>03</span><div><h3>最后测自己的工作</h3><p>使用固定数据集、固定工具、固定预算和重复运行，记录成功率、延迟、成本、人工接管与失败类型。</p></div></li>
      </ol>
      <footer><span>数据快照：{modelSnapshotDate}</span><span>页面不调用模型，也不连接数据库</span><span>每次更新重新核对官方来源与版本</span></footer>
    </section>
  </main>;
}
