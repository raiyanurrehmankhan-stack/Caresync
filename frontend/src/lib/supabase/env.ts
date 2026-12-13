// Public Supabase settings. Both values are safe in the browser: data is protected by
// Row Level Security policies, not by hiding these. Never put the secret key here.
// The variables are referenced literally so Next.js can inline them into browser code.
export type SupabaseEnv = { url: string; publishableKey: string };

export function getSupabaseEnv(): SupabaseEnv | null {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !publishableKey) return null;
    return { url, publishableKey };
}

export function requireSupabaseEnv(): SupabaseEnv {
    const env = getSupabaseEnv();
    if (!env) throw new Error('Supabase is not configured: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.');
    return env;
}

// Origins the browser may contact, for the Content Security Policy connect-src directive.
export function supabaseConnectSources(): string[] {
    const env = getSupabaseEnv();
    if (!env) return [];
    const origin = new URL(env.url).origin;
    return [origin, origin.replace(/^http/, 'ws')];
}
