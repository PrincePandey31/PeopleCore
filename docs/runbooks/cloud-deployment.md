# PeopleCore cloud deployment

This is a production-like **synthetic demonstration**, not a real HR/payroll service. Deploy only after review of the quality and release workflows, security scans, and capstone results. No real personal information or payroll instructions may be used.

## Infrastructure

I selected an Ubuntu 24.04 x86-64 VM with Docker Engine and Compose, Caddy as the TLS gateway, and Groq or the extractive provider. Azure for Students is one option. VM compute, disk, public IP, backups and traffic may use credits; verify the actual estimated cost, remaining credits, quotas and spending controls first. A practical starting size for building on the VM is 2 vCPU/8 GB RAM and 40–64 GB disk (not a guaranteed free SKU). Choose an approved region and SSH key. Use the public IP configuration's DNS name label to get an Azure-provided hostname; no purchased domain is needed if the label works. Allow inbound TCP 80/443 and SSH 22 only from your IP where possible. Never open database, Redis or internal API ports. Configure cloud budget alerts and deallocate the VM when not needed; disks and IPs may still accrue charges.

References: https://azure.microsoft.com/en-in/free/students ; https://learn.microsoft.com/en-us/azure/virtual-network/ip-services/virtual-network-public-ip-address ; https://docs.docker.com/engine/install/ubuntu/ ; https://caddyserver.com/docs/automatic-https .

## Deploy a reviewed commit

From the VM (Linux Bash, not Windows PowerShell):

```bash
git clone https://github.com/PrincePandey31/PeopleCore.git
cd PeopleCore
git checkout main
bash scripts/phase8/bootstrap-ubuntu.sh
```

If the repository is private, authenticate using an approved read-only deploy key or SSH rather than putting a token in the URL. Reconnect SSH after Docker group setup (root-equivalent permissions). Make sure the cloned main includes all eight phases and the resolved lockfile. Record the exact commit SHA and successful CI run. The existing `PeopleCore release approval gate` can be dispatched on main; configure the `peoplecore-release` environment with required reviewers if supported by your GitHub plan. The `--approved` flag is an operator acknowledgement, not a cryptographic attestation of CI.

```bash
cd ~/PeopleCore
bash scripts/phase8/init-cloud.sh
bash scripts/phase8/deploy.sh --approved
bash scripts/phase8/seed-cloud.sh
bash scripts/phase8/monitor.sh
```

Use the actual DNS hostname at the prompt and paste the Groq key only into the hidden prompt. Enter an empty key for extractive mode. All secrets are stored in `~/.config/peoplecore/cloud.env` (mode 600) outside the repository. The backup key is in the same directory; keep it separately off-VM. Caddy obtains and renews public TLS certificates after DNS resolves and ports 80/443 are reachable. Only the Caddy gateway publishes ports. Swagger is accessible at `/docs/`, the API at `/api/v1`, readiness at `/api/ready`. Caddy replaces Nginx for this cloud stack; Phase 7 remains unchanged. Browser auth remains in memory; a reload requires login. Do not expose demo credentials in public documentation. To view the randomly generated synthetic password privately in SSH:

```bash
sed -n 's/^PC7_DEMO_PASSWORD=//p' ~/.config/peoplecore/cloud.env
```

All five roles use `demo-org` and `admin`, `hr`, `manager`, `employee`, `payroll` @ `peoplecore.example`. Existing passwords are not rotated by rerunning seed. The cloud DB is separate from the local DB. Share the randomized demo credentials only with your evaluator, and restrict public access when not needed. This stack is intended for one small VM, not high availability. Docker environment secrets remain visible to privileged VM operators.

## Operations

```bash
bash scripts/phase8/monitor.sh
bash scripts/phase8/backup.sh
# Supply the exact path printed by backup.sh
bash scripts/phase8/restore-check.sh /path/to/peoplecore-backup.dump.gpg
bash scripts/phase8/retention.sh            # preview only
bash scripts/phase8/retention.sh --apply    # after checking off-site copies
```

Backup is a PostgreSQL custom dump encrypted by GnuPG AES-256, with a ciphertext SHA-256 checksum. Restore verification uses a **new temporary database**, checks pgvector and demo records plus payroll uniqueness, and drops that temporary database. It never overwrites the active database. Copy encrypted backups and checksum files to separate protected storage; keep the key in a separate secure location. Local retention: 14 days, always retain latest backup. Full disaster recovery requires a fresh VM, the exact reviewed commit, secrets, the key and a tested restore plan. The restore-check command is not an in-place production recovery command. Retention of HR records and audit logs requires a domain policy; no automated legal retention claim is made.

Optional scheduling: `crontab -e` on the VM, using your actual absolute repo path and an account with Docker permissions. Example daily backup at 02:00 VM time and monitoring every 15 minutes:

```cron
0 2 * * * /bin/bash /home/azureuser/PeopleCore/scripts/phase8/backup.sh
*/15 * * * * /bin/bash /home/azureuser/PeopleCore/scripts/phase8/monitor.sh
```

Set up an external alert destination separately (cron alone is not alert delivery). Monitor checks HTTPS, AI readiness, aggregate AI outcome/latency and agent status, disk occupancy. Thresholds: disk >=85%, fallback/unavailable >20% with >=10 requests, mean outcome latency >8s. No token/cost telemetry is implemented; review Groq console usage and set provider limits. Review logs without displaying secret environment files. Redis is not used as an authoritative payroll data store.

AI emergency switches (may briefly restart API):

```bash
bash scripts/phase8/ai-mode.sh off
bash scripts/phase8/ai-mode.sh extractive
bash scripts/phase8/ai-mode.sh groq
```

Use only synthetic policy content with Groq. If key rotation is needed, edit cloud.env privately on the VM and recreate AI/API using the mode script. For app updates, take an encrypted backup, confirm rollback compatibility with migrations, then deploy the new reviewed commit. Do not automatically roll back database migrations; use a tested recovery plan. For diagnostics: `docker compose --env-file ~/.config/peoplecore/cloud.env -f deploy/phase8/compose.yml ps -a` and `logs --tail 80 gateway api ai`. Do not publish raw logs or configuration with secrets.

To stop compute containers without removing volumes:

```bash
docker compose --env-file ~/.config/peoplecore/cloud.env -f deploy/phase8/compose.yml down
```

Do not add `-v`. Verify Azure cost and backup retention separately.
