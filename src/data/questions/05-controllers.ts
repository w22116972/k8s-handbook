import type { QuestionDef } from './types';

export const chapter = 'chapters/05-controllers';

export default [
  {
    id: 'ctrl-001',
    level: 'foundation',
    q: 'What is a reconciliation loop, and why should it be level-triggered rather than edge-triggered?',
  },
  { id: 'ctrl-002', level: 'intermediate', q: 'How does a Shared Informer avoid continuously polling the API Server?' },
  {
    id: 'ctrl-003',
    level: 'intermediate',
    q: 'What guarantees does a client-go work queue provide, and why does a controller enqueue keys instead of objects?',
  },
  {
    id: 'ctrl-004',
    level: 'advanced',
    q: 'Informer caches are eventually consistent. How can that cause a controller to create duplicate objects, and how do built-in controllers prevent it?',
  },
  {
    id: 'ctrl-005',
    level: 'intermediate',
    q: 'How do owner references, garbage collection and finalizers work together?',
  },
  {
    id: 'ctrl-006',
    level: 'intermediate',
    q: 'How do status conditions and observedGeneration communicate controller progress?',
  },
  {
    id: 'ctrl-007',
    level: 'intermediate',
    q: 'How does leader election work for controllers, and what happens during a failover?',
  },
  { id: 'ctrl-008', level: 'intermediate', q: 'Explain how a Deployment rolling update works through ReplicaSets.' },
  {
    id: 'ctrl-009',
    level: 'advanced',
    q: 'Why does a StatefulSet not immediately replace a Pod on an unreachable node?',
  },
  {
    id: 'ctrl-010',
    level: 'advanced',
    q: 'Describe the controller-runtime architecture: Manager, cache, client, controller and reconciler.',
  },
  {
    id: 'ctrl-011',
    level: 'advanced',
    q: 'What are the most common bugs in custom operators, and how do you avoid them?',
  },
  {
    id: 'ctrl-012',
    level: 'advanced',
    q: 'How would you design a reliability operator that safely remediates unhealthy workloads?',
  },
] satisfies QuestionDef[];
