import type { QuestionDef } from './types';

export const chapter = 'chapters/01-architecture';

export default [
  {
    id: 'arch-001',
    level: 'foundation',
    q: 'What happens internally after you run `kubectl apply -f deployment.yaml`?',
  },
  {
    id: 'arch-002',
    level: 'foundation',
    q: 'Why does Kubernetes use a declarative, reconciliation-based model instead of imperative commands?',
  },
  {
    id: 'arch-003',
    level: 'intermediate',
    q: 'Why can running Pods survive a complete control plane outage, and what stops working?',
  },
  {
    id: 'arch-004',
    level: 'intermediate',
    q: 'Why do all components communicate through the API Server instead of talking to each other or to etcd directly?',
  },
  {
    id: 'arch-005',
    level: 'intermediate',
    q: 'What is the difference between `metadata.generation`, `status.observedGeneration`, and `metadata.resourceVersion`?',
  },
  {
    id: 'arch-006',
    level: 'intermediate',
    q: 'Which connections does the API Server initiate, and why do they matter for security and troubleshooting?',
  },
  {
    id: 'arch-007',
    level: 'advanced',
    q: 'Compare the operational responsibilities of a self-managed cluster with Amazon EKS. What failure modes do you own in each?',
  },
  {
    id: 'arch-008',
    level: 'advanced',
    q: 'Describe the failure domains of a Kubernetes cluster and how a failure in each propagates.',
  },
  {
    id: 'arch-009',
    level: 'intermediate',
    q: 'How does Kubernetes delete an object that has finalizers and dependents?',
  },
] satisfies QuestionDef[];
