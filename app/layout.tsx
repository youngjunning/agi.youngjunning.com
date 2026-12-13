import type { Metadata } from 'next';
import Link from 'next/link';
import ModelNavigation from './navigation';
import './globals.css';
import './models.css';
import './agi.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://agi.youngjunning.com'),
  title: { default: 'AGI 地图 | 俊宁', template: '%s | AGI 地图' },
  description: '沿模型能力、Agent 系统、评测证据与运行基础观察 AGI 的工程进展。',
  openGraph: {
    type: 'website',
    locale: 'zh_CN',
    siteName: 'AGI 地图',
    title: 'AGI 地图 | 俊宁',
    description: '沿模型能力、Agent 系统、评测证据与运行基础观察 AGI 的工程进展。',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="zh-CN"><body><div className="model-site">
    <a className="model-skip" href="#model-main">跳到正文</a>
    <header className="model-site-header">
      <Link className="model-site-brand" href="/" aria-label="AGI 地图首页">
        <span className="model-site-mark" aria-hidden="true"><i /><i /><i /></span>
        <span><strong>AGI 地图</strong><small>RESEARCH · SYSTEMS</small></span>
      </Link>
      <ModelNavigation />
      <a className="model-site-back" href="https://youngjunning.com/">俊宁主页 <span aria-hidden="true">↗</span></a>
    </header>
    {children}
    <footer className="model-site-footer">
      <span>AGI 地图 · 按任务与证据观察智能系统</span>
      <div><a href="#model-main">返回顶部 ↑</a><a href="https://youngjunning.com/">俊宁主页 ↗</a></div>
    </footer>
  </div></body></html>;
}
