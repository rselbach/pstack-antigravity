# pstack (Antigravity)

`pstack-antigravity` is an Antigravity-focused hard fork of [michael-denyer/pstack-claude](https://github.com/michael-denyer/pstack-claude) and Lauren Tan's [pstack](https://github.com/cursor/plugins/tree/main/pstack).

Tell `poteto-mode` your goal and it invokes the workflow that fits: reproduce and root-cause a bug, sketch a design with `architect`, race candidates in `arena`, review a diff with `interrogate`, cut prose with `unslop`. It keeps code concise, simple, and verified, and it reports what it checked.

## What it contains

- **Skills**: Markdown instructions the agent reads (`plugins/pstack/skills/`).
- **Subagents**: Uses Antigravity's built-in `self` and `research` subagents (no custom plugin agents, avoiding 4x custom-agent billing).
- **SessionStart hook**: `hooks.json` -> `hooks/session-start.sh` injects the Antigravity poteto-mode routing mandate unless `~/.gemini/config/pstack-models.md` sets `session hook: off`.
- **Local scripts**: Utilities for watching and shipping pull requests, orchestrating multi-phase plans, statechart verification, and auditing worktrees.

## Data handling

`pstack-antigravity` has no server or telemetry. Anything its skills ask your agent to read, including session transcripts, goes to your model provider. Scripts run locally, and PR tools use your GitHub CLI login.

## Links

- [Skills, slash commands, setup, and model configuration](https://github.com/rselbach/pstack-antigravity/blob/main/docs/reference.md)
- [Issues and support](https://github.com/rselbach/pstack-antigravity/issues)
- [Security policy](https://github.com/rselbach/pstack-antigravity/blob/main/SECURITY.md)

## License

MIT for this fork and its additions, © 2026 Roberto Selbach. Port adaptations © 2026 Michael Denyer; original pstack © 2026 Lauren Tan; imported `cursor-team-kit` and `thermos` skills © 2026 Cursor. See [NOTICE.md](https://github.com/rselbach/pstack-antigravity/blob/main/NOTICE.md).
