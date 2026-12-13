
# PeopleCore – AI-Powered Human Resource Management System

PeopleCore is a full-stack Human Resource Management System (HRMS) developed to simplify employee management, attendance tracking, leave approvals, payroll processing, performance reviews and workforce analytics.

The application also integrates artificial intelligence through Groq, Retrieval-Augmented Generation (RAG) and approval-based agentic workflows to help employees access HR policies and automate selected administrative activities.

I developed this project in eight structured phases, starting with database design and backend development and progressing towards frontend development, AI integration, containerization, automated testing and secure deployment.

---

## Project Links

- **GitHub Repository:** https://github.com/PrincePandey31/PeopleCore
- **Live Application:** https://laptop-gkpsj33c.tail744475.ts.net/
- **API Documentation:** https://laptop-gkpsj33c.tail744475.ts.net/docs/
- **OpenAPI Specification:** https://laptop-gkpsj33c.tail744475.ts.net/openapi.json
- **API Readiness:** https://laptop-gkpsj33c.tail744475.ts.net/api/ready

The application is currently exposed through Tailscale Funnel with HTTPS. The live URL is available while the host machine, Docker containers and Tailscale service are running.

---

## Table of Contents

- Project Overview
- Project Objectives
- Key Features
- Technology Stack
- System Architecture
- User Roles
- Demo Accounts
- Project Structure
- Database Design
- Authentication and Security
- Attendance and Leave Management
- Payroll Processing
- Workforce Analytics
- AI and Groq Integration
- Agentic Workflows
- API Endpoints
- Installation and Setup
- Docker Deployment
- Tailscale Deployment
- Backup and Recovery
- Testing
- CI/CD Pipeline
- Development Phases
- Assessment Coverage
- Challenges and Solutions
- Project Limitations
- Future Enhancements
- Author

---

## 1. Project Overview

Managing employee information, attendance, salaries and HR policies manually can become difficult as an organization grows.

PeopleCore provides a centralized platform where administrators, HR officers, managers, employees and payroll specialists can perform their responsibilities through role-specific dashboards.

The application follows a multi-service architecture that separates the frontend, backend, database, payroll calculation engine and AI services.

The project focuses on:

- Maintainable application architecture.
- Secure employee information management.
- Role-based authorization.
- Organization-level data isolation.
- Reliable payroll calculations.
- Transactional database operations.
- AI-assisted HR activities.
- Automated testing and deployment.
- Monitoring, backup and recovery.

PeopleCore is an educational implementation using synthetic employee and payroll data.

---

## 2. Project Objectives

The main objectives of developing PeopleCore were:

1. Build a complete full-stack HR management application.
2. Implement secure authentication and role-based authorization.
3. Design a relational database with organization-level isolation.
4. Develop employee onboarding and offboarding workflows.
5. Automate attendance tracking and leave approvals.
6. Implement a reliable Python-based payroll calculation engine.
7. Provide workforce analytics through interactive dashboards.
8. Integrate AI for HR policy assistance.
9. Implement human approval for AI-generated actions.
10. Containerize application services using Docker.
11. Establish automated quality and security checks.
12. Provide secure HTTPS access and recovery procedures.

---

## 3. Key Features

### Employee Management

- Employee onboarding.
- Employee profile management.
- Employee directory.
- Department management.
- Reporting manager relationships.
- Employee offboarding.
- Employee status tracking.
- Role-based employee visibility.
- Employee document metadata.
- Employee lifecycle audit logs.

### Attendance Management

- Employee clock-in and clock-out.
- Attendance history.
- Shift configuration.
- General and overnight shift definitions.
- Attendance corrections.
- Duplicate attendance prevention.
- Role-based attendance visibility.

### Leave Management

- Annual leave.
- Sick leave.
- Personal leave.
- Unpaid leave.
- Leave balance management.
- Leave request submission.
- Manager-level approval.
- HR-level final approval.
- Leave rejection.
- Holiday management.
- Overlapping leave prevention.
- Automatic leave balance deduction after approval.

### Payroll Management

- Employee salary configuration.
- Basic salary management.
- Allowances and deductions.
- Monthly payroll periods.
- Overtime calculations.
- Unpaid leave deductions.
- Automated payroll calculations.
- Payslip generation.
- Payroll CSV export.
- Duplicate payroll execution prevention.
- Transactional payroll execution.
- Restricted salary access.

### Performance Management

- Employee performance reviews.
- Draft and published reviews.
- Manager and HR review workflows.
- Employee access to authorized reviews.
- Performance history.

### Workforce Analytics

- Employee headcount.
- Department-wise employee distribution.
- Attendance activity.
- Hiring trends.
- Offboarding activity.
- Leave utilization.
- Dashboard summaries.

### AI-Powered HR Assistant

- Natural language HR questions.
- Groq LLM integration.
- Retrieval-Augmented Generation.
- PostgreSQL pgvector integration.
- Policy-based answers.
- Source citations.
- Organization-specific knowledge retrieval.
- Role-aware document access.
- Extractive fallback when the external AI provider fails.
- AI response feedback.

### Agentic Workflows

- Leave-related reminder proposals.
- Simulated email integration.
- Simulated calendar integration.
- Human approval before action execution.
- Workflow state tracking.
- Duplicate action prevention.
- Agent activity audit logs.

### Administrative Features

- Organization-level data isolation.
- Role-specific dashboards.
- Audit trail management.
- Authentication session management.
- Service health checks.
- Database readiness checks.
- API documentation.
- Docker-based infrastructure.

---

## 4. Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| Next.js | Frontend application framework |
| React | User interface components |
| TypeScript | Type-safe frontend development |
| CSS | Application styling |
| REST API | Backend communication |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API development |
| TypeScript | Type-safe backend development |
| Prisma ORM | Database access and migrations |
| JWT | Access token authentication |
| Zod | Request validation |
| Helmet | HTTP security headers |

### Python Services

| Technology | Purpose |
|---|---|
| Python | Payroll and AI service development |
| FastAPI | Internal service APIs |
| Pydantic | Request and response validation |
| Decimal | Accurate financial calculations |
| Uvicorn | ASGI application server |
| Pytest | Python automated testing |

### Database and Infrastructure

| Technology | Purpose |
|---|---|
| PostgreSQL | Primary relational database |
| pgvector | Vector storage for HR knowledge |
| Redis | Infrastructure and connectivity support |
| Prisma Migrations | Database schema versioning |
| Docker | Application containerization |
| Docker Compose | Multi-container orchestration |

### Artificial Intelligence

| Technology | Purpose |
|---|---|
| Groq API | LLM inference |
| GPT-OSS | Configurable language model |
| RAG | HR policy knowledge retrieval |
| Deterministic Embeddings | Policy vector representation |
| Vector Similarity | Relevant policy retrieval |
| Agent State Machine | Approval-based workflows |
| Extractive Fallback | AI provider failure handling |

### DevOps and Testing

| Technology | Purpose |
|---|---|
| Git | Version control |
| GitHub | Source code hosting |
| GitHub Actions | Automated quality workflows |
| Vitest | JavaScript and TypeScript testing |
| Supertest | Backend API testing |
| Playwright | Browser testing |
| Pytest | Python testing |
| Nginx | Application gateway |
| Tailscale Funnel | Public HTTPS access |
| Caddy | Optional cloud HTTPS gateway |
| GnuPG | Encrypted database backup |

---

## 5. System Architecture

PeopleCore uses a modular service-based architecture.

The Express backend acts as the primary business application and controls access to employee, attendance, leave and payroll data.

Python services handle payroll calculations, workforce analytics and AI-related operations.

```mermaid
flowchart TD
    U[User Browser] --> T[Tailscale HTTPS Funnel]
    T --> N[Nginx Gateway]

    N --> F[Next.js Frontend]
    N --> B[Express Backend API]

    B --> P[(PostgreSQL)]
    B --> R[(Redis)]
    B --> W[FastAPI Workforce Service]
    B --> A[FastAPI AI Service]

    P --> V[pgvector Knowledge Storage]
    A --> G[Groq Cloud API]
    A --> E[Extractive Fallback]

    B --> L[Audit Logs]
    P --> K[Encrypted Backup]
```

### Architecture Responsibilities

#### Frontend Application

Provides role-specific dashboards, forms, employee information, payroll views, attendance records and the AI assistant interface.

#### Backend Application

Handles authentication, authorization, business rules, database transactions, employee operations and communication with internal Python services.

#### Workforce Service

Performs salary calculations and workforce analytics using validated input supplied by the backend.

#### AI Service

Processes authorized knowledge evidence and generates policy-related responses using Groq or extractive fallback.

#### PostgreSQL

Stores authoritative employee, attendance, leave, payroll, performance, policy and workflow data.

#### Redis

Provides supporting infrastructure and connectivity checks.

#### Nginx Gateway

Routes frontend and backend requests through a single application endpoint.

#### Tailscale Funnel

Provides public HTTPS access to the locally hosted application.

---

## 6. User Roles

PeopleCore supports five primary user roles.

### Administrator

- Manage employee records.
- Manage departments.
- Access organization-level information.
- View workforce analytics.
- Review audit logs.
- Manage authorized HR operations.

### HR Officer

- Onboard and offboard employees.
- Manage departments and shifts.
- Configure leave balances.
- Process final leave approvals.
- Correct attendance records.
- Manage performance reviews.
- Manage HR knowledge policies.

### Manager

- View direct reporting employees.
- Review team information.
- Process manager-level leave approvals.
- Participate in performance review workflows.
- Access authorized HR assistance.

### Employee

- View personal information.
- Clock in and clock out.
- View personal attendance records.
- Submit leave requests.
- Track leave approval status.
- View personal payslips.
- View published performance reviews.
- Ask questions using the HR assistant.

### Payroll Specialist

- Configure salary components.
- Manage payroll periods.
- Execute monthly payroll.
- View payroll results.
- Generate payslips.
- Export payroll records.

---

## 7. Demo Accounts

The application includes five synthetic accounts for demonstrating role-specific functionality.

**Organization ID:** `demo-org`

| Role | Email Address |
|---|---|
| Administrator | admin@peoplecore.example |
| HR Officer | hr@peoplecore.example |
| Manager | manager@peoplecore.example |
| Employee | employee@peoplecore.example |
| Payroll Specialist | payroll@peoplecore.example |

The accounts are initialized using the configured demo password during database seeding.

Demo credentials are provided privately to authorized evaluators. The public deployment should use a changed demo password instead of the original development password.

All accounts and employee records are fictional and intended for educational demonstration.

### Suggested Demonstration

1. Login as an administrator and show the employee directory.
2. Login as HR and demonstrate employee onboarding.
3. Login as an employee and submit a leave request.
4. Login as a manager and process the request.
5. Login as HR and complete the final approval.
6. Login as a payroll specialist and demonstrate payroll.
7. Login as an employee and view the payslip.
8. Ask the HR assistant a policy-related question.

---

## 8. Project Structure

```text
PeopleCore/
│
├── apps/
│   ├── backend/
│   │   ├── prisma/
│   │   │   ├── migrations/
│   │   │   ├── schema.prisma
│   │   │   └── seed.ts
│   │   ├── src/
│   │   │   ├── app.ts
│   │   │   ├── server.ts
│   │   │   ├── security.ts
│   │   │   ├── workforce.ts
│   │   │   ├── payroll.ts
│   │   │   ├── dashboard.ts
│   │   │   ├── ai.ts
│   │   │   └── ai-core.ts
│   │   └── package.json
│   │
│   └── frontend/
│       ├── app/
│       └── package.json
│
├── services/
│   └── workforce/
│       ├── main.py
│       ├── payroll.py
│       ├── ai_service.py
│       ├── ingest_policies.py
│       ├── test_main.py
│       ├── test_payroll.py
│       ├── test_ai_service.py
│       ├── test_groq_provider.py
│       └── requirements.txt
│
├── deploy/
│   ├── phase7/
│   │   └── compose.yml
│   └── phase8/
│       ├── compose.yml
│       └── Caddyfile
│
├── scripts/
│   ├── test-database.ps1
│   ├── test-phase2.ps1
│   ├── test-phase3.ps1
│   ├── test-phase4.mjs
│   ├── test-phase5.mjs
│   ├── test-phase6.mjs
│   ├── seed-ai.mjs
│   ├── start-ai.ps1
│   ├── phase7/
│   └── phase8/
│
├── tests/
│   └── browser/
│
├── docs/
│   ├── api/
│   ├── ai/
│   ├── assessments/
│   └── runbooks/
│
├── .github/
│   └── workflows/
│       ├── peoplecore-quality.yml
│       ├── peoplecore-release.yml
│       └── peoplecore-capstone.yml
│
├── compose.yml
├── package.json
└── README.md
```

---

## 9. Database Design

PostgreSQL is used as the primary database because it supports relational integrity, transactions, indexing and vector extensions.

The database schema is managed using Prisma ORM and version-controlled migrations.

### Main Database Entities

| Entity | Description |
|---|---|
| Organization | Organization-level information |
| Department | Employee department information |
| Employee | Employee identity and profile |
| AttendanceEvent | Employee clock-in and clock-out |
| Shift | Shift configuration |
| Holiday | Organization holiday records |
| LeaveBalance | Employee leave allowance |
| LeaveRequest | Leave applications and approvals |
| SalaryComponent | Salary allowances and deductions |
| PayrollPeriod | Monthly payroll period |
| PayrollRun | Payroll execution record |
| Payslip | Employee salary result |
| PerformanceReview | Employee performance information |
| Document | HR document and policy metadata |
| DocumentChunk | Searchable knowledge chunks |
| AuditLog | Recorded business activities |
| AiRun | AI workflow execution information |

### Entity Relationship Diagram

```mermaid
erDiagram
    ORGANIZATION ||--o{ DEPARTMENT : contains
    ORGANIZATION ||--o{ EMPLOYEE : employs
    DEPARTMENT ||--o{ EMPLOYEE : groups

    EMPLOYEE ||--o{ ATTENDANCE_EVENT : records
    EMPLOYEE ||--o{ LEAVE_REQUEST : submits
    EMPLOYEE ||--o{ LEAVE_BALANCE : owns
    EMPLOYEE ||--o{ SALARY_COMPONENT : receives
    EMPLOYEE ||--o{ PERFORMANCE_REVIEW : receives

    PAYROLL_PERIOD ||--o| PAYROLL_RUN : executes
    PAYROLL_RUN ||--o{ PAYSLIP : generates
    EMPLOYEE ||--o{ PAYSLIP : receives

    DOCUMENT ||--o{ DOCUMENT_CHUNK : contains
    EMPLOYEE ||--o{ AI_RUN : initiates

    ORGANIZATION ||--o{ AUDIT_LOG : maintains
```

### Database Integrity

The application uses:

- Primary and foreign keys.
- Organization-scoped relationships.
- Unique database constraints.
- Serializable transactions for sensitive workflows.
- Decimal salary values.
- Timezone-aware attendance timestamps.
- Database migrations.
- Duplicate request prevention.
- Transaction rollback on failures.

---

## 10. Authentication and Security

Security is an important part of PeopleCore because HR applications handle employee information and financial records.

### Authentication

The login process requires:

- Organization ID.
- Email address.
- Password.

Passwords are hashed before storage.

The authentication system uses short-lived JWT access tokens and rotating refresh tokens.

### Authentication Workflow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as Backend
    participant D as Database

    U->>F: Enter login credentials
    F->>A: Login request
    A->>D: Find employee and organization
    D-->>A: Employee record
    A->>A: Verify password
    A->>D: Create session
    A-->>F: Access and refresh tokens
    F-->>U: Role-specific dashboard
```

### Security Features

- Password hashing.
- JWT authentication.
- Refresh token rotation.
- Session revocation.
- Role-based access control.
- Organization-level data isolation.
- Employee status validation.
- Request validation.
- Login rate limiting.
- Security headers.
- Restricted salary visibility.
- Audit logging.
- AI policy access control.
- Secret management through environment variables.
- HTTPS through Tailscale Funnel.

Security checks are performed on the backend rather than relying only on frontend restrictions.

---

## 11. Attendance and Leave Management

### Attendance Workflow

Employees can record attendance through the dashboard.

The backend validates the employee identity, shift information and previous attendance state before creating a new event.

Attendance events use unique keys to prevent duplicate submissions.

HR officers can perform authorized attendance corrections while retaining the original event information.

### Leave Approval Workflow

```mermaid
flowchart TD
    A[Employee Submits Leave] --> B{Request Valid?}
    B -->|No| C[Request Rejected]
    B -->|Yes| D[Pending Approval]

    D --> E{Manager Approval}
    E -->|Rejected| C
    E -->|Approved| F[HR Final Review]

    F --> G{HR Decision}
    G -->|Rejected| C
    G -->|Approved| H[Leave Approved]

    H --> I[Update Leave Balance]
    I --> J[Record Audit Event]
```

The approval path depends on the employee's reporting relationship.

Leave management validates:

- Available leave balance.
- Start and end dates.
- Existing overlapping requests.
- Weekends and configured holidays.
- Employee reporting relationships.
- Approval permissions.
- Duplicate approval attempts.

Leave balance is deducted only after final approval.

---

## 12. Payroll Processing

The payroll module separates financial calculation logic from the main backend.

The Express application retrieves authorized salary information and sends validated calculation input to the internal Python workforce service.

Python uses the Decimal data type to avoid floating-point inaccuracies in financial calculations.

### Salary Components

- Basic salary.
- House rent allowance.
- Other allowances.
- Fixed deductions.
- Approved overtime.
- Unpaid leave deductions.

### Payroll Calculation

```text
Overtime Pay = Overtime Hours × Overtime Rate

Gross Salary = Basic Salary + Allowances + Overtime Pay

Unpaid Leave Deduction =
(Basic Salary + Allowances)
× Unpaid Leave Days / Working Days

Total Deductions =
Fixed Deductions + Unpaid Leave Deduction

Net Salary = Gross Salary - Total Deductions
```

### Example Salary Calculation

| Component | Amount |
|---|---:|
| Basic Salary | INR 40,000 |
| HRA | INR 10,000 |
| Overtime | INR 2,000 |
| Gross Salary | INR 52,000 |
| Fixed Deductions | INR 1,800 |
| Unpaid Leave Deduction | INR 0 |
| Net Salary | INR 50,200 |

The example uses synthetic salary values and is not intended to represent statutory payroll calculations.

### Payroll Execution Workflow

```mermaid
flowchart TD
    A[Create Payroll Period] --> B[Validate Salary Components]
    B --> C[Fetch Approved Leave]
    C --> D[Prepare Calculation Input]
    D --> E[Python Payroll Service]
    E --> F[Validate Calculated Results]
    F --> G[Database Transaction]
    G --> H[Create Payroll Run]
    H --> I[Generate Payslips]
    I --> J[Complete Payroll Period]
    J --> K[Record Audit Event]
```

### Payroll Reliability

- Unique payroll run per organization and period.
- Unique payslip per employee and payroll run.
- Idempotency keys.
- Transactional execution.
- Input and output snapshots.
- Duplicate execution protection.
- Calculation validation.
- Rollback on service failure.
- Authorized payroll exports.

Payroll execution calculates and stores salary results. It does not transfer money to bank accounts.

---

## 13. Workforce Analytics

The workforce analytics module provides summarized organizational information.

Analytics include:

- Current employee headcount.
- Department distribution.
- Employee onboarding trends.
- Offboarding event counts.
- Monthly attendance event counts.
- Leave utilization.
- Workforce dashboard summaries.

The backend prepares organization-scoped information for the Python analytics service.

The analytics service processes summarized workforce information without requiring direct access to personal employee records.

The current analytics implementation provides operational summaries rather than predictive workforce forecasting.

---

## 14. Artificial Intelligence Integration

PeopleCore integrates Groq to provide AI-assisted HR policy support.

### AI Capabilities

- Answer HR-related questions.
- Retrieve relevant policy information.
- Generate context-based answers.
- Display supporting source citations.
- Respect organization and role permissions.
- Handle AI provider failures.
- Collect response feedback.

### Example Questions

```text
How do I apply for annual leave?

Who approves my leave request?

What is the attendance correction process?

What are the employee onboarding guidelines?

How should I request a calendar reminder?
```

### Retrieval-Augmented Generation

Instead of relying entirely on a language model's general knowledge, PeopleCore retrieves authorized policy information before generating an answer.

The knowledge base uses deterministic hash embeddings and PostgreSQL pgvector.

### RAG Architecture

```mermaid
flowchart TD
    A[Employee Question] --> B[Authentication]
    B --> C[Organization and Role Validation]
    C --> D[Generate Question Embedding]
    D --> E[Retrieve Authorized Policy Chunks]
    E --> F{Relevant Evidence Available?}

    F -->|No| G[Insufficient Evidence Response]
    F -->|Yes| H[Prepare Evidence Context]

    H --> I[Groq AI Provider]
    I --> J{Provider Successful?}

    J -->|Yes| K[Grounded AI Response]
    J -->|No| L[Extractive Fallback]

    K --> M[Response with Sources]
    L --> M
```

### Groq Configuration

The application supports a configurable Groq model.

The supplied deployment configuration uses:

```env
PC7_AI_PROVIDER=groq
PC7_MODEL=openai/gpt-oss-20b
PC7_AI_ENABLED=true
```

The Groq API key must be provided through a secure environment variable or the startup script's secure prompt.

API keys must never be committed to GitHub.

### AI Security

- Organization-specific knowledge retrieval.
- Role-based policy scope.
- Restricted document access.
- Revoked and expired knowledge filtering.
- Evidence-based responses.
- Source citation validation.
- Prompt-injection defensive checks.
- Human approval before selected actions.

The AI service does not receive unrestricted database access.

---

## 15. Agentic Workflows

PeopleCore includes persistent AI-assisted workflows for selected HR activities.

For example, an employee with an approved leave request can generate a calendar reminder proposal.

The action is recorded and requires authorized human approval before execution.

```mermaid
flowchart TD
    A[User Initiates Workflow] --> B[Validate Authorization]
    B --> C[Create Action Proposal]
    C --> D[Await Human Approval]

    D -->|Reject| E[Rejected]
    D -->|Approve| F[Execute Sandbox Action]

    F --> G[Record Result]
    G --> H[Completed]
```

### Workflow Features

- Persistent workflow records.
- Approval and rejection.
- Authorization before execution.
- Idempotent action execution.
- Workflow activity tracking.
- Auditable results.
- Simulated email and calendar integrations.

The current implementation uses an explicit state machine instead of allowing a language model to execute unrestricted autonomous actions.

Email and calendar operations are sandbox demonstrations and do not send real external messages or create real calendar events.

---

## 16. API Endpoints

The backend provides REST APIs under the versioned `/v1` prefix.

When accessed through the Docker gateway, the public prefix is `/api/v1`.

### Authentication APIs

| Method | Endpoint |
|---|---|
| POST | /api/v1/auth/login |
| POST | /api/v1/auth/refresh |
| POST | /api/v1/auth/logout |
| GET | /api/v1/auth/me |

### Employee APIs

| Method | Endpoint |
|---|---|
| GET | /api/v1/employees |
| POST | /api/v1/employees |
| GET | /api/v1/employees/:id |
| POST | /api/v1/employees/:id/offboard |
| GET | /api/v1/employees/:id/salary |

### Department APIs

| Method | Endpoint |
|---|---|
| GET | /api/v1/departments |
| POST | /api/v1/departments |

### Attendance APIs

| Method | Endpoint |
|---|---|
| GET | /api/v1/attendance |
| POST | /api/v1/attendance |
| POST | /api/v1/attendance/:id/correct |
| GET | /api/v1/shifts |
| POST | /api/v1/shifts |
| GET | /api/v1/holidays |
| POST | /api/v1/holidays |

### Leave APIs

| Method | Endpoint |
|---|---|
| GET | /api/v1/leave/balances |
| POST | /api/v1/leave/balances |
| GET | /api/v1/leave/requests |
| POST | /api/v1/leave/requests |
| POST | /api/v1/leave/requests/:id/decision |

### Payroll APIs

| Method | Endpoint |
|---|---|
| GET | /api/v1/payroll/periods |
| POST | /api/v1/payroll/periods |
| PUT | /api/v1/payroll/employees/:id/components |
| POST | /api/v1/payroll/periods/:id/run |
| GET | /api/v1/payroll/runs |
| GET | /api/v1/payroll/payslips |
| GET | /api/v1/payroll/runs/:id/export |

### Analytics and Performance APIs

| Method | Endpoint |
|---|---|
| GET | /api/v1/analytics/workforce |
| GET | /api/v1/performance |
| POST | /api/v1/performance |
| POST | /api/v1/performance/:id/publish |

### Selected AI APIs

| Method | Endpoint |
|---|---|
| GET | /api/v1/ai/policies |
| PUT | /api/v1/ai/policies |
| POST | /api/v1/ai/runs |

### System APIs

| Method | Endpoint |
|---|---|
| GET | /api/health |
| GET | /api/ready |
| GET | /docs/ |
| GET | /openapi.json |

The complete API inventory, request parameters and authentication requirements are available in the OpenAPI specification and supplied Postman collection.

---

## 17. Installation and Local Setup

### Prerequisites

Install the following software:

- Git
- Node.js 22 or compatible newer version
- npm
- Python 3.11 or 3.12
- Docker Desktop
- Docker Compose
- Tailscale (optional)
- VS Code (recommended)

### Clone Repository

```bash
git clone https://github.com/PrincePandey31/PeopleCore.git
cd PeopleCore
```

### Install JavaScript Dependencies

```bash
npm ci
```

### Configure Backend Environment

For Windows PowerShell:

```powershell
Copy-Item apps/backend/.env.example apps/backend/.env
```

Update the environment file using the local database configuration.

Do not reuse development secrets in a public deployment.

### Start Local Infrastructure

```bash
docker compose up -d --wait
```

### Generate Prisma Client

```bash
npm run db:generate
```

### Validate Database Schema

```bash
npm run db:validate
```

### Apply Database Migrations

```bash
npm run db:migrate
```

### Seed Database

```bash
npm run db:seed
```

### Start Backend

```bash
npm run dev:api
```

Backend URL:

```text
http://localhost:5100
```

### Configure Python Environment

Open another PowerShell terminal:

```powershell
cd services/workforce

python -m venv .venv

.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Start the workforce service:

```powershell
.\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8100
```

### Start Frontend

From the project root, open another terminal:

```bash
npm run dev:web
```

Frontend URL:

```text
http://localhost:3100
```

### Start AI Service

From the project root:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/start-ai.ps1
```

Configure the Groq provider and backend environment according to the AI setup instructions.

For the complete integrated application, the Docker deployment described below is recommended.

---

## 18. Environment Configuration

The project uses environment variables for database access, authentication, internal service communication and AI provider configuration.

Important Docker deployment variables include:

| Variable | Purpose |
|---|---|
| PC7_DB_PASSWORD | PostgreSQL password |
| PC7_JWT_SECRET | Authentication signing secret |
| PC7_AI_TOKEN | Internal AI service authentication |
| PC7_DEMO_PASSWORD | Synthetic account password |
| PC7_PORT | Gateway host port |
| PC7_AI_PROVIDER | AI provider selection |
| PC7_MODEL | Groq model identifier |
| PC7_AI_ENABLED | Enable or disable AI |
| GROQ_API_KEY | Groq API authentication |

The startup scripts generate local deployment configuration where required.

Sensitive environment files should remain excluded from Git.

---

## 19. Docker Deployment

Docker Compose is used to run the complete application with its supporting services.

### Container Services

- Next.js frontend.
- Express backend.
- PostgreSQL with pgvector.
- Redis.
- Python workforce service.
- Python AI service.
- Database migration and initialization.
- Nginx gateway.

### First-Time Docker Build

From the repository root:

```powershell
powershell -NoProfile `
  -ExecutionPolicy Bypass `
  -File scripts/phase7/start.ps1 `
  -Groq `
  -Build
```

Enter the Groq API key when prompted.

The first build requires sufficient storage and internet connectivity.

### Start Existing Docker Images

If the images are already built:

```powershell
powershell -NoProfile `
  -ExecutionPolicy Bypass `
  -File scripts/phase7/start.ps1 `
  -Groq
```

This avoids rebuilding existing images.

Images must be rebuilt when application source or dependencies change.

### Gateway Port

The default gateway port is `8091`.

The current demonstration deployment uses port `8095` to avoid conflicts with other applications.

Configure the following value in `.env.phase7`:

```env
PC7_PORT=8095
```

### Check Container Status

```powershell
docker compose `
  --env-file .env.phase7 `
  -f deploy/phase7/compose.yml `
  ps -a
```

### Check Application Readiness

```powershell
Invoke-RestMethod http://localhost:8095/api/ready
```

### Seed AI Knowledge

Set the configured synthetic demo password in the local environment, then run:

```powershell
docker compose `
  --env-file .env.phase7 `
  -f deploy/phase7/compose.yml `
  exec -T -w /app `
  -e PEOPLECORE_TEST_API=http://127.0.0.1:5100 `
  -e PEOPLECORE_DEMO_PASSWORD `
  api node scripts/seed-ai.mjs
```

### Stop Application

```powershell
docker compose `
  --env-file .env.phase7 `
  -f deploy/phase7/compose.yml `
  down
```

Do not use `down -v` unless intentionally deleting stored application data.

---

## 20. Public Deployment with Tailscale

The current application is hosted locally using Docker and exposed to the internet through Tailscale Funnel.

Tailscale Funnel provides an HTTPS endpoint without requiring a purchased domain name or a dedicated cloud virtual machine.

### Deployment Architecture

```mermaid
flowchart LR
    A[Internet User] -->|HTTPS| B[Tailscale Funnel]
    B --> C[Windows Host]
    C --> D[Nginx Port 8095]
    D --> E[Docker Application Stack]
    E --> F[(PostgreSQL)]
    E --> G[Python Services]
    G --> H[Groq API]
```

### Check Tailscale

```powershell
tailscale status
tailscale funnel status
```

### Enable Public Access

After verifying application readiness, changing default credentials and checking the running container dependencies:

```powershell
tailscale funnel --bg 8095
```

This uses public HTTPS port 443 and replaces any existing Funnel mapping on that port.

### Verify Public URL

```powershell
tailscale funnel status
```

Current demonstration URL:

```text
https://laptop-gkpsj33c.tail744475.ts.net/
```

### Verify API

```powershell
Invoke-RestMethod `
  https://laptop-gkpsj33c.tail744475.ts.net/api/ready
```

### Deployment Requirements

For the public application to remain accessible:

- The host laptop must remain powered on.
- Docker Desktop must remain running.
- Application containers must remain running.
- Tailscale must remain connected.
- An active internet connection is required.

The website is not hosted on an independent cloud server.

### Optional Cloud Deployment

Phase 8 also provides a Linux cloud VM deployment configuration using Docker Compose and Caddy.

The cloud deployment package includes:

- Ubuntu setup scripts.
- HTTPS configuration.
- Automatic certificate management.
- Random secret generation.
- Database backup scripts.
- Restore verification scripts.
- Monitoring scripts.
- Incident simulation.
- AI provider switching.

The optional cloud VM configuration has been prepared but is separate from the current Tailscale deployment.

---

## 21. Backup and Disaster Recovery

Phase 8 includes database backup and recovery scripts for the Linux deployment configuration.

### Backup Features

- PostgreSQL logical database dumps.
- AES-256 encryption using GnuPG.
- SHA-256 integrity checks.
- Restricted backup permissions.
- Backup retention procedures.
- Temporary database restore verification.

### Create Backup

On a configured Linux cloud deployment:

```bash
bash scripts/phase8/backup.sh
```

### Verify Restore

```bash
bash scripts/phase8/restore-check.sh /path/to/backup.dump.gpg
```

The restore verification script uses a separate temporary database to avoid overwriting active application records.

### Backup Retention

```bash
bash scripts/phase8/retention.sh
```

### Monitoring

```bash
bash scripts/phase8/monitor.sh
```

Monitoring checks include service readiness, disk usage and selected AI outcome metrics.

The Linux backup scripts require configuration before use. The current Windows/Tailscale deployment requires its own backup execution and restore evidence.

Off-site backup storage and encryption key management remain operator responsibilities.

---

## 22. Incident Management

Incident simulation is included in the final capstone phase.

The objective is to verify application behavior when a sensitive operation fails, is duplicated or is attempted without appropriate authorization.

### Incident Scenarios

| Scenario | Expected Behavior |
|---|---|
| Incorrect payroll calculation | Detect invalid calculation results |
| Duplicate payroll request | Return existing run or reject conflicting input |
| Unauthorized salary access | Deny request |
| Duplicate attendance event | Prevent duplicate record |
| Unauthorized attendance correction | Deny request |
| Cross-organization AI retrieval | Block unauthorized evidence |
| Duplicate agent approval | Prevent duplicate action |
| AI provider failure | Use fallback or safe unavailable response |
| AI service recovery | Restore assistant functionality |

Incident simulations should run against disposable synthetic environments rather than the publicly available application.

### AI Failure Recovery

For the configured Linux deployment:

```bash
bash scripts/phase8/ai-mode.sh extractive
```

Disable AI temporarily:

```bash
bash scripts/phase8/ai-mode.sh off
```

Restore Groq integration:

```bash
bash scripts/phase8/ai-mode.sh groq
```

The ordinary employee management, attendance, leave and payroll features do not require successful LLM inference.

---

## 23. Testing and Quality Assurance

PeopleCore includes backend, frontend, Python, integration and browser testing.

### Backend Tests

```bash
npm test
```

### Type Checking

```bash
npm run typecheck
```

### Frontend Tests

```bash
npm test -w @peoplecore/frontend
```

### Application Build

```bash
npm run build
```

### Python Tests

```powershell
cd services/workforce

.\.venv\Scripts\python.exe -m pytest -q
```

### Database Validation

```bash
npm run db:validate
```

### Container Integration Tests

```powershell
powershell -NoProfile `
  -ExecutionPolicy Bypass `
  -File scripts/phase7/test-stack.ps1
```

### AI Evaluation

```bash
node --experimental-strip-types scripts/phase7/evaluate-ai.mjs
```

### API Contract Verification

```bash
node scripts/phase7/check-contracts.mjs
```

### Browser Testing

Install the browser test project dependencies if required:

```bash
npm ci --prefix tests/browser
```

For Windows, use the installed Microsoft Edge browser:

```powershell
$env:PEOPLECORE_BROWSER = "msedge"

$env:PEOPLECORE_WEB_URL = "http://localhost:8095"

npm test --prefix tests/browser
```

Ensure the demo password is configured and the AI policies are seeded before running browser tests.

Browser coverage includes employee login, authorized navigation, assistant interaction and logout.

### Dependency Security Audit

```bash
npm audit
```

### Previously Reported Test Results

| Test Category | Passed |
|---|---:|
| Backend Tests | 29 |
| Frontend Tests | 7 |
| Python Tests | 21 |
| Total | 57 |

Additional synthetic AI integration checks covered authorization, tenant isolation, revocation and concurrent idempotency.

A subsequent local npm security audit reported zero vulnerabilities after dependency remediation.

These results relate to previously tested development versions. Final release, Docker image and CI verification must be performed against the latest commit.

---

## 24. CI/CD Pipeline

GitHub Actions is used to automate application quality checks.

### Quality Workflow

The quality workflow includes:

- Dependency installation.
- Dependency vulnerability scanning.
- Application image builds.
- Database migration checks.
- Backend tests.
- Frontend tests.
- Python tests.
- Integration tests.
- API documentation verification.
- AI evaluation.
- Browser smoke tests.
- Test evidence collection.

### Release Workflow

The release workflow provides an additional build and quality verification process before deployment.

Deployment remains an explicitly approved operator action.

### Capstone Workflow

The capstone workflow provides an isolated environment for testing reliability and incident scenarios.

### CI Architecture

```mermaid
flowchart TD
    A[Git Commit or Pull Request] --> B[GitHub Actions]
    B --> C[Dependency Audit]
    B --> D[Docker Build]

    D --> E[Database Initialization]
    E --> F[Automated Tests]
    F --> G[Integration Tests]
    G --> H[AI Evaluation]
    H --> I[Browser Tests]

    C --> J[Quality Review]
    I --> J

    J -->|Passed| K[Approved Merge or Release]
    J -->|Failed| L[Review Logs and Fix]
```

### GitHub Workflows

```text
.github/workflows/peoplecore-quality.yml
.github/workflows/peoplecore-release.yml
.github/workflows/peoplecore-capstone.yml
```

Workflow definitions are included in the project. Final successful workflow runs should be verified before declaring release readiness.

---

## 25. Development Phases

The application was developed using an incremental phase-based approach.

### Phase 1 – Project Foundation and Database

- Monorepo initialization.
- Backend and frontend setup.
- PostgreSQL configuration.
- Redis infrastructure.
- Prisma ORM configuration.
- Database schema design.
- Initial migrations.
- Synthetic organization data.

### Phase 2 – Authentication and Employee Management

- Employee authentication.
- Password hashing.
- JWT access tokens.
- Refresh token sessions.
- Role-based access control.
- Employee onboarding.
- Department management.
- Employee offboarding.
- Audit logging.

### Phase 3 – Attendance and Leave Management

- Shift management.
- Attendance events.
- Attendance corrections.
- Holiday management.
- Leave balances.
- Leave requests.
- Manager approval.
- HR approval.
- Transactional consistency.

### Phase 4 – Payroll and Workforce Analytics

- Python payroll engine.
- Salary components.
- Payroll period management.
- Financial calculations.
- Overtime.
- Payslips.
- Duplicate payroll protection.
- Workforce analytics.
- Payroll CSV export.

### Phase 5 – Frontend Dashboard

- Next.js frontend.
- Authentication interface.
- Role-specific dashboards.
- Employee management interface.
- Attendance and leave screens.
- Payroll interface.
- Performance reviews.
- Workforce summaries.

### Phase 6 – AI and Agentic Integration

- HR assistant.
- Groq provider integration.
- Knowledge ingestion.
- Vector retrieval.
- RAG.
- Policy citations.
- AI authorization.
- Human approval workflows.
- Sandbox integrations.
- AI fallback.

### Phase 7 – Testing, Security and DevOps

- Docker configuration.
- Nginx gateway.
- Automated testing.
- GitHub Actions workflows.
- Dependency security remediation.
- API documentation.
- Postman collection.
- AI evaluation.
- Browser smoke testing.

### Phase 8 – Deployment and Final Capstone

- Public HTTPS deployment.
- Tailscale Funnel configuration.
- Optional Linux cloud deployment.
- Encrypted backup tooling.
- Restore verification tooling.
- Monitoring.
- Incident simulation.
- Final project documentation.

---

## 26. Assessment Coverage

The development phases are mapped to the 15 technical assessments.

| Assessment | Topic | Development Phase |
|---|---|---|
| 01 | HRMS Frontend | 5, 6, 7 |
| 02 | Backend API Development | 2–6 |
| 03 | HR Database Design | 1, 3, 4, 6 |
| 04 | HR Data Security | 2, 6, 7 |
| 05 | Python Payroll Engine | 4 |
| 06 | Workforce Analytics | 4, 6 |
| 07 | Attendance and Leave | 3, 6, 8 |
| 08 | Third-Party Integrations | 6 |
| 09 | Docker Containerization | 7, 8 |
| 10 | Git Governance | 7 |
| 11 | CI/CD Pipeline | 7, 8 |
| 12 | Testing and Quality Assurance | 3–8 |
| 13 | API Documentation | 7 |
| 14 | Secure Deployment | 8 |
| 15 | Incident Simulation | 8 |

Detailed phase documentation is available in:

```text
docs/assessments/
```

The mapping describes implementation coverage and does not represent independent certification of every assessment requirement.

---

## 27. Git and Version Control

I used a feature-based development approach to separate major application modules and maintain a structured development history.

The development workflow includes:

1. Create a feature branch.
2. Implement a specific application module.
3. Run relevant automated tests.
4. Review code and database changes.
5. Commit the implementation.
6. Push the feature branch.
7. Create a pull request.
8. Review CI results.
9. Merge approved changes.

### Example Git Workflow

```bash
git checkout -b feature/new-module

git status

git add .

git commit -m "Implement new HRMS module"

git push -u origin feature/new-module
```

Sensitive environment files, API keys, generated dependencies and private backup files must not be committed.

---

## 28. Challenges Faced and Solutions

### Authentication and Authorization

One of the important challenges was ensuring that employees could only access information permitted by their role.

I addressed this by implementing backend authorization checks, organization-scoped queries, authenticated sessions and role-specific data access.

### Payroll Consistency

Repeated or concurrent payroll requests could potentially generate duplicate salary records.

I addressed this using idempotency keys, database constraints and transactional payroll execution.

### Financial Calculation Accuracy

Floating-point arithmetic can introduce precision issues in salary calculations.

The Python payroll engine uses Decimal arithmetic to improve financial calculation reliability.

### Attendance and Leave Integrity

Duplicate attendance events and overlapping leave requests can create inconsistent employee records.

The application uses unique event keys, date validation and transactional approval workflows.

### AI Data Security

An HR assistant should not retrieve unauthorized information belonging to another organization or employee.

The retrieval pipeline applies organization and policy-scope checks before preparing evidence for the AI provider.

### AI Provider Availability

External AI services may become unavailable due to network errors, service limitations or provider failures.

I implemented an extractive fallback so that authorized policy information can still be returned without depending entirely on Groq.

### Dependency Vulnerabilities

Security audits identified vulnerabilities in application dependencies.

I updated affected packages and applied dependency overrides where required, followed by additional audit and compatibility checks.

### Browser Testing

Browser installation and runner configuration introduced challenges in the CI environment.

The workflow was adjusted to support preinstalled Chrome on the hosted runner and Microsoft Edge for local testing, reducing unnecessary browser downloads.

### Deployment Resources

Running multiple services on a limited local development machine required careful resource management.

Docker images were reused where appropriate, services were separated, and Tailscale Funnel was selected as the current public deployment method instead of provisioning an unavailable free cloud VM.

---

## 29. Project Limitations

PeopleCore is an educational HRMS implementation rather than a certified production payroll application.

Current limitations include:

- No real banking or salary transfer integration.
- No statutory tax or jurisdiction-specific payroll compliance.
- No real external email delivery.
- No live calendar synchronization.
- Limited document storage functionality.
- Deterministic rather than neural embeddings.
- No full MCP server implementation.
- No durable distributed background job scheduler.
- Limited advanced workforce analytics.
- No high-availability database architecture.
- Limited production-grade AI token and cost monitoring.
- Public website availability depends on the host machine.
- Final release and disaster recovery evidence require additional verification.

Only fictional employee information should be used in the demonstration environment.

---

## 30. Future Enhancements

Future improvements to PeopleCore could include:

- Dedicated cloud deployment.
- Employee self-service mobile application.
- biometric attendance integration.
- Employee document upload and secure object storage.
- Real email notification service.
- Google Calendar integration.
- MCP-based integration services.
- Recruitment and applicant tracking.
- AI-powered resume screening with human review.
- Employee skills and training management.
- Advanced workforce forecasting.
- Employee-specific shift rosters.
- Configurable statutory payroll rules.
- Automated off-site backups.
- Distributed background workers.
- Advanced observability.
- Improved semantic embeddings.
- Automated scaling and high availability.

---

## 31. Learning Outcomes

Through this project, I gained practical experience in:

- Full-stack application development.
- REST API architecture.
- TypeScript development.
- Relational database design.
- Prisma ORM and database migrations.
- Authentication and authorization.
- Secure employee information management.
- Transactional business logic.
- Financial calculations using Python.
- FastAPI service development.
- Multi-service application architecture.
- Retrieval-Augmented Generation.
- LLM provider integration.
- Human approval workflows.
- Docker containerization.
- Git and GitHub development workflows.
- CI/CD pipeline configuration.
- Automated testing.
- Dependency security management.
- HTTPS deployment.
- Database backup and disaster recovery planning.

The project also helped me understand the importance of consistency, security, maintainability and failure handling when developing applications involving business and financial information.

---

## 32. Conclusion

PeopleCore is a full-stack Human Resource Management System that combines traditional HR management features with modern AI-assisted functionality.

The project integrates employee management, attendance, leave approvals, payroll processing, performance reviews, workforce analytics and HR policy assistance into a centralized application.

The modular architecture separates business operations, database management, financial calculations and artificial intelligence services.

Developing the application in structured phases allowed me to progressively implement new modules while focusing on security, database integrity and maintainability.

Docker, GitHub Actions, automated testing and Tailscale HTTPS deployment provided practical experience with application delivery and DevOps workflows.

PeopleCore demonstrates my understanding of full-stack software development, backend engineering, Python services, database management, artificial intelligence integration and application deployment.

---

## 33. Author

**Prince Pandey**

B.Tech – Computer Science and Engineering (Artificial Intelligence)

Medi-Caps University, Indore

### Technical Interests

- Python Development
- Backend Engineering
- Full-Stack Development
- Artificial Intelligence
- Machine Learning
- Database Engineering
- REST API Development
- Generative AI
- DevOps

### GitHub

https://github.com/PrincePandey31

### Project Repository

https://github.com/PrincePandey31/PeopleCore

---

## Disclaimer

PeopleCore is developed for educational, technical assessment and demonstration purposes.

All employee records, payroll amounts, HR policies and demo accounts are synthetic. The application should not be used for processing real employee information or legally compliant payroll without further security, privacy and regulatory review.

---

Developed by Prince Pandey.
