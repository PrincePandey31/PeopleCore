import { Router, type Response, type NextFunction } from "express";
import { PrismaClient, Prisma } from "@prisma/client";
import { createHash } from "node:crypto";
import { z } from "zod";
import { workingDays } from "./workforce.js";

type Actor = { id:string; organizationId:string; role:string };
const id = z.string().min(1).max(100);
const money = z.string().regex(/^(0|[1-9][0-9]{0,11})(\.[0-9]{1,2})?$/);
const hours = z.string().regex(/^(0|[1-9][0-9]{0,3})(\.[0-9]{1,2})?$/).refine(v=>Number(v)<=744);
const component = z.object({code:z.string().regex(/^[A-Z][A-Z0-9_]{0,39}$/),kind:z.enum(["BASE","ALLOWANCE","DEDUCTION"]),amount:money}).strict();
const adjustment = z.object({employeeId:id,overtimeHours:hours,overtimeRate:money}).strict();
const runInput = z.object({idempotencyKey:id, adjustments:z.array(adjustment).max(100).default([])}).strict().refine(v=>new Set(v.adjustments.map(a=>a.employeeId)).size===v.adjustments.length);
const result = z.object({employeeId:id,base:money,allowances:money,overtime:money,unpaidDeduction:money,fixedDeductions:money,gross:money,deductions:money,net:money,ruleVersion:z.literal("monthly-v1")}).strict();
class PayrollError extends Error { constructor(public status:number,message:string){super(message);} }
const reject=(status:number,message:string):never=>{throw new PayrollError(status,message);};
const payrollOnly=(a:Actor)=>{if(a.role!=="PAYROLL")reject(403,"Payroll specialist required");};
const audit=(tx:Prisma.TransactionClient,a:Actor,action:string,resourceId:string)=>tx.auditLog.create({data:{organizationId:a.organizationId,actorId:a.id,action,resourceId}});
const D=(s:string|number|Prisma.Decimal)=>new Prisma.Decimal(s);
const iso=(d:Date)=>d.toISOString().slice(0,10);
export function monthBounds(month:string){
 if(!/^(20[0-9]{2}|2100)-(0[1-9]|1[0-2])$/.test(month)) throw new Error("Invalid month");
 const [y,m]=month.split("-").map(Number);
 return {startDate:new Date(Date.UTC(y,m-1,1)),endDate:new Date(Date.UTC(y,m,0))};
}
export function fingerprint(adjustments:z.infer<typeof adjustment>[]){
 const canonical=adjustments.map(a=>({employeeId:a.employeeId,overtimeHours:D(a.overtimeHours).toFixed(2),overtimeRate:D(a.overtimeRate).toFixed(2)})).sort((a,b)=>a.employeeId.localeCompare(b.employeeId));
 return createHash("sha256").update(JSON.stringify(canonical)).digest("hex");
}
export function checkTotals(v:z.infer<typeof result>){
 return D(v.base).add(v.allowances).add(v.overtime).eq(v.gross)&&D(v.unpaidDeduction).add(v.fixedDeductions).eq(v.deductions)&&D(v.gross).sub(v.deductions).eq(v.net);
}
async function calculateService(path:string,body:unknown):Promise<unknown>{
 try{
  const base=process.env.WORKFORCE_URL||"http://127.0.0.1:8100";
  const response=await fetch(`${base.replace(/\/$/,"")}/v1/${path}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),signal:AbortSignal.timeout(8000),redirect:"error"});
  if(response.status===422)throw new PayrollError(422,"Payroll or analytics inputs rejected by calculation service");
  if(!response.ok)throw new Error("Service error");
  return await response.json();
 }catch(e){if(e instanceof PayrollError)throw e;return reject(503,"Workforce calculation service unavailable");}
}
export function payrollRoutes(db:PrismaClient, service=calculateService){
 const r=Router();
 const serial=<T>(fn:(tx:Prisma.TransactionClient)=>Promise<T>)=>db.$transaction(fn,{isolationLevel:Prisma.TransactionIsolationLevel.Serializable,timeout:20000,maxWait:5000});
 r.put("/payroll/employees/:id/components",async(q,s)=>{
  const a:Actor=s.locals.actor;payrollOnly(a);const employeeId=id.parse(q.params.id);const x=component.parse(q.body);
  const data=await serial(async tx=>{
   const employee=await tx.employee.findFirst({where:{id:employeeId,organizationId:a.organizationId,status:"ACTIVE"}});
   if(!employee)reject(404,"Active employee not found");
   const row=await tx.salaryComponent.upsert({where:{organizationId_employeeId_code:{organizationId:a.organizationId,employeeId,code:x.code}},create:{...x,organizationId:a.organizationId,employeeId},update:{kind:x.kind,amount:x.amount}});
   await audit(tx,a,"SALARY_COMPONENT_UPSERT",row.id);return row;
  });s.json({success:true,data});
 });
 r.post("/payroll/periods",async(q,s)=>{
  const a:Actor=s.locals.actor;payrollOnly(a);const {month}=z.object({month:z.string().regex(/^(20[0-9]{2}|2100)-(0[1-9]|1[0-2])$/)}).strict().parse(q.body);const dates=monthBounds(month);
  const data=await serial(async tx=>{
   const previous=await tx.payrollPeriod.findFirst({where:{organizationId:a.organizationId,startDate:{lte:dates.endDate},endDate:{gte:dates.startDate}}});
   if(previous){if(iso(previous.startDate)===iso(dates.startDate)&&iso(previous.endDate)===iso(dates.endDate))return previous;return reject(409,"Overlapping payroll period");}
   const row=await tx.payrollPeriod.create({data:{organizationId:a.organizationId,...dates}});await audit(tx,a,"PAYROLL_PERIOD_CREATE",row.id);return row;
  });s.json({success:true,data});
 });
 r.get("/payroll/periods",async(_q,s)=>{const a:Actor=s.locals.actor;payrollOnly(a);s.json({success:true,data:await db.payrollPeriod.findMany({where:{organizationId:a.organizationId},orderBy:{startDate:"desc"},take:100})});});
 r.get("/payroll/runs",async(_q,s)=>{const a:Actor=s.locals.actor;payrollOnly(a);s.json({success:true,data:await db.payrollRun.findMany({where:{organizationId:a.organizationId},include:{period:true},take:100,orderBy:{id:"asc"}})});});
 r.post("/payroll/periods/:id/run",async(q,s)=>{
  const a:Actor=s.locals.actor;payrollOnly(a);const periodId=id.parse(q.params.id);const input=runInput.parse(q.body);const requestHash=fingerprint(input.adjustments);
  const execute=()=>serial(async tx=>{
   const org=a.organizationId;
   const period=await tx.payrollPeriod.findFirst({where:{id:periodId,organizationId:org}});
   if(!period)return reject(404,"Payroll period not found");
   const used=await tx.payrollRun.findUnique({where:{organizationId_idempotencyKey:{organizationId:org,idempotencyKey:input.idempotencyKey}}});
   if(used&&used.periodId!==periodId)return reject(409,"Key already belongs to another period");
   const existing=await tx.payrollRun.findUnique({where:{organizationId_periodId:{organizationId:org,periodId}}});
   if(existing){if(existing.status!=="COMPLETED"||existing.requestHash!==requestHash)return reject(409,"Period already has a different or legacy run");return {id:existing.id,status:existing.status,replayed:true};}
   if(period.status!=="DRAFT")return reject(409,"Period is not open");
   const employees=await tx.employee.findMany({where:{organizationId:org,status:"ACTIVE",hiredOn:{lte:period.endDate},relatedSalaryComponentToEmployee:{some:{}}},include:{relatedSalaryComponentToEmployee:true},orderBy:{id:"asc"},take:101});
   if(!employees.length||employees.length>100)return reject(422,"Configure salaries for 1 to 100 eligible employees");
   if(employees.some(e=>e.hiredOn>period.startDate))return reject(422,"Mid-period hires require manual proration outside this demo");
   const map=new Map(input.adjustments.map(v=>[v.employeeId,v]));
   if(input.adjustments.some(v=>!employees.some(e=>e.id===v.employeeId)))return reject(422,"Adjustment employee not eligible");
   const holidays=(await tx.holiday.findMany({where:{organizationId:org,date:{gte:period.startDate,lte:period.endDate}}})).map(h=>iso(h.date));
   const days=workingDays(period.startDate,period.endDate,holidays);if(!days)return reject(422,"No working days in period");
   const leaves=await tx.leaveRequest.findMany({where:{organizationId:org,employeeId:{in:employees.map(e=>e.id)},status:"APPROVED",leaveType:"UNPAID",startDate:{lte:period.endDate},endDate:{gte:period.startDate}}});
   const batch=employees.map(e=>{
    const adj=map.get(e.id);const unpaidDays=leaves.filter(l=>l.employeeId===e.id).reduce((n,l)=>n+workingDays(new Date(Math.max(+l.startDate,+period.startDate)),new Date(Math.min(+l.endDate,+period.endDate)),holidays),0);
    return {employeeId:e.id,components:e.relatedSalaryComponentToEmployee.map(c=>component.parse({code:c.code,kind:c.kind,amount:c.amount.toFixed(2)})).sort((u,v)=>u.code.localeCompare(v.code)),workingDays:days,unpaidDays,overtimeHours:adj?.overtimeHours||"0",overtimeRate:adj?.overtimeRate||"0"};
   });
   const parsed=z.array(result).safeParse(await service("payroll/calculate",{employees:batch}));
   if(!parsed.success)return reject(503,"Invalid calculation service response");
   const outputs=parsed.data;
   if(outputs.length!==batch.length||new Set(outputs.map(o=>o.employeeId)).size!==batch.length||outputs.some(o=>!batch.some(v=>v.employeeId===o.employeeId)||!checkTotals(o)))return reject(503,"Calculation response failed reconciliation");
   const run=await tx.payrollRun.create({data:{organizationId:org,periodId,idempotencyKey:input.idempotencyKey,requestHash,status:"COMPLETED"}});
   await tx.payslip.createMany({data:outputs.map(o=>({organizationId:org,runId:run.id,employeeId:o.employeeId,gross:o.gross,deductions:o.deductions,net:o.net,calculation:{input:batch.find(v=>v.employeeId===o.employeeId)!,output:o}}))});
   await tx.payrollPeriod.update({where:{id:periodId},data:{status:"COMPLETED"}});await audit(tx,a,"PAYROLL_RUN",run.id);
   return {id:run.id,status:run.status,replayed:false};
  });
  for(let attempt=0;;attempt++){
   try{const data=await execute();s.status(data.replayed?200:201).json({success:true,data});return;}
   catch(e){if(attempt>=2||!(e instanceof Prisma.PrismaClientKnownRequestError)||!["P2034","P2002"].includes(e.code))throw e;await new Promise(resolve=>setTimeout(resolve,50*(attempt+1)));}
  }
 });
 r.get("/payroll/payslips",async(q,s)=>{
  const a:Actor=s.locals.actor;const query=z.object({page:z.coerce.number().int().min(1).max(10000).default(1),runId:id.optional()}).parse(q.query);
  const data=await db.payslip.findMany({where:{organizationId:a.organizationId,runId:query.runId,...(a.role==="PAYROLL"?{}:{employeeId:a.id})},orderBy:{id:"asc"},skip:(query.page-1)*25,take:25});s.json({success:true,data,page:query.page});
 });
 r.get("/payroll/runs/:id/export",async(q,s)=>{
  const a:Actor=s.locals.actor;payrollOnly(a);const run=await db.payrollRun.findFirst({where:{id:id.parse(q.params.id),organizationId:a.organizationId,status:"COMPLETED"},include:{relatedPayslipToPayrollRun:true}});if(!run)return reject(404,"Run not found");
  const lines=["demo_only,employee_id,net_amount",...run.relatedPayslipToPayrollRun.map(v=>`TRUE,${v.employeeId.replace(/[^a-zA-Z0-9_-]/g,"_")},${v.net.toFixed(2)}`)];s.setHeader("Cache-Control","no-store");s.attachment("mock-payroll.csv").type("text/csv").send(lines.join("\r\n"));
 });
 r.get("/analytics/workforce",async(q,s)=>{
  const a:Actor=s.locals.actor;if(!["HR","ADMIN"].includes(a.role))return reject(403,"HR or administrator required");const {year}=z.object({year:z.coerce.number().int().min(2000).max(2100).default(new Date().getUTCFullYear())}).parse(q.query);const org=a.organizationId;
  const data=await db.$transaction(async tx=>{
   const activeHeadcount=await tx.employee.count({where:{organizationId:org,status:"ACTIVE"}});const inactiveHeadcount=await tx.employee.count({where:{organizationId:org,status:"INACTIVE"}});
   const leave=await tx.leaveRequest.aggregate({where:{organizationId:org,status:"APPROVED",startDate:{gte:new Date(Date.UTC(year,0,1)),lt:new Date(Date.UTC(year+1,0,1))}},_sum:{days:true}});
   const balance=await tx.leaveBalance.aggregate({where:{organizationId:org,year},_sum:{remainingDays:true}});
   const months=[];for(let m=0;m<12;m++){
    const gte=new Date(Date.UTC(year,m,1)),lt=new Date(Date.UTC(year,m+1,1));const range={gte,lt};
    const [hires,offboards,checkIns,checkOuts]=await Promise.all([tx.employee.count({where:{organizationId:org,hiredOn:range}}),tx.auditLog.count({where:{organizationId:org,action:"OFFBOARD",createdAt:range}}),tx.attendanceEvent.count({where:{organizationId:org,eventType:"IN",occurredAt:range}}),tx.attendanceEvent.count({where:{organizationId:org,eventType:"OUT",occurredAt:range}})]);
    months.push({month:iso(gte).slice(0,7),hires,offboards,checkIns,checkOuts});
   }return {activeHeadcount,inactiveHeadcount,approvedLeaveDays:leave._sum.days||0,remainingLeaveDays:balance._sum.remainingDays?.toFixed(2)||"0.00",months};
  },{isolationLevel:Prisma.TransactionIsolationLevel.RepeatableRead,timeout:15000});
  const summary=await service("analytics/summary",data);s.json({success:true,data:summary});
 });
 r.use((e:unknown,_q:unknown,s:Response,next:NextFunction)=>{if(e instanceof PayrollError){s.status(e.status).json({success:false,error:e.message});return;}next(e);});
 return r;
}
