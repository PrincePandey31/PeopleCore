export type Role="ADMIN"|"HR"|"MANAGER"|"EMPLOYEE"|"PAYROLL";
export type Profile={id:string;organizationId:string;fullName:string;email:string;role:Role;status:string;departmentId:string;managerId:string|null;hiredOn:string};
export type RecordRow={id:string;[key:string]:unknown};
export const roles:Role[]=["ADMIN","HR","MANAGER","EMPLOYEE","PAYROLL"];
export const labels:Record<Role,string>={ADMIN:"Administrator",HR:"HR officer",MANAGER:"Manager",EMPLOYEE:"Employee",PAYROLL:"Payroll specialist"};
export const hr=(r:Role)=>r==="ADMIN"||r==="HR";
export function sections(r:Role){return ["Overview","Directory","Attendance","Leave","Payslips","Performance","Documents","HR Assistant",...(hr(r)?["Analytics","Audit log"]:[]),...(r==="PAYROLL"?["Payroll"]:[])];}
export function leaveDecision(a:Profile,row:RecordRow,employees:RecordRow[]){if(row.employeeId===a.id)return false;const e=employees.find(e=>e.id===row.employeeId);return !!e&&(a.role==="MANAGER"&&e.managerId===a.id&&row.status==="PENDING"||hr(a.role)&&(row.status==="MANAGER_APPROVED"||!e.managerId&&row.status==="PENDING"));}
export function money(v:unknown){const n=Number(v);return v==null||v===""||!Number.isFinite(n)?"—":new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR"}).format(n);}
export function clock(v:unknown){const n=Number(v);return Number.isInteger(n)&&n>=0&&n<1440?`${String(Math.floor(n/60)).padStart(2,"0")}:${String(n%60).padStart(2,"0")}`:"—";}
export function minute(v:string){if(!/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(v))throw Error("Invalid shift time");const [h,m]=v.split(":").map(Number);return h*60+m;}
export function periodKey(id:string){return `dashboard-${id}`;}
export function display(v:unknown){if(v==null||v==="")return "—";if(typeof v==="string"||typeof v==="number"||typeof v==="boolean")return String(v);return "—";}
