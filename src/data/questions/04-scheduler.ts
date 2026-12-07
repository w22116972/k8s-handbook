import type { QuestionDef } from './types';

export const chapter = 'chapters/04-scheduler';

export default [
  {
    id: 'sched-001',
    level: 'foundation',
    q: 'How does the scheduler pick a node for a Pod? Describe the scheduling and binding cycles.',
  },
  {
    id: 'sched-002',
    level: 'intermediate',
    q: 'Describe the Scheduler Framework extension points and what each one is for.',
  },
  {
    id: 'sched-003',
    level: 'intermediate',
    q: 'Why can a Pod remain Pending even when a node appears to have sufficient resources?',
  },
  {
    id: 'sched-004',
    level: 'intermediate',
    q: 'How do the scheduling queues work, and how does an unschedulable Pod get retried?',
  },
  {
    id: 'sched-005',
    level: 'intermediate',
    q: 'Compare node affinity, pod affinity/anti-affinity, taints/tolerations and topology spread constraints.',
  },
  { id: 'sched-006', level: 'advanced', q: 'How does preemption work, and what are its limitations?' },
  {
    id: 'sched-007',
    level: 'advanced',
    q: 'How does volume topology interact with scheduling, and why does WaitForFirstConsumer exist?',
  },
  {
    id: 'sched-008',
    level: 'advanced',
    q: 'What limits scheduler throughput in a large cluster, and how is it mitigated?',
  },
  {
    id: 'sched-009',
    level: 'foundation',
    q: 'Does the scheduler talk to the kubelet? How does a node learn it must run a Pod?',
  },
] satisfies QuestionDef[];
