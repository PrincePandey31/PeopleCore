#!/usr/bin/env bash
source "$(dirname "$0")/common.sh"
require_env
umask 077
[[ "${1:-}" == --approved ]] || { echo 'Review passing CI, security audit and release approval; then use --approved.'; exit 1; }
[[ -z "$(git status --porcelain --untracked-files=normal)" ]] || { echo 'Deploy only a clean committed checkout.'; exit 1; }
[[ -f package-lock.json ]] || { echo 'Commit the tested dependency lockfile.'; exit 1; }
mkdir -p "$STATE/evidence"
cloud config --quiet
cloud --parallel 1 build
cloud run --rm --no-deps --entrypoint npm -w /app api audit --audit-level=high
cloud run --rm --no-deps --entrypoint npm -w /app api audit --omit=dev --audit-level=high
# Never overwrite an existing cloud DB. Snapshot it before applying migrations.
if cloud ps --status running --services | grep -qx postgres; then bash scripts/phase8/backup.sh; fi
cloud up -d --no-build --wait --wait-timeout 240
cloud ps -a
for i in $(seq 1 30); do
  if curl -fsS --max-time 10 "https://$(value PC8_DOMAIN)/api/ready" >/dev/null; then
    git rev-parse HEAD > "$STATE/evidence/deployed-commit.txt"
    echo "Website: https://$(value PC8_DOMAIN)"; exit 0
  fi
  sleep 5
done
echo 'HTTPS readiness not verified. Inspect DNS, ports 80/443 and gateway logs.' >&2
exit 1
