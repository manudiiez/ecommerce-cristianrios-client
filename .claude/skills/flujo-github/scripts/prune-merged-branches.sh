#!/usr/bin/env bash
# flujo-github — Borra ramas que ya están completamente incluidas en main o develop (sin commits propios),
# en GitHub y en local. Nunca toca main/master/testing/develop/remoto ni la rama actual.
#
# Uso: prune-merged-branches.sh [--dry-run] [--remote-only] [--repo owner/nombre]
set -euo pipefail

DRY=0; LOCAL=1; REPO=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --dry-run) DRY=1 ;;
    --remote-only) LOCAL=0 ;;
    --repo) REPO="$2"; shift ;;
    -h|--help) sed -n '2,5p' "$0"; exit 0 ;;
    *) echo "Opción desconocida: $1" >&2; exit 64 ;;
  esac
  shift
done

[[ -n "$REPO" ]] || REPO="$(gh repo view --json nameWithOwner --jq .nameWithOwner)"
PERMANENT_RE='^(main|master|testing|develop|remoto)$'

git fetch --prune --quiet origin

bases=()
for b in main develop; do git rev-parse --verify --quiet "origin/$b" >/dev/null && bases+=("origin/$b"); done
(( ${#bases[@]} )) || { echo "No hay origin/main ni origin/develop." >&2; exit 1; }

is_merged() {  # $1 ref
  local base
  for base in "${bases[@]}"; do
    git merge-base --is-ancestor "$1" "$base" && return 0
  done
  return 1
}

echo "Repositorio: $REPO  (bases: ${bases[*]})$( (( DRY )) && echo '  — DRY RUN')"
current="$(git branch --show-current)"
deleted=0; kept=()

while read -r b; do
  ref="origin/$b"
  [[ "$b" =~ $PERMANENT_RE || "$b" == "HEAD" ]] && continue
  if is_merged "$ref"; then
    echo "  - origin/$b"
    (( DRY )) || gh api -X DELETE "repos/$REPO/git/refs/heads/$b" >/dev/null
    deleted=$((deleted+1))
  else
    kept+=("origin/$b ($(git rev-list --count "${bases[0]}..$ref") commit(s) propios)")
  fi
done < <(git for-each-ref --format='%(refname:lstrip=3)' refs/remotes/origin)

if (( LOCAL )); then
  while read -r b; do
    [[ "$b" =~ $PERMANENT_RE || "$b" == "$current" ]] && continue
    if is_merged "$b"; then
      echo "  - (local) $b"
      (( DRY )) || git branch -D "$b" >/dev/null
      deleted=$((deleted+1))
    else
      kept+=("(local) $b")
    fi
  done < <(git for-each-ref --format='%(refname:short)' refs/heads)
fi

(( DRY )) || git fetch --prune --quiet origin
echo "Borradas: $deleted"
for k in "${kept[@]+"${kept[@]}"}"; do echo "  = se conserva $k"; done
