#!/usr/bin/env bash
source "$(dirname "$0")/common.sh"
[[ "${1:-}" == --synthetic ]] || { echo 'Use --synthetic to create a disposable incident stack.'; exit 1; }
umask 077
mkdir -p "$STATE/evidence"
# Never inherit cloud secrets or provider configuration into a drill.
unset GROQ_API_KEY PC7_DB_PASSWORD PC7_JWT_SECRET PC7_AI_TOKEN PC7_DEMO_PASSWORD PC7_PORT PC7_AI_PROVIDER PC7_MODEL PC7_AI_ENABLED
name="pc8-drill-$(date +%s)-$$"
envfile=$(mktemp)
hex() { openssl rand -hex 32; }
cat > "$envfile" <<EOF
PC7_DB_PASSWORD=$(hex)
PC7_JWT_SECRET=$(hex)
PC7_AI_TOKEN=$(hex)
PC7_DEMO_PASSWORD=PeopleCoreDemo!2026
PC7_PORT=18091
PC7_AI_PROVIDER=extractive
PC7_AI_ENABLED=true
EOF
dc(){ docker compose -p "$name" --env-file "$envfile" -f deploy/phase7/compose.yml "$@"; }
cleanup(){ dc down -v --remove-orphans >/dev/null || echo "Cleanup failed for disposable project $name" >&2; rm -f "$envfile"; }
trap cleanup EXIT
run(){ dc exec -T -w /app api "$@"; }
{
  date -u +%FT%TZ
  dc up -d --no-build --wait --wait-timeout 240
  run env PEOPLECORE_TEST_MONTH=2099-01 node scripts/test-phase4.mjs
  run env PEOPLECORE_TEST_SYNTHETIC=1 PEOPLECORE_TEST_API=http://127.0.0.1:5100 node scripts/test-phase6.mjs
  run node scripts/phase8/incident-probe.mjs attendance
  dc restart api
  for i in $(seq 1 30); do if curl -fsS http://127.0.0.1:18091/api/ready >/dev/null; then break; fi; sleep 2; done
  curl -fsS http://127.0.0.1:18091/api/ready
  run env PEOPLECORE_DEMO_PASSWORD=PeopleCoreDemo!2026 PEOPLECORE_TEST_API=http://127.0.0.1:5100 node scripts/seed-ai.mjs
  dc stop ai
  run node scripts/phase8/incident-probe.mjs fallback
  dc start ai
  for i in $(seq 1 30); do if dc exec -T ai python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8101/ready',timeout=2)"; then break; fi; sleep 2; done
  run node scripts/phase8/incident-probe.mjs recovered
  echo 'PASS: payroll totals/duplicates, salary authorization, attendance, agent approvals, AI outage and recovery'
} 2>&1 | tee "$STATE/evidence/incident-$name.txt"
