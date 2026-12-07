export type Difficulty = 'Intermediate' | 'Advanced' | 'Expert';
export type Priority = 'P0' | 'P1' | 'P2';

export interface ChapterMeta {
  /** Content slug under src/content/docs. Also the LocalStorage key for chapter completion. */
  slug: string;
  no: number;
  title: string;
  week: number;
  minutes: number;
  difficulty: Difficulty;
  /** Interview relevance 1–5 for infra/SRE roles (editorial judgement, not interview evidence). */
  relevance: 1 | 2 | 3 | 4 | 5;
  priority: Priority;
  /** Question ID prefix used by this chapter. */
  prefix: string;
}

export const chapters: ChapterMeta[] = [
  {
    slug: 'chapters/01-architecture',
    no: 1,
    title: 'Kubernetes Architecture',
    week: 1,
    minutes: 35,
    difficulty: 'Intermediate',
    relevance: 5,
    priority: 'P0',
    prefix: 'arch',
  },
  {
    slug: 'chapters/02-api-server',
    no: 2,
    title: 'API Server Internals',
    week: 1,
    minutes: 55,
    difficulty: 'Advanced',
    relevance: 5,
    priority: 'P0',
    prefix: 'api',
  },
  {
    slug: 'chapters/03-etcd',
    no: 3,
    title: 'etcd and Distributed Systems',
    week: 1,
    minutes: 50,
    difficulty: 'Advanced',
    relevance: 5,
    priority: 'P0',
    prefix: 'etcd',
  },
  {
    slug: 'chapters/04-scheduler',
    no: 4,
    title: 'Scheduler Internals',
    week: 2,
    minutes: 45,
    difficulty: 'Advanced',
    relevance: 5,
    priority: 'P0',
    prefix: 'sched',
  },
  {
    slug: 'chapters/05-controllers',
    no: 5,
    title: 'Controllers and Operators',
    week: 2,
    minutes: 60,
    difficulty: 'Advanced',
    relevance: 5,
    priority: 'P0',
    prefix: 'ctrl',
  },
  {
    slug: 'chapters/06-kubelet',
    no: 6,
    title: 'kubelet Internals',
    week: 3,
    minutes: 45,
    difficulty: 'Advanced',
    relevance: 5,
    priority: 'P0',
    prefix: 'kubelet',
  },
  {
    slug: 'chapters/07-linux-runtime',
    no: 7,
    title: 'Linux and Container Runtime',
    week: 3,
    minutes: 50,
    difficulty: 'Advanced',
    relevance: 5,
    priority: 'P0',
    prefix: 'linux',
  },
  {
    slug: 'chapters/08-networking',
    no: 8,
    title: 'Kubernetes Networking',
    week: 4,
    minutes: 50,
    difficulty: 'Advanced',
    relevance: 5,
    priority: 'P0',
    prefix: 'net',
  },
  {
    slug: 'chapters/09-service-networking',
    no: 9,
    title: 'Service Networking',
    week: 5,
    minutes: 50,
    difficulty: 'Advanced',
    relevance: 5,
    priority: 'P0',
    prefix: 'svc',
  },
  {
    slug: 'chapters/10-cilium-ebpf',
    no: 10,
    title: 'Cilium and eBPF',
    week: 5,
    minutes: 40,
    difficulty: 'Expert',
    relevance: 4,
    priority: 'P1',
    prefix: 'ebpf',
  },
  {
    slug: 'chapters/11-storage',
    no: 11,
    title: 'Storage Internals',
    week: 6,
    minutes: 35,
    difficulty: 'Advanced',
    relevance: 4,
    priority: 'P1',
    prefix: 'stor',
  },
  {
    slug: 'chapters/12-resources-autoscaling',
    no: 12,
    title: 'Resources and Autoscaling',
    week: 6,
    minutes: 45,
    difficulty: 'Advanced',
    relevance: 5,
    priority: 'P1',
    prefix: 'res',
  },
  {
    slug: 'chapters/13-reliability-lifecycle',
    no: 13,
    title: 'Cluster Reliability and Lifecycle',
    week: 6,
    minutes: 45,
    difficulty: 'Advanced',
    relevance: 5,
    priority: 'P1',
    prefix: 'rel',
  },
  {
    slug: 'chapters/14-scalability',
    no: 14,
    title: 'Scalability and Performance',
    week: 7,
    minutes: 35,
    difficulty: 'Expert',
    relevance: 4,
    priority: 'P2',
    prefix: 'scale',
  },
  {
    slug: 'chapters/15-specialized-infra',
    no: 15,
    title: 'Specialized Infrastructure',
    week: 7,
    minutes: 40,
    difficulty: 'Expert',
    relevance: 4,
    priority: 'P2',
    prefix: 'infra',
  },
  {
    slug: 'chapters/16-troubleshooting',
    no: 16,
    title: 'Troubleshooting and Incident Response',
    week: 8,
    minutes: 30,
    difficulty: 'Advanced',
    relevance: 5,
    priority: 'P0',
    prefix: 'ts',
  },
];

export const weeks: { week: number; theme: string; chapters: number[]; extra?: string }[] = [
  { week: 1, theme: 'Architecture, API Server, etcd', chapters: [1, 2, 3], extra: 'labs/etcd-quorum' },
  { week: 2, theme: 'Scheduler, Controllers, Operators', chapters: [4, 5], extra: 'labs/scheduling-explorer' },
  { week: 3, theme: 'kubelet, Linux, container runtime', chapters: [6, 7], extra: 'labs/pod-lifecycle' },
  { week: 4, theme: 'Traditional Kubernetes networking', chapters: [8], extra: 'labs/packet-flow' },
  { week: 5, theme: 'Service networking, Cilium, eBPF', chapters: [9, 10] },
  {
    week: 6,
    theme: 'Storage, resource management, cluster lifecycle',
    chapters: [11, 12, 13],
    extra: 'labs/failure-simulator',
  },
  { week: 7, theme: 'Scalability, GPU, bare-metal, multi-cluster', chapters: [14, 15] },
  {
    week: 8,
    theme: 'Troubleshooting, interview questions, review',
    chapters: [16],
    extra: 'labs/troubleshooting-tree',
  },
];

export function chapterBySlug(slug: string): ChapterMeta | undefined {
  return chapters.find((c) => c.slug === slug);
}
