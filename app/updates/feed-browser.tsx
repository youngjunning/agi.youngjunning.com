'use client';

import { useMemo, useState } from 'react';

type FeedItem = { id: string; sourceId: string; source: string; category: string; kind: string; title: string; publishedAt: string; url: string };

export default function FeedBrowser({ items }: { items: FeedItem[] }) {
  const [category, setCategory] = useState('全部');
  const [query, setQuery] = useState('');
  const categories = useMemo(() => ['全部', ...new Set(items.map((item) => item.category))], [items]);
  const visible = useMemo(() => items.filter((item) => (category === '全部' || item.category === category) && `${item.title} ${item.source}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())), [items, category, query]);
  return <div className="agi-feed-browser">
    <div className="agi-feed-tools"><div className="agi-feed-tabs" aria-label="按领域筛选">{categories.map((name) => <button type="button" key={name} aria-pressed={category === name} onClick={() => setCategory(name)}>{name}</button>)}</div><label><span className="sr-only">搜索动态</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索标题或来源" type="search" /></label></div>
    <p className="agi-feed-count">{visible.length} 条动态 · 最近 45 天</p>
    {visible.length ? <div className="agi-feed-list">{visible.map((entry) => <article key={entry.id}><div className="agi-feed-meta"><span>{entry.category} / {entry.kind}</span><time dateTime={entry.publishedAt}>{entry.publishedAt.slice(0, 10)}</time></div><h3><a href={entry.url} target="_blank" rel="noopener noreferrer">{entry.title} <span aria-hidden="true">↗</span></a></h3><p>{entry.source}</p></article>)}</div> : <p className="agi-feed-empty">当前条件下没有动态。试试其他领域或关键词。</p>}
  </div>;
}
