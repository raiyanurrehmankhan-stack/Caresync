// Refreshes the Supabase login session on each request and writes any updated
// auth cookies to the response. Called from src/middleware.ts.
import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { getSupabaseEnv } from './env';

export async function updateSession(request: NextRequest, requestHeaders: Headers): Promise<NextResponse> {
    let response = NextResponse.next({ request: { headers: requestHeaders } });
    const env = getSupabaseEnv();
    // Not configured yet (e.g. a preview without variables): keep the site working.
    if (!env) return response;

    const supabase = createServerClient(env.url, env.publishableKey, {
        cookies: {
            getAll() {
                return request.cookies.getAll();
            },
            setAll(cookiesToSet, headers) {
                cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
                requestHeaders.set('cookie', request.cookies.toString());
                response = NextResponse.next({ request: { headers: requestHeaders } });
                cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
                // Stops CDNs caching a response that carries one user's session.
                Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
            },
        },
    });

    // Do not add code between createServerClient and getClaims: getClaims validates
    // the token and triggers the cookie refresh. Without a session it returns quickly.
    await supabase.auth.getClaims();
    return response;
}
