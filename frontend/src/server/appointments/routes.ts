import 'server-only';
import { z } from 'zod';
import { route,empty,id,uuid,date,text } from '../shared/route';
import { rpc } from '../shared/rpc';
export const book=route({roles:['patient'],status:201,schema:z.object({doctorId:uuid,startAt:z.string().datetime({offset:true}),location:text()}).strict(),
 handler:(i,{client})=>rpc(client,'care_book_appointment',{p_doctor:i.doctorId,p_start:i.startAt,p_location:i.location})});
export const list=route({roles:['patient','doctor'],schema:z.object({scope:z.enum(['own','upcoming','all']).optional()}).strict(),
 handler:(_i,{client})=>rpc(client,'care_list_appointments')});
export const slots=route({roles:['patient','doctor','hospital_admin'],schema:z.object({weekStart:date}).strict(),
 handler:(i,{client,params})=>rpc(client,'care_slots',{p_doctor:id(params),p_week:i.weekStart})});
export const cancel=route({roles:['patient'],schema:empty,handler:(_i,{client,params})=>rpc(client,'care_cancel_appointment',{p_id:id(params)})});
export const consultation=route({roles:['doctor'],schema:empty,handler:(_i,{client,params})=>rpc(client,'care_consultation',{p_id:id(params,'appointmentId'),p_complete:false})});
export const complete=route({roles:['doctor'],schema:empty,handler:(_i,{client,params})=>rpc(client,'care_consultation',{p_id:id(params,'appointmentId'),p_complete:true})});
export const call=route({roles:['doctor','patient'],schema:empty,handler:(_i,{client,params})=>rpc(client,'care_call',{p_id:id(params)})});
