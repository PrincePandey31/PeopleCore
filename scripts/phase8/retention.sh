#!/usr/bin/env bash
source "$(dirname "$0")/common.sh"
# Explicit opt-in; keep all backups younger than 14 days and the latest backup even if old.
[[ "${1:-}" == --apply ]] || { echo 'Dry run: backup files older than 14 days'; find "$STATE/backups" -maxdepth 1 -type f -name 'peoplecore-*.dump.gpg' -mtime +14 -print; exit 0; }
latest=$(find "$STATE/backups" -maxdepth 1 -type f -name 'peoplecore-*.dump.gpg' -printf '%f\n' | sort | tail -1)
while IFS= read -r -d '' f; do
 [[ $(basename "$f") == "$latest" ]] && continue
 rm -- "$f" "$f.sha256"
done < <(find "$STATE/backups" -maxdepth 1 -type f -name 'peoplecore-*.dump.gpg' -mtime +14 -print0)
