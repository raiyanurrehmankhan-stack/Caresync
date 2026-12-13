// Supabase client for Server Components, Server Actions and Route Handlers.
// Create a new client for every request; never share one between users.
import 'server-only';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { requireSupabaseEnv } from './env';

export async function createClient() {
    const { url, publishableKey } = requireSupabaseEnv();
    const cookieStore = await cookies();
    return createServerClient(url, publishableKey, {
        cookies: {
            getAll() {
                return cookieStore.getAll();
            },
            setAll(cookiesToSet) {
                try {
                    cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
                } catch {
                    // Server Components cannot set cookies. The middleware refreshes
                    // the session on every request, so this can be safely ignored.
                }
            },
        },
    });
}
