import { createClient, SupabaseClient } from '@supabase/supabase-js';

let supabaseInstance: SupabaseClient | null = null;

export function initSupabase(supabaseUrl: string, supabaseAnonKey: string): SupabaseClient {
    if (!supabaseInstance) {
        supabaseInstance = createClient(supabaseUrl, supabaseAnonKey, {
            auth: {
                persistSession: true,
                autoRefreshToken: true,
                detectSessionInUrl: true
            }
        });
    }
    return supabaseInstance;
}

export function getSupabase(): SupabaseClient {
    if (!supabaseInstance) {
        throw new Error('Supabase not initialized. Call initSupabase first.');
    }
    return supabaseInstance;
}

export { SupabaseClient };
