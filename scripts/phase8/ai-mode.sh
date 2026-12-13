#!/usr/bin/env bash
source "$(dirname "$0")/common.sh"
require_env
mode="${1:-}"
case "$mode" in
  off) enabled=false; provider=extractive;;
  extractive) enabled=true; provider=extractive;;
  groq) enabled=true; provider=groq; [[ -n "$(value GROQ_API_KEY)" ]] || { echo 'Set GROQ_API_KEY securely in cloud.env first'; exit 1; };;
  *) echo 'Usage: ai-mode.sh off|extractive|groq'; exit 1;;
esac
umask 077
tmp=$(mktemp "$CFG/cloud.XXXXXX")
trap 'rm -f "$tmp"' EXIT
sed -e "s/^PC7_AI_ENABLED=.*/PC7_AI_ENABLED=$enabled/" -e "s/^PC7_AI_PROVIDER=.*/PC7_AI_PROVIDER=$provider/" "$ENVFILE" > "$tmp"
mv "$tmp" "$ENVFILE"
cloud up -d --no-deps --no-build --force-recreate ai api
printf 'Configured AI enabled=%s provider=%s; verify monitor and normal HR operations.\n' "$enabled" "$provider"
