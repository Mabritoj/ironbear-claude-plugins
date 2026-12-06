#!/usr/bin/env bash
# Read-only report of four-tier conversion progress for each Lambda handler.
#
# Usage: handler-status.sh [--root <handlers-dir>] [handler-name ...]
#
# The handlers directory is, in order: --root, $HANDLERS_DIR, then the first of
# ./handlers, ./src/handlers, ./functions, ./serverless/handlers that exists.
# Handlers may sit directly under it or one group folder down. The entry file
# is index.js or index.ts.
#
# Columns:
#   lines    entry file line count
#   orch     orchestrators/ + operations/ files (excluding *.test.js)
#   sdk      AWS SDK `new XCommand(` constructions in the entry file + orchestrators
#   inline   handle* function bodies still defined in the entry file
#   console  console.* calls in the entry file
#   tests    __tests__/architecture.test.js and routing.test.js present (a/r)
#   status   done | partial | todo

set -euo pipefail
shopt -s nullglob

HANDLERS="${HANDLERS_DIR:-}"
if [[ "${1:-}" == "--root" ]]; then
  [[ $# -ge 2 ]] || { echo "--root needs a directory" >&2; exit 2; }
  HANDLERS="$2"
  shift 2
fi

if [[ -z "$HANDLERS" ]]; then
  for candidate in handlers src/handlers functions serverless/handlers; do
    if [[ -d "$candidate" ]]; then HANDLERS="$candidate"; break; fi
  done
fi

if [[ -z "$HANDLERS" || ! -d "$HANDLERS" ]]; then
  echo "handlers directory not found. Pass --root <dir> or set HANDLERS_DIR." >&2
  exit 1
fi
HANDLERS="$(cd "$HANDLERS" && pwd)"

count() { { grep -cE "$1" "${@:2}" 2>/dev/null || true; } | awk -F: '{s += $NF} END {print s + 0}'; }

printf '%-45s %6s %5s %4s %6s %7s %5s  %s\n' handler lines orch sdk inline console tests status

found=0
for index in "$HANDLERS"/*/index.{js,ts} "$HANDLERS"/*/*/index.{js,ts}; do
  dir="$(dirname "$index")"
  name="$(basename "$dir")"
  case "$dir" in */orchestrators|*/operations|*/lib/*|*/node_modules/*) continue ;; esac

  if [[ $# -gt 0 ]]; then
    match=0
    for want in "$@"; do [[ "$name" == "$want" ]] && match=1; done
    [[ $match -eq 1 ]] || continue
  fi
  found=1

  orch_files=()
  for f in "$dir"/orchestrators/*.{js,ts} "$dir"/operations/*.{js,ts}; do
    [[ "$f" == *.test.* ]] || orch_files+=("$f")
  done

  lines=$(wc -l < "$index" | tr -d ' ')
  orch=${#orch_files[@]}
  # bash 3.2 (macOS default) treats an empty array as unbound under set -u.
  sdk=$(count 'new[[:space:]]+[A-Za-z]+Command\(' "$index" ${orch_files[@]+"${orch_files[@]}"})
  inline=$(count '(async[[:space:]]+)?function[[:space:]]+handle[A-Z]|const[[:space:]]+handle[A-Z][A-Za-z0-9_]*[[:space:]]*=[[:space:]]*(async[[:space:]]*)?\(' "$index")
  console_calls=$(count 'console\.(log|error|warn|info)\(' "$index")

  tests=""
  for f in "$dir"/__tests__/architecture.test.*; do tests+="a"; break; done
  for f in "$dir"/__tests__/routing.test.*; do tests+="r"; break; done
  [[ -n "$tests" ]] || tests="-"

  if [[ $orch -gt 0 && $sdk -eq 0 && $inline -eq 0 ]]; then
    status=done
  elif [[ $orch -gt 0 ]]; then
    status=partial
  else
    status=todo
  fi

  printf '%-45s %6s %5s %4s %6s %7s %5s  %s\n' \
    "${dir#"$HANDLERS"/}" "$lines" "$orch" "$sdk" "$inline" "$console_calls" "$tests" "$status"
done

if [[ $found -eq 0 ]]; then
  echo "no handler matched: $*" >&2
  exit 1
fi
