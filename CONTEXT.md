# CONTEXT — domain glossary

Names for the concepts this repo's design discussions keep reaching for. Architecture reviews use these terms; if a review needs a concept that isn't here, add it.

- **Build** — the Antigravity (`agy`) plugin build (`plugins/pstack/.antigravity-plugin/plugin.json`, `plugins/pstack/hooks.json`, `plugins/pstack/hooks/session-start.sh`, `plugins/pstack/agents/`, and `plugins/pstack/skills/`). Skills retain Claude-native tool names and resolve Antigravity tool, model, subagent, and transcript equivalents through `plugins/pstack/skills/poteto-mode/references/agy-tools.md`.
- **Agent Skill** — one directory under `plugins/pstack/skills/` with portable `name` and `description` frontmatter.
- **Model policy** — the mapping from roles to model slugs. Defaults live in `plugins/pstack/models.json` and are stamped into each skill's Models section; the user's override sheet (`~/.gemini/config/pstack-models.md`, written by `setup-pstack`) adapts them at runtime to Antigravity's `invoke_subagent` `Model` enum (`inherit`, `flash_lite`, `flash`, `pro`).
- **Role** — a named unit of delegated work with its own model choice (`arena runners`, `swarm workers`, `interrogate reviewers`, etc.). The role vocabulary lives in `models.json` and surfaces in `setup-pstack`'s sheet.
- **Panel** — the diverse-model panel that every role on the `panel` tier runs by default. One fact in `models.json`; the generator stamps every copy and fails on strays.
- **Generator** — `tools/generate.mjs`. Stamps facts from their single source into every committed copy and validates cross-file contracts. CI runs it with `--check` and fails on any stale copy.
- **Generator-owned copy** — a committed value written by the generator, such as a manifest version, Models section, or portable asset copy. Regeneration overwrites hand edits, and CI catches any difference.
- **VERSION** — the repo-root file holding the canonical plugin version. Releases edit it, add the matching `CHANGES.md` heading, and regenerate.
- **Invariants** — layout and flag rules enforced inside `tools/generate.mjs` (`agentSkills`, `validatePluginLayout`); `tests/invariants.test.mjs` proves each can fail against fixture trees.
