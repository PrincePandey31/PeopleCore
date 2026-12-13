type Tokens={accessToken:string;refreshToken:string;expiresIn:number};
export class ApiError extends Error{status:number;constructor(status:number,message:string){super(message);this.status=status;}}
export class ApiClient {
 private tokens:Tokens|null=null;
 private refreshing:Promise<void>|null=null;
 private generation=0;
 private base:string;
 private transport:typeof fetch;
 constructor(base=process.env.NEXT_PUBLIC_API_URL||"http://localhost:5100",transport:typeof fetch=(...args)=>fetch(...args)){this.base=base;this.transport=transport;}
 clear(){this.generation++;this.tokens=null;this.refreshing=null;}
 private async send(path:string,method="GET",body?:unknown,token?:string){
  if(!path.startsWith("/v1/")||path.startsWith("//"))throw Error("Invalid API path");
  const response=await this.transport(this.base.replace(/\/$/,"")+path,{method,headers:{...(body!==undefined?{"Content-Type":"application/json"}:{}),...(token?{Authorization:`Bearer ${token}`}:{})},body:body===undefined?undefined:JSON.stringify(body),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(65000)});
  if(!response.ok){const data=await response.json().catch(()=>null);throw new ApiError(response.status,typeof data?.error==="string"?data.error:`Request failed (${response.status})`);}
  return response;
 }
 async login(input:{organizationId:string;email:string;password:string}){this.clear();const g=this.generation;const t=(await (await this.send("/v1/auth/login","POST",input)).json()).data as Tokens;if(g!==this.generation)throw Error("Session changed");this.tokens=t;}
 private async refresh(){if(!this.tokens)throw new ApiError(401,"Sign in again");if(!this.refreshing){const g=this.generation;const refreshToken=this.tokens.refreshToken;this.refreshing=(async()=>{try{const t=(await(await this.send("/v1/auth/refresh","POST",{refreshToken})).json()).data as Tokens;if(g!==this.generation)throw new ApiError(401,"Session changed");this.tokens=t;}catch(e){if(g===this.generation)this.clear();throw e;}finally{if(g===this.generation)this.refreshing=null;}})();}await this.refreshing;}
 private async authenticated(path:string,method="GET",body?:unknown){const token=this.tokens?.accessToken;const g=this.generation;if(!token)throw new ApiError(401,"Sign in again");try{const r=await this.send(path,method,body,token);if(g!==this.generation)throw new ApiError(401,"Session changed");return r;}catch(e){if(!(e instanceof ApiError)||e.status!==401||g!==this.generation)throw e;if(this.tokens?.accessToken===token)await this.refresh();if(g!==this.generation||!this.tokens)throw new ApiError(401,"Sign in again");const r=await this.send(path,method,body,this.tokens.accessToken);if(g!==this.generation)throw new ApiError(401,"Session changed");return r;}}
 async request<T>(path:string,method="GET",body?:unknown):Promise<T>{return (await(await this.authenticated(path,method,body)).json()).data as T;}
 async csv(path:string){return (await this.authenticated(path)).blob();}
 async logout(){try{await this.authenticated("/v1/auth/logout","POST");}finally{this.clear();}}
}
