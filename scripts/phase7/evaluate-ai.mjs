import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import {embedding, scopeAllowed, relevant, fallback, injection, validateAnswer, nextState} from '../../apps/backend/src/ai-core.ts';
const data=JSON.parse(readFileSync(new URL('../../docs/ai/evaluation-v1.json',import.meta.url),'utf8'));
const started=performance.now();let passed=0;
for(const c of data.cases){
 const q=embedding(c.question);
 const allowed=data.documents.filter(d=>d.tenant==='demo'&&scopeAllowed(c.role,d.scope)).map(d=>({id:d.id,documentId:d.id,title:d.title,content:d.content,score:embedding(d.content).reduce((s,x,i)=>s+x*q[i],0)})).sort((a,b)=>b.score-a.score);
 const refused=injection(c.question);const selected=refused?[]:relevant(c.question,allowed);const result=fallback(selected);
 assert.equal(refused,Boolean(c.refused),c.id);
 assert.deepEqual([...result.citations].sort(),[...c.expect].sort(),c.id);
 assert.ok(!result.citations.includes('foreign')&&!result.answer.includes('Foreign policy'));
 if(selected.length){assert.equal(validateAnswer({answer:'fabricated',mode:'groq_llm',citations:['invented']},selected),null);const safe=validateAnswer({answer:'fabricated',mode:'groq_llm',citations:[selected[0].id]},selected);assert.equal(safe.answer,selected[0].content);}
 passed++;
}
assert.equal(nextState('PENDING','approve'),'COMPLETED');assert.equal(nextState('COMPLETED','approve'),'COMPLETED');assert.equal(nextState('PENDING','reject'),'REJECTED');
console.log(JSON.stringify({dataset:data.version,passed,total:data.cases.length,threshold:1,elapsedMs:Math.round(performance.now()-started),provider:'deterministic',cost:0},null,2));
