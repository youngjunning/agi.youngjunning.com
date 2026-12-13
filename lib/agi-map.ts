export const agiAreas = [
  { id: 'models', href: '/models', number: '01', label: '模型能力', english: 'CAPABILITY', question: '哪个模型能完成这类任务？', description: '按任务、输入形态、开放程度与设备约束看模型；排名只在明确评测口径后才有意义。' },
  { id: 'agents', href: '/agents', number: '02', label: 'Agent 系统', english: 'SYSTEM', question: '怎样把一次回答变成可完成的工作？', description: '把上下文、工具、状态、权限与人工接管放进同一条执行链，检查失败能否恢复。' },
  { id: 'evaluation', href: '/evaluation', number: '03', label: '评测证据', english: 'EVIDENCE', question: '怎样证明它在目标任务上可靠？', description: '区分公开基准、复现实验与真实任务验收；同时记录质量、成本、时延和失败。' },
  { id: 'infrastructure', href: '/infrastructure', number: '04', label: '运行基础', english: 'RUNTIME', question: '怎样让能力持续、可控地运行？', description: '从推理服务、设备内存、并发和观测出发，说明能运行与值得部署之间的距离。' },
] as const;

export const systemSteps = [
  { title: '任务', detail: '定义输入、可交付结果与停止条件。' },
  { title: '上下文', detail: '提供来源、状态与必要的历史，而不是堆入所有资料。' },
  { title: '模型与工具', detail: '让模型在明确权限内选择动作，并记录外部调用。' },
  { title: '校验与接管', detail: '用可复核结果判断完成，失败时交还控制或恢复。' },
] as const;

export const evidenceSteps = [
  { title: '同一任务', detail: '固定输入、目标答案或可检验产物，避免把不同问题并排排名。' },
  { title: '同一条件', detail: '记录模型版本、工具、预算、轮次、温度与提示方式。' },
  { title: '完整结果', detail: '同时保留成功率、失败样例、时延和成本。' },
  { title: '真实复验', detail: '把公开基准的结论带到自己的流程与数据边界中再判断。' },
] as const;
