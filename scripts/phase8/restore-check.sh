#!/usr/bin/env bash
source "$(dirname "$0")/common.sh"
require_env
umask 077
file=$(realpath -- "${1:?Supply encrypted backup path}")
[[ -f "$file" && -f "$file.sha256" && -s "$CFG/backup.key" ]]
(cd "$(dirname "$file")"; sha256sum --check --strict "$(basename "$file").sha256")
# New database only; never restore into peoplecore.
db="pc_restore_$(date -u +%Y%m%d%H%M%S)_$$"
cloud exec -T postgres createdb -U peoplecore -T template0 "$db"
cleanup() { cloud exec -T postgres dropdb -U peoplecore --if-exists "$db" >/dev/null || echo "Temporary DB cleanup required: $db" >&2; }
trap cleanup EXIT
gpg --batch --pinentry-mode loopback --passphrase-file "$CFG/backup.key" --decrypt "$file" | cloud exec -T postgres pg_restore -U peoplecore -d "$db" --no-owner --no-acl --exit-on-error
cloud exec -T postgres psql -X -v ON_ERROR_STOP=1 -U peoplecore -d "$db" <<'SQL'
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_extension WHERE extname='vector') THEN RAISE EXCEPTION 'vector extension missing'; END IF;
 IF (SELECT count(*) FROM "Employee" WHERE "organizationId"='demo-org') < 5 THEN RAISE EXCEPTION 'demo employees missing'; END IF;
 IF EXISTS (SELECT 1 FROM "PayrollRun" GROUP BY "organizationId", "periodId" HAVING count(*)>1) THEN RAISE EXCEPTION 'duplicate payroll runs'; END IF;
 IF EXISTS (SELECT 1 FROM "Payslip" GROUP BY "organizationId", "runId", "employeeId" HAVING count(*)>1) THEN RAISE EXCEPTION 'duplicate payslips'; END IF;
END $$;
SELECT 'employees' AS entity,count(*) FROM "Employee" UNION ALL SELECT 'payroll_runs',count(*) FROM "PayrollRun" UNION ALL SELECT 'payslips',count(*) FROM "Payslip" UNION ALL SELECT 'ai_runs',count(*) FROM "AiRun";
SQL
mkdir -p "$STATE/evidence"
printf '%s restore verified: %s\n' "$(date -u +%FT%TZ)" "$(basename "$file")" | tee -a "$STATE/evidence/restore.txt"
