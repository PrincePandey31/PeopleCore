#!/usr/bin/env bash
source "$(dirname "$0")/common.sh"
umask 077
mkdir -p "$CFG" "$STATE/backups" "$STATE/evidence"
chmod 700 "$CFG" "$STATE" "$STATE/backups" "$STATE/evidence"
if [[ -e "$ENVFILE" ]]; then echo 'Existing cloud configuration preserved.'; exit 0; fi
read -rp 'Public DNS hostname (no https://): ' domain
[[ "$domain" =~ ^[A-Za-z0-9]([A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,}$ && "$domain" != *..* ]] || { echo 'Invalid DNS hostname'; exit 1; }
read -rsp 'Groq API key (Enter for extractive mode): ' key; echo
[[ -z "$key" || "$key" =~ ^[A-Za-z0-9_-]+$ ]] || { echo 'Invalid key format'; exit 1; }
provider=extractive; [[ -z "$key" ]] || provider=groq
hex() { openssl rand -hex 32; }
if [[ ! -e "$CFG/backup.key" ]]; then (set -o noclobber; hex > "$CFG/backup.key"); fi
( set -o noclobber; cat > "$ENVFILE" <<EOF
PC8_DOMAIN=$domain
PC7_DB_PASSWORD=$(hex)
PC7_JWT_SECRET=$(hex)
PC7_AI_TOKEN=$(hex)
PC7_DEMO_PASSWORD=PC8-$(openssl rand -hex 16)
PC7_AI_ENABLED=true
PC7_AI_PROVIDER=$provider
PC7_MODEL=openai/gpt-oss-20b
GROQ_API_KEY=$key
EOF
)
unset key
chmod 600 "$ENVFILE" "$CFG/backup.key"
echo 'Configuration stored outside Git. Save the backup key separately in a secure location.'
