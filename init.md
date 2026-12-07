# Kubernetes Internals Visual Handbook — Repository Generation Prompt

## 1. Role and Objective

Act as a Principal Kubernetes Infrastructure Engineer, Linux Systems 
Engineer, SRE, technical educator, and technical interviewer.

Create a complete standalone repository named:

`kubernetes-internals-handbook`

Build a visual, interview-oriented Kubernetes learning website that 
helps experienced Cloud Infrastructure and DevOps engineers develop a 
deep understanding of Kubernetes internals, architecture, component 
interactions, failure modes, and troubleshooting methodologies.

The target positions are:

- Apple Site Reliability Engineer / Kubernetes Infrastructure Engineer
- NVIDIA Pre-Production Engineer / Infrastructure SRE
- TSMC Cloud Infrastructure Engineer / Cloud Architect

The learning material should resemble a high-quality Chinese 
technology company interview handbook (八股文), but emphasize 
engineering mechanisms, causal reasoning, architecture trade-offs, and 
troubleshooting instead of memorization.

The website must be usable on both desktop and mobile devices, 
particularly during daily commuting without access to a computer or 
Kubernetes cluster.

## 2. Learner Background

The learner already has professional experience with:

- AWS and Amazon EKS
- Kubernetes production workloads
- Karpenter
- HPA and resource optimization
- ArgoCD
- GitLab CI/CD
- Terraform
- Prometheus and Grafana
- Linux and networking
- Cloud infrastructure security

The learner is preparing for technical interviews within approximately 
eight weeks.

Do not create a beginner Kubernetes tutorial.

The primary knowledge gaps to address are:

- Kubernetes control plane internals
- Self-managed Kubernetes architecture
- Distributed systems mechanisms
- Linux and container runtime internals
- Kubernetes networking and storage internals
- Cluster-level troubleshooting
- Cluster lifecycle and reliability
- Kubernetes scalability engineering

## 3. Repository Initialization

Inspect the current working directory before making changes.

Initialize the repository with a simple architecture similar to:

```text
kubernetes-internals-handbook/
├── CLAUDE.md
├── README.md
├── LICENSE
├── SOURCES.md
├── package.json
├── astro.config.mjs
├── .gitignore
├── sources/
├── scripts/
│   └── fetch-sources.sh
├── src/
│   ├── content/docs/
│   ├── components/
│   ├── assets/
│   └── styles/
└── .github/
    └── workflows/
        ├── ci.yml
        └── deploy.yml
```

This structure is a guideline, not a requirement to introduce 
unnecessary directories.

Do not create a separate frontend application, backend service, 
database, API server, or authentication system.

Keep the repository easy to understand, maintain, and extend using 
Claude Code.

## 4. CLAUDE.md

Create `CLAUDE.md` before generating the learning content.

This file must serve as the persistent project instruction document 
for future Claude Code sessions.

It must define:

### Project Mission

- Interview-oriented Kubernetes internals education.
- Visual-first technical explanations.
- Experienced infrastructure engineers as the target audience.
- Eight-week interview preparation timeframe.
- Technical accuracy over quantity.
- Learning effectiveness over frontend complexity.

### Content Rules

- Verify technical claims against authoritative upstream sources.
- Explain mechanisms rather than merely describing features.
- Explain why a component behaves in a particular way.
- Explain component interactions and dependencies.
- Include failure modes and troubleshooting approaches.
- Distinguish implementation details from Kubernetes API guarantees.
- Distinguish version-specific behavior from general principles.
- Avoid unnecessary installation and beginner tutorials.
- Never fabricate company-specific interview questions.
- Avoid repetitive explanations across chapters.
- Use cross-references instead of duplicating content.

### Visual Rules

- Prefer diagrams for architecture, lifecycle, state transitions, 
packet flow, and component communication.
- Use consistent visual terminology and component colors.
- Label communication direction, protocols, and ownership boundaries.
- Distinguish synchronous API requests from asynchronous watch and 
reconciliation behavior.
- Ensure diagrams remain readable on mobile devices.
- Never sacrifice technical accuracy for visual simplicity.

### Development Rules

- Use Astro and Starlight.
- Prefer Markdown and MDX over custom frontend code.
- Build interactive components only where they improve conceptual 
understanding.
- No backend or runtime external API dependencies.
- Use reusable visual components.
- Maintain source attribution.
- Run formatting, type checking, build validation, and link checking 
before considering a task complete.

### Workflow Rules

For each new chapter:

1. Inspect relevant upstream documentation.
2. Inspect source code when implementation behavior requires 
verification.
3. Identify the interview-relevant concepts.
4. Design visual explanations.
5. Write the technical content.
6. Add failure scenarios.
7. Add interview questions and follow-up questions.
8. Review technical accuracy.
9. Validate the website build.

Keep `CLAUDE.md` concise, actionable, and maintainable. Do not turn it 
into another learning handbook.

## 5. Upstream Knowledge Sources

Use locally cloned upstream repositories as primary knowledge sources.

### Required Sources

Clone:

- https://github.com/kubernetes/website
- https://github.com/kelseyhightower/kubernetes-the-hard-way

### Additional Technical Sources

Retrieve relevant material from:

- https://github.com/kubernetes/kubernetes
- https://github.com/kubernetes/enhancements
- https://github.com/etcd-io/etcd
- https://github.com/cilium/cilium
- https://github.com/containerd/containerd
- https://github.com/kubernetes/client-go
- https://github.com/kubernetes-sigs/controller-runtime

Do not clone every large repository unnecessarily.

Use shallow clones, sparse checkout, pinned commits, or targeted 
source retrieval where appropriate.

Prefer a consistent, currently supported Kubernetes minor version. 
Record the selected version and commit references.

Store local upstream repositories inside:

`sources/`

Exclude cloned upstream repositories from Git using `.gitignore`.

Create `scripts/fetch-sources.sh` to reproducibly retrieve required 
source repositories.

Maintain `SOURCES.md` containing:

- Repository name
- Repository URL
- Selected branch, tag, or commit
- Relevant Kubernetes version
- License
- Purpose
- Access or retrieval date

Do not blindly combine documentation and source code from incompatible 
Kubernetes versions.

If an upstream source is unavailable, explicitly document the 
limitation.

## 6. Source Research Strategy

Do not attempt to summarize the entire Kubernetes documentation 
website.

Research each topic independently.

Use the following source hierarchy:

1. Kubernetes official documentation
2. Kubernetes source code
3. Kubernetes Enhancement Proposals (KEPs)
4. Official component documentation
5. Kubernetes The Hard Way
6. CNCF project documentation
7. Reputable engineering blogs and technical incident reports

Use Kubernetes The Hard Way primarily to understand:

- Component dependencies
- Control plane bootstrap
- Certificates and trust relationships
- Authentication and authorization
- API Server configuration
- etcd connectivity
- kubelet configuration
- Network initialization

Extract architectural knowledge rather than reproducing installation 
instructions.

When referencing Kubernetes source code, identify relevant packages, 
functions, interfaces, or implementation paths.

Do not require the learner to read large source code files unless they 
are necessary to understand a specific mechanism.

## 7. Interview-oriented Content Filtering

Exclude or substantially reduce:

- Minikube installation
- Hello World tutorials
- Basic kubectl usage
- Basic YAML syntax
- Basic Deployment creation
- Kubernetes Dashboard installation
- Helm installation tutorials
- Language client getting-started guides
- Cloud provider account setup
- Step-by-step installation commands
- Beginner application deployment tutorials
- Repetitive API field reference material

Preserve and explain:

- Why kubeadm performs particular bootstrap operations
- How certificates establish trust
- How components discover and communicate with each other
- How Kubernetes maintains desired state
- How scheduling decisions are made
- How container networking works
- How cluster failures propagate
- How cluster recovery works
- How distributed systems principles apply to Kubernetes

Installation procedures should only appear when they explain an 
important architectural mechanism or failure mode.

This is a conceptual learning website, not a hands-on infrastructure 
lab.

## 8. Website Technology

Use:

- Astro
- Starlight
- Markdown / MDX
- TypeScript
- Mermaid
- SVG diagrams
- Lightweight client-side interactive components
- Pagefind or Starlight's supported search integration
- Browser LocalStorage
- GitHub Pages

The website must be statically generated.

Requirements:

- Responsive layout
- Mobile-first reading experience
- Light and dark mode
- Fast navigation
- Full-text search
- Table of contents
- Previous and next chapter navigation
- Stable anchor links
- Collapsible interview answers
- Reading progress
- Question bookmarks
- Review status stored locally
- Accessible diagrams
- No mandatory external runtime services

Prefer built-in Starlight functionality over custom implementations.

Do not spend excessive time creating decorative animations, landing 
pages, complex dashboards, or unnecessary UI features.

## 9. Learning Curriculum

Organize the handbook into the following chapters.

### Chapter 01 — Kubernetes Architecture

Cover:

- Declarative infrastructure
- Desired state versus observed state
- Control plane versus data plane
- Kubernetes component responsibilities
- Component communication
- API-driven architecture
- Kubernetes object lifecycle
- What happens after kubectl apply
- Failure domains
- Self-managed Kubernetes versus managed Kubernetes

### Chapter 02 — API Server Internals

Cover:

- API request lifecycle
- Authentication
- Authorization
- Admission controllers
- Mutating and validating webhooks
- API object validation
- Storage and API versions
- List and Watch semantics
- ResourceVersion
- Optimistic concurrency
- Watch cache
- API Priority and Fairness
- API throttling
- API aggregation
- CRDs
- Server-side apply
- API Server failure scenarios

### Chapter 03 — etcd and Distributed Systems

Cover:

- Raft consensus
- Leader election
- Quorum
- Log replication
- Linearizable reads
- Serializable reads
- MVCC
- Revisions
- Transactions
- Compaction
- Defragmentation
- WAL
- Snapshots
- Disk fsync latency
- Network partitions
- Quorum loss
- Backup and restore
- Failure recovery

Explain how these mechanisms affect Kubernetes behavior.

### Chapter 04 — Scheduler Internals

Cover:

- Scheduling queues
- Scheduling cycles
- Binding cycles
- Scheduler Framework
- Scheduling plugins
- Filter
- Score
- Reserve
- Permit
- Bind
- Resource requests
- Node affinity
- Pod affinity and anti-affinity
- Taints and tolerations
- Topology spread constraints
- Preemption
- PVC topology
- Scheduling bottlenecks
- Pending Pod troubleshooting

### Chapter 05 — Controllers and Operators

Cover:

- Control loops
- Reconciliation
- Event-driven architecture
- List and Watch
- Shared Informers
- Local caches
- Work queues
- Rate-limited queues
- Idempotency
- Eventual consistency
- Owner references
- Garbage collection
- Finalizers
- Status conditions
- ObservedGeneration
- Leader election
- Deployment Controller
- ReplicaSet Controller
- Node Controller
- StatefulSet Controller
- Custom Controllers
- Kubernetes Operator pattern
- Controller-runtime architecture

Pay special attention to this chapter because the learner is 
developing a Kubernetes Reliability Operator in a separate 
professional project.

### Chapter 06 — kubelet Internals

Cover:

- Pod synchronization
- Pod lifecycle
- CRI
- PLEG and version-dependent alternatives
- Pod sandbox
- Static Pods
- Node registration
- Node status
- Node leases
- Container restart behavior
- Readiness, liveness, and startup probes
- Eviction manager
- Resource pressure
- Image garbage collection
- Volume management
- Node NotReady troubleshooting

### Chapter 07 — Linux and Container Runtime

Cover:

- Linux processes and threads
- Namespaces
- cgroups v2
- CPU scheduling
- CPU throttling
- Memory accounting
- OOM killer
- Linux capabilities
- Seccomp
- Container isolation
- OCI
- CRI
- containerd
- containerd shim
- runc
- Container creation lifecycle
- OverlayFS
- Container image layers
- Runtime failure scenarios

Connect Linux mechanisms directly to Kubernetes behavior.

### Chapter 08 — Kubernetes Networking

Cover:

- Linux network namespaces
- veth pairs
- Linux bridges
- Routing tables
- CNI architecture
- CNI invocation lifecycle
- IPAM
- Same-node Pod communication
- Cross-node Pod communication
- Overlay networking
- VXLAN
- Native routing
- NetworkPolicy
- MTU
- Packet fragmentation
- Source and destination NAT
- Connection tracking
- CNI failures

### Chapter 09 — Kubernetes Service Networking

Cover:

- ClusterIP
- NodePort
- LoadBalancer
- Headless Services
- EndpointSlices
- kube-proxy
- iptables
- IPVS and its version-specific lifecycle
- nftables where supported
- Service load balancing
- DNAT and SNAT
- Conntrack
- ExternalTrafficPolicy
- InternalTrafficPolicy
- CoreDNS
- Kubernetes DNS resolution
- Ingress
- Gateway API
- Service connectivity troubleshooting

### Chapter 10 — Cilium and eBPF

Cover:

- eBPF execution model
- Kernel hooks
- BPF verifier
- BPF maps
- TC
- XDP
- Socket-level hooks
- Cilium architecture
- Cilium Agent
- Cilium Operator
- eBPF-based Service load balancing
- kube-proxy replacement
- Identity-based network policies
- Hubble
- Packet drop investigation
- Traditional networking versus eBPF networking
- Cilium Cluster Mesh fundamentals

Avoid turning this chapter into a Cilium installation tutorial.

### Chapter 11 — Kubernetes Storage Internals

Cover:

- PersistentVolume
- PersistentVolumeClaim
- StorageClass
- CSI architecture
- Dynamic provisioning
- External provisioner
- External attacher
- ControllerPublishVolume
- NodeStageVolume
- NodePublishVolume
- Volume topology
- WaitForFirstConsumer
- Access modes
- StatefulSet storage behavior
- Volume attachment failures
- Mount failures
- Storage latency troubleshooting

### Chapter 12 — Resource Management and Autoscaling

Cover:

- CPU and memory requests
- Resource limits
- Kubernetes QoS classes
- CPU throttling
- OOMKilled
- Node allocatable resources
- ResourceQuota
- LimitRange
- HPA control algorithm
- Utilization versus AverageValue
- HPA stabilization
- VPA
- Cluster Autoscaler
- Karpenter
- Node consolidation
- PodDisruptionBudget
- Capacity planning
- Resource fragmentation
- Scheduling and autoscaling interactions

### Chapter 13 — Cluster Reliability and Lifecycle

Cover:

- Highly available control planes
- Stacked versus external etcd
- API Server load balancing
- Failure domains
- Control plane failover
- Node failure detection
- Node eviction
- Graceful node shutdown
- Cluster bootstrap
- Certificate rotation
- Kubernetes upgrades
- Version skew
- Cluster validation
- Disaster recovery
- Cluster backup and restore
- Multi-cluster management
- Managed versus self-managed operational responsibilities

### Chapter 14 — Kubernetes Scalability and Performance

Cover:

- Large-cluster bottlenecks
- Kubernetes API pressure
- Watch and List overhead
- API Server memory consumption
- etcd database growth
- etcd disk latency
- Scheduler throughput
- Controller work queue saturation
- Admission webhook latency
- Node heartbeat and Lease traffic
- Large-scale workload rollouts
- Resource churn
- Kubemark
- ClusterLoader2
- Scalability metrics
- Capacity planning methodology

Clearly distinguish simulated control plane scalability from real data 
plane performance.

### Chapter 15 — Specialized Infrastructure

Cover:

- Bare-metal provisioning architecture
- PXE and iPXE
- BMC
- IPMI
- Redfish
- Hardware lifecycle management
- Nested virtualization
- KVM and QEMU
- Metal3 and Ironic fundamentals
- GPU infrastructure
- NVIDIA GPU Operator
- NVIDIA Device Plugin
- GPU resource discovery
- NVIDIA Container Toolkit
- GPU workload scheduling
- DCGM monitoring
- NUMA and topology awareness
- RDMA and InfiniBand fundamentals

Keep this chapter focused on infrastructure architecture and 
interview-relevant principles.

### Chapter 16 — Troubleshooting and Incident Response

Create a dedicated chapter covering realistic Kubernetes incidents.

Explain systematic investigation across:

- Application
- Kubernetes workload
- Control plane
- Container runtime
- Operating system
- Networking
- Storage
- Underlying infrastructure

Focus on evidence-driven troubleshooting rather than memorizing 
kubectl commands.

## 10. Visual Learning Requirements

Visual explanations are a primary requirement, not optional 
decorations.

Use diagrams whenever the topic involves:

- Multiple interacting components
- Request flows
- State transitions
- Event propagation
- Packet traversal
- Scheduling decisions
- Distributed consensus
- Failure propagation
- Resource ownership
- Recovery processes

Every major diagram must include a textual explanation and accessible 
labels.

### Required Architecture Diagrams

Include:

- Complete Kubernetes component architecture
- Kubernetes API request lifecycle
- kubectl apply to running container lifecycle
- Deployment to ReplicaSet to Pod ownership
- Informer and reconciliation architecture
- Scheduler Framework
- kubelet to CRI to container runtime
- Pod sandbox creation
- Kubernetes certificate trust relationships
- CSI provisioning and volume attachment
- HA control plane architecture
- GPU Operator component architecture
- Bare-metal provisioning lifecycle

### Required Sequence Diagrams

Include:

- Creating a Deployment
- Scheduling a Pod
- Starting a container
- Creating a Service
- Provisioning a PVC
- Updating an object through the API Server
- Controller reconciliation
- Node failure detection
- Pod eviction
- etcd leader election
- HPA scaling
- Cluster upgrade

Show actual communication boundaries.

For example, the Scheduler does not directly instruct kubelet to start 
a Pod. It updates Kubernetes state through the API Server, and kubelet 
observes the assigned Pod.

Avoid diagrams that incorrectly portray Kubernetes as a synchronous 
chain of function calls.

### Required Packet Flow Diagrams

Include:

- Same-node Pod-to-Pod
- Cross-node Pod-to-Pod
- Pod-to-ClusterIP
- Pod-to-external endpoint
- External-to-NodePort
- Ingress-to-Pod
- CoreDNS lookup
- kube-proxy iptables datapath
- kube-proxy IPVS datapath where relevant
- Cilium eBPF datapath
- VXLAN encapsulation
- Native routing
- NetworkPolicy enforcement

Identify where routing, encapsulation, NAT, connection tracking, and 
policy enforcement occur.

Document implementation-dependent behavior.

### Required State and Decision Diagrams

Include:

- Pod lifecycle
- Container lifecycle
- Node condition transitions
- Scheduler decision flow
- Controller reconciliation state
- PVC provisioning lifecycle
- API request admission flow
- Troubleshooting decision trees

## 11. Interactive Learning Components

Implement a small collection of reusable interactive components.

Do not create dozens of unrelated custom widgets.

### Component A — Control Plane Failure Simulator

Allow the learner to select failures involving:

- API Server
- etcd
- Scheduler
- Controller Manager
- kubelet
- container runtime
- CoreDNS
- CNI

Display:

- Affected components
- Existing workload behavior
- New workload behavior
- API availability
- Scheduling availability
- Reconciliation behavior
- Expected symptoms
- Diagnostic approach
- Recovery considerations

Distinguish a single replica failure from complete component 
unavailability.

### Component B — Pod Lifecycle Explorer

Provide step-by-step navigation through:

- API submission
- Object persistence
- Controller reconciliation
- Scheduling
- kubelet observation
- Sandbox creation
- CNI configuration
- Image pulling
- Container startup
- Readiness

Allow learners to inspect each component's responsibilities and 
potential failure modes.

### Component C — Networking Packet Flow Explorer

Allow switching between:

- Same-node networking
- Cross-node networking
- ClusterIP
- NodePort
- Ingress
- Traditional kube-proxy
- Cilium eBPF

Highlight packet traversal one step at a time.

Display the relevant network namespace, interface, routing decision, 
NAT operation, policy enforcement point, and diagnostic tool.

### Component D — etcd Quorum Simulator

Support configurable cluster sizes such as:

- 3 members
- 5 members
- 7 members

Allow individual members to become unavailable and simulate network 
partitions.

Explain:

- Majority quorum
- Leader availability
- Write availability
- Linearizable read availability
- Split-brain prevention
- Recovery considerations

Clearly distinguish this educational simulation from an actual Raft 
implementation.

### Component E — Scheduling Decision Explorer

Allow learners to configure:

- Node resources
- Pod resource requests
- Taints and tolerations
- Affinity
- Topology constraints
- Node availability

Explain why nodes are filtered, scored, or rejected.

Do not present simplified scoring as an exact reproduction of the real 
Scheduler.

### Component F — Troubleshooting Decision Tree

Present symptoms such as:

- Pod Pending
- CrashLoopBackOff
- Node NotReady
- DNS failure
- Service unavailable
- PVC Pending
- API Server latency
- GPU unavailable

Allow learners to choose investigation steps and reveal how each 
observation narrows the possible root causes.

Use explicit simulated evidence and explain incorrect investigation 
assumptions.

## 12. Standard Chapter Format

Each chapter should use a consistent learning structure.

### 1. Learning Objectives

Briefly explain why this topic matters for infrastructure engineering 
interviews.

### 2. Mental Model

Provide an intuitive explanation of the component or mechanism before 
introducing implementation details.

### 3. Architecture

Include relevant diagrams.

### 4. Internal Mechanism

Explain the actual operation step by step.

### 5. Component Interactions

Explain dependencies, communication paths, state ownership, and 
failure boundaries.

### 6. Design Trade-offs

Explain why Kubernetes uses the mechanism and what limitations it 
introduces.

### 7. Failure Modes

Explain what happens when relevant components fail, become slow, or 
return inconsistent results.

### 8. Troubleshooting

Explain investigation order, expected evidence, relevant commands, and 
recovery considerations.

### 9. Interview Questions

Include foundational and advanced questions.

### 10. Follow-up Questions

Provide realistic interviewer follow-ups that test deeper 
understanding.

### 11. Common Misconceptions

Identify technically incorrect but commonly repeated explanations.

### 12. References

Link to official documentation, source code, KEPs, and other 
authoritative sources.

## 13. Interview Question Requirements

Generate approximately 120–180 high-value Kubernetes interview 
questions across the handbook.

Treat this as a coverage target, not a mandatory quota.

Prefer fewer technically meaningful questions over repetitive 
questions.

Use three difficulty levels:

- Foundation
- Intermediate
- Advanced

Questions should cover:

- How does this work?
- Why was it designed this way?
- What happens if this component fails?
- How would you investigate this incident?
- What evidence would confirm your hypothesis?
- What are the scalability limitations?
- How would you recover safely?
- What architectural alternatives exist?
- What are the engineering trade-offs?

Example questions:

- What happens internally after executing kubectl apply?
- Why does Kubernetes use a reconciliation model?
- How does an Informer avoid continuously polling the API Server?
- What happens when etcd loses quorum?
- Why can running Pods survive a control plane outage?
- How does kubelet know which Pods it should run?
- What happens when kubelet and containerd lose communication?
- How does a packet reach a Pod through a ClusterIP Service?
- How does Cilium replace kube-proxy?
- Why can a Pod remain Pending even when a node appears to have 
sufficient resources?
- How can a slow admission webhook affect cluster availability?
- How would you diagnose increasing API Server latency?
- How does Kubernetes recover workloads after a node failure?

Every question should include:

- Stable question ID
- Difficulty
- Question in English
- Concise English interview answer
- Detailed explanation in Traditional Chinese
- Relevant visual reference
- Follow-up questions
- Common mistakes
- Source references

Use collapsible sections so the learner can attempt an answer before 
revealing the explanation.

Do not label generated questions as real Apple, NVIDIA, or TSMC 
interview questions.

Verified company-specific interview questions belong in a separate 
interview preparation repository.

This handbook may identify JD relevance, but it must not fabricate 
interview evidence.

## 14. Troubleshooting Scenario Requirements

Create approximately 40 conceptual troubleshooting scenarios.

Reuse the relevant technical explanations and diagrams from other 
chapters.

Do not reproduce the infrastructure provisioning or fault injection 
scripts from a separate hands-on lab repository.

Cover:

### Control Plane

- API Server unavailable
- API Server latency
- etcd quorum loss
- etcd disk latency
- Scheduler unavailable
- Controller Manager unavailable
- Certificate expiration
- Admission webhook timeout

### Linux and Runtime

- kubelet unavailable
- containerd unavailable
- CPU throttling
- Memory pressure
- OOMKilled
- Disk pressure
- File descriptor exhaustion

### Networking

- Cross-node connectivity failure
- Service connectivity failure
- CoreDNS failure
- CNI failure
- IP address exhaustion
- MTU mismatch
- Conntrack saturation
- NetworkPolicy blocking traffic
- Ingress 502/504
- Cilium datapath failure

### Scheduling and Capacity

- Pod Pending
- Insufficient resources
- Affinity conflicts
- Taints and tolerations
- Topology constraints
- HPA unexpected behavior

### Storage

- PVC Pending
- Volume attachment failure
- Volume mount failure
- Storage I/O latency

### Lifecycle and Infrastructure

- Node failure
- Control plane failover
- Failed cluster upgrade
- PDB blocking node drain
- GPU resource unavailable

For each scenario include:

- Initial incident symptoms
- Relevant architecture
- Simulated logs, metrics, or events
- Initial investigation strategy
- Possible hypotheses
- Evidence required to distinguish hypotheses
- Root cause
- Mitigation
- Recovery validation
- Preventive measures
- Interview-style follow-up questions

Label all synthetic diagnostic evidence as simulated.

Prioritize troubleshooting reasoning over command memorization.

Allow the learner to reveal symptoms, hints, evidence, and solutions 
progressively.

## 15. Language and Writing Style

Use Traditional Chinese as the primary explanatory language.

Preserve English technical terminology throughout the website.

For example:

- Control Plane
- Reconciliation Loop
- Shared Informer
- Work Queue
- ResourceVersion
- Network Namespace
- Container Runtime
- Scheduler Framework

Do not translate established technical terminology into awkward or 
unfamiliar Chinese terms.

All interview questions must be available in English.

Provide concise English answers suitable for a 30–90 second spoken 
interview response.

Provide deeper Traditional Chinese explanations for understanding 
mechanisms and follow-up questions.

Use:

- Short paragraphs
- Clear headings
- Comparison tables
- Annotated diagrams
- Step-by-step explanations
- Concrete examples

Avoid excessive academic language, unnecessary repetition, and overly 
long introductory explanations.

The learner should be able to study individual concepts during a 5–15 
minute commuting session.

## 16. Learning Roadmap and Navigation

Create a homepage that functions as a learning dashboard rather than a 
marketing landing page.

Include:

- Recommended learning order
- Estimated reading time
- Chapter difficulty
- Interview relevance
- Links to core chapters
- Links to troubleshooting scenarios
- Links to interactive simulations
- Progress indicators

Provide an eight-week learning path:

- Week 1: Architecture, API Server, etcd
- Week 2: Scheduler, Controllers, Operators
- Week 3: kubelet, Linux, container runtime
- Week 4: Traditional Kubernetes networking
- Week 5: Service networking, Cilium, eBPF
- Week 6: Storage, resource management, cluster lifecycle
- Week 7: Scalability, GPU, bare-metal, multi-cluster
- Week 8: Troubleshooting, interview questions, review

The roadmap should remain lightweight.

Do not create 40 separate daily lesson pages.

Use direct links to existing chapters, sections, and question IDs.

The handbook should complement the learner's separate interview 
question bank rather than duplicate its entire commuting schedule.

## 17. Reading and Review Features

Implement lightweight features using LocalStorage:

- Mark a chapter as completed
- Mark a question as understood
- Mark a question for review
- Bookmark difficult concepts
- Filter bookmarked questions
- Reset learning progress

If practical, provide a simple review page that aggregates bookmarked 
or unfinished questions.

Do not implement:

- User authentication
- Cloud synchronization
- Database storage
- Complex spaced-repetition algorithms
- Social features
- AI chatbots
- Runtime LLM integration

Learning content is the primary deliverable.

## 18. Source Attribution and Licensing

The repository may eventually be made publicly available.

Do not blindly copy upstream documentation.

Prefer original explanations and original diagrams grounded in 
upstream sources.

For adapted material:

- Preserve required attribution.
- Identify the original source.
- Record relevant modifications.
- Respect the original license.
- Preserve applicable copyright notices.

Check the actual license of each upstream repository.

Do not assume all Kubernetes-related projects share the same license.

Ensure the repository's own license does not conflict with upstream 
material.

Never include company-specific private infrastructure details, 
credentials, internal code, or proprietary documents.

## 19. Technical Accuracy Review

Perform a technical review of every major chapter.

Pay particular attention to common Kubernetes misconceptions:

- Scheduler directly calling kubelet
- Controllers directly modifying etcd
- Watch events behaving like guaranteed exactly-once delivery
- Resource requests acting as CPU usage limits
- CPU limits directly causing OOMKilled
- PDB preventing all types of Pod disruption
- API Server outage immediately stopping existing containers
- All Kubernetes networking implementations following identical packet 
paths
- Service IPs being ordinary addresses assigned to interfaces
- etcd compaction and defragmentation being identical
- Serializable and linearizable reads being interchangeable
- A single failed etcd member always making the cluster unavailable
- Cilium entirely eliminating every form of connection tracking
- GPU Operator being responsible for all GPU scheduling decisions

Verify version-dependent behavior.

Explicitly identify simplified educational models.

Never invent implementation details when source evidence is 
insufficient.

## 20. Engineering Quality and Deployment

Create GitHub Actions workflows for:

- Dependency installation
- Formatting checks
- Type checking
- Astro build
- Markdown and MDX validation
- Internal link validation
- Static asset validation
- GitHub Pages deployment

Test:

- Desktop layout
- Mobile layout
- Navigation
- Search
- Diagram rendering
- Interactive components
- Collapsible interview answers
- LocalStorage progress
- Dark mode
- Broken links
- Base path compatibility with GitHub Pages

The generated website must work without a backend.

Avoid loading third-party scripts unnecessarily.

Prefer build-time diagram rendering where practical.

## 21. Implementation Priorities

### P0 — Essential

- CLAUDE.md
- Repository initialization
- Source retrieval scripts
- Astro and Starlight website
- Kubernetes architecture
- API Server
- etcd
- Scheduler
- Controllers
- kubelet
- Container runtime
- Networking
- Service networking
- Core diagrams
- Interview questions
- Troubleshooting scenarios
- Mobile usability

### P1 — Important

- Cilium and eBPF
- Storage
- Resource management
- Cluster lifecycle
- Control Plane Failure Simulator
- Networking Packet Flow Explorer
- etcd Quorum Simulator
- Pod Lifecycle Explorer
- Progress tracking
- GitHub Pages deployment

### P2 — Advanced

- Scalability
- GPU infrastructure
- Bare-metal provisioning
- Multi-cluster architecture
- Scheduling Decision Explorer
- Additional interactive troubleshooting components

Complete the essential learning content before investing significant 
time in advanced frontend features.

## 22. Execution Instructions

Do not merely produce a project plan or directory tree.

Generate the actual repository.

Follow this implementation order:

1. Inspect the working directory.
2. Create CLAUDE.md.
3. Initialize the website framework.
4. Retrieve and document upstream sources.
5. Establish the content structure and reusable visual conventions.
6. Implement the essential learning chapters.
7. Generate accurate diagrams.
8. Implement interview questions.
9. Implement troubleshooting scenarios.
10. Implement reusable interactive learning components.
11. Add advanced chapters.
12. Configure CI and GitHub Pages deployment.
13. Run available tests and build validation.
14. Review technical accuracy and source attribution.
15. Update README with development and deployment instructions.

Do not deploy externally without explicit authorization.

Do not claim that content has been verified against upstream sources 
unless the verification was actually performed.

If the full project cannot be completed in the current execution 
context, prioritize complete P0 chapters rather than generating 
numerous shallow or empty placeholder pages.

Maintain a concise implementation status section in README 
identifying:

- Completed content
- Verified content
- Remaining chapters
- Known technical limitations
- Missing sources
- Unverified assumptions

The final result should be a technically accurate, visually intuitive, 
interview-focused Kubernetes internals handbook that an experienced 
infrastructure engineer can use as a primary learning resource instead 
of reading the entire Kubernetes documentation website.

The quality of the technical explanations and diagrams is more 
important than the number of pages, questions, interactive components, 
or lines of code.
