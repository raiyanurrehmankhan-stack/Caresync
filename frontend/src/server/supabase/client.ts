import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { configuration } from '../config/environment';
export async function serverClient() {
  const env=configuration();
  const jar=await cookies();
  return createServerClient(env.NEXT_PUBLIC_SUPABASE_URL,env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{
    cookies:{getAll:()=>jar.getAll(),setAll:values=>{
      for(const {name,value,options} of values) jar.set(name,value,{
        ...options,httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',path:'/',
      });
    }},
  });
}
export type ServerClient=Awaited<ReturnType<typeof serverClient>>;
