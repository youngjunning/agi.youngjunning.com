'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/', label: '总览' },
  { href: '/models', label: '模型' },
  { href: '/open-small', label: '开源小模型' },
  { href: '/agents', label: 'Agent' },
  { href: '/evaluation', label: '评测' },
  { href: '/infrastructure', label: '运行' },
  { href: '/updates', label: '更新' },
];

export default function ModelNavigation() {
  const pathname = usePathname();
  return <nav className="model-site-nav" aria-label="AGI 地图导航">
    {links.map((link) => {
      const current = pathname === link.href || (link.href === '/models' && ['/sota', '/system-one', '/models/catalog', '/method'].includes(pathname));
      return <Link key={link.href} href={link.href} aria-current={current ? 'page' : undefined}>{link.label}</Link>;
    })}
  </nav>;
}
