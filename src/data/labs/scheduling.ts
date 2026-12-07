// Data and logic for the Scheduling Decision Explorer (/labs/scheduling-explorer/).
// Simplified model of the default profile in kube-scheduler v1.37.3:
// - Filter order and failure messages follow pkg/scheduler/apis/config/v1/default_plugins.go and the
//   plugins' ErrReason strings; a node stops at its first failing filter, as in the framework.
// - Scoring uses the default weights (TaintToleration 3, NodeAffinity 2, PodTopologySpread 2,
//   NodeResourcesFit 1, NodeResourcesBalancedAllocation 1) but simplified per-plugin formulas.
//   InterPodAffinity, ImageLocality, volumes and ports are omitted.

export interface SimNode {
  name: string;
  zone: string;
  cpu: number; // allocatable cores
  mem: number; // allocatable GiB
  usedCpu: number; // sum of requests already on the node
  usedMem: number;
  appPods: number; // existing Pods matching the topology spread selector
  labels: Record<string, string>;
  taints: { key: string; value: string; effect: 'NoSchedule' | 'PreferNoSchedule' | 'NoExecute' }[];
}

export const simNodes: SimNode[] = [
  { name: 'node-a', zone: 'zone-a', cpu: 4, mem: 16, usedCpu: 3, usedMem: 6, appPods: 2, labels: {}, taints: [] },
  { name: 'node-b', zone: 'zone-a', cpu: 8, mem: 32, usedCpu: 2, usedMem: 24, appPods: 1, labels: {}, taints: [] },
  { name: 'node-c', zone: 'zone-b', cpu: 8, mem: 32, usedCpu: 6.5, usedMem: 12, appPods: 0, labels: {}, taints: [] },
  {
    name: 'node-d',
    zone: 'zone-b',
    cpu: 16,
    mem: 64,
    usedCpu: 2,
    usedMem: 8,
    appPods: 0,
    labels: { accelerator: 'gpu' },
    taints: [{ key: 'nvidia.com/gpu', value: 'present', effect: 'NoSchedule' }],
  },
  {
    name: 'node-e',
    zone: 'zone-c',
    cpu: 8,
    mem: 32,
    usedCpu: 1,
    usedMem: 4,
    appPods: 0,
    labels: { 'node-lifecycle': 'spot' },
    taints: [{ key: 'spot', value: 'true', effect: 'PreferNoSchedule' }],
  },
];

export interface PodSpec {
  cpu: number;
  mem: number;
  tolerateGpu: boolean;
  requiredZone: string; // '' = any
  preferredZone: string; // '' = none
  spread: 'off' | 'DoNotSchedule' | 'ScheduleAnyway';
  maxSkew: number;
}

export interface NodeState {
  ready: boolean;
  cordoned: boolean;
}

export interface FilterResult {
  node: string;
  plugin: string | null; // first failing filter, null if feasible
  reasons: string[];
  detail: string;
}

export interface ScoreRow {
  node: string;
  parts: { plugin: string; weight: number; raw: number }[];
  total: number;
}

const R = {
  unschedulable: 'node(s) were unschedulable',
  taint: 'node(s) had untolerated taint(s)',
  affinity: "node(s) didn't match Pod's node affinity/selector",
  cpu: 'Insufficient cpu',
  mem: 'Insufficient memory',
  spread: "node(s) didn't match pod topology spread constraints",
};

const fmt = (n: number) => String(Math.round(n * 100) / 100);

function untoleratedNoSchedule(node: SimNode, st: NodeState, pod: PodSpec): string | null {
  // The node lifecycle controller taints NotReady nodes; the default tolerations added by
  // DefaultTolerationSeconds only cover NoExecute, so NoSchedule is not tolerated.
  if (!st.ready) return 'node.kubernetes.io/not-ready:NoSchedule';
  for (const t of node.taints) {
    if (t.effect === 'PreferNoSchedule') continue;
    if (t.key === 'nvidia.com/gpu' && pod.tolerateGpu) continue;
    return `${t.key}=${t.value}:${t.effect}`;
  }
  return null;
}

const matchesRequired = (n: SimNode, pod: PodSpec) => !pod.requiredZone || n.zone === pod.requiredZone;

function zoneCounts(nodes: SimNode[], pod: PodSpec): Map<string, number> {
  // Eligible domains: nodes that pass required node affinity (nodeAffinityPolicy: Honor, the default).
  // nodeTaintsPolicy defaults to Ignore, so tainted nodes still count.
  const m = new Map<string, number>();
  for (const n of nodes) {
    if (!matchesRequired(n, pod)) continue;
    m.set(n.zone, (m.get(n.zone) ?? 0) + n.appPods);
  }
  return m;
}

export function runFilters(nodes: SimNode[], states: NodeState[], pod: PodSpec): FilterResult[] {
  const counts = zoneCounts(nodes, pod);
  const minCount = counts.size ? Math.min(...counts.values()) : 0;
  return nodes.map((n, i) => {
    const st = states[i]!;
    if (st.cordoned)
      return {
        node: n.name,
        plugin: 'NodeUnschedulable',
        reasons: [R.unschedulable],
        detail: '`spec.unschedulable: true`（cordon）',
      };
    const taint = untoleratedNoSchedule(n, st, pod);
    if (taint) return { node: n.name, plugin: 'TaintToleration', reasons: [R.taint], detail: `未容忍 \`${taint}\`` };
    if (!matchesRequired(n, pod))
      return {
        node: n.name,
        plugin: 'NodeAffinity',
        reasons: [R.affinity],
        detail: `\`topology.kubernetes.io/zone=${n.zone}\` 不符合 required affinity \`${pod.requiredZone}\``,
      };
    const reasons: string[] = [];
    const freeCpu = n.cpu - n.usedCpu;
    const freeMem = n.mem - n.usedMem;
    if (pod.cpu > freeCpu) reasons.push(R.cpu);
    if (pod.mem > freeMem) reasons.push(R.mem);
    if (reasons.length)
      return {
        node: n.name,
        plugin: 'NodeResourcesFit',
        reasons,
        detail: `可用 ${fmt(freeCpu)} CPU / ${fmt(freeMem)}Gi，Pod requests ${fmt(pod.cpu)} CPU / ${fmt(pod.mem)}Gi（看 requests，不看實際使用量）`,
      };
    if (pod.spread === 'DoNotSchedule') {
      const skew = (counts.get(n.zone) ?? 0) + 1 - minCount;
      if (skew > pod.maxSkew)
        return {
          node: n.name,
          plugin: 'PodTopologySpread',
          reasons: [R.spread],
          detail: `放到 ${n.zone} 後 skew = ${(counts.get(n.zone) ?? 0) + 1} − ${minCount} = ${skew} > maxSkew ${pod.maxSkew}`,
        };
    }
    return { node: n.name, plugin: null, reasons: [], detail: '通過所有 filters' };
  });
}

/** Same shape as framework.FitError: "0/N nodes are available: <sorted histogram>." */
export function fitErrorMessage(results: FilterResult[]): string {
  const hist = new Map<string, number>();
  for (const r of results) for (const reason of r.reasons) hist.set(reason, (hist.get(reason) ?? 0) + 1);
  const parts = [...hist].map(([k, v]) => `${v} ${k}`).sort();
  return `0/${results.length} nodes are available: ${parts.join(', ')}.`;
}

export function runScores(nodes: SimNode[], results: FilterResult[], pod: PodSpec): ScoreRow[] {
  const feasible = nodes.filter((_, i) => results[i]!.plugin === null);
  if (!feasible.length) return [];
  const counts = zoneCounts(nodes, pod);

  const preferTaints = feasible.map((n) => n.taints.filter((t) => t.effect === 'PreferNoSchedule').length);
  const maxPrefer = Math.max(...preferTaints);
  const spreadCounts = feasible.map((n) => counts.get(n.zone) ?? 0);
  const maxSpread = Math.max(...spreadCounts);
  const minSpread = Math.min(...spreadCounts);

  return feasible
    .map((n, i) => {
      const cpuFrac = (n.usedCpu + pod.cpu) / n.cpu;
      const memFrac = (n.usedMem + pod.mem) / n.mem;
      const least = ((1 - cpuFrac + (1 - memFrac)) / 2) * 100;
      const balanced = (1 - Math.abs(cpuFrac - memFrac) / 2) * 100;
      const affinity = pod.preferredZone && n.zone === pod.preferredZone ? 100 : 0;
      const taint = maxPrefer === 0 ? 100 : ((maxPrefer - preferTaints[i]!) / maxPrefer) * 100;
      const parts = [
        { plugin: 'TaintToleration', weight: 3, raw: taint },
        { plugin: 'NodeAffinity', weight: 2, raw: affinity },
        { plugin: 'NodeResourcesFit (LeastAllocated)', weight: 1, raw: least },
        { plugin: 'NodeResourcesBalancedAllocation', weight: 1, raw: balanced },
      ];
      if (pod.spread === 'ScheduleAnyway') {
        const s = maxSpread === minSpread ? 100 : ((maxSpread - spreadCounts[i]!) / (maxSpread - minSpread)) * 100;
        parts.push({ plugin: 'PodTopologySpread', weight: 2, raw: s });
      }
      const total = parts.reduce((a, p) => a + p.weight * p.raw, 0);
      return { node: n.name, parts, total };
    })
    .sort((a, b) => b.total - a.total);
}
