import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// Cliente para páginas públicas: sem cookies e sem sessão.
// Use dentro de funções com "use cache" + cacheLife; nunca chame cookies() nelas.
export function createClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
