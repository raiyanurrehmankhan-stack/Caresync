import 'server-only';
import { DomainError,messages } from './errors';
import type { ServerClient } from '../supabase/client';
const safeMessages=new Set<string>([...Object.values(messages),'Authentication required.','Access denied.',
 'Not found.','Session expired.','Choose an available appointment slot.','Call is not available.',
 'No valid batch with enough stock.','Order is not available for dispensing.','Insufficient stock.',
 'Please wait before requesting another code.','Insufficient stock or invalid dispensing quantity.',
 'An allergy or danger interaction requires a documented override.','Select the medicine line for this batch.']);
export async function rpc(client:Pick<ServerClient,'rpc'>,name:string,args:Record<string,unknown>={}) {
  const {data,error}=await client.rpc(name,args);
  if(error){
    const candidate=/^PT(400|401|403|404|409|429)$/.exec(error.code??'');
    const status=candidate?Number(candidate[1]):error.code==='23505'?409:error.code==='23514'||error.code==='22P02'?400:500;
    throw new DomainError(`DATABASE_${status}`,status,safeMessages.has(error.message)?error.message:
      status===404?'Not found.':status===409?'The requested operation conflicts with current data.':
      status===400?'Invalid input.':status===403?'Access denied.':status===401?'Authentication required.':
      status===429?messages.locked:'The request could not be completed.');
  }
  return data as unknown;
}
