import type { Metadata } from 'next';
import { ModelSystemOne } from '@/components/model-system-one';

export const metadata: Metadata = { title: 'System One 决策模型', description: '覆盖 Laya、Jev、Kev、OneJev 等类型化概率决策模型、协议、部署方式与评估证据。' };

export default function ModelSystemOnePage() {
  return <ModelSystemOne />;
}
