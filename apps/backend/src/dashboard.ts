import {Router} from "express";
import {PrismaClient, Prisma} from "@prisma/client";
import {z} from "zod";
type Actor={id:string;organizationId:string;role:string};
export function reviewScope(a:Actor):Prisma.PerformanceReviewWhereInput {
 if(["ADMIN","HR"].includes(a.role))return {organizationId:a.organizationId};
 return {organizationId:a.organizationId,OR:[{employeeId:a.id,status:"PUBLISHED"},...(a.role==="MANAGER"?[{employee:{managerId:a.id}}]:[])]};
}
export function canReview(a:Actor,e:{id:string;managerId:string|null;organizationId:string;status:string}){
 return a.organizationId===e.organizationId&&a.id!==e.id&&e.status==="ACTIVE"&&(["ADMIN","HR"].includes(a.role)||(a.role==="MANAGER"&&e.managerId===a.id));
}
export function dashboardRoutes(db:PrismaClient){
 const r=Router();
 r.get("/payroll/eligible-employees",async(q,s)=>{
  const a:Actor=s.locals.actor;if(a.role!=="PAYROLL"){s.status(403).json({success:false,error:"Payroll specialist required"});return;}
  const page=z.coerce.number().int().min(1).max(10000).default(1).parse(q.query.page);
  s.json({success:true,data:await db.employee.findMany({where:{organizationId:a.organizationId,status:"ACTIVE"},select:{id:true,fullName:true},orderBy:{id:"asc"},skip:(page-1)*100,take:100})});
 });
 r.get("/performance",async(q,s)=>{
  const a:Actor=s.locals.actor;const page=z.coerce.number().int().min(1).max(10000).default(1).parse(q.query.page);
  s.json({success:true,data:await db.performanceReview.findMany({where:reviewScope(a),orderBy:{id:"asc"},skip:(page-1)*25,take:25})});
 });
 r.post("/performance",async(q,s)=>{
  const a:Actor=s.locals.actor;if(!["ADMIN","HR","MANAGER"].includes(a.role)){s.status(403).json({success:false,error:"Reviewer required"});return;}
  const x=z.object({employeeId:z.string().min(1).max(100),summary:z.string().trim().min(10).max(4000)}).strict().parse(q.body);
  const result=await db.$transaction(async tx=>{
   const e=await tx.employee.findFirst({where:{id:x.employeeId,organizationId:a.organizationId}});
   if(!e||!canReview(a,e))return null;
   const row=await tx.performanceReview.create({data:{...x,organizationId:a.organizationId,status:"DRAFT"}});
   await tx.auditLog.create({data:{organizationId:a.organizationId,actorId:a.id,action:"REVIEW_CREATE",resourceId:row.id}});return row;
  },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});
  if(!result){s.status(404).json({success:false,error:"Employee unavailable"});return;}s.status(201).json({success:true,data:result});
 });
 r.post("/performance/:id/publish",async(q,s)=>{
  const a:Actor=s.locals.actor;if(!["ADMIN","HR","MANAGER"].includes(a.role)){s.status(403).json({success:false,error:"Reviewer required"});return;}
  const result=await db.$transaction(async tx=>{
   const row=await tx.performanceReview.findFirst({where:{id:q.params.id,organizationId:a.organizationId},include:{employee:true}});
   if(!row||!canReview(a,row.employee))return null;
   if(row.status==="PUBLISHED")return {id:row.id,status:row.status};
   const updated=await tx.performanceReview.updateMany({where:{id:row.id,organizationId:a.organizationId,status:"DRAFT"},data:{status:"PUBLISHED"}});
   if(updated.count!==1)return null;
   await tx.auditLog.create({data:{organizationId:a.organizationId,actorId:a.id,action:"REVIEW_PUBLISH",resourceId:row.id}});return {id:row.id,status:"PUBLISHED"};
  },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});
  if(!result){s.status(404).json({success:false,error:"Review unavailable"});return;}s.json({success:true,data:result});
 });
 return r;
}
