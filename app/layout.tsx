import type { Metadata } from 'next';
import Link from 'next/link';
import ModelNavigation from './navigation';
import './globals.css';
import './models.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://agi.youngjunning.com'),
  title: { default: '模型宇宙 | 俊宁', template: '%s | 模型宇宙' },
  description: '按能力、任务与部署约束浏览模型资料快照，并回到原始来源核对。',
  openGraph: {
    type: 'website',
    locale: 'zh_CN',
    siteName: '模型宇宙',
    title: '模型宇宙 | 俊宁',
    description: '按能力、任务与部署约束浏览模型资料快照。',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="zh-CN"><body><div className="model-site">
    <a className="model-skip" href="#model-main">跳到正文</a>
    <header className="model-site-header">
      <Link className="model-site-brand" href="/" aria-label="模型宇宙首页">
        <span className="model-site-mark" aria-hidden="true"><i /><i /><i /></span>
        <span><strong>模型宇宙</strong><small>MODEL ATLAS</small></span>
      </Link>
      <ModelNavigation />
      <a className="model-site-back" href="https://youngjunning.com/">俊宁主页 <span aria-hidden="true">↗</span></a>
    </header>
    {children}
    <footer className="model-site-footer">
      <span>MODEL ATLAS · 按任务与约束追踪模型前沿</span>
      <div><a href="#model-main">返回顶部 ↑</a><a href="https://youngjunning.com/">俊宁主页 ↗</a></div>
    </footer>
  </div></body></html>;
}
