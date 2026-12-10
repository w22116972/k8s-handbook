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

Project conventions (for people and AI agents) are in [`AGENTS.md`](AGENTS.md), and the original brief is in [`init.md`](init.md).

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
- `.github/workflows/deploy.yml` runs the full Definition of Done on pull requests and pushes to `main`; on `main` (or a manual `workflow_dispatch`) it then deploys `dist/` to GitHub Pages. Changes to root-level `*.md` files and `LICENSE` do not trigger it.

### Verification notes

Pinned upstream checkouts and direct upstream references are listed in [SOURCES.md](SOURCES.md). The follow-up review on 2026-12-08 checked the remaining factual claims against Linux and glibc source, project documentation, and protocol specifications. The following examples retain their educational labels.

| Location                                                         | Educational assumption                                                                                                                       |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Chapter 08, MTU; troubleshooting, MTU mismatch                   | The examples choose a specific encapsulation and path MTU. The text cites the IPv4 and IPv6 fragmentation rules.                             |
| Chapter 16, Failure propagation and cascading failures           | The etcd-to-eviction timeline illustrates a possible cascade. Timing and impact depend on the deployment.                                    |
| Labs, `src/data/labs/failures.ts`, `packets.ts`, `scheduling.ts` | Interface names, failure effects, and score calculations are part of the selected teaching models.                                           |
| Troubleshooting, Ingress 502–504 and PVC Pending                 | Access logs follow the documented ingress-nginx field order. Cloud error text is a simulated summary of a documented AWS permission failure. |

## License

Content (`src/content/`, `src/data/`, README, SOURCES) is licensed under CC BY 4.0; code is licensed under MIT. See [`LICENSE`](LICENSE). Upstream licenses are listed in [`SOURCES.md`](SOURCES.md).
