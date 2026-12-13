# Phase 5 – HRMS frontend and performance reviews

## Run locally

Requires Phase 4 installed and migrated, Node.js 22.13+, Python environment from Phase 4, and Docker Desktop. Stop running app processes before the upgrade. Extract the Phase 5 archive and execute `install.ps1 -Root "$HOME\PeopleCore"`. It compares replacement files with the original Phase 4 or identical Phase 5 versions, ignoring CRLF/LF differences, and backs up old source outside the repository. It never resets the database. It applies pending migrations from earlier phases; no new schema migration is necessary because PerformanceReview was already defined.

From the repository root in three terminals:

```powershell
npm run dev:api
```

```powershell
cd services/workforce
.\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8100
```

```powershell
npm run dev:web
```

Open http://localhost:3100. Demo account organization: `demo-org`. Emails: `admin`, `hr`, `manager`, `employee`, `payroll` followed by `@peoplecore.example`. Default password from Phase 2: `PeopleCoreDemo!2026`, unless changed. No new credentials or employee data are seeded. The optional demo account buttons only fill the email and organization; never the password. Disable NEXT_PUBLIC_DEMO_MODE for any non-demo environment.

## Design

Next.js client UI, TanStack Query cache and responsive CSS. Access/refresh tokens live in memory only; reloading the page requires sign-in. The refresh endpoint is called once for concurrent 401 responses; 403 responses are not retried. Sign-out revokes the session when the server is reachable and clears local state. API permission checks are authoritative. The directory, attendance, leave, payslips, payroll, analytics, audit and document metadata panels call the real Phase 2–4 APIs. No dashboard statistics are fabricated. Overview cards count loaded records, not organization-wide totals. Currency display is INR; payroll arithmetic remains in the Python service. Do not expose this local demo to the public with shared credentials.

Performance endpoints: GET /v1/performance?page=1, POST /v1/performance {employeeId,summary}, POST /v1/performance/:id/publish. HR/admin and direct managers can create/publish reviews for active authorized employees other than themselves. Employees only see their own published reviews; draft access is restricted to HR/admin and direct managers. Transactions include audit events. Payroll specialist gets a tenant-scoped minimal employee list from GET /v1/payroll/eligible-employees?page=1; it does not expand general employee-directory permissions.

## Verify

```powershell
npm test
npm test -w @peoplecore/frontend
npm run typecheck
npm run build -w @peoplecore/frontend
node scripts/test-phase5.mjs
```

The last command requires the API running and the original five demo accounts. If you changed their shared password, set PEOPLECORE_DEMO_PASSWORD in the current shell. The read-only smoke test logs in once per role, checks dashboard data and rejected unauthorized calls, then logs out. Avoid repeated logins within one minute because the existing backend rate limit permits 10 login/refresh attempts per IP per minute.

For an optional write test on synthetic data only, set `$env:PEOPLECORE_TEST_WRITE='1'` before running the smoke script. This creates and publishes a persistent synthetic review. Clear the environment flag after the test. Inspect the manager and employee views manually. Use DevTools to check no tokens are in localStorage/sessionStorage, test keyboard focus, and narrow the viewport to mobile width. Capture actual evidence only after successful runs.

## Known limitations

No AI assistant until Phase 6. No file upload/download storage (document metadata only); no real banking. Dashboard payroll runs with empty overtime adjustments; Phase 4 API handles reviewed overtime inputs. Review lifecycle is draft/publish only. No edit/delete or ratings. Some APIs cap the first 100 rows, and directory filtering searches the current page. Browser end-to-end/React Testing Library coverage and full security review are future work. This package was tested with dependency-free TypeScript/Node unit tests; full dependency installation, backend tests, build, Windows execution, database and browser checks must be run locally.
