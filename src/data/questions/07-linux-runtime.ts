import type { QuestionDef } from './types';

export const chapter = 'chapters/07-linux-runtime';

export default [
  {
    id: 'linux-001',
    level: 'foundation',
    q: 'What is a container from the Linux kernel’s point of view?',
  },
  {
    id: 'linux-002',
    level: 'intermediate',
    q: 'How do CPU requests and limits map to cgroup v2, and why can a container be throttled at low average CPU usage?',
  },
  {
    id: 'linux-003',
    level: 'intermediate',
    q: 'How does a memory limit lead to OOMKilled, and how is the victim chosen?',
  },
  {
    id: 'linux-004',
    level: 'intermediate',
    q: 'Explain the roles of the kubelet, containerd, the shim and runc when a container starts.',
  },
  {
    id: 'linux-005',
    level: 'intermediate',
    q: 'How do OverlayFS and image layers work, and what are the performance implications?',
  },
  {
    id: 'linux-006',
    level: 'advanced',
    q: 'How do capabilities, seccomp and user namespaces reduce container risk?',
  },
  {
    id: 'linux-007',
    level: 'foundation',
    q: 'What are OCI, CRI and containerd, and how do they relate?',
  },
  {
    id: 'linux-008',
    level: 'advanced',
    q: 'A node has plenty of free memory, but a Pod was OOMKilled. What could explain this?',
  },
  {
    id: 'linux-009',
    level: 'intermediate',
    q: 'Why did Kubernetes deprecate cgroup v1, and what does cgroup v2 change for workloads?',
  },
  {
    id: 'linux-010',
    level: 'advanced',
    q: 'Why does PID 1 inside a container matter for signals and graceful shutdown?',
  },
] satisfies QuestionDef[];
