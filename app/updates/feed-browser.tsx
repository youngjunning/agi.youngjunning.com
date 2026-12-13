'use client';

import { useMemo, useState } from 'react';

type FeedItem = { id: string; sourceId: string; source: string; category: string; kind: string; title: string; publishedAt: string; url: string };

export default function FeedBrowser({ items }: { items: FeedItem[] }) {
  const [category, setCategory] = useState('全部');
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(40);
  const categories = useMemo(() => ['全部', ...new Set(items.map((item) => item.category))], [items]);
  const visible = useMemo(() => items.filter((item) => (category === '全部' || item.category === category) && `${item.title} ${item.source}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())), [items, category, query]);
  return <div className="agi-feed-browser">
    <div className="agi-feed-tools"><div className="agi-feed-tabs" aria-label="按领域筛选">{categories.map((name) => <button type="button" key={name} aria-pressed={category === name} onClick={() => { setCategory(name); setLimit(40); }}>{name}</button>)}</div><label><span className="sr-only">搜索动态</span><input value={query} onChange={(event) => { setQuery(event.target.value); setLimit(40); }} placeholder="搜索标题或来源" type="search" /></label></div>
    <p className="agi-feed-count">{visible.length} 条动态 · 最近 45 天</p>
    {visible.length ? <><div className="agi-feed-list">{visible.slice(0, limit).map((entry) => <article key={entry.id}><div className="agi-feed-meta"><span>{entry.category} / {entry.kind}</span><time dateTime={entry.publishedAt}>{entry.publishedAt.slice(0, 10)}</time></div><h3><a href={entry.url} target="_blank" rel="noopener noreferrer">{entry.title} <span aria-hidden="true">↗</span></a></h3><p>{entry.source}</p></article>)}</div>{visible.length > limit && <button className="agi-feed-more" type="button" onClick={() => setLimit((current) => current + 40)}>显示更多 · {visible.length - limit} 条待看</button>}</> : <p className="agi-feed-empty">当前条件下没有动态。试试其他领域或关键词。</p>}
  </div>;
}
