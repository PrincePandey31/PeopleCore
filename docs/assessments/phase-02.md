# Phase 2: Identity and employee lifecycle

Local synthetic tenant `demo-org`. Login uses organization ID, email and password. Access tokens expire after 15 minutes; hashed refresh tokens rotate and expire after seven days. Every protected request checks the current employee status and session. Logout and offboarding revoke sessions. New onboarding creates only employee-role accounts. HR and admin may onboard and offboard ordinary employees; managers see direct reports and themselves. Salary access is limited to the employee and payroll specialists within the tenant. Document listing exposes authorized metadata only, excluding expired and revoked records. Actual document upload/download and storage are deferred to Phase 6. Audit events accompany lifecycle changes in the same transaction.

Routes under /v1: POST auth/login, auth/refresh, auth/logout; GET auth/me, departments, employees, employees/:id, employees/:id/salary, documents, audit; POST departments, employees, employees/:id/offboard.

Run npm test and npm run typecheck. Use the local smoke script after starting the API. Never use demo credentials or the process-local login limiter in production. Distributed limiting, reviewed JWT library, deeper concurrency tests, AI security, real document storage and deployment hardening remain later work. Do not claim complete assessment 02 or 04 on the basis of this phase alone.
