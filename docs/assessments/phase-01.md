# Phase 1 — Foundation and database

## Verification checklist
- [ ] Docker services healthy (`docker compose ps`)
- [ ] Prisma schema validates, client generates, migration applies
- [ ] Seed runs twice without duplicates
- [ ] API unit tests and Python tests pass
- [ ] Type checking and frontend build pass
- [ ] Live readiness endpoint returns 200
- [ ] Database constraint smoke test passes
- [ ] Record actual outputs in assessment evidence

## Relationships
Organization -> Department -> Employee; Employee -> AttendanceEvent, LeaveBalance, LeaveRequest, SalaryComponent, PerformanceReview, Document; PayrollPeriod -> PayrollRun -> Payslip; Document -> DocumentChunk. All organization-owned relationships carry organization scope. AuditLog tracks actions.

Pending: role authorization, document ingestion and retrieval, transactional leave/payroll engines and security tests. These are not represented as implemented.
