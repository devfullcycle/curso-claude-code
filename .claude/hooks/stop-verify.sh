#!/usr/bin/env bash
#
# Stop hook. Checks only what this session edited, as recorded by record-touched.sh:
#   - tsc on each touched workspace. It has to load the whole project, but only errors in files the
#     session edited block the turn. Errors elsewhere just produce a warning.
#   - the api unit tests that import, directly or not, the touched api files.
# With nothing recorded, nothing runs.
#
# Exit 2 blocks the turn and hands stderr back to Claude. Exit 0 lets it end.

set -uo pipefail

# After this many blocks in a row the turn ends anyway, so an unfixable error can't loop forever.
MAX_BLOCKS=3

warn() {
  jq -n --arg message "$1" '{systemMessage: $message}' 2>/dev/null ||
    printf '{"systemMessage": "Stop checks did not run: jq is missing."}\n'
}

root="$(cd "${CLAUDE_PROJECT_DIR:-${0%/*}/../..}" 2>/dev/null && pwd)" && cd "$root" || exit 0

{ read -r session; read -r active; } < <(jq -r '(.session_id // ""), (.stop_hook_active // false)' 2>/dev/null)
if [[ ! "${session:-}" =~ ^[A-Za-z0-9_-]+$ ]]; then
  warn "Stop checks did not run: could not identify the session."
  exit 0
fi

state_dir="$root/.claude/state"
touched_file="$state_dir/touched-$session"
blocks_file="$state_dir/blocks-$session"

[[ -s "$touched_file" ]] || exit 0
touch "$touched_file"
find "$state_dir" -maxdepth 1 -type f \( -name 'touched-*' -o -name 'blocks-*' \) -mtime +7 -delete 2>/dev/null
[[ "${active:-}" == true ]] || rm -f "$blocks_file"

# Touched files that still exist, relative to the project root.
files=()
while IFS= read -r file; do
  [[ -f "$file" ]] && files+=("$file")
done <"$touched_file"

failures=""
outside=""

# typecheck <checkout prefix> <workspace>
typecheck() {
  local prefix="$1" workspace="$2" bin="$root/${1}node_modules/.bin/tsc" output own
  [[ -x "$bin" ]] || bin="$root/node_modules/.bin/tsc"
  output="$(cd "$root/$prefix" && "$bin" -p "$workspace" --noEmit --pretty false 2>&1)" && return

  # Keeps the diagnostics of touched files, with their indented continuation lines, and anything
  # that can't be pinned to a file (a global error, a crash).
  own="$(awk -v prefix="$prefix" '
    NR == FNR { touched[$0] = 1; next }
    match($0, /\([0-9]+,[0-9]+\): error TS[0-9]+:/) { keep = ((prefix substr($0, 1, RSTART - 1)) in touched) }
    !/^[ \t]/ && !/\([0-9]+,[0-9]+\): error TS[0-9]+:/ { keep = 1 }
    keep
  ' "$touched_file" - <<<"$output")"

  if [[ -n "$own" || -z "$output" ]]; then
    failures+="The $workspace typecheck failed. Fix the type errors below at their root cause: no any, @ts-ignore, @ts-expect-error or relaxed strict flags. Rerun: (cd $root/$prefix && npx tsc -p $workspace --noEmit)"$'\n\n'"$own"$'\n\n'
  else
    outside+="$(sed -nE "s#^(.+)\([0-9]+,[0-9]+\): error TS.*#$prefix\1#p" <<<"$output" | sort -u)"$'\n'
  fi
}

# unit_tests <checkout prefix> <file relative to api/>...
unit_tests() {
  local prefix="$1" bin="$root/${1}node_modules/.bin/vitest" output
  shift
  [[ -x "$bin" ]] || bin="$root/node_modules/.bin/vitest"
  output="$(cd "$root/${prefix}api" && "$bin" related --run --reporter=agent "$@" 2>&1)" && return
  failures+="Api unit tests related to the files you edited failed. Decide whether the code or the test is wrong and correct that one. Do not skip, delete or weaken a test just to make it pass. Rerun: (cd $root/$prefix && npm -w api test)"$'\n\n'"$output"$'\n\n'
}

# One pass per checkout (the main one has an empty prefix) and workspace.
while IFS= read -r target; do
  [[ -n "$target" ]] || continue
  workspace="${target##*/}"
  prefix="${target%"$workspace"}"
  typecheck "$prefix" "$workspace"
  if [[ "$workspace" == api ]]; then
    api_files=()
    for file in "${files[@]}"; do
      [[ "$file" == "$target"/* ]] && api_files+=("${file#"$target"/}")
    done
    unit_tests "$prefix" "${api_files[@]}"
  fi
done < <(printf '%s\n' "${files[@]}" | sed -nE 's#^((\.claude/worktrees/[^/]+/)?(api|web))/.*#\1#p' | sort -u)

if [[ -n "$failures" ]]; then
  blocks=$(($(cat "$blocks_file" 2>/dev/null || echo 0) + 1))
  if [[ $blocks -gt $MAX_BLOCKS ]]; then
    rm -f "$blocks_file"
    warn "Stop checks still fail after $MAX_BLOCKS attempts. The turn ended with the problem unresolved."
    exit 0
  fi
  echo "$blocks" >"$blocks_file"
  printf 'Stop checks failed (attempt %s of %s).\n\n%s' "$blocks" "$MAX_BLOCKS" "$failures" >&2
  exit 2
fi

rm -f "$blocks_file"
if [[ -n "$outside" ]]; then
  warn "Typecheck errors only in files this session did not edit. They may come from other work, or depend on something changed here: $(sed '/^$/d' <<<"$outside" | paste -sd, | sed 's/,/, /g')"
fi
exit 0
