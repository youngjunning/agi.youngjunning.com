import type { Metadata } from 'next';
import { ModelSotaRadar } from '@/components/model-sota';

export const metadata: Metadata = { title: 'SOTA 雷达', description: '按能力方向、访问方式与任务筛选大模型前沿候选。' };

export default function ModelSotaPage() {
  return <ModelSotaRadar />;
}
