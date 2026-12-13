import type { Metadata } from 'next';
import { ModelOpenSmall } from '@/components/model-open-small';

export const metadata: Metadata = { title: 'Mac 本地开放权重模型', description: '按 Apple Silicon Mac 统一内存配置选择可部署的开放权重模型、量化制品与运行路径。' };

export default function ModelOpenSmallPage() {
  return <ModelOpenSmall />;
}
