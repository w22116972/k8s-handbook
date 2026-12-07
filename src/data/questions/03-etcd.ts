import type { QuestionDef } from './types';

export const chapter = 'chapters/03-etcd';

export default [
  {
    id: 'etcd-001',
    level: 'foundation',
    q: 'Why does an etcd cluster need a majority quorum, and why are odd member counts recommended?',
  },
  {
    id: 'etcd-002',
    level: 'intermediate',
    q: 'How does Raft leader election work in etcd, and what triggers an election?',
  },
  { id: 'etcd-003', level: 'intermediate', q: 'What happens to a Kubernetes cluster when etcd loses quorum?' },
  {
    id: 'etcd-004',
    level: 'intermediate',
    q: 'What is the difference between linearizable and serializable reads in etcd?',
  },
  {
    id: 'etcd-005',
    level: 'intermediate',
    q: 'Explain etcd MVCC, revisions, and how they relate to Kubernetes resourceVersion.',
  },
  { id: 'etcd-006', level: 'intermediate', q: 'What is the difference between compaction and defragmentation?' },
  {
    id: 'etcd-007',
    level: 'advanced',
    q: 'Why is etcd so sensitive to disk fsync latency, and how do you detect the problem?',
  },
  { id: 'etcd-008', level: 'advanced', q: 'How does etcd prevent split brain during a network partition?' },
  {
    id: 'etcd-009',
    level: 'advanced',
    q: 'How would you back up and restore etcd for a Kubernetes cluster, and what are the risks?',
  },
  {
    id: 'etcd-010',
    level: 'advanced',
    q: 'Your etcd database hit the space quota and the cluster became read-only. How do you recover and prevent it?',
  },
] satisfies QuestionDef[];
