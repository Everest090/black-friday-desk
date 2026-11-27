#!/usr/bin/env bash
# Submit the pushed HEAD with the transcript bundle, signed by the stored keypair.
#
#   bash .kitlab/submit-entry.sh --dry-run   # print the exact command, send nothing
#   bash .kitlab/submit-entry.sh             # submit
#
# Refuses unless HEAD is on origin, the working tree is clean and the bundle exists.
set -euo pipefail

cd "$(dirname "$0")/.."

KIT="C:/Users/kenno/AppData/Local/Temp/bf-kit/black-friday-deal-finder-01-kit"
SLUG="black-friday-deal-finder-01"
REPO_URL="https://github.com/Everest090/black-friday-desk.git"
KEYPAIR="$(cygpath -w "$HOME/.makefun/keypairs/https_make.fun.json" 2>/dev/null || echo "$USERPROFILE/.makefun/keypairs/https_make.fun.json")"
BUNDLE="transcripts.tar.gz"
BRANCH="$(git rev-parse --abbrev-ref HEAD)"
COMMIT="$(git rev-parse HEAD)"

DRY="${1:-}"
if [ "$DRY" != "--dry-run" ]; then
  [ -f "$BUNDLE" ] || { echo "no $BUNDLE — run: node .kitlab/bundle-and-check.mjs <reply>" >&2; exit 1; }
fi
[ -f "$KEYPAIR" ] || { echo "no keypair at $KEYPAIR" >&2; exit 1; }
[ -z "$(git status --porcelain)" ] || { echo "working tree is dirty; commit first" >&2; exit 1; }

git fetch -q origin "$BRANCH"
[ "$(git rev-parse "origin/$BRANCH")" = "$COMMIT" ] || {
  echo "HEAD $COMMIT is not pushed to origin/$BRANCH" >&2; exit 1;
}

CMD=(node "$KIT/cli/makefun.mjs" submit
  --competition "$SLUG"
  --repo-url "$REPO_URL"
  --commit "$COMMIT"
  --bundle "$BUNDLE"
  --keypair "$KEYPAIR")

if [ "$DRY" = "--dry-run" ]; then
  printf 'commit: %s (%s)\ncommand:\n' "$COMMIT" "$BRANCH"
  printf '  %q' "${CMD[@]}"; printf '\n'
  exit 0
fi

exec "${CMD[@]}"
