#!/bin/sh
set -eu

origin=${1:?Usage: scripts/check-worker.sh https://host}
failed=0
for path in / /login /app /beasiswa /api/auth/get-session /api/competitions /api/trainings /icon/sd.webp; do
  status=$(curl -sS --max-time 30 -o /dev/null -w '%{http_code}' "${origin%/}$path") || status=000
  printf '%s %s\n' "$status" "$path"
  [ "$status" = 200 ] || failed=1
done
exit "$failed"
