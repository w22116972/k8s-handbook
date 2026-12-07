// Data for the Pod Lifecycle Explorer (/labs/pod-lifecycle/).
// Follows one Deployment replica from `kubectl apply` to Ready. Simplified ordering:
// init containers, per-container image pulls and probes interleave in reality.

export interface LifecycleStep {
  id: string;
  title: string;
  actor: string;
  tier: 'ext' | 'cp' | 'store' | 'node' | 'net';
  channel: string;
  does: string[];
  stateAfter: string;
  failures: { symptom: string; cause: string }[];
  links: { label: string; href: string }[];
}

export const lifecycleSteps: LifecycleStep[] = [
  {
    id: 'submit',
    title: '1 · API submission',
    actor: 'kubectl → kube-apiserver',
    tier: 'ext',
    channel: 'HTTPS（REST，server-side apply 為 `PATCH`）',
    does: [
      'Authentication（client cert、token、OIDC）→ Authorization（RBAC）',
      'Mutating admission（含 mutating webhooks）→ schema 驗證 → Validating admission（webhooks、ValidatingAdmissionPolicy、ResourceQuota、PodSecurity）',
      '這一步建立的是 **Deployment**，不是 Pod；Pod 的 admission 要到 step 3 才發生',
    ],
    stateAfter: '請求通過 admission，準備寫入儲存層。',
    failures: [
      { symptom: '`401 Unauthorized` / `403 Forbidden`', cause: '憑證或 RBAC' },
      { symptom: '`failed calling webhook … context deadline exceeded`', cause: 'Admission webhook 逾時或無法連線' },
      { symptom: '`exceeded quota`', cause: 'ResourceQuota admission' },
    ],
    links: [
      { label: 'Ch02 request pipeline', href: '/chapters/02-api-server/' },
      { label: '情境：Admission webhook timeout', href: '/troubleshooting/control-plane/#admission-webhook-timeout' },
    ],
  },
  {
    id: 'persist',
    title: '2 · Object persistence',
    actor: 'kube-apiserver → etcd',
    tier: 'store',
    channel: 'gRPC（etcd v3 API，`Txn`）',
    does: [
      '物件序列化（內建資源預設 protobuf）後以 transaction 寫入；用 mod revision 做 optimistic concurrency',
      'etcd 的 revision 成為物件的 `resourceVersion`；寫入經 Raft 由多數成員確認後才回應',
      'API Server 的 watch cache 收到事件，推送給所有相關的 watchers',
    ],
    stateAfter: 'Deployment 存在於 etcd；`kubectl apply` 在這裡就已經回傳成功。',
    failures: [
      { symptom: '`etcdserver: request timed out`', cause: 'etcd 失去 quorum 或 disk 太慢' },
      { symptom: '`409 Conflict`', cause: 'resourceVersion 過期（並行寫入）' },
      { symptom: '`Request entity too large`', cause: '物件超過大小限制' },
    ],
    links: [{ label: 'Ch03 etcd', href: '/chapters/03-etcd/' }],
  },
  {
    id: 'reconcile',
    title: '3 · Controller reconciliation',
    actor: 'Deployment / ReplicaSet controllers（kube-controller-manager）',
    tier: 'cp',
    channel: 'Watch（HTTPS 長連線）→ 寫回 API Server',
    does: [
      'Deployment controller 的 informer 收到事件 → 建立 ReplicaSet',
      'ReplicaSet controller 建立 Pods（帶 `ownerReferences`），用 expectations 避免重複建立',
      '每個 Pod 的建立都會再走一次 step 1–2 的 admission 與儲存',
    ],
    stateAfter: 'Pod 物件存在，`spec.nodeName` 為空，phase `Pending`。',
    failures: [
      { symptom: 'ReplicaSet 上的 `FailedCreate` event', cause: 'Pod 被 quota、PodSecurity 或 webhook 拒絕' },
      { symptom: 'Deployment 沒有產生 ReplicaSet', cause: 'kube-controller-manager 不可用' },
    ],
    links: [{ label: 'Ch05 Controllers', href: '/chapters/05-controllers/' }],
  },
  {
    id: 'schedule',
    title: '4 · Scheduling',
    actor: 'kube-scheduler',
    tier: 'cp',
    channel: 'Watch 未排程 Pods → `POST pods/binding`',
    does: [
      'Pod 進入 scheduling queue（PrioritySort），經過 PreFilter / Filter / Score',
      'Reserve、Permit 後非同步 bind：寫入 `spec.nodeName`',
      'Scheduler 只寫 API Server，**不會**直接呼叫 kubelet',
    ],
    stateAfter: 'Pod 有 `spec.nodeName`，`PodScheduled=True`。',
    failures: [
      { symptom: '`FailedScheduling: 0/N nodes are available …`', cause: '資源、taints、affinity、topology spread' },
      { symptom: 'Pending 但沒有任何 event', cause: 'Scheduler 不可用' },
    ],
    links: [
      { label: 'Ch04 Scheduler', href: '/chapters/04-scheduler/' },
      { label: '情境：Pod Pending', href: '/troubleshooting/scheduling-capacity/#pod-pending' },
    ],
  },
  {
    id: 'kubelet',
    title: '5 · kubelet observation',
    actor: 'kubelet（目標 node）',
    tier: 'node',
    channel: 'Watch（field selector `spec.nodeName=<node>`）',
    does: [
      'kubelet 只 watch 被分配給自己的 Pods；交給該 Pod 的 pod worker',
      'kubelet 端 admission：再檢查資源、node affinity、taints 等（scheduler 的決定可能已過時）',
      '準備 volumes（等待 attach、mount），然後開始建立 sandbox',
    ],
    stateAfter: 'kubelet 接手，開始在本機實現這個 Pod。',
    failures: [
      {
        symptom: 'Pod `Failed`，reason `OutOfcpu` / `OutOfmemory`',
        cause: 'kubelet admission 拒絕（scheduler cache 與實際不一致）',
      },
      { symptom: '`FailedMount` / `FailedAttachVolume`', cause: 'Volume 無法掛載' },
    ],
    links: [{ label: 'Ch06 kubelet', href: '/chapters/06-kubelet/' }],
  },
  {
    id: 'sandbox',
    title: '6 · Sandbox creation',
    actor: 'kubelet → containerd（CRI）',
    tier: 'node',
    channel: 'gRPC over Unix socket（`RunPodSandbox`）',
    does: [
      'containerd 建立 pod sandbox：pause container 持有 network namespace（以及可共享的 IPC / UTS namespaces）',
      '建立 Pod 層級的 cgroup',
      '接著在同一個 `RunPodSandbox` 呼叫中進行網路設定（step 7）',
    ],
    stateAfter: 'Sandbox 存在，network namespace 已建立。',
    failures: [
      { symptom: '`Failed to create pod sandbox`', cause: 'Runtime 不可用、pause image 拉不到、cgroup driver 不一致' },
    ],
    links: [
      { label: 'Ch06 CRI', href: '/chapters/06-kubelet/' },
      { label: 'Ch07 namespaces & cgroups', href: '/chapters/07-linux-runtime/' },
    ],
  },
  {
    id: 'cni',
    title: '7 · CNI configuration',
    actor: 'containerd → CNI plugin',
    tier: 'net',
    channel: '執行 CNI plugin binary（`ADD`，參數經環境變數與 stdin 傳入）',
    does: [
      'CNI plugin 在 sandbox 的 network namespace 中建立介面（例如 veth pair）',
      'IPAM 分配 Pod IP，設定 routes；Cilium 等實作還會載入 eBPF 程式或通知 agent',
      '結果回傳給 containerd，kubelet 之後把 IP 寫入 `status.podIPs`',
    ],
    stateAfter: 'Pod 有 IP 並能通訊（但 containers 還沒啟動）。',
    failures: [
      { symptom: '`failed to setup network for sandbox`', cause: 'CNI agent 不可用、設定檔不存在' },
      { symptom: 'IPAM 錯誤（沒有可用 IP）', cause: 'Pod CIDR 或 subnet 耗盡' },
    ],
    links: [
      { label: 'Ch08 Networking', href: '/chapters/08-networking/' },
      { label: '情境：CNI failure', href: '/troubleshooting/networking/#cni-failure' },
      { label: '情境：IP exhaustion', href: '/troubleshooting/networking/#ip-exhaustion' },
    ],
  },
  {
    id: 'pull',
    title: '8 · Image pulling',
    actor: 'kubelet → containerd（CRI ImageService）',
    tier: 'node',
    channel: 'gRPC（`PullImage`）→ registry（HTTPS）',
    does: [
      '依 `imagePullPolicy` 決定是否拉取；憑證來自 `imagePullSecrets` 或 kubelet credential provider',
      'kubelet 預設逐一拉取（`serializeImagePulls: true`）',
      'Layers 解壓到 snapshotter（overlayfs）',
    ],
    stateAfter: 'Image 在 node 上可用。',
    failures: [
      { symptom: '`ErrImagePull` → `ImagePullBackOff`', cause: 'Tag 不存在、未授權、rate limit、網路' },
      { symptom: '拉取極慢', cause: '大型 image、逐一拉取、registry 頻寬' },
    ],
    links: [{ label: 'Ch06 kubelet', href: '/chapters/06-kubelet/' }],
  },
  {
    id: 'start',
    title: '9 · Container startup',
    actor: 'containerd → runc',
    tier: 'node',
    channel: 'CRI `CreateContainer` / `StartContainer`',
    does: [
      'Init containers 依序執行，每個都要成功結束（sidecar containers 例外：`restartPolicy: Always` 的 init containers 啟動後持續執行）',
      'runc 依 OCI spec 在 namespaces 與 cgroups 中啟動程序；之後由 shim 持有',
      '`postStart` hook、startup probe 開始',
    ],
    stateAfter: 'Containers Running。',
    failures: [
      { symptom: '`CreateContainerConfigError`', cause: '引用的 ConfigMap / Secret 不存在' },
      { symptom: '`CrashLoopBackOff`', cause: '程序反覆結束；看 `kubectl logs --previous`' },
      { symptom: '`OOMKilled`（exit code 137）', cause: '超過 memory limit' },
    ],
    links: [
      { label: 'Ch07 runtime', href: '/chapters/07-linux-runtime/' },
      { label: '情境：OOMKilled', href: '/troubleshooting/linux-runtime/#oomkilled' },
    ],
  },
  {
    id: 'ready',
    title: '10 · Readiness',
    actor: 'kubelet prober → API Server → EndpointSlice controller → kube-proxy / Cilium',
    tier: 'net',
    channel: 'kubelet 更新 Pod status；其他元件 watch',
    does: [
      'Readiness probe 成功 → kubelet 把 `Ready` condition 設為 True（還要滿足 readiness gates）',
      'EndpointSlice controller 把這個 endpoint 標為 ready',
      '每個 node 的 kube-proxy 或 Cilium 更新 Service 規則；從此開始接收流量',
    ],
    stateAfter: 'Pod Ready，並出現在 Service 的 endpoints 中。',
    failures: [
      { symptom: 'Running 但 `0/1` Ready', cause: 'Readiness probe 失敗' },
      { symptom: 'Ready 但收不到流量', cause: 'Service selector 不符、port 名稱不符、NetworkPolicy' },
    ],
    links: [
      { label: 'Ch09 Service Networking', href: '/chapters/09-service-networking/' },
      { label: '情境：Service connectivity', href: '/troubleshooting/networking/#service-connectivity' },
    ],
  },
];
