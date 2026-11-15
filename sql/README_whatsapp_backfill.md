# WhatsApp backfill monitoring database setup

Apply `02_whatsapp_backfill_monitoring.sql` in the Supabase SQL Editor before opening `/whatsapp-backfill`. It adds one read-only aggregate function for the monitoring metrics and grants execution to the existing `service_role` used by this server-side application.

The page uses the existing `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, admin session, and Supabase connection. No new environment variables are required. The activity table expects `id`, `WA_Sent_Status`, `processing_status`, `attempts`, `last_error`, `sent_at`, and `created_at` columns. Here, `id` is the Razorpay payment ID.
