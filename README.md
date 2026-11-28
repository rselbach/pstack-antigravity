# pstack-antigravity

An Antigravity-only hard fork of [michael-denyer/pstack-claude](https://github.com/michael-denyer/pstack-claude), itself a port of Lauren Tan's [pstack](https://github.com/cursor/plugins/tree/main/pstack) opinionated skill stack. It gives Antigravity (`agy`) rigorous workflows, subagent orchestration, review panels, and verification skills.

The reason for this fork is the original fork used custom agents, which are billed at 4x the regular pricing.

Tell `poteto-mode` your goal and it invokes the workflow that fits. It keeps your code concise, simple, and verified.

For concurrency bugs and invariants that tests cannot reach, `/create-formal-verification-skill` picks the riskiest property in your code, verifies it with a tool that fits, and leaves a project skill the next agent reruns.

## Install

Run in your terminal:

```shell
git clone https://github.com/rselbach/pstack-antigravity
cd pstack-antigravity
agy plugin install ./plugins/pstack
```

This installs the native Antigravity plugin bundle (`skills`, `agents`, and the `SessionStart` routing hook) into `~/.gemini/config/plugins/pstack`.

<a id="other-harnesses"></a>
<details>
<summary><strong>Skills-only link install</strong></summary>

To link just the skills tree into `~/.agents/skills/`:

```shell
git clone https://github.com/rselbach/pstack-antigravity
cd pstack-antigravity
mkdir -p ~/.agents/skills
for s in plugins/pstack/skills/*/; do
  target=~/.agents/skills/"$(basename "$s")"
  test -e "$target" || test -L "$target" || ln -s "$(pwd)/$s" "$target"
done
```

To update, run `git pull` in the clone, then run the `for` loop again to link skills added since the last run. Skills-only installs have no routing hook, so ask for `poteto-mode` by name or add a standing instruction to `~/.gemini/config/AGENTS.md`. See [shared installation](docs/reference.md#shared-skills-installation) for managing linked skills.

</details>

### Configure

`pstack-antigravity` provides automatic routing on Antigravity through its `SessionStart` hook (`plugins/pstack/hooks.json` -> `plugins/pstack/hooks/session-start.sh`).

Run `/setup-pstack` to write `~/.gemini/config/pstack-models.md`, configure per-role `invoke_subagent` `Model` overrides (`inherit`, `flash_lite`, `flash`, `pro`), or turn automatic routing on or off (`session hook: on` / `session hook: off`). See the [routing reference](docs/reference.md#automatic-routing).

## Getting started

```text
Use poteto-mode to fix the search filter resetting when I change pages.
```

For a bug, it reproduces the failure, uses `how` and `why` to investigate, delegates the fix, then reruns the failing case. If the fix crosses a function boundary, it brings in `architect` before implementation. You receive the fix and the failing and passing evidence.

A localized bug with a demonstrated cause can use the [focused-fix exception](plugins/pstack/skills/poteto-mode/playbooks/bug-fix.md#focused-fix-exception). One delegate investigates and implements the correction when it preserves existing interfaces and state semantics and has a focused regression check. Reproduction, verification, and required independent review still apply; a small patch alone does not qualify.

[Other playbooks](plugins/pstack/skills/poteto-mode/SKILL.md#playbooks) cover planning, features, refactoring, performance issues, investigations, prototypes, PR maintenance, shipping, and longer projects.

## Details

- [Skills and slash commands](docs/reference.md#slash-commands)
- [Runtime setup](docs/reference.md#runtime-support)
- [Models and dependencies](docs/reference.md#configuration-and-dependencies)
- [Maintenance and fork scope](docs/reference.md#maintenance)

## Data handling

`pstack-antigravity` has no server or telemetry. Anything its skills ask your agent to read, including session transcripts, goes to your model provider. Scripts run locally, and PR tools use your GitHub CLI login.

For a local decision trail, ask for [`show-me-your-work`](plugins/pstack/skills/show-me-your-work/SKILL.md). Longer or unattended workflows also invoke it. The trail stays uncommitted by default. If the trail is committed and pushed to a shared PR, anyone with access to the PR can read it.

To share feedback, submit a short, manually reviewed report through [GitHub issues](https://github.com/rselbach/pstack-antigravity/issues). Include the version, `agy` version, relevant workflow, and observed result. Remove credentials, customer data, private repository links, and sensitive log or configuration values before posting; share a summary instead of raw transcripts.

## Contributing

Bug reports, documentation fixes, and Antigravity workflow improvements are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for the checks and repository conventions. Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE), © 2026 Roberto Selbach (`pstack-antigravity` fork), © 2026 Michael Denyer (`pstack-claude` port), © 2026 Lauren Tan (original `pstack`). Imported `cursor-team-kit` and `thermos` skills © 2026 Cursor. See [LICENSE-cursor-team-kit](LICENSE-cursor-team-kit), [LICENSE-thermos](LICENSE-thermos), and [NOTICE.md](NOTICE.md).
