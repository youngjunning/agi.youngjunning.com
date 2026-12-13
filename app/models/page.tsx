import type { Metadata } from 'next';
import { ModelOverview } from '@/components/model-overview';

export const metadata: Metadata = {
  title: '模型能力',
  description: '按任务、证据和运行约束浏览模型候选。',
};

export default function ModelsPage() {
  return <ModelOverview />;
}
