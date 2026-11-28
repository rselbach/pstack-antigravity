# Changes

## 0.1.0 - Hard fork for Antigravity

- Hard-forked from `michael-denyer/pstack-claude` (a multi-runtime port of Lauren Tan's `cursor/plugins/pstack`) into `rselbach/pstack-antigravity`.
- Removed non-Antigravity runtime bundles, tool mappings, hooks, and tests (Claude Code, Codex, Pi, GitHub Copilot, Muse, MiniMax Code, OMP, Kimi Code CLI, Grok Build, DeepSeek Harness, and OpenCode 2).
- Removed upstream sync machinery (`tools/sync.mjs`, `tools/forks.json`, `tools/upstream.json`, `tools/substitutions.json`).
- Kept the Antigravity plugin `name` as `pstack`, updated repository metadata and documentation for `pstack-antigravity`, and preserved full MIT attribution in `LICENSE` and `NOTICE.md`.
