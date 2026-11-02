import { NextRequest, NextResponse } from 'next/server';
import { isAuthenticated } from '@/lib/auth';
import { REPORT_VIEW, supabase } from '@/lib/db';
export const dynamic = 'force-dynamic';
export async function GET(req: NextRequest) {
  if (!(await isAuthenticated())) return NextResponse.json({error:'Unauthorized'},{status:401});
  const p = req.nextUrl.searchParams;
  const page = Math.max(1, Number(p.get('page') || 1));
  const pageSize = Math.min(100, Math.max(10, Number(p.get('pageSize') || 25)));
  const search = (p.get('search') || '').trim().slice(0,100);
  const status = p.get('status'); const project = p.get('project'); const method = p.get('method');
  try {
    let query = supabase.from(REPORT_VIEW).select('*', { count:'exact' }).order('created_at',{ascending:false});
    if (status && status !== 'all') query = query.eq('status', status);
    if (project && project !== 'all') query = query.eq('project_name', project);
    if (method && method !== 'all') query = query.ilike('payment_method', method);
    if (search) query = query.or(`recipient.ilike.%${search}%,payment_id.ilike.%${search}%,invoice_id.ilike.%${search}%,token_id.ilike.%${search}%,event_id.ilike.%${search}%`);
    const from = (page-1)*pageSize;
    const {data,error,count} = await query.range(from,from+pageSize-1);
    if (error) throw error;
    return NextResponse.json({ rows:data || [], total:count || 0, page, pageSize });
  } catch(e) { return NextResponse.json({error:e instanceof Error?e.message:'Could not load transactions.'},{status:500}); }
}
