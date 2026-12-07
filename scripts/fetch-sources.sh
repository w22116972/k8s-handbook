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

# name | url | ref (tag, branch or commit) | sparse paths (space separated; "-" = full tree)
MANIFEST=$(cat <<'EOF'
website|https://github.com/kubernetes/website|ee8a16e892f40c5da58832f70c85c5cc31f852ca|content/en/docs LICENSE README.md
kubernetes-the-hard-way|https://github.com/kelseyhightower/kubernetes-the-hard-way|52eb26dad1a3e9e8083a899bc854421eb4842a73|-
kubernetes|https://github.com/kubernetes/kubernetes|v1.37.3|LICENSE pkg/features cmd/kube-controller-manager/app/options cmd/kube-proxy pkg/scheduler pkg/kubelet pkg/controller pkg/proxy pkg/kubeapiserver cmd/kubeadm/app/phases cmd/kubeadm/app/constants staging/src/k8s.io/apiserver/pkg staging/src/k8s.io/client-go/tools staging/src/k8s.io/client-go/util/workqueue staging/src/k8s.io/kube-scheduler staging/src/k8s.io/kubelet/config staging/src/k8s.io/kube-proxy/config staging/src/k8s.io/controller-manager build/dependencies.yaml
enhancements|https://github.com/kubernetes/enhancements|a08f18b475dbb440bbd38ff85f6be89a273fbfe1|LICENSE keps/sig-api-machinery keps/sig-scheduling keps/sig-node keps/sig-network keps/sig-storage keps/sig-autoscaling keps/sig-cluster-lifecycle keps/sig-scalability
etcd|https://github.com/etcd-io/etcd|v3.7.4|LICENSE Documentation server/etcdserver server/storage/mvcc server/storage/wal server/storage/backend
cilium|https://github.com/cilium/cilium|v1.20.5|LICENSE Documentation/network Documentation/overview Documentation/security Documentation/observability bpf/lib bpf/bpf_lxc.c bpf/bpf_host.c
containerd|https://github.com/containerd/containerd|v2.4.3|LICENSE docs core/runtime internal/cri/server
client-go|https://github.com/kubernetes/client-go|v0.37.3|LICENSE tools/cache tools/leaderelection util/workqueue
controller-runtime|https://github.com/kubernetes-sigs/controller-runtime|v0.25.3|LICENSE pkg/reconcile pkg/controller pkg/internal/controller pkg/cache pkg/manager pkg/builder pkg/leaderelection designs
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
  echo "==> $name @ $ref"
  if [[ ! -d "$dir/.git" ]]; then
    git init -q "$dir"
    git -C "$dir" remote add origin "$url"
  fi
  if [[ "$paths" == "-" ]]; then
    git -C "$dir" sparse-checkout disable >/dev/null 2>&1 || true
  else
    git -C "$dir" sparse-checkout set --no-cone $(for p in $paths; do printf '/%s ' "$p"; done)
  fi
  # Commits and tags can both be fetched directly at depth 1 from GitHub.
  git -C "$dir" fetch -q --depth 1 --filter=blob:none origin "$ref"
  git -C "$dir" -c advice.detachedHead=false checkout -q --force FETCH_HEAD
  printf '    commit %s\n' "$(git -C "$dir" rev-parse HEAD)"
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
