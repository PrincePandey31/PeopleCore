import {PrismaClient} from '@prisma/client';
const db=new PrismaClient();
try {
 const rows=await db.aiRequest.groupBy({by:['outcome'],where:{createdAt:{gte:new Date(Date.now()-86400000)}},_count:true,_avg:{durationMs:true}});
 const runs=await db.aiRun.groupBy({by:['status'],_count:true});
 console.log(JSON.stringify({window:'24h',outcomes:rows,agentStates:runs},null,2));
 const total=rows.reduce((n,r)=>n+r._count,0);
 const bad=rows.filter(r=>['fallback','unavailable'].includes(r.outcome)).reduce((n,r)=>n+r._count,0);
 if(total>=10&&bad/total>0.2){console.error('ALERT: fallback/unavailable >20%');process.exitCode=1;}
 if(rows.some(r=>r._avg.durationMs>8000)){console.error('ALERT: outcome mean latency >8s');process.exitCode=1;}
}finally{await db.$disconnect();}
