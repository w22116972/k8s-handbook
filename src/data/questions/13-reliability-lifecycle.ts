import type { QuestionDef } from './types';

export const chapter = 'chapters/13-reliability-lifecycle';

export default [
  {
    id: 'rel-001',
    level: 'foundation',
    q: 'How is a highly available Kubernetes control plane built? Compare stacked and external etcd.',
  },
  {
    id: 'rel-002',
    level: 'intermediate',
    q: 'Walk through what happens from a node failing to its Pods running elsewhere. Why might evictions slow down or stop?',
  },
  {
    id: 'rel-003',
    level: 'intermediate',
    q: 'Describe the certificate authorities and trust relationships in a kubeadm cluster. What happens when certificates expire?',
  },
  {
    id: 'rel-004',
    level: 'intermediate',
    q: 'How do you upgrade a Kubernetes cluster safely, and what version skew rules apply?',
  },
  {
    id: 'rel-005',
    level: 'advanced',
    q: 'When would you restore etcd from a snapshot, what is the procedure, and what does the snapshot not cover?',
  },
  {
    id: 'rel-006',
    level: 'intermediate',
    q: 'Explain graceful node shutdown and how non-graceful shutdown is handled.',
  },
  {
    id: 'rel-007',
    level: 'advanced',
    q: 'How should a load balancer in front of kube-apiserver be designed, and why does the health check matter?',
  },
  {
    id: 'rel-008',
    level: 'foundation',
    q: 'What lifecycle responsibilities remain with you on a managed Kubernetes service compared with self-managed?',
  },
  {
    id: 'rel-009',
    level: 'advanced',
    q: 'A control plane node with a stacked etcd member suddenly dies. What happens at each layer?',
  },
  {
    id: 'rel-010',
    level: 'intermediate',
    q: 'Why and how would you run multiple Kubernetes clusters, and what does it cost?',
  },
] satisfies QuestionDef[];
