import type { QuestionDef } from './types';

export const chapter = 'chapters/12-resources-autoscaling';

export default [
  {
    id: 'res-001',
    level: 'foundation',
    q: 'What is the difference between resource requests and limits, and which components use each?',
  },
  {
    id: 'res-002',
    level: 'foundation',
    q: 'How are Kubernetes QoS classes determined, and what do they affect?',
  },
  {
    id: 'res-003',
    level: 'advanced',
    q: 'Explain the HPA control algorithm in detail, including tolerance, missing metrics, not-ready Pods and stabilization.',
  },
  {
    id: 'res-004',
    level: 'intermediate',
    q: 'Compare HPA Utilization and AverageValue targets. What pitfalls does Utilization have?',
  },
  {
    id: 'res-005',
    level: 'intermediate',
    q: 'How does VPA work, what does in-place Pod resize change, and why should HPA and VPA not both scale on CPU?',
  },
  {
    id: 'res-006',
    level: 'intermediate',
    q: 'Compare Cluster Autoscaler and Karpenter. How does each decide to add and remove nodes?',
  },
  {
    id: 'res-007',
    level: 'intermediate',
    q: 'What does a PodDisruptionBudget protect against, and how can it block a node drain?',
  },
  {
    id: 'res-008',
    level: 'advanced',
    q: 'How do the scheduler, HPA and node autoscaler interact, and where do those interactions cause problems?',
  },
  {
    id: 'res-009',
    level: 'advanced',
    q: 'What is resource fragmentation, and how do you approach capacity planning for a Kubernetes cluster?',
  },
  {
    id: 'res-010',
    level: 'foundation',
    q: 'How is node allocatable calculated, and how do ResourceQuota and LimitRange constrain resource usage?',
  },
] satisfies QuestionDef[];
