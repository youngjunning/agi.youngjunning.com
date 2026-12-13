import type { Metadata } from 'next';
import { ModelOverview } from '@/components/model-overview';

export const metadata: Metadata = {
  title: { absolute: '模型宇宙 | 俊宁' },
  description: '按能力方向浏览大模型 SOTA、System One 决策模型与开源小模型。',
};

export default function ModelsPage() {
  return <ModelOverview />;
}
