import 'server-only';
import { z } from 'zod';
import { route,empty,id,text } from '../shared/route';
import { rpc } from '../shared/rpc';
const admin=['hospital_admin'] as const;
export const dashboard=route({roles:admin,schema:empty,handler:(_i,{client})=>rpc(client,'care_admin_dashboard')});
export const audit=route({roles:admin,schema:empty,handler:(_i,{client})=>rpc(client,'care_audit')});
export const doctors=route({roles:['hospital_admin','doctor','patient'],schema:empty,handler:(_i,{client})=>rpc(client,'care_doctors')});
const details=z.object({speciality:text(100),grade:text(100),pmdc:text(100)}).strict();
export const invite=route({roles:admin,status:201,schema:z.object({email:z.string().email().max(254),displayName:text(100),role:z.enum(['doctor','pharmacist','patient']),doctorDetails:details.optional()}).strict().refine(x=>x.role!=='doctor'||!!x.doctorDetails),
 handler:(i,{client})=>rpc(client,'care_invite',{p_email:i.email,p_name:i.displayName,p_role:i.role,p_details:i.doctorDetails??null})});
export const addDoctor=route({roles:admin,status:201,schema:details.extend({email:z.string().email().max(254),displayName:text(100)}).strict(),
 handler:(i,{client})=>rpc(client,'care_invite',{p_email:i.email,p_name:i.displayName,p_role:'doctor',p_details:{speciality:i.speciality,grade:i.grade,pmdc:i.pmdc}})});
export const updateDoctor=route({roles:admin,schema:details.extend({active:z.boolean()}).strict(),
 handler:(i,{client,params})=>rpc(client,'care_doctor_update',{p_id:id(params),p_speciality:i.speciality,p_grade:i.grade,p_pmdc:i.pmdc,p_active:i.active})});
const time=z.string().regex(/^(09|1[0-6]):(00|30)$|^17:00$/);
export const schedule=route({roles:admin,schema:z.object({rules:z.array(z.object({weekday:z.number().int().min(1).max(6),location:text(),start:time,end:time}).strict().refine(x=>x.start<x.end)).max(50)}).strict(),
 handler:(i,{client,params})=>rpc(client,'care_schedule',{p_id:id(params),p_rules:i.rules})});
export const settings=route({roles:admin,schema:empty,handler:(_i,{client})=>rpc(client,'care_settings',{p_patch:null})});
export const saveSettings=route({roles:admin,schema:z.object({bookingFeePaisa:z.number().int().min(0).max(1000000000),rxValidityDays:z.number().int().min(7).max(180),subsidyBasisPoints:z.number().int().min(0).max(10000),taxBasisPoints:z.number().int().min(0).max(10000),greetingStyle:text(100)}).strict(),
 handler:(i,{client})=>rpc(client,'care_settings',{p_patch:i})});
