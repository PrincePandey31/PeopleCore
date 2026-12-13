import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
const script=fileURLToPath(new URL('./incident-probe.mjs',import.meta.url));
for(const phase of ['attendance','fallback','recovered']) test(`incident probe ${phase} handles API contract`,async()=>{
 const server=createServer(async(req,res)=>{
  let data='';for await(const c of req)data+=c;
  const body=data?JSON.parse(data):{};
  const send=(d,s=200)=>{res.writeHead(s,{'content-type':'application/json'});res.end(JSON.stringify({success:true,data:d}));};
  if(req.url==='/v1/auth/login')return send({accessToken:body.email.startsWith('hr')?'hr-token':'employee-token'});
  if(req.url==='/ready'){res.writeHead(200,{'content-type':'application/json'});return res.end('{"success":true}');}
  if(req.url==='/v1/auth/me')return send({id:'demo-employee'});
  if(req.url==='/v1/shifts')return send({id:'test-shift'});
  if(req.url==='/v1/attendance')return send({id:body.eventKey});
  if(req.url.endsWith('/correct')){assert.equal(req.headers.authorization,'Bearer employee-token');res.writeHead(403,{'content-type':'text/plain'});return res.end('Forbidden');}
  if(req.url==='/v1/ai/ask')return send({mode:phase==='fallback'?'fallback':'extractive',sources:[{id:'fictional-source'}]});
  res.writeHead(404);res.end();
 });
 server.listen(0,'127.0.0.1');await once(server,'listening');
 try{
  const child=spawn(process.execPath,[script,phase],{env:{...process.env,DEMO_PASSWORD:'fictional-test-password',PC8_PROBE_BASE:`http://127.0.0.1:${server.address().port}`},stdio:['ignore','pipe','pipe']});
  let output='';child.stdout.on('data',x=>output+=x);child.stderr.on('data',x=>output+=x);
  const [code]=await once(child,'close');assert.equal(code,0,output);assert.match(output,/PASS/);
 }finally{server.close();await once(server,'close');}
});
