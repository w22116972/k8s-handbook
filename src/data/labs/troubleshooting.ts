// Data for the Troubleshooting Decision Tree (/labs/troubleshooting-tree/).
// All evidence is simulated (模擬). Each tree is one concrete incident, not a complete runbook.

export type Quality = 'good' | 'weak' | 'wrong';

export interface TreeOption {
  label: string;
  quality: Quality;
  /** Explanation shown after choosing. For weak / wrong choices the learner stays on the current step. */
  why: string;
  next?: string;
}

export interface TreeStep {
  title: string;
  evidence?: string;
  text: string;
  candidates: string[];
  options?: TreeOption[];
  root?: { cause: string; fix: string[]; link: { label: string; href: string } };
}

export interface Tree {
  id: string;
  symptom: string;
  start: string;
  steps: Record<string, TreeStep>;
}

export const trees: Tree[] = [
  {
    id: 'pending',
    symptom: 'Pod Pending',
    start: 's',
    steps: {
      s: {
        title: '新版本的 Pods 停在 Pending',
        evidence: `$ kubectl get pod web-7d9c6-x2k -o wide
NAME             READY   STATUS    NODE
web-7d9c6-x2k    0/1     Pending   <none>`,
        text: '`NODE <none>`：Pod 還沒被排程。',
        candidates: ['Scheduler 不可用', '資源不足', 'Taints / affinity', 'PVC 未綁定', 'Scheduling gates'],
        options: [
          {
            label: '`kubectl describe pod` 看 Events',
            quality: 'good',
            why: 'Scheduler 的判斷會寫成 event，這是最直接的證據。',
            next: 'events',
          },
          { label: '重啟該 node 的 kubelet', quality: 'wrong', why: 'Pod 還沒有被分配到任何 node，kubelet 尚未參與。' },
          {
            label: '`kubectl top nodes` 看 CPU 使用率',
            quality: 'weak',
            why: 'Scheduler 依據 **requests** 而不是實際使用量。使用率 30% 的 node 也可能已經被 requests 填滿。',
          },
        ],
      },
      events: {
        title: '讀 FailedScheduling event',
        evidence: `Warning  FailedScheduling  default-scheduler  0/6 nodes are available:
  2 Insufficient memory, 4 node(s) had untolerated taint(s). preemption: …`,
        text: '有 event → scheduler 正常運作。6 個 nodes 分成兩群，各有不同的拒絕原因。',
        candidates: ['資源不足（2 nodes）', 'Taints（4 nodes）'],
        options: [
          { label: '先看那 4 個 tainted nodes', quality: 'good', why: '先釐清 taint 是不是刻意的。', next: 'taint' },
          {
            label: '直接幫 Pod 加上 toleration',
            quality: 'wrong',
            why: 'Toleration 只是「允許」放上去。在知道 taint 用途前加上它，可能把一般 workload 放到昂貴或專用的 nodes。',
          },
        ],
      },
      taint: {
        title: '檢查 taints',
        evidence: `$ kubectl get nodes -o custom-columns=NAME:.metadata.name,TAINTS:.spec.taints[*].key
gpu-1 … gpu-4   nvidia.com/gpu
gen-1, gen-2    <none>`,
        text: '4 台是 GPU nodes，taint 是刻意的：一般 workload 本來就不該放上去。真正的問題在 2 台一般 nodes。',
        candidates: ['一般 nodes 的 memory requests 已滿'],
        options: [
          {
            label: '比對一般 nodes 的 allocatable 與已 requested 的 memory',
            quality: 'good',
            why: '這才是可以修的那一群。',
            next: 'res',
          },
        ],
      },
      res: {
        title: '比對 requests',
        evidence: `$ kubectl describe node gen-1
Allocatable:  memory: 15Gi
Allocated resources:  memory  13.5Gi (90%)
# 新 Pod requests memory: 4Gi`,
        text: '新版本把 memory request 從 1Gi 提高到 4Gi，一般 nodes 剩下的空間放不下。',
        candidates: [],
        root: {
          cause: '一般 node pool 的 memory requests 已滿（新版本的 request 提高）；GPU nodes 的 taint 是正確的保護。',
          fix: [
            '確認 4Gi 是否合理（right-size requests）',
            '如果新 node 放得下該 Pod，擴充有餘額的一般 node group，或讓 Karpenter 使用允許相容 instance types 的 NodePool',
          ],
          link: {
            label: '情境：Insufficient resources',
            href: '/troubleshooting/scheduling-capacity/#insufficient-resources',
          },
        },
      },
    },
  },
  {
    id: 'crashloop',
    symptom: 'CrashLoopBackOff',
    start: 's',
    steps: {
      s: {
        title: '部署後 Pod 反覆重啟',
        evidence: `NAME            READY   STATUS             RESTARTS
api-5f8b-9qz    0/1     CrashLoopBackOff   7 (2m ago)`,
        text: 'CrashLoopBackOff 是 kubelet 的重啟退避狀態，不是原因。',
        candidates: ['應用程式錯誤 / 設定', 'OOMKilled', 'Liveness probe 殺掉 container', '依賴服務無法連線'],
        options: [
          {
            label: '`kubectl describe pod` 看 Last State 與 Events',
            quality: 'good',
            why: 'Exit code 與 reason 能立刻排除一半的候選。',
            next: 'state',
          },
          {
            label: '`kubectl logs api-5f8b-9qz`',
            quality: 'weak',
            why: '這會讀**目前**的 container，它可能剛啟動、log 還是空的。上一次 crash 的輸出要用 `--previous`。',
          },
          {
            label: '刪除 Pod 讓它重建',
            quality: 'wrong',
            why: '新 Pod 用相同設定一樣會失敗，而且你丟掉了 `--previous` 的 log。',
          },
        ],
      },
      state: {
        title: '看 Last State',
        evidence: `Last State:  Terminated
  Reason:    Error
  Exit Code: 1
Events:  Warning  BackOff  Back-off restarting failed container`,
        text: 'Exit code 1、reason `Error`：應用程式自己結束。不是 OOM（那會是 `OOMKilled` / 137），也沒有 liveness probe 失敗的 event。',
        candidates: ['應用程式錯誤 / 設定', '依賴服務無法連線'],
        options: [
          { label: '`kubectl logs --previous`', quality: 'good', why: '讀上一次 crash 的輸出。', next: 'logs' },
          {
            label: '提高 memory limit',
            quality: 'wrong',
            why: '證據不支持 OOM：reason 是 `Error`，exit code 是 1，不是 137。',
          },
        ],
      },
      logs: {
        title: '讀上一次的 log',
        evidence: `panic: dial tcp: lookup postgres.db.svc.cluster.local: no such host`,
        text: '啟動時解析資料庫名稱失敗。',
        candidates: ['CoreDNS 故障', '名稱寫錯'],
        options: [
          {
            label: '在同一個 namespace 開 debug Pod，分別解析 `kubernetes.default` 與這個名稱',
            quality: 'good',
            why: '用一個已知存在的名稱當對照組，區分「DNS 壞了」與「名稱不存在」。',
            next: 'dns',
          },
          {
            label: '判定 CoreDNS 故障並重啟它',
            quality: 'weak',
            why: '還沒確認是不是只有這個名字解析失敗。`no such host` 常常代表名稱不存在，而不是 DNS 掛掉。',
          },
        ],
      },
      dns: {
        title: '對照解析',
        evidence: `$ nslookup kubernetes.default      → 10.96.0.1  ✓
$ nslookup postgres.db.svc.cluster.local → NXDOMAIN
$ kubectl get svc -n db
NAME         TYPE        CLUSTER-IP
postgresql   ClusterIP   10.96.40.12`,
        text: 'DNS 正常；Service 的名稱是 `postgresql`，不是 `postgres`。',
        candidates: [],
        root: {
          cause: '應用程式設定引用了不存在的 Service 名稱。',
          fix: ['修正設定（ConfigMap / env）', '考慮讓應用程式在依賴無法連線時重試，而不是 panic'],
          link: { label: 'Ch16 Troubleshooting', href: '/chapters/16-troubleshooting/' },
        },
      },
    },
  },
  {
    id: 'notready',
    symptom: 'Node NotReady',
    start: 's',
    steps: {
      s: {
        title: '一台 node 變成 NotReady',
        evidence: `$ kubectl get nodes
NAME     STATUS     AGE
node-7   NotReady   212d`,
        text: '先看 Ready condition 是 `False` 還是 `Unknown`：兩者代表完全不同的情況。',
        candidates: [
          'kubelet 停止',
          'Container runtime 故障',
          'CNI 未就緒',
          'Node 與 API Server 之間的網路',
          '憑證問題',
        ],
        options: [
          {
            label: '`kubectl describe node node-7` 看 Conditions',
            quality: 'good',
            why: 'Condition 的狀態與 message 會告訴你 kubelet 是否還在回報。',
            next: 'cond',
          },
          {
            label: '立刻 drain 這個 node',
            quality: 'weak',
            why: '可能需要，但先知道原因。若是多台 nodes 的共同問題，drain 只會把負載推到其他同樣有問題的 nodes。',
          },
          {
            label: '假設是 DiskPressure',
            quality: 'wrong',
            why: 'DiskPressure 是獨立的 condition（會加 taint），它本身不會讓 Ready 變成 False 或 Unknown。',
          },
        ],
      },
      cond: {
        title: 'Conditions',
        evidence: `Ready   Unknown   NodeStatusUnknown   Kubelet stopped posting node status.
(所有 conditions 都是 Unknown；lastHeartbeatTime 6 分鐘前)`,
        text: '`Unknown` = kubelet 沒有回報（node lifecycle controller 代為設定）。`False` 才是 kubelet 自己回報的問題（例如 runtime 或 CNI）。',
        candidates: ['kubelet 停止', 'kubelet 無法連到 API Server（網路、憑證）'],
        options: [
          {
            label: 'SSH 到 node：`systemctl status kubelet`、`journalctl -u kubelet`',
            quality: 'good',
            why: '直接看 kubelet 是否在跑、為什麼無法回報。',
            next: 'kubelet',
          },
          {
            label: '檢查 CNI DaemonSet',
            quality: 'wrong',
            why: 'CNI 未就緒時 kubelet 仍會回報 `Ready=False` 並附上 `NetworkPluginNotReady`，不會是 `Unknown`。',
          },
        ],
      },
      kubelet: {
        title: 'kubelet log',
        evidence: `● kubelet.service  Active: active (running)
E1208 03:12:44 kubelet: "Failed to update lease" err="Unauthorized"
E1208 03:12:45 kubelet: "Error updating node status" err="Unauthorized"`,
        text: 'kubelet 在跑，但 API Server 回 `401 Unauthorized`：是 kubelet 的 **client** 憑證被拒絕。',
        candidates: [],
        root: {
          cause: 'kubelet client 憑證過期（憑證輪替失敗，例如 CSR 沒有被核准）。',
          fix: ['檢查 `rotateCertificates` 與 kubelet CSR 的核准流程', '更新憑證後重啟 kubelet', '為憑證到期設定監控'],
          link: {
            label: '情境：Certificate expiration',
            href: '/troubleshooting/control-plane/#certificate-expiration',
          },
        },
      },
    },
  },
  {
    id: 'dns',
    symptom: 'DNS failure',
    start: 's',
    steps: {
      s: {
        title: '一個 namespace 的服務全部無法解析名稱',
        evidence: `lookup orders.shop.svc.cluster.local on 10.96.0.10:53: read udp 10.244.3.8:41234->10.96.0.10:53: i/o timeout`,
        text: '從 namespace `shop` 的 Pods 發出的每一個 DNS 查詢都 timeout。',
        candidates: ['CoreDNS 故障', 'NetworkPolicy 擋住 DNS', 'Node 層網路問題', 'Upstream resolver'],
        options: [
          {
            label: '檢查 CoreDNS Pods 與 endpoints',
            quality: 'good',
            why: '先確認 DNS server 本身是否健康。',
            next: 'core',
          },
          { label: '把應用程式改成直接連 IP', quality: 'wrong', why: '這只是繞過症狀，而且 Pod IP 會變。' },
        ],
      },
      core: {
        title: 'CoreDNS 狀態',
        evidence: `coredns-6d4b…   1/1 Running   (×2)
EndpointSlice kube-dns: 2 ready endpoints
# 從 namespace default 的 debug Pod：nslookup orders.shop → ✓`,
        text: 'CoreDNS 健康，其他 namespace 能解析。問題只在 `shop` 這個 namespace 的 Pods 到 CoreDNS 的路徑上。',
        candidates: ['NetworkPolicy 擋住 DNS'],
        options: [
          {
            label: '`kubectl get networkpolicy -n shop`',
            quality: 'good',
            why: '只影響單一 namespace 的網路問題，NetworkPolicy 是首要嫌疑。',
            next: 'np',
          },
          {
            label: '把 CoreDNS 擴展到 5 個 replicas',
            quality: 'weak',
            why: '沒有過載的跡象，而且其他 namespace 正常。',
          },
        ],
      },
      np: {
        title: 'NetworkPolicy',
        evidence: `default-deny-egress   podSelector: {}   policyTypes: [Egress]
allow-app-egress      to: podSelector app=orders  ports: 8080/TCP`,
        text: '昨天加上的 default-deny egress 沒有放行到 `kube-system` 的 DNS（53/UDP 與 53/TCP）。',
        candidates: [],
        root: {
          cause: 'Default-deny egress policy 沒有放行 DNS。',
          fix: [
            '加上允許 egress 到 `kube-system` CoreDNS Pods 的 53/UDP 與 53/TCP 規則',
            '把 DNS 放行規則納入 default-deny 的範本',
          ],
          link: { label: '情境：NetworkPolicy blocking', href: '/troubleshooting/networking/#networkpolicy-blocking' },
        },
      },
    },
  },
  {
    id: 'service',
    symptom: 'Service unavailable',
    start: 's',
    steps: {
      s: {
        title: '透過 Service 連不到後端',
        evidence: `$ curl -sS http://api.shop:8080/healthz
curl: (7) Failed to connect to api.shop port 8080: Connection refused
$ kubectl get pods -n shop -l app=api   → 3/3 Running, Ready`,
        text: '名稱有解析出 ClusterIP，而且是**立即** connection refused，不是 timeout。',
        candidates: ['Service 沒有 endpoints', 'targetPort 錯誤', 'NetworkPolicy', 'kube-proxy 規則'],
        options: [
          {
            label: '`kubectl get endpointslices -n shop -l kubernetes.io/service-name=api`',
            quality: 'good',
            why: '先確認 Service 後面有沒有 endpoints。沒有 endpoints 時 kube-proxy 會 reject，正好造成立即的 refused。',
            next: 'ep',
          },
          {
            label: '重啟所有 kube-proxy',
            quality: 'wrong',
            why: '還沒確認 Service 本身的設定，而且其他 Services 都正常。',
          },
        ],
      },
      ep: {
        title: 'EndpointSlices',
        evidence: `NAME        ADDRESSTYPE   PORTS     ENDPOINTS
api-x7k2p   IPv4          <unset>   <unset>`,
        text: '沒有任何 endpoint，但 Pods 都 Ready。所以 EndpointSlice controller 沒有選到這些 Pods。',
        candidates: ['Selector 與 Pod labels 不符'],
        options: [
          {
            label: '比對 Service selector 與 Pod labels',
            quality: 'good',
            why: 'Endpoints 是由 selector 決定的。',
            next: 'sel',
          },
          {
            label: '檢查 readiness probe',
            quality: 'weak',
            why: 'Pods 都已 Ready；Not-ready 的 Pods 仍會出現在 EndpointSlice（只是 `ready: false`）。',
          },
        ],
      },
      sel: {
        title: 'Selector 比對',
        evidence: `Service selector:  app=api, tier=backend
Pod labels:        app=api, tier=be`,
        text: '重構時 Pod template 的 label 從 `backend` 改成 `be`，Service 沒有跟著改。',
        candidates: [],
        root: {
          cause: 'Service selector 與 Pod labels 不符，Service 沒有 endpoints。',
          fix: ['讓 selector 與 labels 一致', '在 CI 中檢查每個 Service 至少選到一個 Pod template'],
          link: { label: '情境：Service connectivity', href: '/troubleshooting/networking/#service-connectivity' },
        },
      },
    },
  },
  {
    id: 'pvc',
    symptom: 'PVC Pending',
    start: 's',
    steps: {
      s: {
        title: 'StatefulSet 的 PVC 一直 Pending',
        evidence: `$ kubectl get pvc data-db-0
NAME        STATUS    STORAGECLASS   AGE
data-db-0   Pending   gp3            12m`,
        text: 'PVC Pending 不一定是錯誤：先看它在等什麼。',
        candidates: ['WaitForFirstConsumer 的正常等待', 'CSI provisioner 沒有運作', 'StorageClass 不存在', 'Zone 限制'],
        options: [
          {
            label: '`kubectl describe pvc data-db-0` 看 Events',
            quality: 'good',
            why: 'PV controller 與 provisioner 的進度都會記錄在 PVC 上。',
            next: 'ev',
          },
          {
            label: '手動建立一個 PV',
            quality: 'weak',
            why: '可能讓它暫時綁定，但掩蓋了 dynamic provisioning 壞掉的原因。',
          },
        ],
      },
      ev: {
        title: 'PVC events',
        evidence: `Normal  ExternalProvisioning  Waiting for a volume to be created either by the external
        provisioner 'ebs.csi.aws.com' or manually by the system administrator. (×48 over 12m)`,
        text: 'PV controller 已把工作交給外部 provisioner，但從來沒有出現 `Provisioning` event：provisioner 沒有在處理。',
        candidates: ['CSI controller（external-provisioner）沒有運作'],
        options: [
          {
            label: '檢查 CSI controller Pods 與 `csi-provisioner` sidecar 的 log',
            quality: 'good',
            why: 'Dynamic provisioning 由 CSI controller 的 sidecar 執行。',
            next: 'csi',
          },
          {
            label: '判定是 WaitForFirstConsumer 的正常等待',
            quality: 'wrong',
            why: '那種情況的 event 是 `waiting for first consumer to be created before binding`。這裡的 event 表示已經輪到 provisioner。',
          },
        ],
      },
      csi: {
        title: 'CSI controller',
        evidence: `ebs-csi-controller-7c9…   4/6   CrashLoopBackOff
ebs-plugin: UnauthorizedOperation: not authorized to perform: ec2:CreateVolume`,
        text: 'CSI driver 的雲端權限被收回（例如 IAM role 變更）。',
        candidates: [],
        root: {
          cause: 'CSI controller 沒有建立 volume 的雲端權限。',
          fix: ['恢復 CSI controller 的 IAM 權限（例如 IRSA / Pod Identity）', '監控 CSI controller 的健康狀態'],
          link: { label: '情境：PVC Pending', href: '/troubleshooting/storage/#pvc-pending' },
        },
      },
    },
  },
  {
    id: 'latency',
    symptom: 'API Server latency',
    start: 's',
    steps: {
      s: {
        title: 'kubectl 變得很慢',
        evidence: `$ time kubectl get pods -A   → real 8.4s
apiserver_request_duration_seconds p99 (LIST pods) ↑ 從 0.4s 到 6s`,
        text: '先把延遲依 verb 與 resource 拆開。',
        candidates: [
          'etcd disk latency',
          '昂貴的 LIST 請求',
          'Admission webhook 變慢',
          'APF 排隊',
          'API Server 資源不足',
        ],
        options: [
          {
            label: '依 verb / resource 拆解 `apiserver_request_duration_seconds`',
            quality: 'good',
            why: '不同原因影響不同的 verbs：webhook 影響寫入，etcd 影響所有請求。',
            next: 'verb',
          },
          {
            label: '把 etcd 擴展到 5 個成員',
            quality: 'wrong',
            why: '更多成員代表每次寫入要等更多確認，寫入會更慢；而且還沒有證據指向 etcd。',
          },
        ],
      },
      verb: {
        title: '拆解結果',
        evidence: `LIST pods p99: 6s    GET / PATCH / CREATE: 正常
etcd_request_duration_seconds: 正常
apiserver_flowcontrol_current_inqueue_requests{priority_level="workload-low"} ↑`,
        text: '只有 LIST pods 慢，etcd 正常，而且有請求在 APF 中排隊。有某個 client 在發送大量的 LIST。',
        candidates: ['昂貴的 LIST 請求'],
        options: [
          {
            label: '從 audit log 或 APF metrics 找出請求最多的 client',
            quality: 'good',
            why: '要找的是「誰」在 LIST。',
            next: 'client',
          },
          { label: '檢查 etcd 的 disk', quality: 'weak', why: 'etcd 延遲正常，而且寫入不受影響。' },
        ],
      },
      client: {
        title: '找出 client',
        evidence: `audit log（依 userAgent 彙總，最近 10 分鐘）
node-agent/1.2    LIST /api/v1/pods (all namespaces)   ~3,000 次/分鐘`,
        text: '新上線的 DaemonSet agent 在每個 node 上每 10 秒 LIST 全叢集的 Pods，而不是使用 informer 加上 `spec.nodeName` field selector。',
        candidates: [],
        root: {
          cause: 'Client 反模式：大量重複的全叢集 LIST。',
          fix: [
            '修改 agent：使用 informer（watch）並以 `spec.nodeName` 過濾',
            '短期：用 APF FlowSchema 把這個 client 隔離到低優先的 priority level',
          ],
          link: { label: '情境：API Server latency', href: '/troubleshooting/control-plane/#api-server-latency' },
        },
      },
    },
  },
  {
    id: 'gpu',
    symptom: 'GPU unavailable',
    start: 's',
    steps: {
      s: {
        title: 'OS 修補後 GPU 訓練 Pods 全部 Pending',
        evidence: `Warning  FailedScheduling  0/8 nodes are available:
  4 Insufficient nvidia.com/gpu, 4 node(s) didn't match Pod's node affinity/selector.`,
        text: '4 台 GPU nodes 都回報 GPU 不足，但 GPU 實際上沒有被使用。',
        candidates: ['GPU 被其他 Pods 佔用', 'Device plugin 沒有回報 GPU', 'Driver 故障'],
        options: [
          {
            label: '`kubectl describe node gpu-1` 看 Capacity / Allocatable',
            quality: 'good',
            why: 'Scheduler 只看 node 上報的 `nvidia.com/gpu` 數量。',
            next: 'alloc',
          },
          {
            label: '幫 Pod 加上 toleration',
            quality: 'wrong',
            why: '訊息是 `Insufficient nvidia.com/gpu`，不是 taint。',
          },
        ],
      },
      alloc: {
        title: 'Node 的 extended resources',
        evidence: `Capacity:     nvidia.com/gpu: 0
Allocatable:  nvidia.com/gpu: 0
Allocated:    nvidia.com/gpu: 0`,
        text: '數量是 0：不是被佔用，而是 kubelet 沒有從 device plugin 得到任何 GPU。',
        candidates: ['Device plugin 沒有（重新）註冊', 'Driver 故障'],
        options: [
          {
            label: '在 node 上執行 `nvidia-smi`，並查看 device plugin Pod 的 log',
            quality: 'good',
            why: '一次區分 driver 層與 device plugin 層。',
            next: 'dp',
          },
          { label: '重新安裝 NVIDIA driver', quality: 'weak', why: '還沒確認 driver 有問題；重裝 driver 需要停機。' },
        ],
      },
      dp: {
        title: 'Driver 與 device plugin',
        evidence: `$ nvidia-smi   → 8 × GPU，狀態正常
device-plugin log 最後一行（時間早於 kubelet 重啟）：
  Registered device plugin for 'nvidia.com/gpu' with Kubelet`,
        text: 'Driver 正常。Device plugin 只在 kubelet 重啟**之前**註冊過一次；kubelet 重啟後沒有重新註冊。',
        candidates: [],
        root: {
          cause: 'kubelet 重啟後 device plugin 沒有重新註冊，node 上報的 GPU 數量變成 0。',
          fix: ['重啟 device plugin Pod 讓它重新註冊', '升級為會偵測 kubelet socket 重建的 device plugin 版本'],
          link: { label: '情境：GPU unavailable', href: '/troubleshooting/lifecycle-infra/#gpu-unavailable' },
        },
      },
    },
  },
];
