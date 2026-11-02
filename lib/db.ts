
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Supabase client is initialized only when an API request accesses it.
// This prevents Next.js build-time imports from requiring production secrets.

let client: SupabaseClient | null = null;

function getSupabaseClient(): SupabaseClient {
  if (client) {
    return client;
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      'Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.'
    );
  }

  client = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      headers: {
        'X-Application-Name': 'razorpay-monitoring-dashboard',
      },
    },
  });

  return client;
}

// Lazy proxy preserves existing usage throughout the application:
// supabase.from(...), supabase.auth, etc.
export const supabase = new Proxy({} as SupabaseClient, {
  get(_target, property) {
    const instance = getSupabaseClient();
    const value = Reflect.get(instance, property, instance);

    return typeof value === 'function'
      ? value.bind(instance)
      : value;
  },
});

export const REPORT_VIEW =
  process.env.REPORT_VIEW ||
  'vw_combined_whatsapp_notification_report';
