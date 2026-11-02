import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.');

// Server-only client. Never import this module into a Client Component.
export const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  global: { headers: { 'X-Application-Name': 'razorpay-monitoring-dashboard' } }
});
export const REPORT_VIEW = process.env.REPORT_VIEW || 'vw_combined_whatsapp_notification_report';
