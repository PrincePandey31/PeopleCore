CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE "Organization" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "name" TEXT NOT NULL
);
CREATE TABLE "Department" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "organizationId" TEXT NOT NULL,
  "name" TEXT NOT NULL
);
CREATE TABLE "Employee" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "organizationId" TEXT NOT NULL,
  "departmentId" TEXT NOT NULL,
  "managerId" TEXT,
  "email" TEXT NOT NULL,
  "fullName" TEXT NOT NULL,
  "role" TEXT NOT NULL DEFAULT 'EMPLOYEE',
  "status" TEXT NOT NULL DEFAULT 'ACTIVE',
  "hiredOn" DATE NOT NULL
);
CREATE TABLE "Shift" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "organizationId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "startMinute" INTEGER NOT NULL,
  "endMinute" INTEGER NOT NULL,
  "timezone" TEXT NOT NULL
);
CREATE TABLE "AttendanceEvent" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "organizationId" TEXT NOT NULL,
  "employeeId" TEXT NOT NULL,
  "shiftId" TEXT,
  "eventType" TEXT NOT NULL,
  "occurredAt" TIMESTAMPTZ(3) NOT NULL,
  "eventKey" TEXT NOT NULL
);
CREATE TABLE "LeaveBalance" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "organizationId" TEXT NOT NULL,
  "employeeId" TEXT NOT NULL,
  "year" INTEGER NOT NULL,
  "leaveType" TEXT NOT NULL,
  "remainingDays" DECIMAL(8,2) NOT NULL
);
CREATE TABLE "LeaveRequest" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "organizationId" TEXT NOT NULL,
  "employeeId" TEXT NOT NULL,
  "startDate" DATE NOT NULL,
  "endDate" DATE NOT NULL,
  "leaveType" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'PENDING'
);
CREATE TABLE "SalaryComponent" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "organizationId" TEXT NOT NULL,
  "employeeId" TEXT NOT NULL,
  "code" TEXT NOT NULL,
  "kind" TEXT NOT NULL,
  "amount" DECIMAL(14,2) NOT NULL
);
CREATE TABLE "PayrollPeriod" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "organizationId" TEXT NOT NULL,
  "startDate" DATE NOT NULL,
  "endDate" DATE NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'DRAFT'
);
CREATE TABLE "PayrollRun" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "organizationId" TEXT NOT NULL,
  "periodId" TEXT NOT NULL,
  "idempotencyKey" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'DRAFT'
);
CREATE TABLE "Payslip" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "organizationId" TEXT NOT NULL,
  "runId" TEXT NOT NULL,
  "employeeId" TEXT NOT NULL,
  "gross" DECIMAL(14,2) NOT NULL,
  "deductions" DECIMAL(14,2) NOT NULL,
  "net" DECIMAL(14,2) NOT NULL
);
CREATE TABLE "PerformanceReview" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "organizationId" TEXT NOT NULL,
  "employeeId" TEXT NOT NULL,
  "summary" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'DRAFT'
);
CREATE TABLE "Document" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "organizationId" TEXT NOT NULL,
  "employeeId" TEXT,
  "title" TEXT NOT NULL,
  "storageKey" TEXT NOT NULL,
  "accessScope" TEXT NOT NULL,
  "revokedAt" TIMESTAMP(3),
  "retentionUntil" TIMESTAMP(3)
);
CREATE TABLE "DocumentChunk" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "organizationId" TEXT NOT NULL,
  "documentId" TEXT NOT NULL,
  "ordinal" INTEGER NOT NULL,
  "content" TEXT NOT NULL,
  "embeddingVersion" TEXT NOT NULL,
  "embedding" vector(384)
);
CREATE TABLE "AuditLog" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "organizationId" TEXT NOT NULL,
  "actorId" TEXT,
  "action" TEXT NOT NULL,
  "resourceId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX "Department_organizationId_id_key" ON "Department" ("organizationId", "id");
CREATE UNIQUE INDEX "Department_organizationId_name_key" ON "Department" ("organizationId", "name");
ALTER TABLE "Department" ADD CONSTRAINT "Department_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE UNIQUE INDEX "Employee_organizationId_id_key" ON "Employee" ("organizationId", "id");
CREATE UNIQUE INDEX "Employee_organizationId_email_key" ON "Employee" ("organizationId", "email");
CREATE INDEX "Employee_organizationId_departmentId_idx" ON "Employee" ("organizationId", "departmentId");
CREATE INDEX "Employee_organizationId_managerId_idx" ON "Employee" ("organizationId", "managerId");
ALTER TABLE "Employee" ADD CONSTRAINT "Employee_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Employee" ADD CONSTRAINT "Employee_organizationId_departmentId_fkey" FOREIGN KEY ("organizationId", "departmentId") REFERENCES "Department"("organizationId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Employee" ADD CONSTRAINT "Employee_organizationId_managerId_fkey" FOREIGN KEY ("organizationId", "managerId") REFERENCES "Employee"("organizationId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE UNIQUE INDEX "Shift_organizationId_id_key" ON "Shift" ("organizationId", "id");
ALTER TABLE "Shift" ADD CONSTRAINT "Shift_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE UNIQUE INDEX "AttendanceEvent_organizationId_id_key" ON "AttendanceEvent" ("organizationId", "id");
CREATE UNIQUE INDEX "AttendanceEvent_organizationId_eventKey_key" ON "AttendanceEvent" ("organizationId", "eventKey");
CREATE INDEX "AttendanceEvent_organizationId_employeeId_idx" ON "AttendanceEvent" ("organizationId", "employeeId");
CREATE INDEX "AttendanceEvent_organizationId_shiftId_idx" ON "AttendanceEvent" ("organizationId", "shiftId");
ALTER TABLE "AttendanceEvent" ADD CONSTRAINT "AttendanceEvent_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "AttendanceEvent" ADD CONSTRAINT "AttendanceEvent_organizationId_employeeId_fkey" FOREIGN KEY ("organizationId", "employeeId") REFERENCES "Employee"("organizationId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "AttendanceEvent" ADD CONSTRAINT "AttendanceEvent_organizationId_shiftId_fkey" FOREIGN KEY ("organizationId", "shiftId") REFERENCES "Shift"("organizationId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE UNIQUE INDEX "LeaveBalance_organizationId_id_key" ON "LeaveBalance" ("organizationId", "id");
CREATE UNIQUE INDEX "LeaveBalance_organizationId_employeeId_year_leaveType_key" ON "LeaveBalance" ("organizationId", "employeeId", "year", "leaveType");
CREATE INDEX "LeaveBalance_organizationId_employeeId_idx" ON "LeaveBalance" ("organizationId", "employeeId");
ALTER TABLE "LeaveBalance" ADD CONSTRAINT "LeaveBalance_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "LeaveBalance" ADD CONSTRAINT "LeaveBalance_organizationId_employeeId_fkey" FOREIGN KEY ("organizationId", "employeeId") REFERENCES "Employee"("organizationId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE UNIQUE INDEX "LeaveRequest_organizationId_id_key" ON "LeaveRequest" ("organizationId", "id");
CREATE INDEX "LeaveRequest_organizationId_employeeId_idx" ON "LeaveRequest" ("organizationId", "employeeId");
ALTER TABLE "LeaveRequest" ADD CONSTRAINT "LeaveRequest_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "LeaveRequest" ADD CONSTRAINT "LeaveRequest_organizationId_employeeId_fkey" FOREIGN KEY ("organizationId", "employeeId") REFERENCES "Employee"("organizationId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE UNIQUE INDEX "SalaryComponent_organizationId_id_key" ON "SalaryComponent" ("organizationId", "id");
CREATE UNIQUE INDEX "SalaryComponent_organizationId_employeeId_code_key" ON "SalaryComponent" ("organizationId", "employeeId", "code");
CREATE INDEX "SalaryComponent_organizationId_employeeId_idx" ON "SalaryComponent" ("organizationId", "employeeId");
ALTER TABLE "SalaryComponent" ADD CONSTRAINT "SalaryComponent_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "SalaryComponent" ADD CONSTRAINT "SalaryComponent_organizationId_employeeId_fkey" FOREIGN KEY ("organizationId", "employeeId") REFERENCES "Employee"("organizationId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE UNIQUE INDEX "PayrollPeriod_organizationId_id_key" ON "PayrollPeriod" ("organizationId", "id");
CREATE UNIQUE INDEX "PayrollPeriod_organizationId_startDate_endDate_key" ON "PayrollPeriod" ("organizationId", "startDate", "endDate");
ALTER TABLE "PayrollPeriod" ADD CONSTRAINT "PayrollPeriod_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE UNIQUE INDEX "PayrollRun_organizationId_id_key" ON "PayrollRun" ("organizationId", "id");
CREATE UNIQUE INDEX "PayrollRun_organizationId_periodId_key" ON "PayrollRun" ("organizationId", "periodId");
CREATE UNIQUE INDEX "PayrollRun_organizationId_idempotencyKey_key" ON "PayrollRun" ("organizationId", "idempotencyKey");
CREATE INDEX "PayrollRun_organizationId_periodId_idx" ON "PayrollRun" ("organizationId", "periodId");
ALTER TABLE "PayrollRun" ADD CONSTRAINT "PayrollRun_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "PayrollRun" ADD CONSTRAINT "PayrollRun_organizationId_periodId_fkey" FOREIGN KEY ("organizationId", "periodId") REFERENCES "PayrollPeriod"("organizationId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE UNIQUE INDEX "Payslip_organizationId_id_key" ON "Payslip" ("organizationId", "id");
CREATE UNIQUE INDEX "Payslip_organizationId_runId_employeeId_key" ON "Payslip" ("organizationId", "runId", "employeeId");
CREATE INDEX "Payslip_organizationId_runId_idx" ON "Payslip" ("organizationId", "runId");
CREATE INDEX "Payslip_organizationId_employeeId_idx" ON "Payslip" ("organizationId", "employeeId");
ALTER TABLE "Payslip" ADD CONSTRAINT "Payslip_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Payslip" ADD CONSTRAINT "Payslip_organizationId_runId_fkey" FOREIGN KEY ("organizationId", "runId") REFERENCES "PayrollRun"("organizationId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Payslip" ADD CONSTRAINT "Payslip_organizationId_employeeId_fkey" FOREIGN KEY ("organizationId", "employeeId") REFERENCES "Employee"("organizationId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE UNIQUE INDEX "PerformanceReview_organizationId_id_key" ON "PerformanceReview" ("organizationId", "id");
CREATE INDEX "PerformanceReview_organizationId_employeeId_idx" ON "PerformanceReview" ("organizationId", "employeeId");
ALTER TABLE "PerformanceReview" ADD CONSTRAINT "PerformanceReview_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "PerformanceReview" ADD CONSTRAINT "PerformanceReview_organizationId_employeeId_fkey" FOREIGN KEY ("organizationId", "employeeId") REFERENCES "Employee"("organizationId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE UNIQUE INDEX "Document_organizationId_id_key" ON "Document" ("organizationId", "id");
CREATE INDEX "Document_organizationId_employeeId_idx" ON "Document" ("organizationId", "employeeId");
ALTER TABLE "Document" ADD CONSTRAINT "Document_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Document" ADD CONSTRAINT "Document_organizationId_employeeId_fkey" FOREIGN KEY ("organizationId", "employeeId") REFERENCES "Employee"("organizationId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE UNIQUE INDEX "DocumentChunk_organizationId_id_key" ON "DocumentChunk" ("organizationId", "id");
CREATE UNIQUE INDEX "DocumentChunk_organizationId_documentId_ordinal_key" ON "DocumentChunk" ("organizationId", "documentId", "ordinal");
CREATE INDEX "DocumentChunk_organizationId_documentId_idx" ON "DocumentChunk" ("organizationId", "documentId");
ALTER TABLE "DocumentChunk" ADD CONSTRAINT "DocumentChunk_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "DocumentChunk" ADD CONSTRAINT "DocumentChunk_organizationId_documentId_fkey" FOREIGN KEY ("organizationId", "documentId") REFERENCES "Document"("organizationId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE UNIQUE INDEX "AuditLog_organizationId_id_key" ON "AuditLog" ("organizationId", "id");
CREATE INDEX "AuditLog_organizationId_actorId_idx" ON "AuditLog" ("organizationId", "actorId");
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_organizationId_actorId_fkey" FOREIGN KEY ("organizationId", "actorId") REFERENCES "Employee"("organizationId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Shift" ADD CONSTRAINT "Shift_valid_values" CHECK ("startMinute" BETWEEN 0 AND 1439 AND "endMinute" BETWEEN 0 AND 1439 AND "startMinute" <> "endMinute");
ALTER TABLE "LeaveBalance" ADD CONSTRAINT "LeaveBalance_valid_values" CHECK ("remainingDays" >= 0);
ALTER TABLE "LeaveRequest" ADD CONSTRAINT "LeaveRequest_valid_values" CHECK ("startDate" <= "endDate");
ALTER TABLE "PayrollPeriod" ADD CONSTRAINT "PayrollPeriod_valid_values" CHECK ("startDate" <= "endDate");
ALTER TABLE "SalaryComponent" ADD CONSTRAINT "SalaryComponent_valid_values" CHECK ("amount" >= 0);
ALTER TABLE "Payslip" ADD CONSTRAINT "Payslip_valid_values" CHECK ("gross" >= 0 AND "deductions" >= 0 AND "net" = "gross" - "deductions" AND "net" >= 0);
