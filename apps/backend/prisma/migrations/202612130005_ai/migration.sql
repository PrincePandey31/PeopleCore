CREATE TABLE "AiRun" (
 "id" TEXT PRIMARY KEY, "organizationId" TEXT NOT NULL, "employeeId" TEXT NOT NULL,
 "idempotencyKey" TEXT NOT NULL, "requestHash" TEXT NOT NULL, "leaveId" TEXT NOT NULL,
 "channel" TEXT NOT NULL CHECK ("channel" IN ('CALENDAR','EMAIL')),
 "status" TEXT NOT NULL DEFAULT 'PENDING' CHECK ("status" IN ('PENDING','COMPLETED','REJECTED','CANCELLED')),
 "proposal" JSONB NOT NULL, "result" JSONB, "approvedBy" TEXT, "approvedAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "AiRun_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "AiRun_organizationId_leaveId_fkey" FOREIGN KEY ("organizationId","leaveId") REFERENCES "LeaveRequest"("organizationId","id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "AiRun_organizationId_employeeId_fkey" FOREIGN KEY ("organizationId","employeeId") REFERENCES "Employee"("organizationId","id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "AiRun_organizationId_employeeId_idempotencyKey_key" ON "AiRun"("organizationId","employeeId","idempotencyKey");
CREATE INDEX "AiRun_organizationId_employeeId_createdAt_idx" ON "AiRun"("organizationId","employeeId","createdAt");
CREATE TABLE "AiRequest" (
 "id" TEXT PRIMARY KEY, "organizationId" TEXT NOT NULL, "employeeId" TEXT NOT NULL,
 "outcome" TEXT NOT NULL, "promptVersion" TEXT NOT NULL, "durationMs" INTEGER NOT NULL, "sourceCount" INTEGER NOT NULL,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "AiRequest_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "AiRequest_organizationId_employeeId_fkey" FOREIGN KEY ("organizationId","employeeId") REFERENCES "Employee"("organizationId","id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "AiRequest_organizationId_employeeId_createdAt_idx" ON "AiRequest"("organizationId","employeeId","createdAt");
