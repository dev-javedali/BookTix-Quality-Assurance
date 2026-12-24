#!/usr/bin/env bash
set -euo pipefail
test "${BOOKTIX_QA_DISPOSABLE:-}" = true
test "${BOOKTIX_UI_BASE:-}" = http://127.0.0.1:5173
test "${BOOKTIX_API_BASE:-}" = http://127.0.0.1:8080
mkdir -p security-evidence
chmod a+rwx security-evidence
image=ghcr.io/zaproxy/zaproxy:stable
docker pull "$image"
docker image inspect --format '{{json .RepoDigests}}' "$image" | tee security-evidence/zap-image.json
for scope in frontend api; do
  if [ "$scope" = frontend ]; then target=http://127.0.0.1:5173/; else target=http://127.0.0.1:5173/api/v1/movies; fi
  set +e
  docker run --rm --network host -v "$(pwd)/security-evidence:/zap/wrk:rw" "$image" zap-baseline.py -t "$target" -m 1 -T 5 -I -J "$scope.json" -r "$scope.html" -w "$scope.md" 2>&1 | tee "security-evidence/$scope.log"
  code=${PIPESTATUS[0]}
  set -e
  echo "$code" >"security-evidence/$scope.exit"
  test "$code" -lt 3
  test -s "security-evidence/$scope.json"
done
python docs/security-testing/summarize-zap.py security-evidence
