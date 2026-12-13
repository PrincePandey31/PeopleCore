#!/usr/bin/env bash
source "$(dirname "$0")/common.sh"
require_env
# The cloud service already has DEMO_PASSWORD; no secret passed on command line.
cloud exec -T -w /app api sh -c 'PEOPLECORE_DEMO_PASSWORD="$DEMO_PASSWORD" PEOPLECORE_TEST_API=http://127.0.0.1:5100 node scripts/seed-ai.mjs'
