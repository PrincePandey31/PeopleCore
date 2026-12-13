import { Router, type RequestHandler, type Response } from "express";
import { PrismaClient, Prisma } from "@prisma/client";
import { randomBytes, randomUUID, createHash, createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { aiRoutes } from "./ai.js";
import { dashboardRoutes } from "./dashboard.js";
import { payrollRoutes } from "./payroll.js";
import { workforceRoutes } from "./workforce.js";
const digest = (s:string) => createHash("sha256").update(s).digest("hex");
export function hashPassword(password:string, salt=randomBytes(16).toString("hex")) {
 return `${salt}:${scryptSync(password,salt,64).toString("hex")}`;
}
export function verifyPassword(password:string, stored:string) {
 const [salt,hash]=stored.split(":"); if(!salt || !/^[a-f0-9]{128}$/.test(hash || "")) return false;
 return timingSafeEqual(Buffer.from(hash,"hex"),Buffer.from(hashPassword(password,salt).split(":")[1],"hex"));
}
const enc=(v:unknown)=>Buffer.from(JSON.stringify(v)).toString("base64url");
const claims=z.object({sub:z.string(),org:z.string(),sid:z.string(),exp:z.number().int()});
export function signToken(sub:string,org:string,sid:string,key:string,now=Date.now()) {
 const body=`${enc({alg:"HS256",typ:"JWT"})}.${enc({sub,org,sid,exp:Math.floor(now/1000)+900})}`;
 return `${body}.${createHmac("sha256",key).update(body).digest("base64url")}`;
}
export function readToken(token:string,key:string,now=Date.now()) {
 try {const [h,p,s,...rest]=token.split("."); if(rest.length||!h||!p||!s||h!==enc({alg:"HS256",typ:"JWT"})) return null;
 const expected=createHmac("sha256",key).update(`${h}.${p}`).digest(); const actual=Buffer.from(s,"base64url");
 if(actual.toString("base64url")!==s||actual.length!==expected.length||!timingSafeEqual(expected,actual)) return null;
 const c=claims.parse(JSON.parse(Buffer.from(p,"base64url").toString())); return c.exp>Math.floor(now/1000)?c:null;
 }catch{return null;}
}
export const canReadEmployee=(actor:{id:string;role:string},target:{id:string;managerId:string|null})=>["ADMIN","HR"].includes(actor.role)||actor.id===target.id||(actor.role==="MANAGER"&&target.managerId===actor.id);
const profile={id:true,organizationId:true,departmentId:true,managerId:true,email:true,fullName:true,role:true,status:true,hiredOn:true} as const;
const login=z.object({organizationId:z.string().min(1).max(100),email:z.string().email().max(254),password:z.string().min(1).max(128)}).strict();
const refresh=z.object({refreshToken:z.string().length(64)}).strict();
const employee=z.object({email:z.string().email().max(254),fullName:z.string().trim().min(2).max(120),departmentId:z.string().min(1),managerId:z.string().min(1).nullable().optional(),hiredOn:z.string().date(),password:z.string().min(12).max(128)}).strict();
const fail=(res:Response,status:number,error:string)=>res.status(status).json({success:false,error});
export function securityRoutes(db:PrismaClient,key=process.env.JWT_SECRET || "") {
 if(key.length<32) throw Error("JWT_SECRET must contain at least 32 characters");
 const r=Router();
 const dummy=hashPassword(randomBytes(32).toString("hex"));
 const attempts=new Map<string,{n:number;until:number}>();
 const limit:RequestHandler=(req,res,next)=>{const now=Date.now();for(const [k,v] of attempts) if(v.until<=now) attempts.delete(k);const k=req.ip||"unknown";const a=attempts.get(k)||{n:0,until:now+60000};if(a.n>=10||(!attempts.has(k)&&attempts.size>=10000)){fail(res,429,"Try again later");return;}a.n++;attempts.set(k,a);next();};
 const tokens=(e:{id:string;organizationId:string},sid:string,raw:string)=>({accessToken:signToken(e.id,e.organizationId,sid,key),refreshToken:raw,expiresIn:900});
 r.post("/auth/login",limit,async(req,res)=>{const x=login.parse(req.body);const e=await db.employee.findUnique({where:{organizationId_email:{organizationId:x.organizationId,email:x.email.toLowerCase()}},include:{credential:true}});const valid=verifyPassword(x.password,e?.credential?.passwordHash||dummy);if(!e||!e.credential||!valid||e.status!=="ACTIVE"){fail(res,401,"Invalid credentials");return;}
 const raw=randomBytes(32).toString("hex");const sid=randomUUID();await db.$transaction(async tx=>{await tx.authSession.create({data:{id:sid,employeeId:e.id,organizationId:e.organizationId,refreshHash:digest(raw),expiresAt:new Date(Date.now()+7*86400000)}});await tx.auditLog.create({data:{organizationId:e.organizationId,actorId:e.id,action:"LOGIN",resourceId:sid}});});res.json({success:true,data:tokens(e,sid,raw)});});
 r.post("/auth/refresh",limit,async(req,res)=>{const x=refresh.parse(req.body);const old=digest(x.refreshToken);const raw=randomBytes(32).toString("hex");const s=await db.$transaction(async tx=>{const row=await tx.authSession.findUnique({where:{refreshHash:old},include:{employee:true}});if(!row||row.revokedAt||row.expiresAt<=new Date()||row.employee.status!=="ACTIVE")return null;const result=await tx.authSession.updateMany({where:{id:row.id,refreshHash:old,revokedAt:null,expiresAt:{gt:new Date()}},data:{refreshHash:digest(raw)}});return result.count===1?row:null;});if(!s){fail(res,401,"Invalid refresh token");return;}res.json({success:true,data:tokens(s.employee,s.id,raw)});});
 r.use(async(req,res,next)=>{const c=readToken(req.header("authorization")?.replace(/^Bearer /,"")||"",key);if(!c){fail(res,401,"Authentication required");return;}const s=await db.authSession.findFirst({where:{id:c.sid,employeeId:c.sub,organizationId:c.org,revokedAt:null,expiresAt:{gt:new Date()}},include:{employee:true}});if(!s||s.employee.status!=="ACTIVE"){fail(res,401,"Session unavailable");return;}res.locals.actor=s.employee;res.locals.sid=s.id;next();});
 const hr:RequestHandler=(_req,res,next)=>{if(!["ADMIN","HR"].includes(res.locals.actor.role)){fail(res,403,"Forbidden");return;}next();};
 r.post("/auth/logout",async(_req,res)=>{const a=res.locals.actor;await db.$transaction([db.authSession.updateMany({where:{id:res.locals.sid,organizationId:a.organizationId,employeeId:a.id},data:{revokedAt:new Date()}}),db.auditLog.create({data:{organizationId:a.organizationId,actorId:a.id,action:"LOGOUT",resourceId:res.locals.sid}})]);res.json({success:true});});
 r.get("/auth/me",async(_req,res)=>{const a=res.locals.actor;res.json({success:true,data:await db.employee.findUnique({where:{id:a.id},select:profile})});});
 r.get("/departments",async(_req,res)=>{res.json({success:true,data:await db.department.findMany({where:{organizationId:res.locals.actor.organizationId},take:100,orderBy:{name:"asc"}})});});
 r.post("/departments",hr,async(req,res)=>{const {name}=z.object({name:z.string().trim().min(2).max(100)}).strict().parse(req.body);const a=res.locals.actor;const data=await db.$transaction(async tx=>{const d=await tx.department.create({data:{name,organizationId:a.organizationId}});await tx.auditLog.create({data:{organizationId:a.organizationId,actorId:a.id,action:"DEPARTMENT_CREATE",resourceId:d.id}});return d;});res.status(201).json({success:true,data});});
 r.get("/employees",async(req,res)=>{const a=res.locals.actor;const {page}=z.object({page:z.coerce.number().int().min(1).max(10000).default(1)}).parse(req.query);const scope:Prisma.EmployeeWhereInput=["ADMIN","HR"].includes(a.role)?{}:a.role==="MANAGER"?{OR:[{id:a.id},{managerId:a.id}]}:{id:a.id};res.json({success:true,data:await db.employee.findMany({where:{organizationId:a.organizationId,...scope},select:profile,skip:(page-1)*25,take:25,orderBy:{id:"asc"}}),page});});
 r.get("/employees/:id",async(req,res)=>{const a=res.locals.actor;const e=await db.employee.findFirst({where:{id:req.params.id as string,organizationId:a.organizationId},select:profile});if(!e||!canReadEmployee(a,e)){fail(res,404,"Employee not found");return;}res.json({success:true,data:e});});
 r.post("/employees",hr,async(req,res)=>{const x=employee.parse(req.body);const a=res.locals.actor;const {password,...fields}=x;const passwordHash=hashPassword(password);const data=await db.$transaction(async tx=>{const e=await tx.employee.create({data:{...fields,email:x.email.toLowerCase(),hiredOn:new Date(x.hiredOn),organizationId:a.organizationId,role:"EMPLOYEE"},select:profile});await tx.credential.create({data:{employeeId:e.id,organizationId:a.organizationId,passwordHash}});await tx.auditLog.create({data:{organizationId:a.organizationId,actorId:a.id,action:"ONBOARD",resourceId:e.id}});return e;});res.status(201).json({success:true,data});});
 r.post("/employees/:id/offboard",hr,async(req,res)=>{const a=res.locals.actor;const id=req.params.id as string;if(id===a.id){fail(res,400,"Cannot offboard yourself");return;}const count=await db.$transaction(async tx=>{const u=await tx.employee.updateMany({where:{id,organizationId:a.organizationId,status:"ACTIVE",role:"EMPLOYEE"},data:{status:"INACTIVE"}});if(u.count){await tx.authSession.updateMany({where:{employeeId:id,organizationId:a.organizationId,revokedAt:null},data:{revokedAt:new Date()}});await tx.auditLog.create({data:{organizationId:a.organizationId,actorId:a.id,action:"OFFBOARD",resourceId:id}});}return u.count;});if(!count){fail(res,404,"Active employee not found");return;}res.json({success:true});});
 r.get("/employees/:id/salary",async(req,res)=>{const a=res.locals.actor;const id=req.params.id as string;if(a.role!=="PAYROLL"&&a.id!==id){fail(res,403,"Forbidden");return;}const e=await db.employee.findFirst({where:{id,organizationId:a.organizationId}});if(!e){fail(res,404,"Employee not found");return;}res.json({success:true,data:await db.salaryComponent.findMany({where:{organizationId:a.organizationId,employeeId:id}})});});
 r.get("/documents",async(_req,res)=>{const a=res.locals.actor;res.json({success:true,data:await db.document.findMany({where:{organizationId:a.organizationId,revokedAt:null,AND:[{OR:[{retentionUntil:null},{retentionUntil:{gt:new Date()}}]},{OR:[{accessScope:"EMPLOYEE",employeeId:a.id},...(a.role==="HR"?[{accessScope:"HR"}]:[])]}]},select:{id:true,title:true,accessScope:true},take:100})});});
 r.get("/audit",hr,async(_req,res)=>{res.json({success:true,data:await db.auditLog.findMany({where:{organizationId:res.locals.actor.organizationId},orderBy:{createdAt:"desc"},take:100})});});
 r.use(aiRoutes(db));
 r.use(dashboardRoutes(db));
 r.use(workforceRoutes(db));
 r.use(payrollRoutes(db));
 r.use((err:unknown,_req:unknown,res:Response,_next:unknown)=>{if(err instanceof z.ZodError){fail(res,400,"Invalid input");return;}if(err instanceof Prisma.PrismaClientKnownRequestError&&["P2002","P2003","P2034"].includes(err.code)){fail(res,409,"Conflicting or invalid relationship");return;}fail(res,500,"Request failed");});
 return r;
}
