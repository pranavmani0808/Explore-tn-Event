import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://ajxnljrhueiiuwavbrra.supabase.co';
const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_7iBDUCQZQoCO6zg6KamalA_kdzdjk-8';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    storageKey: 'exploretn_staff_auth_token',
  },
});

const SECRET_KEY =
  (typeof process !== 'undefined' && (process.env?.SUPABASE_SECRET_KEY || process.env?.VITE_SUPABASE_SERVICE_ROLE_KEY)) ||
  (import.meta.env.VITE_SUPABASE_SERVICE_ROLE_KEY as string) ||
  (import.meta.env.SUPABASE_SECRET_KEY as string) ||
  SUPABASE_ANON_KEY;

export const supabaseAdmin = createClient(SUPABASE_URL, SECRET_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

