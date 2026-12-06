#!/usr/bin/env bash
# Publie le site construit sur la branche gh-pages (GitHub Pages, sans GitHub Actions).
# Usage : bash scripts/publish.sh
set -euo pipefail
cd "$(dirname "$0")/.."
REMOTE=$(git remote get-url origin)
node node_modules/vite/bin/vite.js build
touch dist/.nojekyll
TMP=$(mktemp -d)
cp -r dist/. "$TMP"
cd "$TMP"
git init -q -b gh-pages
git add -A
git -c core.autocrlf=false commit -q -m "Publication du site"
git push -q -f "$REMOTE" gh-pages
rm -rf "$TMP"
echo "Publié : le site se met à jour d'ici une minute."
