#!/usr/bin/env bash
# Land the current feature branch into main, push, and optionally deploy.
# Usage:
#   ./scripts/land-and-deploy.sh
#   ./scripts/land-and-deploy.sh deploy
#   ./scripts/land-and-deploy.sh feat/assets deploy

set -euo pipefail

feature="${1:-$(git branch --show-current)}"
action="${2:-}"

if [ -z "$feature" ]; then
  echo "Detached HEAD: pass a branch name as the first argument." >&2
  exit 1
fi

case "$feature" in
  main|master|sb-staging|sb-prod)
    echo "Refusing to land protected branch '$feature'. Run from a feature branch." >&2
    exit 1
    ;;
esac

if [ -n "$(git status --porcelain)" ]; then
  echo "Working tree is not clean. Commit or stash first:" >&2
  git status --short >&2
  exit 1
fi

cd "$(git rev-parse --show-toplevel)"

echo "Landing '$feature' into main..."
git switch main
git pull --ff-only
git merge --no-ff "$feature" -m "Merge branch '$feature'"
git push origin main
echo "Landed '$feature' into main and pushed."

if [ "$action" = "deploy" ]; then
  echo "Deploying with npm run deploy..."
  npm run deploy
  echo "Deploy finished."
else
  echo "Deploy skipped. Run 'npm run deploy' when ready."
fi
