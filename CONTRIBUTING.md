# Contributing

Thanks for helping out. `pstack-antigravity` is an Antigravity-only hard fork of [michael-denyer/pstack-claude](https://github.com/michael-denyer/pstack-claude), which ported [upstream pstack](https://github.com/cursor/plugins/tree/main/pstack) from Cursor.

[CONTEXT.md](CONTEXT.md) is the glossary for the terms below.

## Before you open a PR

Install dependencies, regenerate derived files, and run the repository tests:

```shell
bun install --frozen-lockfile
bun tools/generate.mjs
bun test tests/
```

The generator writes `VERSION` into `package.json` and `plugins/pstack/.antigravity-plugin/plugin.json`, and stamps model defaults from `plugins/pstack/models.json`. It writes the runtime sentence in the Platform Adaptation section of `skills/poteto-mode/SKILL.md` from `RUNTIMES` in `tools/runtimes.mjs`, and stamps the Antigravity preamble on each skill listed in the `Per-skill notes` table of `skills/poteto-mode/references/agy-tools.md` plus the driver-skill line on the playbooks in `DRIVER_PLAYBOOKS`. Either line anywhere else fails the generator, so a skill gets the preamble by gaining a row in `agy-tools.md`. It validates each skill's `name` and `description`, checks that the [slash-command table](docs/reference.md#slash-commands) has one row for each public skill, copies the files in `PORTABLE_ASSETS` into `poteto-mode/references/` (and `LICENSE` into `plugins/pstack/LICENSE`), and removes stale generated files.

The generator rejects missing Markdown links, links outside the skills tree, and instructions to open unreachable files. It checks for stray model names, requires a matching `CHANGES.md` heading, and validates the Antigravity manifest and hook script (`plugins/pstack/hooks.json` and `plugins/pstack/hooks/session-start.sh`). It also enforces these rules:

- No `commands/` directory.
- No `agents/` directory (custom agents bill at 4x on Antigravity; put rubrics in skills and dispatch built-in `self` / `research` subagents instead).
- No `disable-model-invocation` on a skill.
- Every `principle-*` leaf sets `user-invocable: false`.

CI runs `bun tools/generate.mjs --check`, which writes nothing and fails naming each generated file that is stale, missing, or orphaned, so commit the generator's output. Run the same command locally to preview CI. `.pre-commit-config.yaml` runs the same command before each commit once you run `prek install` (or `pre-commit install`) in your clone.

When adding a skill, include `name` and `description` in its frontmatter. Public skills also need a row in the slash-command table in `docs/reference.md`. The generator reports any skill missing a row or any row without a skill.

Change model defaults in `plugins/pstack/models.json`, never in a skill body. The generator checks the configuration's structure as it loads it (`parseModels` in `tools/generate.mjs`) and fails naming the offending role, tier, or slug. `tests/models.test.mjs` proves each malformed shape is rejected and checks that skills name every role they use. A full `claude-*` ID or a backticked available name such as `` `fable` `` outside a generated region fails the generator with its file and line.

`bun test tests/` covers the generator, the link validator, the Antigravity packaging and hook checks, and `tests/invariants.test.mjs`, which builds fixture trees that must trip each layout invariant.

If you touched `skills/poteto-mode/scripts/`:

```shell
cd plugins/pstack/skills/poteto-mode/scripts
bun install --frozen-lockfile
bun run typecheck
bun test watch-pr
bunx prettier@3.6.2 --check .
```

The scripts use Prettier 3.6.2 at the settings in `.prettierrc.json`, CI runs the same check, and `.prettierignore` names each file the check skips and why.

`ship-pr` has one check CI cannot run. `watch-pr/live-merge-safety.mjs` creates a private repository on your `gh` account, drives `ship-pr inspect` and `cancel-pending` against a stale head, a moved base, and a retargeted base, confirms GitHub refuses a merge at a stale SHA, merges the current head, and deletes the repository. The delete needs the `gh` token's `delete_repo` scope; when it fails, the script prints the command to delete the repository by hand. Run it from the same directory before a release that changes `watch-pr/`:

```shell
bun watch-pr/live-merge-safety.mjs --live-disposable
```

If you touched a workflow, audit it before pushing:

```shell
uvx zizmor@1.29.0 --persona pedantic --min-severity low --collect all -- .
```

`--collect all` matches what CI scans. Pointing zizmor at `.github/workflows/` alone skips `dependabot.yml`, so the local run comes back clean on findings CI will fail on.

## Things that will fail CI

- **A `plugins/pstack/commands/` directory.** Remove the directory; each skill already serves its own command.
- **`disable-model-invocation` in a skill's frontmatter.** Use `user-invocable: false` on `principle-*` leaves instead.
- **Stale generated output.** The `Generated files current` job runs `bun tools/generate.mjs --check`, which fails naming each generated file to write or orphan to remove. Editing `VERSION` without regenerating, hand-editing a manifest's `version` field, or bumping without a matching `CHANGES.md` heading all land here. The same run validates `plugins/pstack/.antigravity-plugin/plugin.json`, `plugins/pstack/hooks.json`, and `plugins/pstack/hooks/session-start.sh`.
- **Unresolved merge conflict markers.** `bun tools/generate.mjs` fails on any line under `plugins/pstack` that starts with seven `<`, `|`, `=`, or `>` followed by a space or the line end, and names the file and line.
- **A missing or escaping local Markdown link.** `tools/validate-skills.mjs` resolves bare, `./`, `../`, and reference-style targets against their Markdown file. Every local target must exist inside `plugins/pstack/skills`.
- **Prose naming a plugin file the install does not carry.** The same tool resolves every backticked relative path against its Markdown file and against the plugin root. A token that lands on a real file or directory outside `plugins/pstack/skills` fails. Tokens that resolve to nothing (placeholders, slash commands, `plugins/pstack/models.json` maintainer notes) pass.
- **A shell script that fails shellcheck.** Every `.sh` file outside `node_modules` is linted at warning severity.
- **An action pinned to a tag.** Use the full 40-character commit SHA with a version comment. A mutable tag can be force-pushed into our runners.
- **A workflow file that fails `actionlint`.** Invalid YAML, a malformed expression, an unknown runner label, or a `needs:` pointing at a job that does not exist. Run `actionlint` from the repository root.
- **A Markdown correctness error.** Reversed link syntax, an empty link target, a missing image alt, a fragment link to a heading that is not there, or an undefined or unused reference definition. The rule set lives in `.markdownlint-cli2.jsonc`. Run `npx --yes markdownlint-cli2@0.18.1 '**/*.md'`.
- **A broken relative link in any Markdown file.** The link job resolves file and fragment targets offline and never touches a remote URL. Run `lychee --offline --include-fragments --exclude-path node_modules --exclude-path .git '**/*.md'`.

## Releasing

The release bump is three steps: edit the root `VERSION` file, add a `CHANGES.md` entry under a `## <version> - <title>` heading describing what changed and why, and run `bun tools/generate.mjs` to stamp the manifests. Forgetting any of the three fails CI.

## Commit and PR style

- Explain what changed and why. The diff already shows how.
- One concern per PR. A behavior fix and a refactor in the same diff are two separate reviews, and reviewing them together means doing neither properly.
- Claim only what you verified, and name the check.

## Reporting bugs

Include the `pstack-antigravity` version, the `agy` version, and the reproduction steps. The [bug report form](.github/ISSUE_TEMPLATE/bug_report.yml) asks for each of these fields.
