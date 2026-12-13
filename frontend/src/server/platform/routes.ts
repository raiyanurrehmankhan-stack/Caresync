import 'server-only';
import { z } from 'zod';
import { route,empty,id,text } from '../shared/route';
import { rpc } from '../shared/rpc';
import { privilegedClient } from '../supabase/privileged';
const owner=['platform_owner'] as const;
export const summary=route({roles:owner,schema:empty,handler:(_i,{client})=>rpc(client,'care_platform_summary')});
export const hospitals=route({roles:owner,schema:z.object({search:z.string().max(100).default('')}).strict(),handler:(i,{client})=>rpc(client,'care_platform_hospitals',{p_search:i.search})});
export const create=route({roles:owner,status:201,schema:z.object({name:text(),slug:z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(100),city:text(100),plan:text(100),adminEmail:z.string().email().max(254),adminName:text(100)}).strict(),async handler(i,{session}){
 return rpc(privilegedClient('provision_hospital'),'care_provision_hospital',{p_owner:session?.userId,p_name:i.name,p_slug:i.slug,p_city:i.city,p_plan:i.plan,p_admin_email:i.adminEmail,p_admin_name:i.adminName});
}});
export const update=route({roles:owner,schema:z.object({status:z.enum(['active','paused']).optional(),plan:text(100).optional()}).strict().refine(x=>!!(x.status||x.plan)),
 handler:(i,{client,params})=>rpc(client,'care_platform_update',{p_id:id(params),p_status:i.status??null,p_plan:i.plan??null})});
