#!/usr/bin/env bash
source "$(dirname "$0")/common.sh"
require_env
umask 077
mkdir -p "$STATE/evidence"
status=0
{
  date -u +%FT%TZ
  curl -fsS --max-time 15 -o /dev/null -w 'HTTPS readiness HTTP %{http_code}, total %{time_total}s\n' "https://$(value PC8_DOMAIN)/api/ready" || status=1
  cloud ps -a || status=1
  cloud exec -T ai python -c "import urllib.request; print(urllib.request.urlopen('http://127.0.0.1:8101/ready',timeout=5).read().decode())" || status=1
  cloud exec -T api node /app/scripts/phase8/metrics.mjs || status=1
  df -h / | tail -1
  used=$(df -P / | awk 'NR==2 {gsub(/%/,"",$5); print $5}')
  if (( used >= 85 )); then echo 'ALERT: disk >=85%'; status=1; fi
} > "$STATE/evidence/latest-monitor.txt" 2>&1
cat "$STATE/evidence/latest-monitor.txt"
exit "$status"
