-- Read-only aggregates for the WhatsApp backfill monitoring endpoint.
-- Apply in Supabase SQL Editor. No source records are modified.
CREATE OR REPLACE FUNCTION public.whatsapp_backfill_monitoring_metrics()
RETURNS TABLE (
  total_records bigint,
  original_sent bigint,
  backfill_sent bigint,
  processing bigint,
  failed bigint,
  pending bigint,
  sent_last_minute bigint,
  sent_last_hour bigint
)
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
  SELECT
    COUNT(*)::bigint,
    COUNT(*) FILTER (WHERE "WA_Sent_Status" = 'SENT' AND processing_status = 'pending')::bigint,
    COUNT(*) FILTER (WHERE "WA_Sent_Status" = 'SENT' AND processing_status = 'sent')::bigint,
    COUNT(*) FILTER (WHERE "WA_Sent_Status" = 'PROCESSING')::bigint,
    COUNT(*) FILTER (WHERE "WA_Sent_Status" = 'Failed')::bigint,
    COUNT(*) FILTER (WHERE "WA_Sent_Status" IS NULL OR TRIM("WA_Sent_Status") = '')::bigint,
    COUNT(*) FILTER (WHERE "WA_Sent_Status" = 'SENT' AND sent_at >= NOW() - INTERVAL '1 minute')::bigint,
    COUNT(*) FILTER (WHERE "WA_Sent_Status" = 'SENT' AND sent_at >= NOW() - INTERVAL '1 hour')::bigint
  FROM public.whatsapp_payment_backfill;
$$;

REVOKE ALL ON FUNCTION public.whatsapp_backfill_monitoring_metrics() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.whatsapp_backfill_monitoring_metrics() TO service_role;
