
import { NextRequest, NextResponse } from 'next/server';
import { isAuthenticated } from '@/lib/auth';
import { REPORT_VIEW, supabase } from '@/lib/db';

export const dynamic = 'force-dynamic';

type ResourceConfig = {
  table: string;
  search: string[];
  order: string;
};

const SOURCES: Record<string, ResourceConfig> = {
  payments: {
    table: REPORT_VIEW,
    search: [
      'recipient',
      'payment_id',
      'invoice_id',
      'token_id',
      'event_id',
      'customer_name',
    ],
    order: 'created_at',
  },

  failures: {
    table: REPORT_VIEW,
    search: [
      'recipient',
      'payment_id',
      'invoice_id',
      'token_id',
      'last_error',
    ],
    order: 'created_at',
  },

  webhooks: {
    table: 'razorpay_recurring_webhook_events',
    search: [
      'event_id',
      'event_type',
      'payment_id',
      'token_id',
    ],
    order: 'received_at',
  },

  mandates: {
    table: 'razorpay_recurring_mandates',
    search: [
      'token_id',
      'customer_id',
      'recipient',
      'bank',
      'mandate_status',
      'payment_method',
    ],
    order: 'updated_at',
  },
};

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ resource: string }> },
) {
  if (!(await isAuthenticated())) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 },
    );
  }

  const { resource } = await params;
  const config = SOURCES[resource];

  if (!config) {
    return NextResponse.json(
      { error: 'Unknown resource' },
      { status: 404 },
    );
  }

  const searchParams = req.nextUrl.searchParams;

  const requestedPage = Number(searchParams.get('page') || 1);
  const requestedPageSize = Number(
    searchParams.get('pageSize') || 25,
  );

  const page = Number.isFinite(requestedPage)
    ? Math.max(1, requestedPage)
    : 1;

  const pageSize = Number.isFinite(requestedPageSize)
    ? Math.min(100, Math.max(10, requestedPageSize))
    : 25;

  const search = (searchParams.get('search') || '')
    .trim()
    .slice(0, 80);

  const status = searchParams.get('status') || 'all';
  const project = searchParams.get('project') || 'all';

  const method = (
    searchParams.get('method') || 'all'
  ).toLowerCase();

  try {
    let query = supabase
      .from(config.table)
      .select('*', { count: 'exact' })
      .order(config.order, { ascending: false });

    // Always show only failed notification records.
    if (resource === 'failures') {
      query = query.eq('status', 'failed');
    } else if (
      status !== 'all' &&
      resource !== 'webhooks'
    ) {
      query = query.eq(
        resource === 'mandates'
          ? 'mandate_status'
          : 'status',
        status,
      );
    }

    // Project filtering is supported by the consolidated view.
    if (
      resource === 'payments' &&
      project !== 'all'
    ) {
      query = query.eq('project_name', project);
    }

    // Webhook events have no payment_method column.
    // Never apply payment-method filtering to webhook records.
    if (
      method !== 'all' &&
      ['payments', 'failures', 'mandates'].includes(resource)
    ) {
      query = query.eq('payment_method', method);
    }

    // Search across supported columns.
    if (search) {
      const safeSearch = search.replace(/[(),]/g, ' ');

      const orFilter = config.search
        .map(
          (column) =>
            `${column}.ilike.%${safeSearch}%`,
        )
        .join(',');

      query = query.or(orFilter);
    }

    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    const {
      data,
      error,
      count,
    } = await query.range(from, to);

    if (error) {
      console.error(
        `[API data/${resource}] Supabase query failed:`,
        {
          code: error.code,
          message: error.message,
          details: error.details,
          hint: error.hint,
        },
      );

      return NextResponse.json(
        {
          error: 'Could not load records.',
          code: error.code,
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      rows: data || [],
      total: count || 0,
      page,
      pageSize,
    });

  } catch (error) {
    console.error(
      `[API data/${resource}] Unexpected error:`,
      error,
    );

    return NextResponse.json(
      { error: 'Could not load records.' },
      { status: 500 },
    );
  }
}
