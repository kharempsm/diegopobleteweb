#!/bin/zsh

set -euo pipefail

commit_message="${1:-Actualiza sitio web}"

if [[ -z "$(git status --porcelain)" ]]; then
  print "No hay cambios para publicar."
  exit 0
fi

git add -A

if git diff --cached --quiet; then
  print "No hay cambios para publicar."
  exit 0
fi

git commit -m "$commit_message"
git pull --rebase origin main
git push origin main

print "Sitio publicado correctamente en GitHub."
