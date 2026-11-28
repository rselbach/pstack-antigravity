# Security

Report a vulnerability through [GitHub's private vulnerability reporting form](https://github.com/rselbach/pstack-antigravity/security/advisories/new) on this repository. Please do not open a public issue for a vulnerability, because the issue tracker is public from the moment you press submit.

The skill tree, the Antigravity `SessionStart` hook, the bundled scripts under `plugins/pstack/skills/poteto-mode/scripts` and `plugins/pstack/skills/statechart/scripts`, and the CI workflows are all in scope. Anything that makes an agent run a command the user did not intend, exfiltrate a secret, or reach outside the repository it was pointed at counts, as does a supply-chain weakness in how this repository pins and installs its own dependencies. Findings in Antigravity (`agy`) itself should be reported to its maintainers.

Only the latest release on `main` receives fixes.
