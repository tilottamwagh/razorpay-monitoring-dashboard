-- Run this only if public.vw_combined_whatsapp_notification_report does not already exist.
-- This view consolidates the two notification tables. It deliberately does not expose secrets.
CREATE OR REPLACE VIEW public.vw_combined_whatsapp_notification_report AS
WITH all_notifications AS (
  SELECT
    id::text AS id,
    'PROJECT 1 - PAYMENT LINKS'::text AS project_name,
    'PAYMENT LINK'::text AS notification_type,
    payment_key, event_id, payment_id, invoice_id,
    NULL::text AS order_id, NULL::text AS customer_id, NULL::text AS token_id,
    NULL::boolean AS token_recurring, NULL::text AS recurring_status,
    recipient, customer_name, amount, NULL::bigint AS amount_paise,
    currency, payment_method, payment_date::text AS payment_date,
    NULL::numeric AS recurring_amount_debited,
    status, attempts, next_attempt_at, locked_at, last_error,
    created_at, sent_at, whatsapp_message_id, provider_response,
    payment_link_id, receipt
  FROM public.razorpay_payment_notifications
  UNION ALL
  SELECT
    id::text,
    'PROJECT 2 - RECURRING PAYMENTS'::text,
    'RECURRING PAYMENT / MANDATE'::text,
    payment_key, event_id, payment_id, invoice_id,
    order_id, customer_id, token_id, token_recurring, recurring_status,
    recipient, customer_name, amount, amount_paise,
    currency, payment_method, payment_date::text,
    recurring_amount_debited,
    status, attempts, next_attempt_at, locked_at, last_error,
    created_at, sent_at, whatsapp_message_id, provider_response,
    NULL::text AS payment_link_id, NULL::text AS receipt
  FROM public.razorpay_recurring_payment_notifications
)
SELECT * FROM all_notifications;

-- Helpful indexes for filtering and sorting. Existing primary keys/indexes are retained.
CREATE INDEX IF NOT EXISTS idx_payment_notifications_created_at ON public.razorpay_payment_notifications (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payment_notifications_status ON public.razorpay_payment_notifications (status);
CREATE INDEX IF NOT EXISTS idx_recurring_notifications_created_at ON public.razorpay_recurring_payment_notifications (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_recurring_notifications_status ON public.razorpay_recurring_payment_notifications (status);
CREATE INDEX IF NOT EXISTS idx_recurring_notifications_token_id ON public.razorpay_recurring_payment_notifications (token_id);
CREATE INDEX IF NOT EXISTS idx_recurring_webhook_events_received_at ON public.razorpay_recurring_webhook_events (received_at DESC);
CREATE INDEX IF NOT EXISTS idx_recurring_mandates_token_id ON public.razorpay_recurring_mandates (token_id);
