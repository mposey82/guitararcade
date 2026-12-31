#!/usr/bin/env bash
# Release the current branch (K-085): build, check the board, test, push, open the PR, merge. Any failure stops it before the merge.
# Run it as a file. "set -e" typed into a chat's shell command can be ignored there; on 31 December a failing check was merged that way.
# usage: bash tools/ship.sh "[K-012] Title" "PR text" K-012[,K-013] suite [suite ...]
set -euo pipefail
cd "$(dirname "$0")/.."
title=$1; body=$2; cards=$3; shift 3
repo=repos/mposey82/guitararcade; branch=$(git branch --show-current); log=$(mktemp)
stop(){ echo "STOPPED, nothing merged: $1"; exit 1; }
[ "$branch" != main ] || stop "you are on main"
[ $# -gt 0 ] || stop "name the test suites to run"
python3 tools/build_all.py >/dev/null || stop "the build failed"
python3 kanban/kanban.py board >/dev/null; python3 kanban/kanban.py page >/dev/null
python3 kanban/kanban.py check || stop "kanban.py check"
[ -z "$(git status --porcelain)" ] || stop "uncommitted changes, or built pages that do not match a fresh build: $(git status --porcelain | head -5)"
git fetch -q; git merge-base --is-ancestor origin/main HEAD || stop "merge origin/main in first"
node tests/run.js "$@" >"$log" 2>&1 || { grep -E "FAIL|Failed|passed" "$log" || tail -5 "$log"; stop "a test failed"; }
grep -E "[0-9]+ passed, 0 failed" "$log" | head -1 || stop "no clean test summary"
git push -qu origin HEAD
n=$(gh api -X POST $repo/pulls -f title="$title" -f head="$branch" -f base=main -f body="$body" --jq .number)
for c in ${cards//,/ }; do sed -i "0,/^release:.*/s//&\npr: $n/" "kanban/cards/$c.md"; done
python3 kanban/kanban.py board >/dev/null; python3 kanban/kanban.py page >/dev/null; python3 kanban/kanban.py check || stop "kanban.py check"
git add kanban; git commit -qm "[${cards%%,*}] PR number"; git push -q
h=$(git rev-parse HEAD); s=
for _ in 1 2 3 4 5 6 7 8; do s=$(gh api $repo/pulls/$n --jq '.mergeable_state+" "+(.draft|tostring)+" "+.head.sha'); [ "$s" = "clean false $h" ] && break; sleep 5; done
[ "$s" = "clean false $h" ] || stop "PR $n is not ready: $s"
gh api -X PUT $repo/pulls/$n/merge -f merge_method=merge -f sha="$h" --jq '"merged: "+(.merged|tostring)'
echo "PR $n"
