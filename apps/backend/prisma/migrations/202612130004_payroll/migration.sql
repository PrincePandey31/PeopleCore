ALTER TABLE "PayrollRun" ADD COLUMN "requestHash" TEXT;
ALTER TABLE "Payslip" ADD COLUMN "calculation" JSONB;
