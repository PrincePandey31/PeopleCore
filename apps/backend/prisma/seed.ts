import "dotenv/config";
import { PrismaClient } from "@prisma/client";
const db=new PrismaClient();
async function main(){
 const org=await db.organization.upsert({where:{id:"demo-org"},update:{},create:{id:"demo-org",name:"PeopleCore Demo"}});
 const department=await db.department.upsert({where:{id:"demo-hr"},update:{},create:{id:"demo-hr",organizationId:org.id,name:"Operations"}});
 for(const role of ["ADMIN","HR","MANAGER","EMPLOYEE","PAYROLL"]){
  const id=`demo-${role.toLowerCase()}`;
  await db.employee.upsert({where:{id},update:{},create:{id,organizationId:org.id,departmentId:department.id,email:`${role.toLowerCase()}@peoplecore.example`,fullName:`Demo ${role}`,role,hiredOn:new Date("2026-01-01T00:00:00Z")}});
 }
 console.log("Synthetic organization and five employee profiles ready (not login accounts).");
}
main().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>db.$disconnect());
