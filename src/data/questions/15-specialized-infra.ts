import type { QuestionDef } from './types';

export const chapter = 'chapters/15-specialized-infra';

export default [
  {
    id: 'infra-001',
    level: 'intermediate',
    q: 'Walk through how a bare-metal server goes from powered off to a Ready Kubernetes node.',
  },
  {
    id: 'infra-002',
    level: 'foundation',
    q: 'Compare IPMI and Redfish. Which would you use for automation, and how do you secure BMCs?',
  },
  {
    id: 'infra-003',
    level: 'intermediate',
    q: 'How do KVM and QEMU divide the work of running a VM, and what are the costs of nested virtualization?',
  },
  {
    id: 'infra-004',
    level: 'intermediate',
    q: 'How does the Kubernetes device plugin framework expose GPUs to Pods, end to end?',
  },
  {
    id: 'infra-005',
    level: 'intermediate',
    q: 'What does the NVIDIA GPU Operator manage, and why is the container toolkit needed?',
  },
  {
    id: 'infra-006',
    level: 'advanced',
    q: 'Why does NUMA alignment matter, how does the Topology Manager work, and what happens when alignment fails?',
  },
  {
    id: 'infra-007',
    level: 'advanced',
    q: 'What limitations of device plugins does Dynamic Resource Allocation (DRA) address, and how does DRA work?',
  },
  {
    id: 'infra-008',
    level: 'intermediate',
    q: 'How do you monitor GPUs in a Kubernetes cluster, and which metrics are commonly misread?',
  },
  {
    id: 'infra-009',
    level: 'advanced',
    q: 'What are RDMA, InfiniBand and RoCE, and how are RDMA NICs exposed to Pods in Kubernetes?',
  },
  {
    id: 'infra-010',
    level: 'intermediate',
    q: 'A GPU node shows zero allocatable GPUs, or GPU Pods fail to start. How do you troubleshoot it?',
  },
] satisfies QuestionDef[];
