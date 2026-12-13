import "dotenv/config";
import {PrismaClient} from "@prisma/client";
import {hashPassword} from "../src/security.js";
const db=new PrismaClient();
async function main(){const password=process.env.DEMO_PASSWORD;if(!password||password.length<12)throw Error("Set DEMO_PASSWORD (at least 12 characters)");for(const role of ["admin","hr","manager","employee","payroll"]){const id=`demo-${role}`;const e=await db.employee.findUniqueOrThrow({where:{id}});if(e.organizationId!=="demo-org")throw Error("Unexpected demo tenant");await db.credential.upsert({where:{employeeId:id},create:{employeeId:id,organizationId:e.organizationId,passwordHash:hashPassword(password)},update:{}});}await db.employee.updateMany({where:{id:"demo-employee",organizationId:"demo-org",managerId:null},data:{managerId:"demo-manager"}});console.log("Demo credentials initialized; existing passwords unchanged.");}
main().catch(e=>{console.error(e.message);process.exitCode=1;}).finally(()=>db.$disconnect());
