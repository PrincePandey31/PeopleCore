import { describe,it,expect } from "vitest";
import { shiftMinutes,validZone,workingDays,overlaps,workforceRoutes } from "../src/workforce.js";
import express from "express";
import request from "supertest";
import type {PrismaClient} from "@prisma/client";
describe("workforce rules",()=>{
 it("handles overnight shifts",()=>expect(shiftMinutes(1320,360)).toBe(480));
 it("validates timezone",()=>{expect(validZone("Asia/Kolkata")).toBe(true);expect(validZone("invalid")).toBe(false);});
 it("excludes weekends and holidays across leap day",()=>expect(workingDays(new Date("2024-02-28"),new Date("2024-03-03"),["2024-02-29"])).toBe(2));
 it("detects inclusive overlapping days",()=>expect(overlaps(new Date("2026-12-01"),new Date("2026-12-03"),new Date("2026-12-03"),new Date("2026-12-04"))).toBe(true));
 it("denies employee shift creation",async()=>{const app=express();app.use((_q,s,n)=>{s.locals.actor={id:"e",organizationId:"o",role:"EMPLOYEE"};n();});app.use(workforceRoutes({} as PrismaClient));expect((await request(app).post("/shifts")).status).toBe(403);});
});
