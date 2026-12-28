#!/usr/bin/env bash
# Only run after the matching HTML passes the offline smoke check.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
file=${1:?Pass the verified portable HTML file}
test -s "$file"
git diff --quiet HEAD -- site scripts/offline.py || { echo 'Commit app and generator first'; exit 1; }
parent=()
if git ls-remote --exit-code origin refs/heads/offline >/dev/null; then
 git fetch origin offline
 parent=(-p FETCH_HEAD)
fi
blob=$(git hash-object -w "$file")
tree=$(printf "100644 blob %s\tPathscope.html\n" "$blob" | git mktree)
commit=$(git commit-tree "$tree" "${parent[@]}" -m "Bundle Pathscope from $(git rev-parse HEAD)")
git push origin "$commit:refs/heads/offline"
