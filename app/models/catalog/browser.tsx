'use client';

import { useMemo, useState } from 'react';

type CatalogItem = { id: string; sourceId: string; source: string; title: string; publishedAt: string; url: string };

export default function CatalogBrowser({ items }: { items: CatalogItem[] }) {
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(40);
  const visible = useMemo(() => items.filter((item) => `${item.title} ${item.source}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())), [items, query]);
  return <div className="agi-feed-browser">
    <div className="agi-feed-tools"><label><span className="sr-only">搜索模型或组织</span><input type="search" value={query} onChange={(event) => { setQuery(event.target.value); setLimit(40); }} placeholder="搜索模型或组织" /></label></div>
    <p className="agi-feed-count">{visible.length} 个模型仓库 · 按创建日期排列</p>
    {visible.length ? <><div className="agi-feed-list">{visible.slice(0, limit).map((item) => <article key={item.id}><div className="agi-feed-meta"><span>{item.source}</span><time dateTime={item.publishedAt}>{item.publishedAt.slice(0, 10)}</time></div><h3><a href={item.url} target="_blank" rel="noopener noreferrer">{item.title} <span aria-hidden="true">↗</span></a></h3><p>Hugging Face 官方组织 · 模型仓库</p></article>)}</div>{visible.length > limit && <button className="agi-feed-more" type="button" onClick={() => setLimit((current) => current + 40)}>显示更多 · {visible.length - limit} 个待看</button>}</> : <p className="agi-feed-empty">没有匹配的仓库，试试其他关键词。</p>}
  </div>;
}
