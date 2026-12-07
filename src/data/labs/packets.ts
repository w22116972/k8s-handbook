// Data for the Networking Packet Flow Explorer (/labs/packet-flow/).
// Simplified model. "kube-proxy" datapath assumes a bridge-based CNI (e.g. a cni0 bridge) plus
// kube-proxy in iptables mode; "Cilium" assumes Cilium with kube-proxy replacement and socket-LB.
// Interface names and ports are typical defaults, not guarantees.

export interface PacketStep {
  where: string;
  iface: string;
  routing: string;
  nat: string;
  policy: string;
  tool: string;
  note?: string;
}

export type Datapath = 'kubeproxy' | 'cilium';

export interface PacketScenario {
  id: string;
  label: string;
  summary: string;
  paths: Record<Datapath, PacketStep[]>;
  links: { label: string; href: string }[];
}

const NONE = '無';

export const datapathLabel: Record<Datapath, string> = {
  kubeproxy: '傳統：bridge CNI + kube-proxy（iptables）',
  cilium: 'Cilium eBPF（kube-proxy replacement）',
};

export const packetScenarios: PacketScenario[] = [
  {
    id: 'same-node',
    label: 'Same-node Pod → Pod',
    summary: 'Pod A（10.244.1.5）連線到同一個 node 上的 Pod B（10.244.1.9）。',
    paths: {
      kubeproxy: [
        {
          where: 'Pod A network namespace',
          iface: '`eth0`（veth 的 Pod 端）',
          routing:
            '同一個 node 的 Pods 在同一個 subnet：直接 ARP 找 Pod B（或走 default route 到 gateway，依 CNI 而定）',
          nat: NONE,
          policy: NONE,
          tool: '`nsenter -t <pid> -n ip route`、`ip neigh`',
        },
        {
          where: 'Host network namespace',
          iface: '`vethXXXX`（host 端）→ `cni0` bridge',
          routing: 'L2 bridge 依 MAC 轉送到 Pod B 的 veth',
          nat: NONE,
          policy:
            '若啟用 `br_netfilter`（`net.bridge.bridge-nf-call-iptables=1`），bridged 封包會經過 iptables `FORWARD`；iptables 型的 NetworkPolicy 在這裡生效',
          tool: '`bridge fdb show`、`iptables -L FORWARD -v -n`',
        },
        {
          where: 'Pod B network namespace',
          iface: '`eth0`',
          routing: '本機遞送給 socket',
          nat: NONE,
          policy: NONE,
          tool: '`tcpdump -i eth0`（在 Pod B 的 netns 中）',
          note: '來源 IP 保持為 Pod A 的 IP：Pod 對 Pod 不做 NAT 是 Kubernetes 網路模型的要求。',
        },
      ],
      cilium: [
        {
          where: 'Pod A network namespace',
          iface: '`eth0`',
          routing: 'Default route 指向 Cilium 的 gateway（`cilium_host` 的位址）',
          nat: NONE,
          policy: NONE,
          tool: '`nsenter -t <pid> -n ip route`',
        },
        {
          where: 'Host 端 veth 的 tc ingress（eBPF）',
          iface: '`lxcXXXX`',
          routing:
            'eBPF 程式查 endpoint map，發現目的地在本機 → 直接 redirect 到 Pod B 的 veth，不經過 bridge，也不經過 host routing',
          nat: NONE,
          policy: '在同一段 eBPF 程式中依 **security identity** 檢查 Pod A 的 egress 與 Pod B 的 ingress policy',
          tool: '`cilium-dbg monitor`、`hubble observe --from-pod <ns>/<podA>`',
        },
        {
          where: 'Pod B network namespace',
          iface: '`eth0`',
          routing: '本機遞送',
          nat: NONE,
          policy: NONE,
          tool: '`cilium-dbg endpoint list`',
          note: '沒有 iptables、沒有 bridge；drop 原因可由 `hubble observe --verdict DROPPED` 直接看到。',
        },
      ],
    },
    links: [
      { label: 'Ch08 Pod networking', href: '/chapters/08-networking/' },
      { label: 'Ch10 Cilium datapath', href: '/chapters/10-cilium-ebpf/' },
    ],
  },
  {
    id: 'cross-node',
    label: 'Cross-node Pod → Pod',
    summary: 'Pod A（node-1，10.244.1.5）連線到 node-2 上的 Pod B（10.244.2.7）。以 VXLAN overlay 為例。',
    paths: {
      kubeproxy: [
        {
          where: 'Pod A network namespace',
          iface: '`eth0`',
          routing: 'Default route → host',
          nat: NONE,
          policy: NONE,
          tool: '`ip route`（Pod netns）',
        },
        {
          where: 'node-1 host network namespace',
          iface: '`cni0` → overlay 裝置（例如 `flannel.1`）',
          routing:
            '`10.244.2.0/24` 的 route 指向 VXLAN 裝置；routed 模式（host-gw、BGP、VPC routes）則直接指向 node-2 的 IP，不封裝',
          nat: '不改 Pod IP；VXLAN 加上外層 header（UDP，flannel 預設 8472）',
          policy: 'iptables `FORWARD`（依 CNI）',
          tool: '`ip route get 10.244.2.7`、`tcpdump -i eth0 udp port 8472`',
          note: 'VXLAN 約增加 50 bytes：Pod MTU 必須小於 node MTU，否則大封包會遺失。',
        },
        {
          where: 'Underlay network',
          iface: 'node-1 `eth0` → node-2 `eth0`',
          routing: '外層封包是 node IP 對 node IP；underlay 不需要知道 Pod CIDR（overlay 模式）',
          nat: NONE,
          policy: 'Cloud security group / 防火牆必須允許 VXLAN port',
          tool: 'VPC flow logs、`tcpdump`',
        },
        {
          where: 'node-2 host network namespace',
          iface: '`flannel.1`（解封裝）→ `cni0` → veth',
          routing: '解封裝後依內層目的地轉送到本機 bridge',
          nat: NONE,
          policy: 'iptables `FORWARD`（依 CNI）',
          tool: '`tcpdump -i cni0 host 10.244.2.7`',
        },
        {
          where: 'Pod B network namespace',
          iface: '`eth0`',
          routing: '本機遞送',
          nat: NONE,
          policy: NONE,
          tool: '`tcpdump`（Pod B netns）',
        },
      ],
      cilium: [
        {
          where: 'Pod A → host 端 veth tc ingress（eBPF）',
          iface: '`lxcXXXX`',
          routing: '查 ipcache：目的地屬於 node-2',
          nat: NONE,
          policy: 'Pod A 的 egress policy（依 identity）',
          tool: '`hubble observe --from-pod <ns>/<podA>`',
        },
        {
          where: 'node-1：tunnel 封裝（tunnel 模式）',
          iface: '`cilium_vxlan`',
          routing: 'Tunnel 模式：VXLAN（預設 8472）或 Geneve；native routing 模式則交給 host routing 或 cloud routes',
          nat: '不改 Pod IP；外層 header 中攜帶來源 **security identity**',
          policy: NONE,
          tool: '`cilium-dbg status`（看 routing mode）、`tcpdump -i eth0 udp port 8472`',
        },
        {
          where: 'node-2：解封裝 + tc（eBPF）',
          iface: '`cilium_vxlan` → `lxcYYYY`',
          routing: '直接 redirect 到 Pod B 的 veth',
          nat: NONE,
          policy: 'Pod B 的 ingress policy，用封包攜帶的 identity 判斷（不需要依 IP 反查）',
          tool: '`cilium-dbg monitor --type drop`',
        },
        {
          where: 'Pod B network namespace',
          iface: '`eth0`',
          routing: '本機遞送',
          nat: NONE,
          policy: NONE,
          tool: '`hubble observe --to-pod <ns>/<podB>`',
        },
      ],
    },
    links: [
      { label: 'Ch08 Networking', href: '/chapters/08-networking/' },
      { label: '情境：Cross-node connectivity', href: '/troubleshooting/networking/#cross-node-connectivity' },
      { label: '情境：MTU mismatch', href: '/troubleshooting/networking/#mtu-mismatch' },
    ],
  },
  {
    id: 'clusterip',
    label: 'ClusterIP Service',
    summary:
      'Pod A 連線到 Service `api`（ClusterIP 10.96.12.34:80，targetPort 8080），backend 是 Pod B。假設 DNS 已解析完成。',
    paths: {
      kubeproxy: [
        {
          where: 'Pod A network namespace',
          iface: '`eth0`',
          routing: '目的地 10.96.12.34 不屬於任何介面 → default route 送到 host',
          nat: NONE,
          policy: NONE,
          tool: '`ip route`（Pod netns）',
          note: 'ClusterIP 沒有綁在任何介面上，所以 `ping` 不通是正常的。',
        },
        {
          where: 'Host netns：netfilter `PREROUTING`（nat table）',
          iface: '`vethXXXX`',
          routing: '`KUBE-SERVICES` → `KUBE-SVC-…`（用 `statistic` 機率挑選 endpoint）→ `KUBE-SEP-…`',
          nat: '**DNAT** 10.96.12.34:80 → 10.244.2.7:8080；conntrack 記錄這個轉換',
          policy: NONE,
          tool: '`iptables-save -t nat | grep <svc>`、`conntrack -L -d 10.96.12.34`',
        },
        {
          where: 'Host routing（DNAT 之後）',
          iface: '依新的目的地：本機 bridge 或 overlay',
          routing: '之後與 Pod 對 Pod 路徑相同（同 node 或跨 node）',
          nat: '通常不做 SNAT；hairpin（Pod 經 Service 連到自己）等情況會 masquerade',
          policy: 'NetworkPolicy 看到的目的地是 **Pod B 的 IP 與 targetPort**，而不是 ClusterIP',
          tool: '`ip route get 10.244.2.7`',
        },
        {
          where: '回程封包',
          iface: 'Pod B → … → Pod A',
          routing: 'Pod B 回應給 Pod A 的 IP',
          nat: 'conntrack 自動反向轉換：來源從 10.244.2.7:8080 改回 10.96.12.34:80',
          policy: NONE,
          tool: '`conntrack -L`；conntrack table 滿時會 drop 新連線',
          note: '[情境：Conntrack saturation](/troubleshooting/networking/#conntrack-saturation)',
        },
      ],
      cilium: [
        {
          where: 'Pod A：`connect()` syscall（cgroup socket hook，eBPF）',
          iface: '尚未有封包',
          routing: 'Socket-LB 查 Service map，挑選 backend',
          nat: '**沒有 per-packet NAT**：socket 直接連到 10.244.2.7:8080；應用程式看到的 peer 仍是 ClusterIP',
          policy: NONE,
          tool: '`cilium-dbg service list`、`cilium-dbg bpf lb list`',
          note: '在 Pod 內 `tcpdump` 看到的目的地就是 backend IP，不是 ClusterIP。',
        },
        {
          where: 'Host 端 veth tc ingress（eBPF）',
          iface: '`lxcXXXX`',
          routing: '目的地已經是 Pod IP → 走 Pod 對 Pod 路徑',
          nat: '若 socket-LB 不適用（例如被停用），在這裡做 per-packet DNAT',
          policy: '依 identity 檢查 egress / ingress',
          tool: '`hubble observe --to-service <ns>/api`',
        },
        {
          where: 'Pod B network namespace',
          iface: '`eth0`',
          routing: '本機遞送（或先經 tunnel 到另一個 node）',
          nat: NONE,
          policy: NONE,
          tool: '`cilium-dbg bpf ct list global`',
        },
      ],
    },
    links: [
      { label: 'Ch09 kube-proxy modes', href: '/chapters/09-service-networking/' },
      { label: 'Ch10 socket-LB', href: '/chapters/10-cilium-ebpf/' },
      { label: '情境：Service connectivity', href: '/troubleshooting/networking/#service-connectivity' },
    ],
  },
  {
    id: 'nodeport',
    label: 'NodePort Service',
    summary:
      '外部 client（203.0.113.10）連到 node-1:30080；backend Pod 在 node-2。`externalTrafficPolicy: Cluster`（預設）。',
    paths: {
      kubeproxy: [
        {
          where: 'node-1 host netns：`PREROUTING`（nat）',
          iface: '`eth0`',
          routing: '`KUBE-SERVICES` → `KUBE-NODEPORTS` → `KUBE-EXT-…` → `KUBE-SVC-…` → `KUBE-SEP-…`',
          nat: '**DNAT** node-1:30080 → 10.244.2.7:8080；標記需要 masquerade',
          policy: NONE,
          tool: '`iptables-save -t nat | grep KUBE-NODEPORTS`',
        },
        {
          where: 'node-1：轉送到 node-2',
          iface: '`eth0` / overlay 裝置',
          routing: 'Backend 在 node-2 → forward',
          nat: '`POSTROUTING`（`KUBE-POSTROUTING`）**SNAT** 成 node-1 的 IP，確保回程經過 node-1 做反向轉換',
          policy: 'Backend 看到的來源是 node-1，而不是 client：依 client IP 寫的 NetworkPolicy 不會符合',
          tool: '`conntrack -L -p tcp --dport 30080`',
        },
        {
          where: 'node-2 → Pod B',
          iface: 'overlay → `cni0` → veth',
          routing: '一般的 Pod 遞送',
          nat: NONE,
          policy: 'iptables `FORWARD`（依 CNI）',
          tool: '`tcpdump`（Pod B netns）：來源是 node-1 的 IP',
        },
        {
          where: '`externalTrafficPolicy: Local` 的差異',
          iface: '—',
          routing: '只選本機的 endpoints；沒有本機 endpoint 的 node 會 drop',
          nat: '不做 SNAT → **保留 client IP**',
          policy: 'Load balancer 用 `healthCheckNodePort` 判斷哪些 nodes 有 endpoint',
          tool: '`kubectl get svc -o jsonpath={.spec.healthCheckNodePort}`',
        },
      ],
      cilium: [
        {
          where: 'node-1：native device 的 tc ingress 或 XDP（eBPF）',
          iface: '`eth0`',
          routing: '查 Service map，挑 backend',
          nat: '**DNAT** 到 10.244.2.7:8080',
          policy: NONE,
          tool: '`cilium-dbg bpf lb list`',
        },
        {
          where: 'node-1 → node-2',
          iface: 'tunnel 或 native routing',
          routing: 'Forward 到 backend 所在 node',
          nat: '預設 **SNAT** 成 node-1 的 IP；**DSR** 模式則由 node-2 直接回覆 client，保留 client IP',
          policy: 'Backend 端 ingress policy 依 identity（外部來源屬於 `world` identity）',
          tool: '`hubble observe --to-port 8080`',
        },
        {
          where: 'node-2 → Pod B',
          iface: '`lxcYYYY`',
          routing: '本機遞送',
          nat: NONE,
          policy: NONE,
          tool: '`cilium-dbg bpf ct list global`',
        },
      ],
    },
    links: [
      { label: 'Ch09 NodePort / traffic policies', href: '/chapters/09-service-networking/' },
      { label: 'Ch10 kube-proxy replacement', href: '/chapters/10-cilium-ebpf/' },
    ],
  },
  {
    id: 'ingress',
    label: 'Ingress',
    summary: 'Client 以 `https://shop.example.com/api` 經 cloud load balancer、ingress controller 到達 backend Pod。',
    paths: {
      kubeproxy: [
        {
          where: 'Cloud load balancer',
          iface: 'LB → node `eth0`（NodePort），或直接到 controller Pod IP（IP target 模式）',
          routing: 'LB 依健康檢查選擇 target',
          nat: 'NodePort 路徑會經過上一個情境的 DNAT / SNAT',
          policy: 'Security group',
          tool: 'LB target health、access logs',
        },
        {
          where: 'Ingress controller Pod（例如 NGINX、Envoy）',
          iface: '`eth0`（controller Pod）',
          routing: '**L7**：終止 TLS，依 Host 與 path 選擇 backend',
          nat: '這不是 NAT：controller 建立**新的 TCP 連線**到 backend；client IP 只能經 `X-Forwarded-For` 或 PROXY protocol 傳遞',
          policy: NONE,
          tool: 'Controller access / error log、`curl -v -H "Host: shop.example.com"`',
        },
        {
          where: 'Controller → backend Pod',
          iface: 'Pod 對 Pod 路徑',
          routing: '多數 controller 直接用 EndpointSlices 中的 Pod IP，繞過 ClusterIP',
          nat: '依路徑而定（通常沒有）',
          policy: 'Backend 的 NetworkPolicy 必須允許 **ingress controller 的 Pods**，而不是外部 client',
          tool: '`kubectl get endpointslices -l kubernetes.io/service-name=<svc>`',
          note: '502 / 503 / 504 的分辨：[情境：Ingress 502-504](/troubleshooting/networking/#ingress-502-504)',
        },
      ],
      cilium: [
        {
          where: 'Cloud load balancer → node',
          iface: '`eth0`',
          routing: '同左',
          nat: 'NodePort 由 eBPF 處理（可用 DSR）',
          policy: 'Security group',
          tool: 'LB target health',
        },
        {
          where: 'Ingress controller，或 Cilium 內建 Ingress / Gateway API（Envoy）',
          iface: 'controller Pod 或每個 node 上的 Envoy',
          routing: '**L7**：終止 TLS，依 Host 與 path 路由',
          nat: '新的 TCP 連線到 backend',
          policy: '可在 L7 套用 CiliumNetworkPolicy（HTTP method / path）',
          tool: '`hubble observe --protocol http`',
        },
        {
          where: 'Envoy → backend Pod',
          iface: 'Pod 對 Pod 路徑（eBPF）',
          routing: '依 identity 路由與檢查',
          nat: NONE,
          policy: 'Backend ingress policy',
          tool: '`hubble observe --to-pod <ns>/<pod>`',
        },
      ],
    },
    links: [
      { label: 'Ch09 Ingress / Gateway API', href: '/chapters/09-service-networking/' },
      { label: '情境：Ingress 502-504', href: '/troubleshooting/networking/#ingress-502-504' },
    ],
  },
];
