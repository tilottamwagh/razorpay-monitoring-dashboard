import { NextRequest, NextResponse } from 'next/server';
import { isAuthenticated } from '@/lib/auth';
import { supabase } from '@/lib/db';

export const dynamic = 'force-dynamic';

const TABLE = 'whatsapp_payment_backfill';
const SELECT = 'id,"WA_Sent_Status",processing_status,attempts,last_error,sent_at,created_at';

function pageNumber(value: string | null, fallback: number, max = Number.MAX_SAFE_INTEGER) {
  const parsed = Number(value ?? fallback);
  return Number.isFinite(parsed) ? Math.min(max, Math.max(1, Math.floor(parsed))) : fallback;
}

export async function GET(req: NextRequest) {
  if (!(await isAuthenticated())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const params = req.nextUrl.searchParams;
  const page = pageNumber(params.get('page'), 1);
  const pageSize = pageNumber(params.get('pageSize'), 25, 100);
  const search = (params.get('search') || '').trim().slice(0, 100).replace(/[(),]/g, ' ');
  const status = (params.get('status') || 'all').toUpperCase();

  try {
    const { data: aggregates, error: aggregateError } = await supabase.rpc('whatsapp_backfill_monitoring_metrics');
    if (aggregateError) throw aggregateError;
    const aggregate = Array.isArray(aggregates) ? aggregates[0] : aggregates;
    if (!aggregate) throw new Error('WhatsApp backfill metrics function returned no result.');

    let query = supabase.from(TABLE).select(SELECT, { count: 'exact' }).order('created_at', { ascending: false });
    if (status === 'SENT') query = query.eq('WA_Sent_Status', 'SENT');
    if (status === 'PROCESSING') query = query.eq('WA_Sent_Status', 'PROCESSING');
    if (status === 'FAILED') query = query.eq('WA_Sent_Status', 'Failed');
    if (status === 'PENDING') query = query.or('WA_Sent_Status.is.null,WA_Sent_Status.eq."",WA_Sent_Status.eq." "');
    if (search) query = query.ilike('id', `%${search}%`);
    const from = (page - 1) * pageSize;
    const { data, error, count: matching } = await query.range(from, from + pageSize - 1);
    if (error) throw error;

    return NextResponse.json({
      metrics: {
        total: Number(aggregate.total_records), originalSent: Number(aggregate.original_sent),
        backfillSent: Number(aggregate.backfill_sent), processing: Number(aggregate.processing),
        failed: Number(aggregate.failed), pending: Number(aggregate.pending),
        sentMinute: Number(aggregate.sent_last_minute), sentHour: Number(aggregate.sent_last_hour),
      },
      rows: data || [], totalMatching: matching ?? 0, page, pageSize, generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[API whatsapp-backfill] Query failed:', error);
    return NextResponse.json({ error: 'Could not load WhatsApp backfill records. Check database access and table columns.' }, { status: 500 });
  }
}
