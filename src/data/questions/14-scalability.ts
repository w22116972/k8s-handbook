import type { QuestionDef } from './types';

export const chapter = 'chapters/14-scalability';

export default [
  {
    id: 'scale-001',
    level: 'foundation',
    q: 'What limits how large a Kubernetes cluster can grow, and what usually breaks first?',
  },
  {
    id: 'scale-002',
    level: 'intermediate',
    q: 'Why are LIST requests expensive, how do watches differ, and what has Kubernetes done to reduce the cost?',
  },
  {
    id: 'scale-003',
    level: 'advanced',
    q: 'What determines kube-scheduler throughput in a large cluster? Explain percentageOfNodesToScore.',
  },
  {
    id: 'scale-004',
    level: 'intermediate',
    q: 'How do etcd database size and disk latency limit a cluster, and how do you monitor them?',
  },
  {
    id: 'scale-005',
    level: 'intermediate',
    q: 'What causes controller work queue saturation, and how do you recognize and address it?',
  },
  {
    id: 'scale-006',
    level: 'intermediate',
    q: 'How do admission webhooks affect control plane performance at scale, and how do you mitigate it?',
  },
  {
    id: 'scale-007',
    level: 'foundation',
    q: 'How much load do node heartbeats put on the control plane, and why were Node Leases introduced?',
  },
  {
    id: 'scale-008',
    level: 'advanced',
    q: 'What are Kubemark and ClusterLoader2, and what can simulated scale tests not tell you?',
  },
  {
    id: 'scale-009',
    level: 'advanced',
    q: 'How would you do capacity planning for a large Kubernetes control plane?',
  },
  {
    id: 'scale-010',
    level: 'intermediate',
    q: 'Why does resource churn matter more than object count? Walk through the cost of a large rollout.',
  },
] satisfies QuestionDef[];
