import {describe,it,expect} from "vitest";
import request from "supertest";
import {PrismaClient} from "@prisma/client";
import {createApp} from "../src/app.js";
import {hashPassword,verifyPassword,signToken,readToken,canReadEmployee,securityRoutes} from "../src/security.js";
const key="test-only-secret-abcdefghijklmnopqrstuvwxyz";
describe("security contracts",()=>{
 it("salts passwords and rejects incorrect passwords",()=>{const h=hashPassword("example-password");expect(h).not.toBe(hashPassword("example-password"));expect(verifyPassword("example-password",h)).toBe(true);expect(verifyPassword("wrong",h)).toBe(false);});
 it("rejects expired and modified tokens",()=>{const t=signToken("a","o","s",key,0);expect(readToken(t,key,1000)?.sub).toBe("a");expect(readToken(t,key,900000)).toBeNull();expect(readToken(t+"x",key,1000)).toBeNull();});
 it("limits manager access to direct reports",()=>{const a={id:"m",role:"MANAGER"};expect(canReadEmployee(a,{id:"e",managerId:"m"})).toBe(true);expect(canReadEmployee(a,{id:"e",managerId:"other"})).toBe(false);});
 it("rejects anonymous and malformed requests before database access",async()=>{const db={} as PrismaClient;const app=createApp(undefined,securityRoutes(db,key));expect((await request(app).get("/v1/employees")).status).toBe(401);expect((await request(app).post("/v1/auth/login").send({email:"bad"})).status).toBe(400);});
});
