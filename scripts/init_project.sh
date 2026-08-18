#!/usr/bin/env bash
set -euo pipefail

mkdir -p docs/agent docs/templates

for path in AGENTS.md GLOBAL_AGENT.md docs/context.md docs/todo.md; do
  if [[ -e "$path" ]]; then
    printf 'keep: %s\n' "$path"
  else
    printf 'missing: %s (create it from the project framework templates)\n' "$path"
  fi
done

printf 'directory structure is ready\n'
