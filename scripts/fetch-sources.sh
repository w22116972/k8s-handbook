#!/usr/bin/env bash
# Reproducibly fetch upstream knowledge sources into ./sources (git-ignored).
#
# Strategy: shallow (--depth 1) + blob-less partial clones + sparse checkout,
# pinned to the tags/commits recorded in SOURCES.md. Re-running is idempotent:
# an existing checkout is fetched and moved to the pinned ref.
#
# Usage: scripts/fetch-sources.sh [name ...]   # default: all sources
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEST="$ROOT/sources"
mkdir -p "$DEST"

# name | url | ref (tag or commit) | sparse paths (space separated)
MANIFEST=$(cat <<'EOF'
website|https://github.com/kubernetes/website|ee8a16e892f40c5da58832f70c85c5cc31f852ca|content/en/docs content/en/releases LICENSE README.md
kubernetes-the-hard-way|https://github.com/kelseyhightower/kubernetes-the-hard-way|52eb26dad1a3e9e8083a899bc854421eb4842a73|COPYRIGHT.md LICENSE README.md ca.conf configs docs downloads-amd64.txt downloads-arm64.txt units
kubernetes|https://github.com/kubernetes/kubernetes|v1.37.3|LICENSE pkg/features cmd/kube-controller-manager/app/options cmd/kube-proxy pkg/scheduler pkg/kubelet pkg/controller pkg/proxy pkg/kubeapiserver test/kubemark cluster/kubemark cmd/kubemark pkg/kubemark pkg/registry/core/pod pkg/volume/util/operationexecutor staging/src/k8s.io/cri-client/pkg/logs vendor/github.com/fsnotify/fsnotify cmd/kubeadm/app/phases cmd/kubeadm/app/constants cmd/kubeadm/app/cmd/upgrade staging/src/k8s.io/kubectl/pkg/cmd/drain staging/src/k8s.io/kubectl/pkg/drain staging/src/k8s.io/apiserver/pkg staging/src/k8s.io/client-go/tools staging/src/k8s.io/client-go/util/workqueue staging/src/k8s.io/kube-scheduler staging/src/k8s.io/kubelet/config staging/src/k8s.io/kube-proxy/config staging/src/k8s.io/controller-manager build/dependencies.yaml
enhancements|https://github.com/kubernetes/enhancements|a08f18b475dbb440bbd38ff85f6be89a273fbfe1|LICENSE keps/sig-api-machinery keps/sig-scheduling keps/sig-node keps/sig-network keps/sig-storage keps/sig-autoscaling keps/sig-cluster-lifecycle
etcd|https://github.com/etcd-io/etcd|v3.7.4|LICENSE Documentation server/etcdserver server/storage/mvcc server/storage/wal server/storage/backend
cilium|https://github.com/cilium/cilium|v1.20.5|LICENSE Documentation/network Documentation/overview Documentation/security Documentation/observability bpf/lib bpf/bpf_lxc.c bpf/bpf_host.c pkg/monitor pkg/maps/metricsmap pkg/hubble/parser api/v1/flow hubble/pkg/printer
containerd|https://github.com/containerd/containerd|v2.4.3|LICENSE go.mod docs core/runtime internal/cri/server internal/cri/config
client-go|https://github.com/kubernetes/client-go|v0.37.3|LICENSE tools/cache tools/leaderelection util/workqueue
controller-runtime|https://github.com/kubernetes-sigs/controller-runtime|v0.25.3|LICENSE pkg/reconcile pkg/controller pkg/internal/controller pkg/cache pkg/manager pkg/builder pkg/leaderelection designs
runc|https://github.com/opencontainers/runc|v1.6.0|LICENSE go.mod libcontainer vendor/github.com/opencontainers/cgroups
cni|https://github.com/containernetworking/cni|v1.3.1|LICENSE SPEC.md libcni
go-cni|https://github.com/containerd/go-cni|v1.1.14|LICENSE go.mod cni.go opts.go namespace.go
coredns|https://github.com/coredns/coredns|v1.15.0|LICENSE plugin/loop plugin/cache plugin/forward plugin/metrics plugin/pkg/proxy
gateway-api|https://github.com/kubernetes-sigs/gateway-api|v1.7.0|LICENSE site/content/en config/crd apis conformance
csi-spec|https://github.com/container-storage-interface/spec|v1.13.0|LICENSE spec.md csi.proto
external-provisioner|https://github.com/kubernetes-csi/external-provisioner|v6.4.1|LICENSE README.md go.mod pkg vendor/sigs.k8s.io/sig-storage-lib-external-provisioner/v13/controller
external-attacher|https://github.com/kubernetes-csi/external-attacher|v4.13.1|LICENSE README.md go.mod pkg
external-resizer|https://github.com/kubernetes-csi/external-resizer|v2.3.1|LICENSE README.md go.mod pkg
autoscaler|https://github.com/kubernetes/autoscaler|cluster-autoscaler-1.37.0|LICENSE cluster-autoscaler/FAQ.md cluster-autoscaler/go.mod cluster-autoscaler/main.go
autoscaler-core|https://github.com/kubernetes-sigs/cluster-autoscaler|v0.0.0-k8s.v1.37.1|LICENSE go.mod pkg/core pkg/expander pkg/processors pkg/config pkg/utils
vpa|https://github.com/kubernetes/autoscaler|vertical-pod-autoscaler-1.8.1|LICENSE vertical-pod-autoscaler/docs vertical-pod-autoscaler/pkg/recommender
karpenter|https://github.com/kubernetes-sigs/karpenter|v1.15.2|LICENSE pkg/controllers/disruption pkg/controllers/provisioning pkg/controllers/nodeclaim pkg/cloudprovider pkg/apis
etcd-website|https://github.com/etcd-io/website|61bbfdf6a9df2cccb2de7e8fd33f0f8877ba3ae1|LICENSE content/en/docs/v3.7
perf-tests|https://github.com/kubernetes/perf-tests|b853d62e6d1fb6c77506faf3d1e041ff25a6bed7|LICENSE clusterloader2
community|https://github.com/kubernetes/community|a049723a0d247dbb5cdc461d92bc929eb0380f01|LICENSE sig-scalability
EOF
)

want=("$@")
selected() {
  [[ ${#want[@]} -eq 0 ]] && return 0
  local n; for n in "${want[@]}"; do [[ "$n" == "$1" ]] && return 0; done
  return 1
}

fetch_one() {
  local name="$1" url="$2" ref="$3" paths="$4"
  local dir="$DEST/$name"
  local path
  local patterns=()
  echo "==> $name @ $ref"
  if [[ ! -d "$dir/.git" ]]; then
    git init -q "$dir" || return
    git -C "$dir" remote add origin "$url" || return
  fi
  for path in $paths; do patterns+=("/$path"); done
  git -C "$dir" sparse-checkout set --no-cone -- "${patterns[@]}" || return
  # Commits and tags can both be fetched directly at depth 1 from GitHub.
  git -C "$dir" fetch -q --depth 1 --filter=blob:none origin "$ref" || return
  git -C "$dir" -c advice.detachedHead=false checkout -q --force FETCH_HEAD || return
  git -C "$dir" log -1 --format='    commit %H'
}

failed=()
while IFS='|' read -r name url ref paths; do
  [[ -z "$name" ]] && continue
  selected "$name" || continue
  if ! fetch_one "$name" "$url" "$ref" "$paths"; then
    echo "!! failed: $name (document the limitation in SOURCES.md)" >&2
    failed+=("$name")
  fi
done <<<"$MANIFEST"

if [[ ${#failed[@]} -gt 0 ]]; then
  echo "Failed sources: ${failed[*]}" >&2
  exit 1
fi
echo "All requested sources fetched into $DEST"
