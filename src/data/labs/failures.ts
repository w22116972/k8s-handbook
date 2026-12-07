// Data for the Control Plane Failure Simulator (/labs/failure-simulator/).
// Educational model: real behavior depends on topology, versions and configuration.
// Links are site-relative (no base path); the component adds the base.

export type Level = 'ok' | 'warn' | 'bad';

export interface Availability {
  level: Level;
  text: string;
}

export interface FailureMode {
  label: string;
  affected: string[];
  existing: string;
  newWork: string;
  api: Availability;
  scheduling: Availability;
  reconcile: Availability;
  symptoms: string[];
  diagnosis: string[];
  recovery: string[];
}

export interface FailureComponent {
  id: string;
  label: string;
  tier: 'cp' | 'store' | 'node' | 'net';
  partial: FailureMode;
  total: FailureMode;
  links: { label: string; href: string }[];
}

export const failureComponents: FailureComponent[] = [
  {
    id: 'apiserver',
    label: 'kube-apiserver',
    tier: 'cp',
    partial: {
      label: '3 個 replica 中 1 個失效（前面有 load balancer）',
      affected: ['連到該 instance 的 clients（kubelet、controllers、kubectl）'],
      existing: '不受影響。',
      newWork: '不受影響；clients 重試到其他 instance。',
      api: {
        level: 'warn',
        text: 'LB health check（`/readyz`）把它移除前，部分請求失敗；長連線的 watch 會斷線並重新連到其他 instance。',
      },
      scheduling: { level: 'ok', text: '正常（scheduler 重新連線即可）。' },
      reconcile: {
        level: 'ok',
        text: '正常。Informers 重新建立 watch；若 resourceVersion 太舊（`410 Gone`）則重新 list。',
      },
      symptoms: [
        '短暫的 `connection refused` / `EOF`，之後自動恢復',
        '大量 watch 同時重連，其他 instance 的負載上升',
        'LB health check 設定錯誤（例如只檢查 TCP）時，會持續有部分請求失敗',
      ],
      diagnosis: [
        '比對每個 instance 的 `/readyz?verbose` 與 LB target 健康狀態',
        '看存活 instance 的 `apiserver_request_total` 與 `apiserver_current_inflight_requests`',
      ],
      recovery: [
        '修復或重建該 instance；確認 LB 用 `/readyz` 而不是只看 TCP',
        '注意 watch 集中在少數 instance 的問題：重啟後 watch 不會自動重新平均分配',
      ],
    },
    total: {
      label: '所有 API Server 都不可用',
      affected: ['所有 control plane 元件', '所有 kubelet 的狀態回報', 'kubectl / CI / GitOps'],
      existing:
        '繼續執行。kubelet 依 restartPolicy 在本機重啟 crash 的 containers；kube-proxy / CNI 保留最後一次寫入的規則。',
      newWork: '無法建立。沒有任何新物件可以寫入。',
      api: { level: 'bad', text: '完全不可用。' },
      scheduling: { level: 'bad', text: '停止：scheduler 讀不到 Pods，也無法 bind。' },
      reconcile: {
        level: 'bad',
        text: '停止：controllers 無法讀寫。Node lifecycle controller 也無法運作，所以這段期間不會有驅逐。',
      },
      symptoms: [
        '`kubectl`：`The connection to the server … was refused` 或 timeout',
        'Service endpoints 凍結：死掉的 Pods 不會從 EndpointSlices 移除',
        'Node Lease 停止更新（API Server 恢復後一次看到大量 stale nodes）',
      ],
      diagnosis: [
        '在 control plane node 上用 `crictl ps -a` 看 kube-apiserver 容器狀態與重啟次數',
        '`crictl logs` 查看 etcd 連線、憑證、flag 錯誤',
        '直接 `curl -k https://127.0.0.1:6443/livez` 繞過 LB',
      ],
      recovery: [
        '先恢復 etcd 連線與憑證，再恢復 API Server',
        '恢復後 node lifecycle controller 可能同時看到許多 stale nodes；zone disruption 邏輯會放慢或停止驅逐，避免大規模誤殺',
        '預期恢復後所有 informers 同時 relist，會出現一波負載高峰',
      ],
    },
    links: [
      { label: 'Ch02 API Server', href: '/chapters/02-api-server/' },
      { label: '情境：API Server unavailable', href: '/troubleshooting/control-plane/#api-server-unavailable' },
    ],
  },
  {
    id: 'etcd',
    label: 'etcd',
    tier: 'store',
    partial: {
      label: '3 個成員中 1 個失效（quorum 仍在）',
      affected: ['使用該成員 endpoint 的 API Servers（client 會切到其他 endpoint）'],
      existing: '不受影響。',
      newWork: '不受影響。',
      api: {
        level: 'warn',
        text: '可用。若失效的是 leader，會短暫等待重新選舉，期間寫入延遲上升。',
      },
      scheduling: { level: 'ok', text: '正常。' },
      reconcile: { level: 'ok', text: '正常。' },
      symptoms: [
        '`etcdctl endpoint status` 少一個成員；可能出現 leader 變更',
        '`etcd_server_leader_changes_seen_total` 增加；短暫的寫入延遲尖峰',
        '容錯能力降為 0：再失去一個成員就失去 quorum',
      ],
      diagnosis: [
        '`etcdctl endpoint health --cluster`、`etcdctl endpoint status -w table`',
        '查看失效成員的 disk、network、記憶體',
      ],
      recovery: [
        '盡快修復；若成員資料毀損，先 `member remove` 再 `member add` 重新加入（不要直接用舊資料目錄重啟）',
        '在 [etcd Quorum Simulator](/labs/etcd-quorum/) 觀察容錯能力的變化',
      ],
    },
    total: {
      label: 'Quorum 遺失（例如 3 個成員中 2 個失效）',
      affected: ['所有 API Servers', '間接影響所有需要寫入的元件'],
      existing: '繼續執行（kubelet 不依賴 etcd）。',
      newWork: '無法建立。',
      api: {
        level: 'bad',
        text: '寫入全部失敗。需要 quorum 的讀取也失敗；只有 watch cache 能回答的部分讀取（例如 `resourceVersion=0`）可能回傳舊資料。`/readyz` 失敗。',
      },
      scheduling: {
        level: 'bad',
        text: '停止：bind 是寫入；leader election 的 Lease 也無法續約。',
      },
      reconcile: {
        level: 'bad',
        text: '停止。Leader 無法續約 Lease，scheduler / controller-manager 會失去 leadership 並退出 process。',
      },
      symptoms: [
        'API Server log：`etcdserver: request timed out`、`context deadline exceeded`（模擬）',
        'Scheduler / controller-manager 反覆重啟',
        '`etcdctl endpoint status` 顯示沒有 leader',
      ],
      diagnosis: [
        '`etcdctl endpoint status --cluster -w table` 看每個成員的 leader / raft term',
        '區分「成員掛掉」與「network partition」：存活成員之間能互通嗎？',
      ],
      recovery: [
        '優先救回失效的成員，讓 quorum 自然恢復',
        '多數成員永久遺失時：用 snapshot 還原（`etcdutl snapshot restore`）建立新的叢集；這會遺失 snapshot 之後的寫入',
        '`--force-new-cluster` 是最後手段，且只能用在單一成員上',
      ],
    },
    links: [
      { label: 'Ch03 etcd', href: '/chapters/03-etcd/' },
      { label: '情境：etcd quorum loss', href: '/troubleshooting/control-plane/#etcd-quorum-loss' },
    ],
  },
  {
    id: 'scheduler',
    label: 'kube-scheduler',
    tier: 'cp',
    partial: {
      label: 'Leader replica 失效（另有 standby）',
      affected: ['新 Pods 的排程'],
      existing: '不受影響。',
      newWork: '短暫延遲：standby 要等 Lease 過期才接手。',
      api: { level: 'ok', text: '正常。' },
      scheduling: {
        level: 'warn',
        text: '最多停頓約一個 lease duration（預設 15s）加上重試間隔，之後由新 leader 繼續。',
      },
      reconcile: { level: 'ok', text: '正常。' },
      symptoms: [
        '新 Pods 短暫 Pending，接著被排程',
        '`kube-system` 中 `kube-scheduler` Lease 的 `holderIdentity` 改變',
      ],
      diagnosis: ['`kubectl -n kube-system get lease kube-scheduler -o yaml`'],
      recovery: ['通常不需要介入；修復失效的 replica 以恢復冗餘'],
    },
    total: {
      label: '所有 scheduler 都不可用',
      affected: ['所有需要排程的新 Pods（包含 DaemonSet Pods）'],
      existing: '不受影響。',
      newWork:
        'Controllers 照常建立 Pods，但它們停在 `Pending`、`spec.nodeName` 為空。Static Pods 與直接指定 `nodeName` 的 Pods 不受影響。',
      api: { level: 'ok', text: '正常。' },
      scheduling: { level: 'bad', text: '停止。' },
      reconcile: {
        level: 'warn',
        text: 'Controllers 正常運作，但它們建立的 Pods 不會被放到 node 上，所以 rollout 與擴容卡住。',
      },
      symptoms: [
        'Pending Pods **沒有** `FailedScheduling` event（沒有人評估過它們）',
        'Scheduler Lease 的 `renewTime` 停止更新',
      ],
      diagnosis: [
        '沒有 event 的 Pending 是關鍵訊號：先查 scheduler 本身，而不是 node 容量',
        'Control plane node 上 `crictl ps -a | grep scheduler`、檢查 kubeconfig 與憑證',
      ],
      recovery: ['修復 scheduler；Pending Pods 會自動被排程，不需要重建'],
    },
    links: [
      { label: 'Ch04 Scheduler', href: '/chapters/04-scheduler/' },
      { label: '情境：Scheduler unavailable', href: '/troubleshooting/control-plane/#scheduler-unavailable' },
    ],
  },
  {
    id: 'kcm',
    label: 'kube-controller-manager',
    tier: 'cp',
    partial: {
      label: 'Leader replica 失效（另有 standby）',
      affected: ['所有內建 controllers（短暫）'],
      existing: '不受影響。',
      newWork: '短暫延遲。',
      api: { level: 'ok', text: '正常。' },
      scheduling: { level: 'ok', text: '正常。' },
      reconcile: {
        level: 'warn',
        text: '停頓到 standby 取得 Lease（預設最多約 15s），新 leader 啟動 informers 並完成初始 list 後恢復。',
      },
      symptoms: ['`kube-controller-manager` Lease 的 holder 改變', '短暫的 reconcile 延遲'],
      diagnosis: ['`kubectl -n kube-system get lease kube-controller-manager -o yaml`'],
      recovery: ['通常不需要介入'],
    },
    total: {
      label: '所有 controller-manager 都不可用',
      affected: [
        'Deployment、ReplicaSet、Job、EndpointSlice、Node lifecycle、GC、Namespace、PV binding 等 controllers',
      ],
      existing: '繼續執行，但死掉的 Pods 不會被替換。',
      newWork: '可以建立 Deployment，但不會產生 ReplicaSet / Pods。直接建立的 Pods 仍會被排程。',
      api: { level: 'ok', text: '正常。' },
      scheduling: { level: 'ok', text: '正常，但沒有新 Pods 進來。' },
      reconcile: { level: 'bad', text: '停止。' },
      symptoms: [
        'Deployment `READY` 不變、沒有 rollout',
        'Service endpoints 不更新（EndpointSlice controller 停止）',
        'Namespace 卡在 `Terminating`；壞掉的 node 上的 Pods 不會被驅逐',
        'PVC 卡在 `Pending`（PV binding controller 停止）；kubelet CSR 沒有被簽發',
      ],
      diagnosis: ['KCM Lease `renewTime` 停止', 'KCM 容器 log：憑證、kubeconfig、`--controllers` flag'],
      recovery: ['修復後所有 controllers 從 informer 的初始 list 開始重新 reconcile，系統自動收斂'],
    },
    links: [
      { label: 'Ch05 Controllers', href: '/chapters/05-controllers/' },
      {
        label: '情境：Controller Manager unavailable',
        href: '/troubleshooting/control-plane/#controller-manager-unavailable',
      },
    ],
  },
  {
    id: 'kubelet',
    label: 'kubelet',
    tier: 'node',
    partial: {
      label: '單一 node 的 kubelet 停止',
      affected: ['該 node 上的 Pods', 'Node 狀態'],
      existing: 'Containers 繼續執行（它們是 containerd shim 的子程序），但 crash 後不會被重啟，probes 也停止執行。',
      newWork: '不會被放到這個 node（50s 後被 taint）。',
      api: { level: 'ok', text: '正常。' },
      scheduling: { level: 'warn', text: '該 node 被加上 `unreachable` taint 後不再接受新 Pods。' },
      reconcile: {
        level: 'warn',
        text: 'Lease 中斷 50s → `Ready=Unknown` + taints；300s toleration 到期後 Pods 被刪除，Deployment 在其他 node 補上。StatefulSet Pods 會卡住，直到確認舊 Pod 已不存在。',
      },
      symptoms: [
        '`kubectl get nodes`：`NotReady`；Pods 卡在 `Terminating`',
        '`kubectl logs` / `exec` 失敗（它們經過 kubelet）',
      ],
      diagnosis: ['`systemctl status kubelet`、`journalctl -u kubelet`', '檢查憑證過期、設定檔、cgroup driver 不一致'],
      recovery: [
        '修復 kubelet 後它會重新回報，並清理已被刪除的 Pods',
        '確認 node 已真正關機時，才使用 `out-of-service` taint 讓 StatefulSet 與 volumes 移到其他 node',
      ],
    },
    total: {
      label: '大量 node 的 kubelet 同時停止（例如錯誤的設定推送）',
      affected: ['整個 zone 或整個叢集'],
      existing: '繼續執行，但沒有自我修復。',
      newWork: '沒有健康的 node 可用。',
      api: { level: 'ok', text: '正常。' },
      scheduling: { level: 'bad', text: '幾乎所有 nodes 都被 taint，新 Pods Pending。' },
      reconcile: {
        level: 'warn',
        text: 'Node lifecycle controller 進入 zone disruption：PartialDisruption 降低驅逐速率（小 zone 為 0），FullDisruption（所有 zones）停止驅逐，避免把還在服務的 Pods 全部刪掉。',
      },
      symptoms: ['大量 nodes 同時 `NotReady`', 'Controller-manager log 提到 zone 進入 disruption 狀態'],
      diagnosis: [
        '先找共同變更：設定推送、憑證輪替、OS 更新、control plane 網路',
        '同時檢查 API Server 連線：所有 nodes 同時失聯，常常是 control plane 那一側的問題',
      ],
      recovery: ['回滾共同變更；驅逐被刻意放慢，給你修復時間'],
    },
    links: [
      { label: 'Ch06 kubelet', href: '/chapters/06-kubelet/' },
      { label: 'Ch13 Node failure', href: '/chapters/13-reliability-lifecycle/' },
      { label: '情境：kubelet unavailable', href: '/troubleshooting/linux-runtime/#kubelet-unavailable' },
    ],
  },
  {
    id: 'containerd',
    label: 'container runtime',
    tier: 'node',
    partial: {
      label: '單一 node 的 containerd 停止或重啟',
      affected: ['該 node 上新 Pods 的建立', 'exec / attach / port-forward'],
      existing: '通常繼續執行：每個 Pod 由獨立的 `containerd-shim-runc-v2` 程序持有，不依賴 containerd 本身。',
      newWork: '無法在這個 node 建立（`RunPodSandbox` 失敗）。',
      api: { level: 'ok', text: '正常。' },
      scheduling: {
        level: 'warn',
        text: 'kubelet 偵測到 runtime 不健康後把 node 設為 `Ready=False`，之後被加上 `not-ready` taint。',
      },
      reconcile: {
        level: 'warn',
        text: '`not-ready:NoExecute` taint 的 300s toleration 到期後，Pods 會被驅逐並在其他 node 重建。',
      },
      symptoms: [
        'Pods 卡在 `ContainerCreating`；node condition 訊息提到 container runtime 或 PLEG',
        '`crictl ps` 回應 `connect: connection refused` 或 timeout',
      ],
      diagnosis: ['`systemctl status containerd`、`journalctl -u containerd`', '`crictl info` 檢查 CRI 與 CNI 狀態'],
      recovery: ['重啟 containerd 通常不影響正在執行的 containers', '查明根因：disk full、設定錯誤、版本不相容'],
    },
    total: {
      label: '所有 node 的 runtime 都失效（例如升級出錯）',
      affected: ['全叢集的新 Pods'],
      existing: '大多繼續執行，但沒有人修復它們。',
      newWork: '全部卡住。',
      api: { level: 'ok', text: '正常。' },
      scheduling: { level: 'bad', text: '所有 nodes NotReady。' },
      reconcile: { level: 'warn', text: '驅逐因 zone disruption 而被放慢或停止。' },
      symptoms: ['大量 nodes `NotReady`，訊息指向 runtime'],
      diagnosis: ['找共同變更：containerd 版本、設定檔、runc'],
      recovery: ['回滾 runtime 變更'],
    },
    links: [
      { label: 'Ch07 Linux & Runtime', href: '/chapters/07-linux-runtime/' },
      { label: '情境：containerd unavailable', href: '/troubleshooting/linux-runtime/#containerd-unavailable' },
    ],
  },
  {
    id: 'coredns',
    label: 'CoreDNS',
    tier: 'net',
    partial: {
      label: '2 個 replica 中 1 個失效',
      affected: ['部分 DNS 查詢'],
      existing: '已建立的連線不受影響。',
      newWork: '不受影響。',
      api: { level: 'ok', text: '正常。' },
      scheduling: { level: 'ok', text: '正常。' },
      reconcile: {
        level: 'warn',
        text: '從 EndpointSlice 移除前，送往失效 Pod 的查詢會 timeout；client 重試通常會到另一個 replica。',
      },
      symptoms: ['間歇性的 5 秒延遲（resolver timeout 後重試）'],
      diagnosis: ['`kubectl -n kube-system get endpointslices -l k8s-app=kube-dns`', 'CoreDNS readiness 與 log'],
      recovery: ['恢復 replica；考慮 PDB、anti-affinity 與 NodeLocal DNSCache'],
    },
    total: {
      label: '所有 CoreDNS 都不可用',
      affected: ['叢集內所有名稱解析（Service 名稱與外部名稱）'],
      existing: '已建立的連線不受影響；以 IP 連線的流量正常。',
      newWork: 'Pods 能啟動，但任何依賴 DNS 的啟動流程（連資料庫、拉設定）會失敗。',
      api: { level: 'ok', text: '正常（API Server 不使用叢集 DNS）。' },
      scheduling: { level: 'ok', text: '正常。' },
      reconcile: { level: 'ok', text: 'Control plane 正常；應用程式層大量錯誤。' },
      symptoms: [
        '應用程式 log：`no such host`、`i/o timeout`（模擬）',
        '應用程式重啟後 CrashLoopBackOff（啟動時解析失敗）',
      ],
      diagnosis: [
        '從 Pod 內 `nslookup kubernetes.default`，再用 IP 直接連線，區分 DNS 與網路問題',
        '檢查 CoreDNS Pods、upstream resolver、`/etc/resolv.conf`',
      ],
      recovery: ['恢復 CoreDNS；有快取的應用程式（或 NodeLocal DNSCache）能撐過短暫中斷'],
    },
    links: [
      { label: 'Ch09 Service Networking', href: '/chapters/09-service-networking/' },
      { label: '情境：CoreDNS failure', href: '/troubleshooting/networking/#coredns-failure' },
    ],
  },
  {
    id: 'cni',
    label: 'CNI',
    tier: 'net',
    partial: {
      label: '單一 node 的 CNI agent 失效',
      affected: ['該 node 上新 Pods 的網路設定', '該 node 上 policy / endpoint 的更新'],
      existing:
        '通常繼續通訊：routes、veth、eBPF 程式或 iptables 規則留在 kernel 中。但新的 policy 或 endpoint 變更不會被套用（依實作而異）。',
      newWork: '在這個 node 卡在 `ContainerCreating`。',
      api: { level: 'ok', text: '正常。' },
      scheduling: {
        level: 'warn',
        text: '若 CNI 設定檔不存在，kubelet 回報 `NetworkPluginNotReady`，node 變成 `NotReady`；若設定檔存在但 agent 掛掉，node 可能仍是 Ready，Pods 卻建立失敗。',
      },
      reconcile: { level: 'ok', text: 'Control plane 正常。' },
      symptoms: [
        'Event：`Failed to create pod sandbox … failed to setup network for sandbox`（模擬）',
        '同一個 node 上舊 Pods 正常、新 Pods 失敗',
      ],
      diagnosis: [
        '檢查該 node 上的 CNI DaemonSet Pod',
        '`/etc/cni/net.d/` 與 `/opt/cni/bin/` 是否存在；`crictl info` 的網路狀態',
      ],
      recovery: ['恢復 agent；失敗的 sandbox 會由 kubelet 重試'],
    },
    total: {
      label: '全叢集 CNI 失效（例如錯誤的升級）',
      affected: ['所有新 Pods', '可能影響跨 node 連線'],
      existing: '依實作而異：資料平面若仍在 kernel 中，已建立的連線常能持續。',
      newWork: '全部卡在 `ContainerCreating`。',
      api: { level: 'ok', text: '正常（control plane 通常使用 host network）。' },
      scheduling: { level: 'warn', text: '可能大量 nodes `NotReady`（`NetworkPluginNotReady`）。' },
      reconcile: { level: 'warn', text: 'Controllers 正常，但新 Pods 起不來，rollout 卡住。' },
      symptoms: ['全叢集 `ContainerCreating`', 'CoreDNS 等系統 Pods 也無法重建'],
      diagnosis: ['CNI DaemonSet 的 rollout 狀態與 log', '對照最近的 CNI 升級或設定變更'],
      recovery: ['回滾 CNI；注意 CNI 升級要分批進行'],
    },
    links: [
      { label: 'Ch08 Networking', href: '/chapters/08-networking/' },
      { label: 'Ch10 Cilium', href: '/chapters/10-cilium-ebpf/' },
      { label: '情境：CNI failure', href: '/troubleshooting/networking/#cni-failure' },
    ],
  },
];
