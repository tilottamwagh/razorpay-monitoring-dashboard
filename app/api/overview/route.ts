
import { NextResponse } from 'next/server';
import { isAuthenticated } from '@/lib/auth';
import { supabase } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    const { data, error } = await supabase.rpc(
      'get_whatsapp_dashboard_overview'
    );

    if (error) {
      throw error;
    }

    if (!data) {
      throw new Error('Dashboard overview returned no data.');
    }

    return NextResponse.json({
      ...data,
      generatedAt: new Date().toISOString(),
      truncated: false,
    });
  } catch (e) {
    console.error('Dashboard overview error:', e);

    return NextResponse.json(
      {
        error:
          e instanceof Error
            ? e.message
            : 'Could not load overview.',
      },
      { status: 500 }
    );
  }
}
