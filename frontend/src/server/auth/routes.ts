import 'server-only';
import { createHmac,randomUUID } from 'node:crypto';
import { z } from 'zod';
import { configuration } from '../config/environment';
import { route,empty,csrfResponse,getSession,text,uuid } from '../shared/route';
import { rpc } from '../shared/rpc';
import { DomainError,messages } from '../shared/errors';
import { otpCode,otpDigest } from '../pharmacy/rules';
import { emailSender } from './email';
const staff=['platform_owner','hospital_admin','doctor','pharmacist'] as const;
const email=z.string().trim().email().max(254).transform(v=>v.toLowerCase());
const password=z.string().min(12).max(128);
const slug=z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(100);
const gate=()=>configuration().AUTH_GATEWAY_SECRET;
const digest=(value:string)=>createHmac('sha256',gate()).update(value).digest('hex');
export const csrf=csrfResponse;
export const login=route({public:true,schema:z.object({email,password:z.string().min(1).max(128),hospitalSlug:slug.optional()}).strict(),
 async handler(input,{client}){
  const bucket=digest('login:'+input.email);
  if(!await rpc(client,'care_login_gate',{p_secret:gate(),p_bucket:bucket,p_success:false})){
   throw new DomainError('LOCKED',429,messages.locked);
  }
  const {data,error}=await client.auth.signInWithPassword({email:input.email,password:input.password});
  if(error||!data.user?.email_confirmed_at){
   await client.auth.signOut({scope:'local'});throw new DomainError('LOGIN',401,messages.login);
  }
  try{
   const metadata=data.user.user_metadata;
   const target=input.hospitalSlug??metadata.hospital_slug;
   if(typeof target==='string'&&slug.safeParse(target).success){
    await rpc(client,'care_claim_profile',{p_secret:gate(),p_email:data.user.email,p_slug:target,
      p_name:typeof metadata.display_name==='string'?metadata.display_name.slice(0,100):'Patient',
      p_patient_signup:metadata.signup_kind==='patient'});
   }
   const session=await rpc(client,'care_start_session',{p_secret:gate(),p_slug:input.hospitalSlug??null});
   await rpc(client,'care_login_gate',{p_secret:gate(),p_bucket:bucket,p_success:true});return session;
  }catch(error){await client.auth.signOut({scope:'local'});throw error;}
 }});
export const signup=route({public:true,schema:z.object({email,password,hospitalSlug:slug,displayName:text(100),
 signupKind:z.enum(['patient','invited'])}).strict(),async handler(input,{client}){
 await rpc(client,'care_theme',{p_slug:input.hospitalSlug});
 const result=await client.auth.signUp({email:input.email,password:input.password,options:{
  emailRedirectTo:configuration().APP_ORIGIN,data:{hospital_slug:input.hospitalSlug,display_name:input.displayName,
  signup_kind:input.signupKind}}});
 if(result.data.session)await client.auth.signOut({scope:'local'});
 if(result.error)throw new DomainError('SIGNUP',400,'Registration could not be completed.');
 return {message:'Check your email to confirm your account.'};
}});
export const me=route({schema:empty,pending:true,async handler(_input,{session}){return session;}});
export const activity=route({schema:empty,async handler(_input,{session}){return session;}});
export const logout=route({schema:empty,pending:true,async handler(_input,{client}){
 await rpc(client,'care_end_session',{p_secret:gate()});await client.auth.signOut({scope:'local'});return {signedOut:true};
}});
export const forgot=route({public:true,schema:z.object({email}).strict(),async handler(input,{client}){
 const bucket=digest('forgot:'+input.email);
 if(await rpc(client,'care_login_gate',{p_secret:gate(),p_bucket:bucket,p_success:false})){
  await client.auth.resetPasswordForEmail(input.email,{redirectTo:configuration().APP_ORIGIN});
 }
 return {message:'If the account exists, password recovery instructions will be sent.'};
}});
export const reset=route({schema:z.object({password}).strict(),async handler(input,{client}){
 const {error}=await client.auth.updateUser({password:input.password});
 if(error)throw new DomainError('RESET',400,'Password could not be updated.');
 await rpc(client,'care_end_session',{p_secret:gate()});await client.auth.signOut({scope:'global'});return {updated:true};
}});
export const enrol=route({schema:empty,pending:true,roles:staff,async handler(_input,{client}){
 const factors=await client.auth.mfa.listFactors();
 if(factors.error||factors.data.totp.some(f=>f.status==='verified'))throw new DomainError('MFA',409,'Use your existing factor.');
 const {data,error}=await client.auth.mfa.enroll({factorType:'totp',friendlyName:'CareSync'});
 if(error||!data)throw new DomainError('MFA',400,'Factor enrolment failed.');
 return {factorId:data.id,totp:data.totp};
}});
export const factors=route({schema:empty,pending:true,roles:staff,async handler(_input,{client}){
 const {data,error}=await client.auth.mfa.listFactors();if(error)throw new DomainError('MFA',400,'Factor lookup failed.');
 return data.totp.map(f=>({id:f.id,status:f.status,friendlyName:f.friendly_name}));
}});
export const challenge=route({schema:z.object({factorId:uuid}).strict(),pending:true,roles:staff,async handler(input,{client}){
 const {data,error}=await client.auth.mfa.challenge({factorId:input.factorId});
 if(error||!data)throw new DomainError('MFA',400,'Factor challenge failed.');return {challengeId:data.id};
}});
export const verify=route({schema:z.object({factorId:uuid,challengeId:uuid,code:z.string().regex(/^\d{6}$/)}).strict(),
 pending:true,roles:staff,async handler(input,{client,session}){
 const bucket=digest('mfa:'+session?.userId);
 if(!await rpc(client,'care_login_gate',{p_secret:gate(),p_bucket:bucket,p_success:false}))throw new DomainError('LOCKED',429,messages.locked);
 const {error}=await client.auth.mfa.verify(input);if(error)throw new DomainError('OTP',400,messages.otp);
 await rpc(client,'care_login_gate',{p_secret:gate(),p_bucket:bucket,p_success:true});return getSession(client,true);
}});
export const sendPatientCode=route({schema:empty,pending:true,roles:['patient'],async handler(_input,{client}){
 const {data}=await client.auth.getUser();if(!data.user?.email)throw new DomainError('EMAIL',400,'Email unavailable.');
 const challengeId=randomUUID(),code=otpCode();
 await rpc(client,'care_patient_challenge',{p_secret:gate(),p_id:challengeId,p_digest:otpDigest(configuration().OTP_PEPPER,challengeId,code)});
 await emailSender.send(data.user.email,'CareSync sign-in code',`Your code is ${code}. It expires in five minutes.`);
 return {challengeId,expiresIn:300};
}});
export const verifyPatientCode=route({schema:z.object({challengeId:uuid,code:z.string().regex(/^\d{6}$/)}).strict(),
 pending:true,roles:['patient'],async handler(input,{client}){
 const ok=await rpc(client,'care_patient_verify',{p_secret:gate(),p_id:input.challengeId,
  p_digest:otpDigest(configuration().OTP_PEPPER,input.challengeId,input.code)});
 if(!ok)throw new DomainError('OTP',400,messages.otp);return getSession(client,true);
}});
