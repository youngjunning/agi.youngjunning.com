import type { Metadata } from 'next';
import feed from '@/data/feed.json';
import FeedBrowser from './feed-browser';

export const metadata: Metadata = { title: '每日动态', description: '每天从公开资讯与 GitHub Releases 更新的 AGI 动态。' };

export default function UpdatesPage() {
  return <main id="model-main" className="agi-article agi-updates">
    <header className="agi-article-hero"><span className="agi-kicker">DAILY AGI SIGNALS</span><h1>每天扫描，<br /><em>持续看见变化。</em></h1><p>从公开资讯、研究博客和工程项目 Release 自动汇集最新动态。标题与日期来自原始来源，点击条目可直接核对；本站不把自动收录当作观点或性能验证。</p></header>
    <section className="agi-article-section" aria-labelledby="updates-list"><span className="agi-kicker">LATEST FROM SOURCES</span><h2 id="updates-list">最新动态</h2><FeedBrowser items={feed.items} /></section>
    <section className="agi-next"><strong>更新机制</strong><p>GitHub Actions 每天 08:37（北京时间）采集并提交静态数据；有变化时，Vercel 随主分支自动部署。来源暂时不可用时保留该来源已有条目，全部来源失败则不写入新数据。模型排名、评测结论与许可判断仍需独立核对。</p></section>
  </main>;
}
