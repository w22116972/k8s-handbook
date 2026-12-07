import type { QuestionDef } from './types';

export const chapter = 'chapters/16-troubleshooting';

export default [
  {
    id: 'ts-001',
    level: 'foundation',
    q: 'How do you approach an unfamiliar Kubernetes incident? Describe your method, not a list of commands.',
  },
  {
    id: 'ts-002',
    level: 'intermediate',
    q: 'How does a Pod’s status — Pending, ContainerCreating, CrashLoopBackOff, Running but not Ready — tell you which component to investigate?',
  },
  {
    id: 'ts-003',
    level: 'intermediate',
    q: 'A Node is NotReady. How do you investigate, and why does Unknown versus False matter?',
  },
  {
    id: 'ts-004',
    level: 'advanced',
    q: 'The API server is down. What keeps working, what stops, and how do you investigate when kubectl does not work?',
  },
  {
    id: 'ts-005',
    level: 'advanced',
    q: 'kubectl and controllers are slow cluster-wide. How do you tell whether the cause is etcd, an admission webhook, API Priority and Fairness or a client?',
  },
  {
    id: 'ts-006',
    level: 'intermediate',
    q: 'Why are Kubernetes Events not enough as your only source of evidence?',
  },
  {
    id: 'ts-007',
    level: 'advanced',
    q: 'Describe a cascading failure in Kubernetes and how you would stop it.',
  },
  {
    id: 'ts-008',
    level: 'intermediate',
    q: 'During an outage, do you mitigate first or find the root cause first? What Kubernetes-specific mitigation levers do you have?',
  },
  {
    id: 'ts-009',
    level: 'advanced',
    q: 'A Pod is stuck in Terminating. What are the possible causes, and why is force deletion dangerous?',
  },
  {
    id: 'ts-010',
    level: 'intermediate',
    q: 'Errors started after some change. How do you find what changed and prove it caused the symptoms?',
  },
  {
    id: 'ts-011',
    level: 'advanced',
    q: 'Only some requests fail, intermittently. How do you narrow down the cause?',
  },
  {
    id: 'ts-012',
    level: 'intermediate',
    q: 'What makes a useful postmortem for a Kubernetes incident?',
  },
] satisfies QuestionDef[];
