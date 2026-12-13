ALTER TABLE "AttendanceEvent" ADD COLUMN "correctedAt" TIMESTAMP(3), ADD COLUMN "correctedFrom" TIMESTAMP(3), ADD COLUMN "correctionReason" TEXT;
ALTER TABLE "LeaveRequest" ADD COLUMN "days" INTEGER NOT NULL DEFAULT 0;
CREATE TABLE "Holiday" ("id" TEXT NOT NULL PRIMARY KEY, "organizationId" TEXT NOT NULL REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE, "date" DATE NOT NULL, "name" TEXT NOT NULL);
CREATE UNIQUE INDEX "Holiday_organizationId_date_key" ON "Holiday"("organizationId","date");
ALTER TABLE "LeaveRequest" ADD CONSTRAINT "LeaveRequest_days_nonnegative" CHECK ("days" >= 0);
