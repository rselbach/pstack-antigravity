#!/bin/sh
# Antigravity SessionStart hook: injects the poteto-mode routing mandate unless
# the user's pstack-models.md sets `session hook: off`.
set -eu

runtime="${1:-agy}"
if [ "${runtime}" != "agy" ]; then
  echo "session-start.sh: unknown runtime '${runtime}' (expected agy)" >&2
  exit 2
fi

# Antigravity starts hooks in the plugin root.
sheet="${HOME}/.gemini/config/pstack-models.md"
reader="./skills/setup-pstack/scripts/read-sheet.sh"

# A sheet that cannot be decoded counts as missing, so injection stays on.
if [ -f "${sheet}" ] && [ -r "${sheet}" ] && normalized=$(sh "${reader}" "${sheet}"); then
  if printf '%s\n' "${normalized}" | grep -qx 'session hook: off'; then
    printf '{}\n'
    exit 0
  fi
fi

LC_ALL=C awk -f ./hooks/json.awk -f ./hooks/agy-context.awk ./hooks/session-start-agy.md
