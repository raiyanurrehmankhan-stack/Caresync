import 'server-only';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { route,empty,id,uuid,text } from '../shared/route';
import { rpc } from '../shared/rpc';
import { DomainError,messages } from '../shared/errors';
import { configuration } from '../config/environment';
import { emailSender } from '../auth/email';
import { otpCode,otpDigest } from './rules';
const pharmacist=['pharmacist'] as const;
export const queue=route({roles:pharmacist,schema:empty,handler:(_i,{client})=>rpc(client,'care_queue')});
export const inventory=route({roles:pharmacist,schema:empty,handler:(_i,{client})=>rpc(client,'care_inventory')});
export const lookup=route({roles:pharmacist,schema:z.object({code:text(20)}).strict(),
 handler:(i,{client})=>rpc(client,'care_order',{p_id:null,p_code:i.code})});
export const order=route({roles:pharmacist,schema:empty,handler:(_i,{client,params})=>rpc(client,'care_order',{p_id:id(params),p_code:null})});
export const scan=route({roles:pharmacist,schema:z.object({code:text(100),lineId:uuid.optional()}).strict(),
 handler:(i,{client,params})=>rpc(client,'care_scan_batch',{p_order:id(params),p_code:i.code,p_line:i.lineId??null})});
export const replace=route({roles:pharmacist,schema:z.object({lineId:uuid}).strict(),
 handler:(i,{client,params})=>rpc(client,'care_replace_batch',{p_order:id(params),p_line:i.lineId})});
export const hold=route({roles:pharmacist,schema:z.object({hold:z.boolean()}).strict(),
 handler:(i,{client,params})=>rpc(client,'care_hold',{p_order:id(params),p_hold:i.hold})});
export const sendOtp=route({roles:pharmacist,schema:empty,async handler(_i,{client,params}){
 const c=configuration(),challengeId=randomUUID(),code=otpCode();
 const recipient=z.string().email().parse(await rpc(client,'care_dispense_challenge',{p_secret:c.AUTH_GATEWAY_SECRET,
  p_order:id(params),p_id:challengeId,p_digest:otpDigest(c.OTP_PEPPER,challengeId,code)}));
 await emailSender.send(recipient,'CareSync collection code',`Your collection code is ${code}. It expires in five minutes.`);
 return {challengeId,expiresIn:300};
}});
export const dispense=route({roles:pharmacist,schema:z.object({challengeId:uuid,code:z.string().regex(/^\d{6}$/),
 requestKey:uuid,quantities:z.record(uuid,z.number().int().min(1).max(10000))}).strict(),async handler(i,{client,params}){
 const c=configuration(),result=z.object({ok:z.boolean()}).passthrough().parse(await rpc(client,'care_dispense_order',{
  p_secret:c.AUTH_GATEWAY_SECRET,p_order:id(params),p_challenge:i.challengeId,p_digest:otpDigest(c.OTP_PEPPER,i.challengeId,i.code),
  p_request:i.requestKey,p_quantities:i.quantities}));
 if(!result.ok)throw new DomainError('OTP',400,messages.otp);return result;
}});
export const addMedicine=route({roles:pharmacist,status:201,schema:z.object({genericName:text(),brandName:z.string().max(200).default(''),strength:z.string().max(100).default('')}).strict(),
 handler:(i,{client})=>rpc(client,'care_add_medicine',{p_generic:i.genericName,p_brand:i.brandName,p_strength:i.strength})});
export const addBatch=route({roles:pharmacist,status:201,schema:z.object({medicineId:uuid,batchNo:text(100),expiryMonth:z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),quantity:z.number().int().min(0).max(10000000),shelf:text(100),unitPricePaisa:z.number().int().min(0).max(1000000000)}).strict(),
 handler:(i,{client})=>rpc(client,'care_add_batch',{p_medicine:i.medicineId,p_batch:i.batchNo,p_month:i.expiryMonth+'-01',p_quantity:i.quantity,p_shelf:i.shelf,p_price:i.unitPricePaisa})});
export const catalogue=route({roles:['doctor','pharmacist'],schema:empty,handler:(_i,{client})=>rpc(client,'care_medicines')});
