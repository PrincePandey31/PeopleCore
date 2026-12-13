# PeopleCore — Final implementation and assessment report

## Purpose
PeopleCore is a synthetic HRMS for employee records, attendance, leave, payroll preparation, payslips, performance reviews and HR policy assistance. The project is structured into eight development phases mapped to the 15 Orion LMS assessments. Node/Express owns authoritative business records in PostgreSQL; Next.js provides the five role dashboards; FastAPI performs Decimal payroll, workforce analytics and AI evidence selection; Redis is used for readiness/infrastructure. pgvector stores policy chunks using versioned deterministic hash embeddings. Groq is optional, with an extractive fallback. The model selects evidence but does not directly access the database or execute payroll. The agent is an explicit persistent state machine with approval, scope checks and audit events.

## System / data flow
```mermaid
flowchart LR
 Browser -->|HTTPS| Caddy
 Caddy --> Web[Next.js]
 Caddy --> API[Express]
 API --> PG[(PostgreSQL + pgvector)]
 API --> Redis[(Redis)]
 API --> Payroll[FastAPI payroll]
 API --> AI[FastAPI AI]
 AI -->|Synthetic evidence only| Groq
 PG -->|Encrypted logical dump| Backup[Backup storage]
```

## Database relationships (simplified)
```mermaid
erDiagram
 ORGANIZATION ||--o{ DEPARTMENT : contains
 ORGANIZATION ||--o{ EMPLOYEE : employs
 DEPARTMENT ||--o{ EMPLOYEE : groups
 EMPLOYEE ||--o{ ATTENDANCE_EVENT : records
 EMPLOYEE ||--o{ LEAVE_REQUEST : submits
 EMPLOYEE ||--o{ LEAVE_BALANCE : owns
 EMPLOYEE ||--o{ SALARY_COMPONENT : receives
 PAYROLL_PERIOD ||--o| PAYROLL_RUN : executes
 PAYROLL_RUN ||--o{ PAYSLIP : creates
 EMPLOYEE ||--o{ PAYSLIP : receives
 DOCUMENT ||--o{ DOCUMENT_CHUNK : indexes
 EMPLOYEE ||--o{ AI_RUN : proposes
```
Actual composite foreign keys, unique constraints and fields are in `apps/backend/prisma/schema.prisma` and the migrations. The ER diagram is illustrative, not a replacement for schema inspection.

## Assessment mapping and evidence checklist
| Assessment | Phases | Evidence to provide |
|---|---|---|
| 01 HRMS frontend | 5,6,7 | Five role screens, Playwright and assistant citations |
| 02 HRMS APIs | 2–6 | API tests, request validation, versioned AI contracts |
| 03 HR database | 1,3,4,6 | Prisma schema, migrations, vector isolation |
| 04 HR security | 2,6,7 | RBAC, salary denial, tenant and prompt-injection tests |
| 05 Python payroll | 4 | Decimal calculation unit tests and benchmark |
| 06 Workforce analytics | 4,6 | Reports, typed service, provider fallback |
| 07 Attendance and leave | 3,6,8 | Attendance, approval transactions and state machine |
| 08 Integrations | 6 | Sandbox email/calendar, tool schemas; document metadata only |
| 09 Docker | 7,8 | Compose config, image and health evidence |
| 10 Governance | 7 | PR review, prompt versioning, protected branch settings |
| 11 CI/CD | 7,8 | Successful quality, release and capstone workflow links |
| 12 Testing | 3–8 | Payroll concurrency, AI evaluation, browser results |
| 13 API docs | 7 | OpenAPI, Swagger and Postman collection |
| 14 Secure deployment | 8 | Public TLS, private services, encrypted backup and restore, monitoring |
| 15 Incident simulation | 8 | Incident drill results and root-cause report |

## Prior reported test results (not a final release certificate)
The learner reported 29 backend tests, 7 frontend tests, 21 Python tests and Phase 6 live integration checks passed on the local machine. A later npm audit reported zero vulnerabilities with Prisma 6 overrides. These must be rerun against the final commit and final Docker images. Phase 7 CI/browser verification and actual cloud deployment are not assumed complete.

## Final evidence record
- Repository: https://github.com/PrincePandey31/PeopleCore
- Final commit SHA: **record after merge**
- Live application URL and API base: **record after successful TLS deployment**
- Quality/release/capstone CI links: **record actual passing runs**
- Backup checksum / restore log / monitoring evidence: **record actual results**
- Browser screenshots and demo video: **record after verification**
- Incident report: **complete docs/runbooks/incident-response.md template**

## Demo sequence (about 5 minutes)
1. Explain architecture and synthetic-only design.
2. HR onboards an employee, configures a shift and leave allowance.
3. Employee records attendance and requests leave; manager and HR approve.
4. Payroll specialist creates a fresh demo period, sets salary components, runs payroll, repeats the request, and shows the unchanged run ID. Employee views a personal payslip. Demonstrate a role denial.
5. Show HR assistant citations, provider mode and approval of a sandbox reminder. Show quality run, TLS URL, encrypted backup/restore output, and incident recovery evidence.

## Known limitations
Not a legally compliant payroll system. No real banking, real email delivery, live calendar synchronization, full MCP server, neural embeddings, model-driven autonomous tool selection, durable job scheduler, document object storage, statutory tax computation, mid-month proration, production-grade token/cost telemetry or automated alert destination. Some API documentation is illustrative rather than exhaustive schema validation. Tests do not establish production-grade security. Cloud backup is encrypted but off-site copying, key escrow, cloud disk encryption confirmation and legal retention require operator action. Single VM, no HA. Caddy certificate issuance, cloud build, backup/restore and incident tests require live execution. Use assessment handbook and evaluator feedback for remaining gaps.
