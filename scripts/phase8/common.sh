#!/usr/bin/env bash
set -euo pipefail
ROOT=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd)
cd "$ROOT"
# The dedicated env file is authoritative; do not allow inherited Phase 7 variables to override it.
unset PC8_DOMAIN PC7_DB_PASSWORD PC7_JWT_SECRET PC7_AI_TOKEN PC7_DEMO_PASSWORD PC7_PORT PC7_AI_PROVIDER PC7_MODEL PC7_AI_ENABLED GROQ_API_KEY
CFG="${XDG_CONFIG_HOME:-$HOME/.config}/peoplecore"
STATE="${XDG_STATE_HOME:-$HOME/.local/state}/peoplecore"
ENVFILE="$CFG/cloud.env"
cloud() { docker compose --env-file "$ENVFILE" -f deploy/phase8/compose.yml "$@"; }
require_env() { [[ -f "$ENVFILE" ]] || { echo 'Run init-cloud.sh first' >&2; exit 1; }; }
value() { sed -n "s/^$1=//p" "$ENVFILE"; }
