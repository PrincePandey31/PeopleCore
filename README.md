# PeopleCore

Phase 1 is the local development foundation for an educational HRMS using synthetic data only. Express owns business records; PostgreSQL is authoritative. FastAPI will own computation rather than maintaining a second copy of employee data. Redis is reserved for caching and jobs.

## Setup (Windows)

Install Node 22, Python 3.11 or 3.12, Git, and Docker Desktop (Linux containers). Run the archive's install.ps1 with PowerShell. The installer refuses to overwrite differing files. Local infrastructure uses ports 55434 (Postgres) and 56380 (Redis), bound to loopback. Local passwords are development-only; change them for any deployment. No authentication or actual payroll execution is exposed yet.

From the project root:

```powershell
npm run dev:api
# separate terminal
npm run dev:web
# separate terminal
cd services/workforce
.\.venv\Scripts\python.exe -m uvicorn main:app --port 8100
```

API http://127.0.0.1:5100/health and /ready; UI http://localhost:3100; Python http://127.0.0.1:8100/docs.

```powershell
npm run db:validate
npm run db:generate
npm run db:migrate
npm run db:seed
npm test
npm run typecheck
npm run build
```

Seed creates one organization and five synthetic employee profiles, not login accounts. Re-running the seed is safe. Use `docker compose stop` to stop infrastructure without deleting data. Do not use `down -v` unless deliberately destroying local data.

## Data design

Tenant-scoped composite foreign keys prevent cross-organization relationships. This does not replace row-level authorization, which is planned for Phase 2. Monetary values are decimals; attendance timestamps are timezone-aware, and leave/payroll dates are calendar dates. Unique event keys prevent duplicate attendance events. A unique payroll run per organization and period plus a unique payslip per run/employee provide structural duplicate protection. Actual transactional payroll execution, immutable snapshots, overlap prevention, state validation and concurrency tests are future work. Document chunks reserve a 384-dimensional pgvector column; no embeddings or retrieval are implemented yet.

## Assessment evidence

Phase 1 contributes to assessment 03. Run the supplied tests and capture actual results locally. Do not claim completion of the full assessment until retrieval and authorization tests are implemented. Dependency versions are starter selections, not verified current security baselines; run `npm audit` and review findings before deployment. No live database or Windows installer execution was verified in the packaging environment.
