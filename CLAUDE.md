# CLAUDE.md — k8s-handbook

@AGENTS.md

## Claude Code specifics

- Homebrew `node` is broken on this machine. Use the local Node 24: `export PATH=~/.local/node24/bin:$PATH` before any `npm`/`node` command.
- Playwright's bundled browsers are unsupported on this macOS; for screenshots use `playwright-core` with `channel: 'chrome'` (system Chrome).
- Run the Definition of Done in AGENTS.md before saying a task is done, and report any failure verbatim.
- Visual changes: build, serve `dist/` under `/k8s-handbook/`, and check light and dark screenshots of an affected page.
