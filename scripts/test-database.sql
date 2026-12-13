BEGIN;
INSERT INTO "Organization" (id,name) VALUES ('test-org-a','Test A'),('test-org-b','Test B');
INSERT INTO "Department" (id,"organizationId",name) VALUES ('test-dept','test-org-a','Test');
DO $$ BEGIN
  BEGIN
    INSERT INTO "Employee" (id,"organizationId","departmentId",email,"fullName","hiredOn") VALUES ('test-emp','test-org-b','test-dept','test@example.invalid','Test',CURRENT_DATE);
    RAISE EXCEPTION 'Cross-tenant foreign key failed to reject insert';
  EXCEPTION WHEN foreign_key_violation THEN NULL;
  END;
END $$;
INSERT INTO "PayrollPeriod" (id,"organizationId","startDate","endDate") VALUES ('test-period','test-org-a','2026-01-01','2026-01-31');
INSERT INTO "PayrollRun" (id,"organizationId","periodId","idempotencyKey") VALUES ('test-run','test-org-a','test-period','test-key');
DO $$ BEGIN
  BEGIN
    INSERT INTO "PayrollRun" (id,"organizationId","periodId","idempotencyKey") VALUES ('test-run2','test-org-a','test-period','test-key2');
    RAISE EXCEPTION 'Duplicate payroll run accepted';
  EXCEPTION WHEN unique_violation THEN NULL;
  END;
END $$;
ROLLBACK;
SELECT 'Database constraint smoke checks passed' AS result;
