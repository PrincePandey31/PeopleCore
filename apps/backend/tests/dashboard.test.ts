import {describe,it,expect} from "vitest";
import request from "supertest";
import {PrismaClient} from "@prisma/client";
import {createApp} from "../src/app.js";
import {securityRoutes} from "../src/security.js";
import {canReview,reviewScope} from "../src/dashboard.js";
const key="test-only-secret-abcdefghijklmnopqrstuvwxyz";
const manager={id:"m",organizationId:"o",role:"MANAGER"};
const e={id:"e",organizationId:"o",managerId:"m",status:"ACTIVE"};
describe("dashboard authorization",()=>{
 it("restricts review creation to active direct reports",()=>{expect(canReview(manager,e)).toBe(true);expect(canReview(manager,{...e,managerId:"other"})).toBe(false);expect(canReview(manager,{...e,status:"INACTIVE"})).toBe(false);});
 it("rejects self and cross-tenant reviews even for HR",()=>{const hr={...manager,role:"HR"};expect(canReview(hr,{...e,id:"m"})).toBe(false);expect(canReview(hr,{...e,organizationId:"other"})).toBe(false);});
 it("only exposes published personal reviews to employees",()=>{expect(reviewScope({...manager,role:"EMPLOYEE"})).toEqual({organizationId:"o",OR:[{employeeId:"m",status:"PUBLISHED"}]});});
 it("rejects anonymous dashboard endpoints",async()=>{const app=createApp(undefined,securityRoutes({} as PrismaClient,key));expect((await request(app).get("/v1/performance")).status).toBe(401);expect((await request(app).get("/v1/payroll/eligible-employees")).status).toBe(401);});
});
