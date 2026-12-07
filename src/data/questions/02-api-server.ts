import type { QuestionDef } from './types';

export const chapter = 'chapters/02-api-server';

export default [
  { id: 'api-001', level: 'foundation', q: 'Walk through the lifecycle of a write request inside kube-apiserver.' },
  {
    id: 'api-002',
    level: 'intermediate',
    q: 'What is the difference between mutating and validating admission, and why does the order matter?',
  },
  {
    id: 'api-003',
    level: 'advanced',
    q: 'How can a slow or unavailable admission webhook affect cluster availability, and how do you design webhooks safely?',
  },
  {
    id: 'api-004',
    level: 'intermediate',
    q: 'Explain List and Watch semantics. What happens when a watch receives "410 Gone"?',
  },
  {
    id: 'api-005',
    level: 'intermediate',
    q: 'How does Kubernetes implement optimistic concurrency, and what does a 409 Conflict mean?',
  },
  {
    id: 'api-006',
    level: 'advanced',
    q: 'What is the API Server watch cache, and how do resourceVersion parameters decide whether a LIST is served from cache or etcd?',
  },
  {
    id: 'api-007',
    level: 'advanced',
    q: 'How does API Priority and Fairness work, and how is it different from the old max-inflight limits?',
  },
  {
    id: 'api-008',
    level: 'intermediate',
    q: 'What problem does server-side apply solve compared with client-side apply?',
  },
  {
    id: 'api-009',
    level: 'intermediate',
    q: 'How do served versions, storage versions and conversion work for built-in resources and CRDs?',
  },
  { id: 'api-010', level: 'intermediate', q: 'What is API aggregation and how does it differ from CRDs?' },
  { id: 'api-011', level: 'advanced', q: 'How would you diagnose increasing API Server latency?' },
  {
    id: 'api-012',
    level: 'foundation',
    q: 'How does a Pod authenticate to the API Server, and how are ServiceAccount tokens protected today?',
  },
] satisfies QuestionDef[];
