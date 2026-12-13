import assert from "node:assert/strict";
const base=process.env.PEOPLECORE_API_URL||"http://localhost:5100";
const org=process.env.PEOPLECORE_ORG||"demo-org";
const password=process.env.PEOPLECORE_DEMO_PASSWORD||"PeopleCoreDemo!2026";
const accounts=["admin","hr","manager","employee","payroll"];
const tokens={};
async function call(path,role,method="GET",body,expected=200){const response=await fetch(base+path,{method,headers:{...(tokens[role]?{Authorization:`Bearer ${tokens[role]}`}:{ }),...(body===undefined?{}:{"Content-Type":"application/json"})},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(30000)});const data=await response.json().catch(()=>null);assert.equal(response.status,expected,`${role} ${method} ${path}: ${data?.error??response.status}`);return data?.data;}
try{
 for(const role of accounts){const login=await call("/v1/auth/login",role,"POST",{organizationId:org,email:`${role}@peoplecore.example`,password});tokens[role]=login.accessToken;const me=await call("/v1/auth/me",role);assert.equal(me.role,role.toUpperCase());assert.equal(me.organizationId,org);for(const path of ["/v1/employees","/v1/attendance","/v1/leave/requests","/v1/leave/balances","/v1/payroll/payslips","/v1/performance","/v1/documents"]){assert.ok(Array.isArray(await call(path,role)));}console.log(`${role}: dashboard data access OK`);}
 await call("/v1/payroll/runs","admin","GET",undefined,403);
 await call("/v1/payroll/eligible-employees","employee","GET",undefined,403);
 await call("/v1/audit","employee","GET",undefined,403);
 await call("/v1/performance","employee","POST",{employeeId:"demo-manager",summary:"Unauthorized synthetic review"},403);
 assert.ok(Array.isArray(await call("/v1/payroll/eligible-employees","payroll")));
 if(process.env.PEOPLECORE_TEST_WRITE==="1"){
  assert.equal(org,"demo-org","Write test is only for the synthetic demo tenant");
  const draft=await call("/v1/performance","manager","POST",{employeeId:"demo-employee",summary:`Synthetic Phase 5 review ${new Date().toISOString()}`},201);
  assert.equal(draft.status,"DRAFT");
  assert.ok(!(await call("/v1/performance","employee")).some(r=>r.id===draft.id));
  await call(`/v1/performance/${draft.id}/publish`,"manager","POST");
  let found=false;for(let page=1;page<=100;page++){const rows=await call(`/v1/performance?page=${page}`,"employee");if(rows.some(r=>r.id===draft.id&&r.status==="PUBLISHED")){found=true;break;}if(rows.length<25)break;}assert.ok(found,"Published review must be visible to employee");console.log("Synthetic review draft/publish checks OK");
 }
 console.log("Phase 5 live dashboard authorization checks passed.");
}finally{for(const role of Object.keys(tokens)){try{await call("/v1/auth/logout",role,"POST");}catch(e){console.warn(`${role}: session revocation could not be verified`);}}}
