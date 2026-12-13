'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/', label: '总览' },
  { href: '/sota', label: 'SOTA 雷达' },
  { href: '/system-one', label: 'System One' },
  { href: '/open-small', label: '开源小模型' },
  { href: '/method', label: '评测口径' },
];

export default function ModelNavigation() {
  const pathname = usePathname();
  return <nav className="model-site-nav" aria-label="模型宇宙导航">
    {links.map((link) => <Link key={link.href} href={link.href} aria-current={pathname === link.href ? 'page' : undefined}>{link.label}</Link>)}
    <a className="model-site-mobile-back" href="https://youngjunning.com/">俊宁主页 ↗</a>
  </nav>;
}
