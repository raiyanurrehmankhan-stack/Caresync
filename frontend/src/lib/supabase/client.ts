// Supabase client for Client Components (runs in the browser).
// Uses only the public URL and publishable key; sessions are stored in cookies
// so the server and middleware can read the same login.
import { createBrowserClient } from '@supabase/ssr';
import { requireSupabaseEnv } from './env';

export function createClient() {
    const { url, publishableKey } = requireSupabaseEnv();
    return createBrowserClient(url, publishableKey);
}
