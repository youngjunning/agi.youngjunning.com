import type { Metadata } from 'next';
import { ModelMethod } from '@/components/model-method';

export const metadata: Metadata = { title: '评测口径', description: '模型 SOTA 的任务、证据、预算与业务实测边界。' };

export default function ModelMethodPage() {
  return <ModelMethod />;
}
