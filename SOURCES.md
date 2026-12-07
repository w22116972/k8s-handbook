# Sources

Upstream material used to research and verify this handbook. Repositories are fetched into `sources/`
(git-ignored) by [`scripts/fetch-sources.sh`](scripts/fetch-sources.sh), which uses shallow, blob-less,
sparse checkouts pinned to the refs below. Run `npm run sources` to reproduce.

**Pinned Kubernetes version: v1.37** (source tag `v1.37.3`). Documentation and source code are taken from
the same minor version; other components use versions current at the retrieval date.

**Retrieved:** 2026-12-07 (all repositories).

## Repositories

| Repository              | URL                                                        | Ref (tag / commit)                                                 | Kubernetes version                  | License                                                   | Purpose                                                                       |
| ----------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------ | ----------------------------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------- |
| website                 | https://github.com/kubernetes/website                      | `main` @ `ee8a16e892f40c5da58832f70c85c5cc31f852ca` (2026-12-06)   | v1.37 docs                          | CC BY 4.0 (docs)                                          | Primary documentation for concepts, defaults and feature states               |
| kubernetes-the-hard-way | https://github.com/kelseyhightower/kubernetes-the-hard-way | `52eb26dad1a3e9e8083a899bc854421eb4842a73` (2025-04-09)            | Older release (see repo)            | Apache-2.0                                                | Bootstrap order, certificates and component wiring (concepts only)            |
| kubernetes              | https://github.com/kubernetes/kubernetes                   | `v1.37.3` → `f81a9c5f95912fd97b7c8aa4966301aeae84a253`             | v1.37.3                             | Apache-2.0                                                | Defaults, feature gates, scheduler, kubelet, controllers, kube-proxy, kubeadm |
| enhancements            | https://github.com/kubernetes/enhancements                 | `master` @ `a08f18b475dbb440bbd38ff85f6be89a273fbfe1` (2026-12-04) | KEPs through v1.37                  | Apache-2.0                                                | KEP numbers, motivation and graduation history                                |
| etcd                    | https://github.com/etcd-io/etcd                            | `v3.7.4` → `2e8a5c99e4982c8d4c521be15364ea4c5c68a489`              | n/a                                 | Apache-2.0                                                | Raft configuration, MVCC, WAL, backend, documentation                         |
| cilium                  | https://github.com/cilium/cilium                           | `v1.20.5` → `150121410c147fad575ac5dcbce6de923be69042`             | n/a                                 | Apache-2.0; `bpf/` C code is GPL-2.0-only OR BSD-2-Clause | Datapath (`bpf/`), drop reasons, network and security documentation           |
| containerd              | https://github.com/containerd/containerd                   | `v2.4.3` → `4c315d1b6e22360ebab31214e9e4302f503988df`              | n/a                                 | Apache-2.0                                                | CRI server, runtime and shim behavior                                         |
| client-go               | https://github.com/kubernetes/client-go                    | `v0.37.3` → `d827c4c2ef5aaf5bdb3d45fd74fae0bb0f6e3ee2`             | v1.37.3                             | Apache-2.0                                                | Informers, work queues, leader election                                       |
| controller-runtime      | https://github.com/kubernetes-sigs/controller-runtime      | `v0.25.3` → `18149e6fafab1fe3966fd13a65c1d4273558afef`             | k8s.io/client-go v0.37.0 (`go.mod`) | Apache-2.0                                                | Manager, cache, reconciler and builder design                                 |

The sparse paths checked out for each repository are listed in `scripts/fetch-sources.sh`.

## Known limitations

These sources were **not** retrieved, so claims depending on them are marked **未驗證 / unverified** in the
text and listed in README → Implementation Status:

- The CSI specification (`container-storage-interface/spec`) and CSI sidecar repositories.
- Cluster Autoscaler, Karpenter and Vertical Pod Autoscaler source code.
- `kubernetes/perf-tests` (ClusterLoader2, scalability SLOs).
- The kubernetes/website version-skew policy page (`content/en/releases/`), which is outside the sparse `content/en/docs` checkout.
- NVIDIA GPU Operator, device plugin and container toolkit documentation; RDMA / InfiniBand vendor documentation.
- Kubernetes source outside the sparse paths (for example `cmd/kube-scheduler`, `cmd/kube-apiserver`).

## Use of upstream material

- Explanations and diagrams in this handbook are original and grounded in the sources above; upstream
  documentation is not copied.
- Short identifiers from upstream code — function, package and file paths, flag names, metric names, and
  error or event message strings — are quoted so readers can search for them. They are cited in place.
- Kubernetes documentation is licensed under CC BY 4.0 by The Kubernetes Authors. Where a page follows the
  structure of an upstream page, the upstream page is linked in its References section.
- No company-specific infrastructure details, credentials, internal code or proprietary documents are used.
