#!/usr/bin/env bash
source "$(dirname "$0")/common.sh"
require_env
umask 077
[[ -s "$CFG/backup.key" ]] || { echo 'Backup key missing; do not create a replacement for existing backups.'; exit 1; }
mkdir -p "$STATE/backups"
file="$STATE/backups/peoplecore-$(date -u +%Y%m%dT%H%M%SZ)-$$.dump.gpg"
tmp="$file.partial"
trap 'rm -f -- "$tmp"' EXIT
cloud exec -T postgres pg_dump -U peoplecore -d peoplecore -Fc --no-owner --no-acl | gpg --batch --yes --pinentry-mode loopback --passphrase-file "$CFG/backup.key" --symmetric --cipher-algo AES256 --output "$tmp"
[[ -s "$tmp" ]]
mv -- "$tmp" "$file"
(cd "$STATE/backups"; sha256sum "$(basename "$file")" > "$(basename "$file").sha256")
echo "Encrypted backup created: $file"
