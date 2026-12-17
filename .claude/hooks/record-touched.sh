#!/usr/bin/env bash
#
# PostToolUse hook (Edit|Write|MultiEdit). Records, per session, the api/ and web/ code files that
# Claude edited, so stop-verify.sh only answers for those. Subagents share the session_id of the
# session that launched them, so their edits count too. Edits made through the shell (sed, mv,
# generators) don't pass through here and are not recorded.
#
# Never blocks the tool: always exits 0.

set -uo pipefail

root="$(cd "${CLAUDE_PROJECT_DIR:-${0%/*}/../..}" 2>/dev/null && pwd)" || exit 0
state_dir="$root/.claude/state"

# First line: the session id. Following lines: the edited files.
input="$(jq -r '(.session_id // ""), (.tool_input | .file_path, .edits[]?.file_path | strings)' 2>/dev/null)" || exit 0
session="${input%%$'\n'*}"
# The id becomes part of a file name.
[[ "$session" =~ ^[A-Za-z0-9_-]+$ && "$input" == *$'\n'* ]] || exit 0

# CLAUDE_PROJECT_DIR keeps pointing at the main checkout when Claude enters a worktree, so worktree
# files are recorded with their .claude/worktrees/<name>/ prefix.
code_file='^(\.claude/worktrees/[^/]+/)?(api|web)/.+\.[cm]?[jt]sx?$'

while IFS= read -r file; do
  file="${file#"$root"/}"
  [[ "$file" =~ $code_file && "/$file/" != */../* ]] || continue
  mkdir -p "$state_dir" 2>/dev/null || exit 0
  grep -qxF -- "$file" "$state_dir/touched-$session" 2>/dev/null ||
    printf '%s\n' "$file" >>"$state_dir/touched-$session"
done <<<"${input#*$'\n'}"

exit 0
