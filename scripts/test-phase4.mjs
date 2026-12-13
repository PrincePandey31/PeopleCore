import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
const base=process.env.PEOPLECORE_API||"http://127.0.0.1:5100";
const password=process.env.PEOPLECORE_DEMO_PASSWORD||"PeopleCoreDemo!2026";
const month=process.env.PEOPLECORE_TEST_MONTH;
if(!month) throw Error("Set PEOPLECORE_TEST_MONTH to a fresh synthetic month (for example 2099-01). This test persists demo records.");
async function call(path,method="GET",body,token){
 const r=await fetch(base+"/v1"+path,{method,headers:{"Content-Type":"application/json",...(token?{Authorization:`Bearer ${token}`}:{})},...(body?{body:JSON.stringify(body)}:{})});
 const text=await r.text();let json;try{json=JSON.parse(text)}catch{json=text}return {status:r.status,body:json};
}
function ok(r){assert.ok(r.status>=200&&r.status<300,JSON.stringify(r));return r.body.data;}
async function login(role){return ok(await call("/auth/login","POST",{organizationId:"demo-org",email:`${role}@peoplecore.example`,password})).accessToken;}
const payroll=await login("payroll"), employee=await login("employee"), hr=await login("hr");
for(const c of [{code:"BASIC",kind:"BASE",amount:"30000"},{code:"HRA",kind:"ALLOWANCE",amount:"10000"},{code:"PF",kind:"DEDUCTION",amount:"1800"}])ok(await call("/payroll/employees/demo-employee/components","PUT",c,payroll));
const period=ok(await call("/payroll/periods","POST",{month},payroll));
const input={idempotencyKey:randomUUID(),adjustments:[]};
assert.equal((await call(`/payroll/periods/${period.id}/run`,"POST",input,hr)).status,403);
const runs=await Promise.all(Array.from({length:3},()=>call(`/payroll/periods/${period.id}/run`,"POST",input,payroll)));
const data=runs.map(ok);assert.equal(new Set(data.map(r=>r.id)).size,1);assert.equal(data.filter(r=>!r.replayed).length,1,"Use a fresh test month");
const replay=ok(await call(`/payroll/periods/${period.id}/run`,"POST",{...input,idempotencyKey:randomUUID()},payroll));assert.equal(replay.id,data[0].id);
assert.equal((await call(`/payroll/periods/${period.id}/run`,"POST",{...input,adjustments:[{employeeId:"demo-employee",overtimeHours:"1",overtimeRate:"100"}]},payroll)).status,409);
const slips=ok(await call(`/payroll/payslips?runId=${replay.id}`,"GET",undefined,employee));assert.equal(slips.length,1);assert.equal(slips[0].employeeId,"demo-employee");assert.equal(slips[0].calculation.output.net,"38200.00");
assert.equal((await call(`/payroll/runs/${replay.id}/export`,"GET",undefined,employee)).status,403);
assert.equal((await call(`/payroll/runs/${replay.id}/export`,"GET",undefined,payroll)).status,200);
assert.equal((await call("/analytics/workforce?year=2026","GET",undefined,employee)).status,403);
assert.equal(ok(await call("/analytics/workforce?year=2026","GET",undefined,hr)).months.length,12);
console.log("Phase 4 live payroll, concurrent retries, authorization and analytics checks passed.");
