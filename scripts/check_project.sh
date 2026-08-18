#!/usr/bin/env bash
set -euo pipefail

required=(AGENTS.md GLOBAL_AGENT.md docs/agent docs/templates docs/context.md docs/todo.md)
missing=0
for path in "${required[@]}"; do
  if [[ ! -e "$path" ]]; then
    printf 'missing: %s\n' "$path" >&2
    missing=1
  fi
done

if [[ "$missing" -ne 0 ]]; then
  exit 1
fi

printf 'project structure: OK\n'
git status --short --branch
