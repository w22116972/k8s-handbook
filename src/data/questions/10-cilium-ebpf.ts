import type { QuestionDef } from './types';

export const chapter = 'chapters/10-cilium-ebpf';

export default [
  {
    id: 'ebpf-001',
    level: 'foundation',
    q: 'Explain the eBPF execution model: how does a program get from source code to running on a kernel hook?',
  },
  {
    id: 'ebpf-002',
    level: 'intermediate',
    q: 'Compare the XDP, tc and socket-level hooks. Which does Cilium use for what?',
  },
  {
    id: 'ebpf-003',
    level: 'foundation',
    q: 'Describe the Cilium agent, operator and CNI plugin. Which of them are on the packet path?',
  },
  {
    id: 'ebpf-004',
    level: 'advanced',
    q: 'How does Cilium implement Service load balancing, and how can it replace kube-proxy entirely?',
  },
  {
    id: 'ebpf-005',
    level: 'intermediate',
    q: 'Why does Cilium use identity-based rather than IP-based network policy? How is the identity carried and checked?',
  },
  {
    id: 'ebpf-006',
    level: 'advanced',
    q: 'BPF maps have fixed capacity. What happens when a Cilium map fills up, and how would you detect it?',
  },
  {
    id: 'ebpf-007',
    level: 'intermediate',
    q: 'Packets between two Pods are being dropped in a Cilium cluster. How do you investigate?',
  },
  {
    id: 'ebpf-008',
    level: 'intermediate',
    q: 'Compare traditional iptables-based Kubernetes networking with eBPF-based networking. What are the trade-offs?',
  },
  {
    id: 'ebpf-009',
    level: 'foundation',
    q: 'What is Hubble, what does a flow record contain, and what can it not see?',
  },
  {
    id: 'ebpf-010',
    level: 'advanced',
    q: 'How does Cilium Cluster Mesh work, and what are its requirements and trust model?',
  },
] satisfies QuestionDef[];
