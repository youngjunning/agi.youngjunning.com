import type { Metadata } from 'next';
import Link from 'next/link';
import catalog from '@/data/model-catalog.json';
import CatalogBrowser from './browser';

export const metadata: Metadata = { title: '官方模型仓库', description: '每日扫描官方 Hugging Face 组织的新建模型仓库。' };

export default function ModelCatalogPage() {
  const organizations = new Set(catalog.items.map((item) => item.sourceId)).size;
  return <main id="model-main" className="agi-article agi-model-catalog">
    <header className="agi-article-hero"><span className="agi-kicker">DAILY MODEL WATCH</span><h1>模型仓库，<br /><em>每天更新。</em></h1><p>每天从官方 Hugging Face 组织收录新建仓库，保留近 180 天扫描到的记录、原始链接与创建日期。仓库创建只是发现线索，不代表正式发布、能力排名或可商用许可。</p><Link className="agi-catalog-back" href="/models">← 返回模型地图</Link></header>
    <section className="agi-article-section" aria-labelledby="catalog-list"><span className="agi-kicker">OFFICIAL ORGANIZATIONS</span><h2 id="catalog-list">最新仓库 · {catalog.items.length}</h2><p className="agi-catalog-summary">当前覆盖 {organizations} 个官方组织；GitHub Actions 每天北京时间 08:37 更新静态快照。</p><CatalogBrowser items={catalog.items} /></section>
  </main>;
}
