import type { QuestionDef } from './types';

export const chapter = 'chapters/09-service-networking';

export default [
  {
    id: 'svc-001',
    level: 'foundation',
    q: 'What is a Service ClusterIP, and why is it not bound to any network interface?',
  },
  {
    id: 'svc-002',
    level: 'intermediate',
    q: 'Walk through everything that happens between creating a Service and a client Pod reaching a backend.',
  },
  {
    id: 'svc-003',
    level: 'advanced',
    q: 'How does kube-proxy in iptables mode load-balance a ClusterIP connection? Trace the chains.',
  },
  {
    id: 'svc-004',
    level: 'intermediate',
    q: 'Compare the iptables, IPVS and nftables modes of kube-proxy. What is the status of IPVS in v1.37?',
  },
  {
    id: 'svc-005',
    level: 'intermediate',
    q: 'How do NodePort and LoadBalancer Services work, and where do DNAT and SNAT happen?',
  },
  {
    id: 'svc-006',
    level: 'advanced',
    q: 'Explain externalTrafficPolicy Cluster versus Local: client IP preservation, health checks and load imbalance.',
  },
  {
    id: 'svc-007',
    level: 'intermediate',
    q: 'How do internalTrafficPolicy and trafficDistribution differ, and when would you use each?',
  },
  {
    id: 'svc-008',
    level: 'intermediate',
    q: 'What are EndpointSlices, why did they replace Endpoints, and how does Pod readiness affect them?',
  },
  {
    id: 'svc-009',
    level: 'intermediate',
    q: 'How do headless Services work, and why do StatefulSets need them?',
  },
  {
    id: 'svc-010',
    level: 'advanced',
    q: 'Explain how DNS resolution works for a Pod, including search domains and ndots:5. Why can external lookups be slow?',
  },
  {
    id: 'svc-011',
    level: 'advanced',
    q: 'Pods see intermittent DNS timeouts of about five seconds. What are the likely causes and fixes?',
  },
  {
    id: 'svc-012',
    level: 'intermediate',
    q: 'Compare Ingress and Gateway API. Why is the Kubernetes project moving to Gateway API?',
  },
  {
    id: 'svc-013',
    level: 'advanced',
    q: 'A Service is unreachable from a client Pod. How do you troubleshoot it systematically?',
  },
  {
    id: 'svc-014',
    level: 'advanced',
    q: 'Why do some requests fail during a rolling update even with readiness probes, and how do you make Pod termination graceful for Service traffic?',
  },
] satisfies QuestionDef[];
