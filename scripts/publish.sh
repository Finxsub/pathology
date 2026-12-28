#!/usr/bin/env bash
set -eu
cd "$(git rev-parse --show-toplevel)"
git diff --quiet HEAD -- site || { echo 'Commit site changes first'; exit 1; }
test -z "$(git ls-files --others --exclude-standard site)" || { echo 'Untracked site files'; exit 1; }
parent=()
if git ls-remote --exit-code origin refs/heads/gh-pages >/dev/null; then
 git fetch origin gh-pages
 parent=(-p FETCH_HEAD)
fi
commit=$(git commit-tree HEAD:site "${parent[@]}" -m "Deploy Pathscope from $(git rev-parse HEAD)")
git push origin "$commit:refs/heads/gh-pages"
