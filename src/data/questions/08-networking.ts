import type { QuestionDef } from './types';

export const chapter = 'chapters/08-networking';

export default [
  {
    id: 'net-001',
    level: 'foundation',
    q: 'What does the Kubernetes network model require, and which component implements each part?',
  },
  {
    id: 'net-002',
    level: 'intermediate',
    q: 'Walk through how a Pod gets its network, from RunPodSandbox to a Pod IP in the API.',
  },
  {
    id: 'net-003',
    level: 'intermediate',
    q: 'How does traffic flow between two Pods on the same node?',
  },
  {
    id: 'net-004',
    level: 'advanced',
    q: 'Trace a packet from a Pod on node A to a Pod on node B, first with a VXLAN overlay and then with native routing.',
  },
  {
    id: 'net-005',
    level: 'intermediate',
    q: 'How is Pod IP address management done, and what causes Pod IP exhaustion?',
  },
  {
    id: 'net-006',
    level: 'advanced',
    q: 'Pods can ping each other and small requests succeed, but large responses hang. What is happening and how do you fix it?',
  },
  {
    id: 'net-007',
    level: 'intermediate',
    q: 'How does NetworkPolicy work, and why does creating one sometimes have no effect?',
  },
  {
    id: 'net-008',
    level: 'intermediate',
    q: 'Where does NAT happen in Kubernetes networking, and why does Pod-to-Pod traffic not need it?',
  },
  {
    id: 'net-009',
    level: 'advanced',
    q: 'What is connection tracking, how does Kubernetes networking depend on it, and what happens when the conntrack table is full?',
  },
  {
    id: 'net-010',
    level: 'intermediate',
    q: 'A node is NotReady with a "cni plugin not initialized" message and Pods are stuck in ContainerCreating. How do you debug it?',
  },
  {
    id: 'net-011',
    level: 'advanced',
    q: 'Compare overlay, native routing and cloud VPC-native Pod networking. When would you choose each?',
  },
  {
    id: 'net-012',
    level: 'intermediate',
    q: 'How do hostNetwork Pods and hostPort differ from normal Pod networking, and what are the risks?',
  },
] satisfies QuestionDef[];
