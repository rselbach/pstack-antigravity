# pstack-antigravity reference

Start with the [README](../README.md) for installation and your first task.

## Slash commands

The package includes 67 skill directories: 43 public skills and 24 `principle-*` references. On Antigravity (`agy`), ask for a skill by name or read its `SKILL.md` directly from the skills catalog.

Find each skill's instructions in the [skills tree](../plugins/pstack/skills/).

| command | use it when |
| --- | --- |
| `/poteto-mode` | default entry point for any non-trivial task |
| `/how` | walk through how a subsystem works |
| `/why` | investigate why something was built this way (parallel multi-MCP evidence) |
| `/architect` | settle types and module shape before writing code that crosses a function boundary |
| `/arena` | run N parallel attempts at the same task and pick the best parts |
| `/interrogate` | have three different models try to break a diff |
| `/automate-me` | draft your own personal -mode skill from recent transcripts |
| `/reflect` | capture a long task's lessons as a skill edit |
| `/correct` | find the mistakes agents keep repeating in a repo and make each one impossible, enforced at the highest level that works |
| `/tdd` | fix a bug by writing the failing test first, then the fix |
| `/benchmark-checklist` | vet a measured speedup or regression (limiter, tuning, errors, repeat runs, end-to-end relevance) before you report or act on it |
| `/typescript-best-practices` | ground type-system discipline in TypeScript syntax |
| `/teach` | explain a subsystem plainly by composing how + why |
| `/swarm` | fan out N parallel workers across slices or races, then return one aggregated report |
| `/technical-writing` | write docs, RFCs, readmes, PR descriptions, and commit messages to one layered standard |
| `/bro` | restate the last message in plain human language, no jargon |
| `/in-your-own-words` | play back your goal and the problem before the agent starts |
| `/sharpen` | make a task deeper, not bigger, by naming what a top expert would do and what would show the result is right, then rewrite the prompt to ask for that |
| `/figure-it-out` | design a rigorous, auditable playbook for a task no bundled playbook fits |
| `/show-me-your-work` | log decisions to a reviewable tsv decision trail |
| `/blast-radius` | find what a change could break beyond the diff and prove safety by running code |
| `/recall` | catch up on recent working context from chat history, live state, and the shared record |
| `/ketchup` | catch up on everything in this chat since your last message, with an executive summary for each action item |
| `/ketchup-video` | get the `/ketchup` catch-up as a short silent video of slides, with the calls waiting on you as text under it |
| `/setup-pstack` | configure pstack per-role model choices |
| `/poteto-help` | answer a question about pstack with the prompt to send and the file the answer came from |
| `/unslop` | clean up writing by removing AI tells |
| `/no-comments` | strip comments before review, fix the accepted findings, encode claimed constraints |
| `/create-verification-skill` | generate a project-local verification skill and feature map |
| `/maintain-verification-skill` | re-sync a drifted verification skill and its feature map |
| `/create-formal-verification-skill` | generate a project-local skill that formally verifies one high-risk property |
| `/maintain-formal-verification-skill` | re-sync a formal verification after the code it covers changed |
| `/statechart` | check a TLA+ model and draw it as a Mermaid statechart, with the shortest path to each state that breaks a rule |
| `/deslop` | deslop a diff before commit |
| `/babysit` | monitor an open PR, fix CI/comments, keep it merge-ready |
| `/thermo-nuclear-review` | audit a branch's changes for bugs, breakage, security issues, devex regressions, and feature-gate leaks |
| `/thermo-nuclear-code-quality-review` | extremely strict maintainability audit |
| `/thermos` | run both thermo-nuclear reviews as parallel subagents and synthesize their findings |
| `/make-pr-easy-to-review` | clean noisy history and improve PR description before review |
| `/fix-ci` | find failing PR checks, inspect logs, apply focused fixes |
| `/fix-merge-conflicts` | non-interactively resolve merge conflicts, validate, finalize |
| `/get-pr-comments` | fetch and summarize review comments from the active PR |
| `/what-did-i-get-done` | summarize authored commits over a user-chosen period |

## Runtime support

`pstack-antigravity` targets Antigravity (`agy`). Install `plugins/pstack` with `agy plugin install ./plugins/pstack`.

Antigravity reads [`.antigravity-plugin/plugin.json`](../plugins/pstack/.antigravity-plugin/plugin.json) and [`hooks.json`](../plugins/pstack/hooks.json). The [Antigravity mapping](../plugins/pstack/skills/poteto-mode/references/agy-tools.md) translates Claude tool names, subagent calls, transcripts, and model roles used in the skills tree into Antigravity primitives.

### Automatic routing

The Antigravity `SessionStart` hook runs [`plugins/pstack/hooks/session-start.sh`](../plugins/pstack/hooks/session-start.sh) with `agy` and prints an `injectSteps` `systemMessage` JSON payload containing [`session-start-agy.md`](../plugins/pstack/hooks/session-start-agy.md). The instruction asks the agent to read `poteto-mode`'s `SKILL.md` in full when a task meets any of these conditions:

- It touches more than one file or changes a signature other files call.
- It involves a design or architecture choice.
- It concerns a bug with an unknown cause or a performance issue.

Smaller tasks proceed directly, and explicit user instructions (`GEMINI.md`, `AGENTS.md`, direct requests) take precedence.

To disable routing, run `setup-pstack` and turn it off, or write `session hook: off` in `~/.gemini/config/pstack-models.md`. Without the setting, routing stays on.

### Shared skills installation

For a skills-only setup without the plugin bundle or `SessionStart` hook, link each directory under `plugins/pstack/skills/` into `~/.agents/skills/` as shown in the [README](../README.md#other-harnesses). Keep all skill directories, including the principle references, and leave the clone at its path while the links are installed.

### Manage linked skills

If a destination already exists, inspect it before replacing it. The installation loop skips existing files, directories, and links.

To update, run `git pull` in the clone that the links point to, then run the install loop again. To uninstall a linked skill, remove its link at `~/.agents/skills/<name>`.

## Configuration and dependencies

Invoke [setup-pstack](../plugins/pstack/skills/setup-pstack/SKILL.md) to choose Antigravity `Model` values (`inherit`, `flash_lite`, `flash`, `pro`) for each role and write `~/.gemini/config/pstack-models.md`. Its [runtime sheet](../plugins/pstack/skills/setup-pstack/references/runtimes.md) documents the sheet path and loading mechanism. Defaults live in [models.json](../plugins/pstack/models.json).

Install dependencies for the workflows you use:

| Dependency | When you need it |
| --- | --- |
| GitHub CLI, `gh` | PR monitoring and shipping. The bundled `watch-pr` requires GitHub CLI 2.48 or later to read all pages of check suites. Authenticate with `gh auth login`. |
| Bun | The bundled `watch-pr` scripts. Their bootstrap installs script dependencies on first run. |

Playbooks use an uncommitted `todo.md` Markdown checklist in the work dir (or `.audit/<task-slug>.todo.md` when sessions share a checkout); see [agy-tools.md](../plugins/pstack/skills/poteto-mode/references/agy-tools.md) and [platform adaptation](../plugins/pstack/skills/poteto-mode/SKILL.md#platform-adaptation).

Use [create-verification-skill](../plugins/pstack/skills/create-verification-skill/SKILL.md) to record how the agent should run and check your project in `.agents/skills/verify/`, following the [driver policy](../plugins/pstack/skills/poteto-mode/SKILL.md#non-negotiables).

## Maintenance

### Repository layout

```text
package.json                      Repository metadata
plugins/pstack/
  .antigravity-plugin/plugin.json Antigravity plugin manifest
  hooks.json                      Antigravity SessionStart hook declaration
  hooks/                          SessionStart shell script, AWK formatter, and mandate
  skills/                         Shared skills, references, and scripts
  agents/                         Plugin subagent definitions
tools/                            Generation and validation scripts
tests/                            Repository checks
```

Skills-only installs use `plugins/pstack/skills/`. Agent references and license files are included under `poteto-mode/references/`.

### Generated files and checks

The [generator](../tools/generate.mjs) updates versions, model defaults, Antigravity preambles, and portable reference files. It also fails when the [slash-command table](#slash-commands) and the public skills disagree. Keep a row for every public skill, with `poteto-mode` first.

[Documentation fact tests](../tests/readme-facts.test.mjs) check the skill counts. The table parser requires the header `| command | use it when |`.

Run the generator and repository tests with Bun:

```shell
bun install --frozen-lockfile
bun tools/generate.mjs
bun test tests/
```

CI also checks shell scripts, workflows, Markdown, relative links, and the bundled Bun and Node tools. See [local checks](../CONTRIBUTING.md#things-that-will-fail-ci) for commands and [release instructions](../CONTRIBUTING.md#releasing) for versioning.

### Fork scope and attribution

`pstack-antigravity` is an Antigravity-only hard fork of [michael-denyer/pstack-claude](https://github.com/michael-denyer/pstack-claude) (forked from `0.9.145`, which tracked upstream `cursor/plugins/pstack` at `0b46ec3` / v0.15.46 and `cursor/plugins/thermos` at `118e73b` / 1.0.0). It preserves the skills tree (including six `cursor-team-kit` skills, three `thermos` skills with two review subagents, and `babysit`), the Antigravity manifest, hooks, and tool mapping, and removes all other runtime targets and upstream sync tooling.

See the [license summary](../README.md#license) for licenses and attribution. [NOTICE.md](../NOTICE.md) and [NOTICE-skills.md](../NOTICE-skills.md) record full provenance.
