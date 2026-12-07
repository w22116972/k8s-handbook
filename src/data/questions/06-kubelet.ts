import type { QuestionDef } from './types';

export const chapter = 'chapters/06-kubelet';

export default [
  { id: 'kubelet-001', level: 'foundation', q: 'How does the kubelet know which Pods it should run?' },
  {
    id: 'kubelet-002',
    level: 'intermediate',
    q: 'Walk through how the kubelet starts a Pod through CRI, including the Pod sandbox.',
  },
  {
    id: 'kubelet-003',
    level: 'intermediate',
    q: 'What is PLEG, what does "PLEG is not healthy" mean, and how is Evented PLEG different?',
  },
  {
    id: 'kubelet-004',
    level: 'intermediate',
    q: 'Explain node heartbeats: Node status updates versus Node Lease objects.',
  },
  {
    id: 'kubelet-005',
    level: 'intermediate',
    q: 'Compare startup, liveness and readiness probes. What goes wrong when they are misconfigured?',
  },
  {
    id: 'kubelet-006',
    level: 'advanced',
    q: 'How does the kubelet eviction manager decide which Pods to evict under resource pressure?',
  },
  {
    id: 'kubelet-007',
    level: 'foundation',
    q: 'What are static Pods and how do they relate to mirror Pods and control plane bootstrap?',
  },
  { id: 'kubelet-008', level: 'advanced', q: 'What happens when the kubelet and containerd lose communication?' },
  { id: 'kubelet-009', level: 'intermediate', q: 'How do you troubleshoot a Node in NotReady state?' },
  {
    id: 'kubelet-010',
    level: 'intermediate',
    q: 'Explain CrashLoopBackOff: what the kubelet is doing and how you investigate it.',
  },
] satisfies QuestionDef[];
