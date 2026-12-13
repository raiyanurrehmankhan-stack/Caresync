import 'server-only';
import { randomBytes,randomUUID,timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { configuration } from '../config/environment';
import { serverClient,type ServerClient } from '../supabase/client';
import { roles,type Role } from '../auth/permissions';
import { rpc } from './rpc';
import { DomainError } from './errors';
const sessionSchema=z.object({userId:z.string().uuid(),hospitalId:z.string().uuid().nullable(),
  role:z.enum(roles),displayName:z.string(),verified:z.boolean()});
export type Session=z.infer<typeof sessionSchema>;
export const csrfCookie=process.env.NODE_ENV==='production'?'__Host-caresync-csrf':'caresync-csrf';
const responseHeaders={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
export async function csrfResponse(){
  const token=randomBytes(32).toString('hex');
  (await cookies()).set(csrfCookie,token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/'});
  return Response.json({token},{headers:responseHeaders});
}
async function csrf(request:Request){
  if(request.headers.get('origin')!==configuration().APP_ORIGIN) throw new DomainError('CSRF',403,'Access denied.');
  const saved=(await cookies()).get(csrfCookie)?.value??'';
  const sent=request.headers.get('x-csrf-token')??'';
  if(!/^[a-f0-9]{64}$/.test(saved)||! /^[a-f0-9]{64}$/.test(sent)||
    !timingSafeEqual(Buffer.from(saved,'hex'),Buffer.from(sent,'hex'))) throw new DomainError('CSRF',403,'Access denied.');
}
async function body(request:Request):Promise<unknown>{
  const limit=128*1024;
  if(Number(request.headers.get('content-length')??0)>limit) throw new DomainError('TOO_LARGE',413,'Request too large.');
  if(!request.body)return {};
  if(!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')){
    throw new DomainError('CONTENT_TYPE',400,'Expected JSON.');
  }
  const reader=request.body.getReader(); const chunks:Uint8Array[]=[];let size=0;
  try{for(;;){const next=await reader.read();if(next.done)break;size+=next.value.byteLength;
    if(size>limit){await reader.cancel();throw new DomainError('TOO_LARGE',413,'Request too large.');}chunks.push(next.value);}}
  finally{reader.releaseLock();}
  try{return JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{throw new DomainError('INVALID_JSON',400,'Invalid JSON.');}
}
export async function getSession(client:ServerClient,touch=false):Promise<Session>{
  const {data,error}=await client.auth.getUser();
  if(error||!data.user)throw new DomainError('UNAUTHENTICATED',401,'Authentication required.');
  return sessionSchema.parse(await rpc(client,'care_session',{p_secret:configuration().AUTH_GATEWAY_SECRET,p_touch:touch}));
}
type Context={client:ServerClient;session:Session|null;request:Request;params:Record<string,string>};
type RouteContext={params:Promise<Record<string,string>>};
export function route<T extends z.ZodTypeAny>(options:{schema:T;roles?:readonly Role[];pending?:boolean;public?:boolean;
  touch?:boolean;status?:number;handler:(input:z.output<T>,ctx:Context)=>Promise<unknown>}){
 return async(request:Request,context:RouteContext)=>{
  const requestId=randomUUID();const headers={...responseHeaders,'X-Request-Id':requestId};
  try{
    if(!['GET','HEAD'].includes(request.method))await csrf(request);
    const client=await serverClient();
    const session=options.public?null:await getSession(client,options.touch??request.method!=='GET');
    if(session&&!options.pending&&!session.verified)throw new DomainError('MFA_REQUIRED',401,'Verification required.');
    if(session&&options.roles&&!options.roles.includes(session.role))throw new DomainError('FORBIDDEN',403,'Access denied.');
    const params=context?.params?await context.params:{};
    const raw=request.method==='GET'?Object.fromEntries(new URL(request.url).searchParams):await body(request);
    const data=options.schema.parse(raw);
    const result=await options.handler(data,{client,session,request,params});
    if(result instanceof Response){for(const [key,value] of Object.entries(headers))result.headers.set(key,value);return result;}
    return Response.json({data:result??null},{status:options.status??200,headers});
  }catch(error){
    const e=error instanceof DomainError?error:error instanceof z.ZodError?new DomainError('INVALID_INPUT',400,'Invalid input.'):
      new DomainError('INTERNAL',500,'The request could not be completed.');
    return Response.json({error:{code:e.code,message:e.message},requestId},{status:e.status,headers});
  }
 };
}
export const empty=z.object({}).strict();
export const uuid=z.string().uuid();
export const id=(params:Record<string,string>,key='id')=>uuid.parse(params[key]);
export const date=z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(s=>{
 const d=new Date(`${s}T00:00:00Z`);return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s;
});
export const text=(max=200)=>z.string().trim().min(1).max(max);
