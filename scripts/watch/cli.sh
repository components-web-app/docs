#!/usr/bin/env bash
# Lists changes to the CWA CLIs, and to how themes and extensions are made, since the refs last reviewed.
# Usage: scripts/watch/cli.sh [--mark]   (--mark records the current refs as reviewed)
# The refs live outside this repo, in $CWA_WATCH_REFS (default ../_private/watch/cli-refs.json).
set -euo pipefail
root=$(cd "$(dirname "$0")/../../.." && pwd)
refs=${CWA_WATCH_REFS:-$root/_private/watch/cli-refs.json}
# name|repo dir|remote ref|paths
watch=(
  "create-cwa|components-web-app|upstream/main|packages/create-cwa"
  "module-cli|cwa-nuxt-3-module|origin/dev|bin src/cli"
  "themes|themes|origin/main|README.md */theme.json components/*/component.json"
  "extensions|extensions|origin/main|README.md bin"
  "module-changelog|cwa-nuxt-3-module|origin/dev|CHANGELOG.md"
  "bundle-changelog|api-components-bundle|origin/main|CHANGELOG.md"
  "template-changelog|components-web-app|upstream/main|CHANGELOG.md"
  "tiptap|cwa-nuxt-tiptap|origin/main|README.md CHANGELOG.md src"
)
[ -f "$refs" ] || echo '{}' > "$refs"
mark=${1:-}
for w in "${watch[@]}"; do
  IFS='|' read -r name dir ref paths <<< "$w"
  cd "$root/$dir"
  git fetch -q "${ref%%/*}" 2>/dev/null || echo "($name: fetch failed, using the local ref)"
  head=$(git rev-parse --short "$ref")
  since=$(node -e "const r=require('$refs'); process.stdout.write(r['$name']||'')")
  if [ "$mark" = "--mark" ]; then
    node -e "const f='$refs',r=require(f);r['$name']='$head';require('fs').writeFileSync(f,JSON.stringify(r,null,2)+'\n')"
    echo "$name: marked $head"; continue
  fi
  echo "== $name ($ref $head, last reviewed ${since:-never})"
  # shellcheck disable=SC2086
  if [ -n "$since" ]; then git log --oneline "$since..$ref" -- $paths; else git log --oneline -10 "$ref" -- $paths; fi
done
