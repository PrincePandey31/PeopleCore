import {readFile} from 'node:fs/promises';
const base=process.env.PEOPLECORE_TEST_API||'http://localhost:5100';
const password=process.env.PEOPLECORE_DEMO_PASSWORD;
if(!password)throw Error('Set PEOPLECORE_DEMO_PASSWORD to the current synthetic HR password.');
async function call(path,method,body,token){const r=await fetch(base+'/v1'+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})},body:JSON.stringify(body)});const x=await r.json();if(!r.ok)throw Error(`${path}: ${r.status} ${x.error}`);return x.data;}
const auth=await call('/auth/login','POST',{organizationId:'demo-org',email:'hr@peoplecore.example',password});
for(const policy of JSON.parse(await readFile(new URL('../docs/ai/sample-policies.json',import.meta.url),'utf8'))){await call('/ai/policies','PUT',policy,auth.accessToken);console.log('Indexed:',policy.title);}
await call('/auth/logout','POST',{},auth.accessToken);
