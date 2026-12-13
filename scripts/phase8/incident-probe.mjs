import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
const phase=process.argv[2];
assert.ok(['attendance','fallback','recovered'].includes(phase));
const base=process.env.PC8_PROBE_BASE||'http://127.0.0.1:5100';
async function call(path,method='GET',body,token,status=200){
 const r=await fetch(base+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})},...(body?{body:JSON.stringify(body)}:{})});
 assert.equal(r.status,status,`${method} ${path}`);return r.headers.get('content-type')?.includes('application/json')?r.json():r.text();
}
async function login(role){return (await call('/v1/auth/login','POST',{organizationId:'demo-org',email:`${role}@peoplecore.example`,password:process.env.DEMO_PASSWORD})).data.accessToken;}
const employee=await login('employee');
if(phase==='attendance'){
 const hr=await login('hr');const post=async(path,data,token)=>(await call('/v1/'+path,'POST',data,token)).data;
 const shift=await post('shifts',{name:'Drill '+randomUUID(),startMinute:1320,endMinute:360,timezone:'Asia/Kolkata'},hr);
 const body={shiftId:shift.id,eventKey:randomUUID(),eventType:'IN'};
 const first=await post('attendance',body,employee);assert.equal((await post('attendance',body,employee)).id,first.id);
 await post('attendance',{...body,eventKey:randomUUID(),eventType:'OUT'},employee);
 await call('/v1/attendance/'+first.id+'/correct','POST',{occurredAt:new Date().toISOString(),reason:'Unauthorized test'},employee,403);
 console.log('PASS attendance duplicate event and unauthorized correction');
}else{
 assert.equal((await call('/ready')).success,true);
 assert.ok((await call('/v1/auth/me','GET',undefined,employee)).data.id);
 const answer=(await call('/v1/ai/ask','POST',{question:'How do I request annual leave?'},employee)).data;
 assert.ok(answer.sources.length>0,'Expected grounded policy evidence');
 assert.equal(answer.mode,phase==='fallback'?'fallback':'extractive');
 console.log('PASS '+phase+'; core readiness and authenticated profile available; sources='+answer.sources.length);
}
