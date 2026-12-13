import {describe,it,expect} from "vitest";
import request from "supertest";
import {createApp} from "../src/app.js";
describe("foundation HTTP contracts",()=>{
 it("reports liveness and request ID",async()=>{const r=await request(createApp()).get("/health");expect(r.status).toBe(200);expect(r.body.success).toBe(true);expect(r.headers["x-request-id"]).toBeTruthy();});
 it("reports readiness",async()=>{expect((await request(createApp(async()=>true)).get("/ready")).status).toBe(200);});
 it("fails safely when dependencies fail",async()=>{expect((await request(createApp(async()=>{throw Error("secret");})).get("/ready")).body).toEqual({success:false,status:"unavailable"});});
 it("does not expose employee records before authorization exists",async()=>{expect((await request(createApp()).get("/v1/employees")).status).toBe(404);});
});
