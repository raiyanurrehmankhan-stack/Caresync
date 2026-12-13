import 'server-only';
import { z } from 'zod';
import { route,empty,id,uuid,text } from '../shared/route';
import { rpc } from '../shared/rpc';
export const draft=route({roles:['doctor'],schema:z.object({appointmentId:uuid}).strict(),status:201,
 handler:(i,{client})=>rpc(client,'care_draft',{p_appointment:i.appointmentId})});
const item=z.object({medicineId:uuid,dose:text(100),frequency:text(100),duration:text(100),quantity:z.number().int().min(1).max(10000)}).strict();
export const save=route({roles:['doctor'],schema:z.object({version:z.number().int().positive(),items:z.array(item).max(50),note:z.string().max(4000).default('')}).strict(),
 handler:(i,{client,params})=>rpc(client,'care_save_draft',{p_id:id(params),p_version:i.version,p_items:i.items,p_note:i.note})});
export const check=route({roles:['doctor'],schema:empty,handler:(_i,{client,params})=>rpc(client,'care_check_rx',{p_id:id(params)})});
export const issue=route({roles:['doctor'],schema:z.object({version:z.number().int().positive(),overrideReason:z.string().trim().min(10).max(1000).optional()}).strict(),
 handler:(i,{client,params})=>rpc(client,'care_issue_prescription',{p_id:id(params),p_version:i.version,p_override:i.overrideReason??null})});
export const list=route({roles:['doctor','patient'],schema:empty,handler:(_i,{client})=>rpc(client,'care_read_rx',{p_id:null})});
export const detail=route({roles:['doctor','patient'],schema:empty,handler:(_i,{client,params})=>rpc(client,'care_read_rx',{p_id:id(params)})});
