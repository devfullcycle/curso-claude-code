#!/usr/bin/env bash
# Builds a git repo whose main branch holds the shipped migrations (files/base),
# then overlays the change under review (files/change) as uncommitted work.
set -eu
src="$(dirname "$0")/files"
cp -R "$src/base/." .
git init -q -b main
git -c user.name=eval -c user.email=eval@example.com add -A
git -c user.name=eval -c user.email=eval@example.com commit -qm "shipped migrations"
git checkout -q -b feature
if [ -d "$src/change" ]; then cp -R "$src/change/." .; fi
