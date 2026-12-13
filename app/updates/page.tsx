import type { Metadata } from 'next';
import Link from 'next/link';
import feed from '@/data/feed.json';
import sourceConfig from '@/data/feed-sources.json';
import FeedBrowser from './feed-browser';

export const metadata: Metadata = { title: '每日动态', description: '每天从公开资讯、论文、模型仓库与工程项目更新的 AGI 动态。' };

type PublicSource = { id: string; name: string; category: string; format: string; url?: string; repository?: string; organization?: string };
const sources: PublicSource[] = sourceConfig;

function sourceUrl(source: PublicSource) {
  if (source.url) return source.url;
  if (source.repository) return `https://github.com/${source.repository}/releases`;
  return `https://huggingface.co/${source.organization}`;
}

export default function UpdatesPage() {
  return <main id="model-main" className="agi-article agi-updates">
    <header className="agi-article-hero"><span className="agi-kicker">DAILY AGI SIGNALS</span><h1>每天扫描，<br /><em>持续看见变化。</em></h1><p>从官方资讯、研究论文、模型仓库与工程项目自动汇集动态。标题与日期来自原始来源，点击条目可直接核对；本站不把自动收录当作观点或性能验证。</p></header>
    <section className="agi-article-section" aria-labelledby="updates-list"><span className="agi-kicker">LATEST FROM SOURCES</span><h2 id="updates-list">最新动态</h2><FeedBrowser items={feed.items} /></section>
    <section className="agi-article-section agi-source-section" aria-labelledby="source-list"><span className="agi-kicker">SOURCE DIRECTORY</span><h2 id="source-list">公开来源 · {sources.length}</h2><p>按领域查看本站实际扫描的入口。模型仓库条目表示仓库创建，不能等同于正式模型发布。</p><div className="agi-source-grid">{sources.map((source) => <a key={source.id} href={sourceUrl(source)} target="_blank" rel="noopener noreferrer"><span>{source.category}</span><strong>{source.name} ↗</strong></a>)}</div></section>
    <section className="agi-next"><strong>更新机制</strong><p>GitHub Actions 每天 08:37（北京时间）采集动态与<Link href="/models/catalog">官方模型仓库</Link>，提交静态数据；有变化时，Vercel 随主分支自动部署。arXiv 论文按标题关键词每类每次扫描最多取 8 条。来源暂时不可用时保留已有条目，全部来源失败则不写入新数据。模型排名、评测结论与许可判断仍需独立核对。</p></section>
  </main>;
}
