import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { configuration } from '../config/environment';
export function privilegedClient(purpose:'provision_hospital'|'daily_reports') {
  if (!['provision_hospital','daily_reports'].includes(purpose)) throw new Error('Invalid privileged purpose.');
  const env=configuration();
  return createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY,{
    auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},
  });
}
