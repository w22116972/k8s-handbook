# AGENTS.md — k8s-handbook

Instructions for AI coding agents (Claude Code, Codex, Cursor, …) working in this repository.
The original generation brief is `init.md` (read it for full scope; this file is the operating summary).

## Project Mission

- Interview-oriented **Kubernetes internals** handbook (八股文 style, but mechanism- and causality-driven, not memorization).
- Audience: experienced Cloud/DevOps/SRE engineers (EKS, Karpenter, HPA, ArgoCD, Terraform, Prometheus). **Never write beginner tutorials.**
- Timeframe: 8-week interview preparation; each section must be readable in a 5–15 minute mobile session.
- Priorities: technical accuracy > quantity; learning effectiveness > frontend complexity; diagrams + explanation > prose volume.

## Pinned Versions (keep consistent)

- Kubernetes **v1.37** (source tag `v1.37.3`, docs from `kubernetes/website` main @ v1.37). Details in `SOURCES.md`.
- When behavior differs across versions, say so explicitly ("since v1.xx", "beta in v1.xx", "removed in v1.xx").
- Do not mix docs and source code from incompatible versions.

## Content Rules

- Verify claims against upstream sources in `sources/` (run `scripts/fetch-sources.sh` if missing). Hierarchy: k8s docs → k8s source → KEPs → component docs → Kubernetes The Hard Way → CNCF docs → reputable blogs/incident reports.
- Explain **mechanism and why**, component interactions, state ownership, and failure modes — not feature lists.
- Distinguish **API guarantees** from **implementation details**, and **version-specific** behavior from general principles.
- Mark simplified educational models explicitly (`:::caution[簡化模型]`).
- Never fabricate company-specific interview questions or evidence. JD relevance may be noted; questions are never labeled as real Apple/NVIDIA/TSMC questions.
- Never invent implementation details when source evidence is insufficient — write "未驗證 / unverified" and record it in README → Implementation Status.
- No duplication across chapters: cross-link (`/chapters/05-controllers/#shared-informer`) instead of re-explaining.
- Exclude: installation walkthroughs, kubectl basics, YAML basics, hello-world, field references.
- Simulated logs/metrics/events must be labeled **模擬 (simulated)**.

## Language & Style

- Primary language: **Traditional Chinese (zh-TW)**; keep English technical terms as-is (Control Plane, Shared Informer, ResourceVersion, Network Namespace…). Never awkwardly translate established terms.
- Every interview question: English question + concise English answer (30–90 s spoken) + deeper zh-TW explanation.
- Short paragraphs, headings, comparison tables, annotated diagrams, step lists.

## Chapter Format (all chapters under `src/content/docs/chapters/`)

1. 學習目標 (Learning Objectives) 2. Mental Model 3. Architecture 4. Internal Mechanism 5. Component Interactions 6. Design Trade-offs 7. Failure Modes 8. Troubleshooting 9. Interview Questions 10. Follow-up Questions 11. Common Misconceptions 12. References

Sections 9/10 may be merged into the `<Question>` component (each question carries its own follow-ups).

## Interview Question Format

Use the `Question` component (`src/components/Question.astro`):

- Stable ID: `<chapter-prefix>-<nnn>` e.g. `api-003`, `etcd-010`, `net-007`. **Never renumber or reuse an ID** (bookmarks in LocalStorage depend on it).
- Props: `id`, `level` (`foundation` | `intermediate` | `advanced`), `q` (English question).
- Slots/children in order: `<Fragment slot="answer">` English answer; default slot zh-TW explanation; then `**Visual:**`, `**Follow-ups:**`, `**Common mistakes:**`, `**Sources:**` lists.
- Register every new question in `src/data/questions/<NN-slug>.ts` (id, level, English question) so the Review page can aggregate it.

## Visual Rules

- Diagrams for: architecture, lifecycle, state transitions, packet flow, component communication, consensus, failure propagation.
- Mermaid (rendered client-side by `astro-mermaid`) for flow/sequence/state diagrams; hand-written SVG only when Mermaid cannot express it.
- **Color legend** (defined in `src/styles/custom.css` and Mermaid `classDef`s — reuse, don't invent):
  - Control Plane = blue `cp`; etcd/state = purple `store`; Node/data plane = green `node`; Network = orange `net`; External/user = gray `ext`; Failure = red `fail`.
- Arrows: solid `->>` = synchronous request/response; dashed `-->>` = watch/async notification/reconcile. Label protocol (HTTPS/gRPC/Unix socket) and direction.
- Never draw Scheduler→kubelet or Controller→etcd direct calls. Everything goes through kube-apiserver.
- Every major diagram must be followed by a textual explanation (accessibility + search). Keep diagrams ≤ ~8 participants for mobile readability; split otherwise.

## Development Rules

- Stack: Astro + Starlight, Markdown/MDX, TypeScript, Mermaid, Pagefind (built into Starlight). Statically generated; deployed to GitHub Pages under base path `/k8s-handbook`.
- No backend, database, auth, runtime external APIs, analytics, or third-party runtime scripts.
- Prefer Starlight built-ins (Tabs, Aside, Steps, Badge, Card) over custom components. Interactive components live in `src/components/` as small Astro components with vanilla TS `<script>`; state only in LocalStorage under the `k8sh:` prefix.
- Internal links must include the base path via relative links or the `/k8s-handbook/` prefix — the link checker (`starlight-links-validator`) runs at build time.
- Node: use the version in `.nvmrc` (24).

## Definition of Done (run before claiming a task complete)

```sh
npm run format:check   # prettier
npm run check          # astro check (TypeScript + content schema)
npm run check:mermaid  # parse every Mermaid block (diagrams render client-side, so the build can't catch syntax errors)
npm run build          # astro build + links validator + pagefind
```

All four must pass. Report failures honestly; never claim upstream verification that was not performed.

## Workflow for a New/Revised Chapter

1. Read relevant upstream docs in `sources/website/content/en/docs/…`.
2. Inspect source in `sources/kubernetes/…` (or etcd/containerd/cilium) when implementation behavior matters; cite package/function paths.
3. Identify interview-relevant concepts; skip beginner material.
4. Design diagrams (reuse color legend).
5. Write content in the chapter format.
6. Add failure scenarios + troubleshooting (link to `/troubleshooting/` scenarios).
7. Add `<Question>`s (+ register in `src/data/questions/<NN-slug>.ts`).
8. Technical accuracy review against the misconception list in `init.md` §19.
9. Run Definition of Done; update README → Implementation Status.

## UI / Design

- 遵守 site-design-guide（https://github.com/w22116972/site-design-guide）的 DESIGN.md 與 VISUALIZATION.md，目前採用 v1.0.0。
- 樣式只用 tokens 變數，不寫死色碼。`--k-*` 是對應到共用語意角色的別名（`cp`=control 藍、`store`=state 紫、`node`=node 綠、`net`=network 橘、`ext`=external 灰、`fail`=failure 紅）。Mermaid classDef 用 Material 色：`cp fill:#d2e3fc,stroke:#1a73e8`、`store fill:#f3e5f5,stroke:#8e24aa`、`node fill:#ceead6,stroke:#188038`、`net fill:#fedfc8,stroke:#e8710a`、`ext fill:#e8eaed,stroke:#5f6368`、`fail fill:#fad2cf,stroke:#d93025`，文字色一律 `color:#202124`。
- 圖表工具依 VISUALIZATION.md §1，以學習效果選擇：關係、時序、狀態用 Mermaid；數值用 Chart.js；互動機制用 D3；精確示意圖用手寫 SVG。
- `src/styles/tokens.css` 和 `src/styles/starlight.css` 是從 site-design-guide 複製來的，不要直接修改。

## CI / Deploy

- 單一 workflow `.github/workflows/deploy.yml`：PR 只做驗證；push 到 `main`（或手動 `workflow_dispatch`）驗證後部署到 GitHub Pages。
- Actions 以完整 commit SHA pin（註解標版本），與所有學習網站（interview-prep、k8s-handbook、linux-troubleshooting）使用同一組版本；升級時三站一起改。
- Node 版本在 `.nvmrc`（24）。根目錄的 `*.md` 與 `LICENSE` 變更不會觸發 CI。 Deploy 時 `BASE_PATH=/k8s-handbook`。
- 不要新增第二個會 build 的 workflow（以前 ci.yml + deploy.yml 重複 build 過）。

## Agent instruction files

- `AGENTS.md`（本檔）是給所有 AI agent 的唯一說明來源；`CLAUDE.md` 透過 `@AGENTS.md` 匯入它，只額外放 Claude Code 專用的事項。
- 規則有變時改 `AGENTS.md`，不要把同樣內容複製到 `CLAUDE.md`。
