import 'server-only';
import { dataMode } from '../auth/permissions';
export function configuration() {
  // The pre-integration deployment guard was removed after database, API and UI end-to-end gates passed
  // on local Supabase (docs/VERIFICATION-REPORT.md). Production still requires every check below.
  const nodeEnv: string = process.env.NODE_ENV ?? '';
  const mode = dataMode(process.env);
  const required = ['NEXT_PUBLIC_SUPABASE_URL','NEXT_PUBLIC_SUPABASE_ANON_KEY','APP_ORIGIN',
    'AUTH_GATEWAY_SECRET','OTP_PEPPER','MAIL_API_KEY','MAIL_FROM','CRON_SECRET','SUPABASE_SERVICE_ROLE_KEY'] as const;
  const result = Object.fromEntries(required.map(name => [name, process.env[name] ?? ''])) as Record<typeof required[number],string>;
  if (mode !== 'live') throw new Error('Live backend requires live data mode.');
  if (required.some(name => !result[name])) throw new Error('Required backend configuration is missing.');
  if ([result.AUTH_GATEWAY_SECRET,result.OTP_PEPPER,result.CRON_SECRET].some(s => s.length<32)) {
    throw new Error('Backend secret length requirement not met.');
  }
  if ((nodeEnv==='production' || process.env.VERCEL==='1') &&
    Object.keys(process.env).some(name => name.startsWith('DEV_'))) throw new Error('Development configuration prohibited.');
  const origin = new URL(result.APP_ORIGIN);
  if (origin.origin !== result.APP_ORIGIN || (process.env.VERCEL==='1' && origin.protocol!=='https:')) {
    throw new Error('Invalid application origin.');
  }
  return result;
}
