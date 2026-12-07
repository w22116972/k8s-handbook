# k8s-handbook

An interview-oriented handbook on Kubernetes internals, written for experienced Cloud / DevOps / SRE engineers. The content is in Traditional Chinese (zh-TW), with English technical terms kept as they are, and each interview question has an English answer you can say aloud.

It is a static site built with Astro + Starlight, MDX, Mermaid (rendered client-side) and Pagefind search. Progress and bookmarks are kept in the browser's LocalStorage under the `k8sh:` prefix. There is no backend.

## Development

Use Node ≥ 22 (see `.nvmrc`).

```sh
npm install
npm run dev            # local dev server
npm run format:check   # prettier
npm run check          # astro check (TypeScript + content schema)
npm run check:mermaid  # parse every Mermaid diagram, require accTitle / accDescr
npm run build          # astro build + link validation + Pagefind
npm run validate       # all of the above + lab link check (scripts/validate-dist.mjs)
npm run sources        # clone pinned upstream sources into sources/ (for verification only)
```

Project conventions are in [`CLAUDE.md`](CLAUDE.md), and the original brief is in [`init.md`](init.md).

## Implementation Status

_Last updated: 2026-12-08._

### Chapters

| Chapter                         | Status | Questions       |
| ------------------------------- | ------ | --------------- |
| 01 Architecture                 | Done   | `arch-*`        |
| 02 API Server Internals         | Done   | `api-*`         |
| 03 etcd and Distributed Systems | Done   | `etcd-*`        |
| 04 Scheduler Internals          | Done   | `sched-*`       |
| 05 Controllers and Operators    | Done   | `ctrl-*`        |
| 06 kubelet Internals            | Done   | `kubelet-*`     |
| 07 Linux and Container Runtime  | Done   | `linux-001…010` |
| 08 Kubernetes Networking        | Done   | `net-001…012`   |
| 09 Service Networking           | Done   | `svc-001…014`   |
| 10 Cilium and eBPF              | Done   | `ebpf-001…010`  |
| 11 Storage Internals            | Done   | `stor-001…010`  |
| 12 Resources and Autoscaling    | Done   | `res-001…010`   |
| 13 Cluster Reliability          | Done   | `rel-001…010`   |
| 14 Scalability and Performance  | Done   | `scale-001…010` |
| 15 Specialized Infrastructure   | Done   | `infra-001…010` |
| 16 Troubleshooting              | Done   | `ts-001…012`    |

### Troubleshooting scenarios

All 40 scenarios are written, on six pages under `troubleshooting/`. Each scenario has symptoms, architecture, an investigation hint, a hypotheses table, simulated evidence, root cause, mitigation / recovery validation / prevention and follow-up questions. Everything after the symptoms is behind progressive-reveal `<details>` blocks.

| Page                    | Scenarios |
| ----------------------- | --------- |
| Control Plane           | 8         |
| Linux and Runtime       | 7         |
| Networking              | 10        |
| Scheduling and Capacity | 6         |
| Storage                 | 4         |
| Lifecycle and Infra     | 5         |

All logs, metrics and events in the scenarios are labeled 模擬 (simulated). Kubernetes event and condition strings, defaults and thresholds were checked against the v1.37.3 source where it is present in `sources/`; see the verification notes for the exceptions.

All 16 chapters are written. Chapter 15 covers bare metal, KVM, the NVIDIA stack and RDMA behind a caution banner, because that material is not backed by `sources/`.

### Labs

All six interactive labs are under `labs/`. Each is a small Astro component in `src/components/labs/` with its data in `src/data/labs/`:

| Lab                             | What it models                                                                                               |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Control Plane Failure Simulator | 8 components × single-replica vs complete failure: workload, API, scheduling and reconciliation impact       |
| Pod Lifecycle Explorer          | 10 steps from `kubectl apply` to Ready, with owner, protocol and failure modes                               |
| Packet Flow Explorer            | Same-node, cross-node, ClusterIP, NodePort and Ingress, each for bridge CNI + kube-proxy and for Cilium eBPF |
| etcd Quorum Simulator           | 1–7 members, failures and two-sided partitions; a quorum model, not Raft                                     |
| Scheduling Decision Explorer    | Default filter order and `FailedScheduling` messages from v1.37.3; simplified scoring with default weights   |
| Troubleshooting Decision Tree   | 8 symptoms, each one simulated incident with good / weak / wrong investigation steps                         |

Links rendered by the labs are client-side, so the build's link validator cannot see them; `scripts/validate-dist.mjs` checks them against `dist/` after a build.

### Site and repository

- Roadmap (eight-week path with key question IDs) and conventions pages are written.
- `SOURCES.md` records every upstream repository with its pinned ref, license, purpose and retrieval date, plus the sources that were not retrieved.
- `LICENSE`: content under CC BY 4.0, code under MIT.
- `.github/workflows/ci.yml` runs the full Definition of Done on pull requests and pushes to `main`. `.github/workflows/deploy.yml` builds and deploys to GitHub Pages, but only when run manually (`workflow_dispatch`); nothing has been deployed.

### Verification notes

Facts marked with a source path were checked against the pinned upstream checkouts in `sources/`: Kubernetes v1.37.3, containerd v2.4.3, Cilium v1.20.5, etcd v3.7.4 and the `kubernetes/website` docs. Items below were **not** verified that way (`TS` = the troubleshooting scenario pages):

| Chapter | Item                                                                                                                                  | Status                                                                                                                                                |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| 07      | Whether runc converts CPU shares to cgroup v2 `cpu.weight` with the same formula as the kubelet                                       | 未驗證 / unverified; runc source not in `sources/`                                                                                                    |
| 08      | CNI spec details: verbs (`STATUS` / `GC` added in v1.1.0), environment variables                                                      | From the public CNI spec; spec not mirrored in `sources/`                                                                                             |
| 08      | Which CNI config file containerd picks when several exist (beyond `max_conf_num = 1`)                                                 | Not stated; go-cni / libcni source not in `sources/`                                                                                                  |
| 08      | Flannel default VXLAN port 8472; Calico `cali*` / L3 routed attachment; AWS VPC CNI ENI and prefix behavior                           | Vendor documentation and general knowledge; not mirrored in `sources/`                                                                                |
| 08      | MTU failure behavior (drop + ICMP vs underlay fragmentation)                                                                          | Marked in the text as a simplified model (`簡化模型`)                                                                                                 |
| 09      | DNS A/AAAA conntrack insert race causing 5 s timeouts                                                                                 | Cited from upstream NodeLocal DNSCache docs and issue #56903; kernel behavior not verified locally                                                    |
| 09      | CoreDNS plugin behavior (`loop`, `cache`, `forward`) beyond the default Corefile in k8s docs                                          | CoreDNS source not in `sources/`                                                                                                                      |
| 09      | Gateway API resource details (ReferenceGrant, TLS/TCP/UDP route support)                                                              | Gateway API project docs; not mirrored in `sources/`                                                                                                  |
| 10      | eBPF verifier internals (complexity limits, bounded loops) and kernel version requirements                                            | General kernel knowledge; kernel source not in `sources/`                                                                                             |
| 10      | `cilium monitor` / Hubble output format; drop reason display strings other than "Policy denied"                                       | Drop reasons cite `bpf/lib/drop_reasons.h` constants; display text not verified                                                                       |
| 11      | CSI spec RPC semantics and sidecar behavior (external-provisioner, -attacher, -resizer)                                               | CSI spec and sidecar source not in `sources/`; event message format approximate                                                                       |
| 11, TS  | Which Multi-Attach message variant appears ("used by pod(s) …" vs "exclusively attached …")                                           | Text follows v1.37 `FailedAttachVolume`; variant selection and `GenerateMsg` formatting not traced                                                    |
| 12      | Cluster Autoscaler, Karpenter and VPA behavior (expanders, consolidation, recommender)                                                | Marked unverified in the text; source not in `sources/`                                                                                               |
| 13      | Version skew rules for non-kubeadm components (kubelet vs apiserver)                                                                  | Version Skew Policy page not in sparse checkout; kubeadm skew statements verified                                                                     |
| 13      | etcd restore `--bump-revision` / `--mark-compacted` guidance                                                                          | etcd operations docs not in `sources/`                                                                                                                |
| 14      | Kubemark, ClusterLoader2, scalability SLOs/thresholds, etcd disk latency guidance                                                     | perf-tests and etcd ops docs not in `sources/`; marked unverified in the text                                                                         |
| 14      | Watch-cache secondary indexes (which fields are indexed)                                                                              | Softened to unverified in the text                                                                                                                    |
| 15      | Bare-metal provisioning (PXE/iPXE, Metal3/Ironic), IPMI/Redfish, KVM/QEMU, NVIDIA GPU Operator/toolkit/DCGM, RDMA/InfiniBand/RoCE     | Vendor docs and general knowledge; behind a caution banner in the chapter. Kubernetes parts (device plugin, Topology/CPU Manager, DRA gates) verified |
| 16      | Example cascade (etcd disk latency → evictions)                                                                                       | Illustrative; marked in the text as a simplified model (`簡化模型`)                                                                                   |
| 16      | Incident-response and postmortem practice                                                                                             | From the Google SRE Book; general practice, not Kubernetes source                                                                                     |
| TS      | Kubernetes version skew rule (kubelet not newer than kube-apiserver, up to three minors older)                                        | Version Skew Policy page is not in the sparse `website` checkout                                                                                      |
| TS      | `kubectl logs -f` using inotify in the kubelet (`failed to create fsnotify watcher`)                                                  | Code lives in `cri-client`, not in `sources/`                                                                                                         |
| TS      | Kernel / libc defaults: `fs.inotify.max_user_instances = 128`, glibc resolver 5 s timeout, conntrack `TIME_WAIT`                      | General Linux knowledge; not verified locally                                                                                                         |
| TS      | CoreDNS metric names (`coredns_dns_requests_total`, `coredns_dns_responses_total`, `coredns_dns_request_duration_seconds`)            | CoreDNS source not in `sources/`                                                                                                                      |
| TS      | Cilium drop reason text for CT map insertion failures; datapath surviving an agent restart                                            | Map sizing and `cilium_bpf_map_pressure` verified in Cilium docs; these two items were not                                                            |
| TS      | Cluster autoscaler `NotTriggerScaleUp` event and Karpenter instance selection behavior                                                | Autoscaler / Karpenter source not in `sources/`                                                                                                       |
| Labs    | Failure-simulator and packet-flow behavior that depends on the CNI or topology (agent-down datapath survival, interface names, ports) | Labeled as implementation-dependent or as a simplified model in the lab                                                                               |
| Labs    | Scheduling scores                                                                                                                     | Simplified formulas, labeled as such; weights, filter order and messages verified in v1.37.3                                                          |
| TS      | Tool output formats (kubeadm upgrade, kubectl drain, nginx-style Ingress logs, cloud API errors)                                      | Simulated evidence; formats approximate the real tools                                                                                                |

## License

Content (`src/content/`, `src/data/`, README, SOURCES) is licensed under CC BY 4.0; code is licensed under MIT. See [`LICENSE`](LICENSE). Upstream licenses are listed in [`SOURCES.md`](SOURCES.md).
