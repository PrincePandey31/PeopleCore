import { describe,it,expect,vi } from "vitest";
import express from "express";
import request from "supertest";
import type { PrismaClient } from "@prisma/client";
import { checkTotals, fingerprint, monthBounds, payrollRoutes } from "../src/payroll.js";

describe("payroll foundation",()=>{
 it("handles leap year boundaries",()=>{expect(monthBounds("2028-02").endDate.toISOString().slice(0,10)).toBe("2028-02-29");expect(()=>monthBounds("2026-13")).toThrow();});
 it("canonicalizes adjustment order and money",()=>{const a={employeeId:"a",overtimeHours:"2",overtimeRate:"10"},b={...a,employeeId:"b"};expect(fingerprint([a,b])).toBe(fingerprint([b,{...a,overtimeHours:"2.00"}]));expect(fingerprint([a])).not.toBe(fingerprint([b]));});
 it("reconciles decimal totals",()=>{const x={employeeId:"a",base:"0.10",allowances:"0.20",overtime:"0",unpaidDeduction:"0",fixedDeductions:"0.10",gross:"0.30",deductions:"0.10",net:"0.20",ruleVersion:"monthly-v1" as const};expect(checkTotals(x)).toBe(true);expect(checkTotals({...x,net:"0.21"})).toBe(false);});
 it("denies non-payroll execution before database access",async()=>{const app=express();app.use(express.json(),(_q,s,n)=>{s.locals.actor={id:"e",organizationId:"o",role:"HR"};n();},payrollRoutes({} as PrismaClient));expect((await request(app).post("/payroll/periods/p/run").send({idempotencyKey:"test"})).status).toBe(403);});
 it("limits employee payslips to own tenant and id",async()=>{const findMany=vi.fn().mockResolvedValue([]);const app=express();app.use((_q,s,n)=>{s.locals.actor={id:"e",organizationId:"o",role:"EMPLOYEE"};n();},payrollRoutes({payslip:{findMany}} as unknown as PrismaClient));expect((await request(app).get("/payroll/payslips")).status).toBe(200);expect(findMany.mock.calls[0][0].where).toMatchObject({organizationId:"o",employeeId:"e"});});
});
