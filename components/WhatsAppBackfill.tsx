'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Clock3, RefreshCw, Search, MessageCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

type RecordRow = { id: string | number; WA_Sent_Status?: string | null; processing_status?: string | null; attempts?: number | null; last_error?: string | null; sent_at?: string | null; created_at?: string | null };
type Payload = { metrics: { total: number; originalSent: number; backfillSent: number; processing: number; failed: number; pending: number; sentMinute: number; sentHour: number }; rows: RecordRow[]; totalMatching: number; page: number; pageSize: number; generatedAt: string };
const number = (n: number) => new Intl.NumberFormat('en-IN').format(n || 0);
const date = (s?: string | null) => s ? new Date(s).toLocaleString('en-IN') : '—';

export default function WhatsAppBackfill() {
  const [payload, setPayload] = useState<Payload | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [last, setLast] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const query = new URLSearchParams({ page: String(page), pageSize: '25', search, status });
      const response = await fetch(`/api/whatsapp-backfill?${query}`, { cache: 'no-store' });
      if (response.status === 401) { location.href = '/login'; return; }
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || 'Unable to load backfill monitoring.');
      setPayload(body); setLast(new Date().toLocaleTimeString('en-IN'));
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to load backfill monitoring.'); }
    finally { setLoading(false); }
  }, [page, search, status]);

  useEffect(() => { void refresh(); const timer = setInterval(() => void refresh(), 15_000); return () => clearInterval(timer); }, [refresh]);
  const m = payload?.metrics;
  const rate = m ? m.sentHour / 60 : 0;
  const remaining = m ? m.originalSent + m.processing + m.pending : 0;
  const eta = rate > 0 ? `${Math.ceil(remaining / rate)} min` : '—';
  const completion = m && m.total > 0 ? Math.min(100, (m.backfillSent / m.total) * 100) : 0;
  const cards = useMemo<Array<[string, number, LucideIcon, string]>>(() => [
    ['Total records', m?.total ?? 0, Activity, 'text-blue-600'],
    ['Original SENT', m?.originalSent ?? 0, MessageCircle, 'text-indigo-600'],
    ['Backfill SENT', m?.backfillSent ?? 0, CheckCircle2, 'text-emerald-600'],
    ['Processing', m?.processing ?? 0, RefreshCw, 'text-blue-500'],
    ['Failed', m?.failed ?? 0, AlertTriangle, 'text-red-600'],
    ['Pending', m?.pending ?? 0, Clock3, 'text-amber-600'],
  ], [m]);

  return <div className="min-h-screen bg-[#f4f6fa] text-slate-800 lg:pl-64">
    <header className="sticky top-0 z-10 flex min-h-20 items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur md:px-8">
      <div><div className="text-xs font-semibold uppercase tracking-wider text-blue-600">Operations / WhatsApp Backfill</div><h1 className="text-xl font-bold text-slate-900">WhatsApp Backfill Monitoring</h1></div>
      <div className="flex items-center gap-3"><div className="hidden text-right sm:block"><div className="text-xs font-medium text-slate-600">Auto refresh · 15 seconds</div><div className="text-[11px] text-slate-400">Last updated {last || '—'}</div></div><button onClick={() => void refresh()} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50"><RefreshCw size={15} className={loading ? 'animate-spin' : ''}/><span className="hidden sm:inline">Refresh</span></button></div>
    </header>
    <main className="mx-auto max-w-[1600px] space-y-6 p-4 md:p-8">
      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">{cards.map(([label, value, Icon, color]) => <div key={String(label)} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between text-sm text-slate-500"><span>{label}</span><Icon size={19} className={String(color)}/></div><div className="mt-3 text-3xl font-bold tracking-tight">{number(Number(value))}</div></div>)}</section>
      <section className="grid gap-4 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2"><div className="flex items-center justify-between gap-3"><div><h2 className="font-bold">Backfill completion</h2><p className="mt-1 text-xs text-slate-500">Backfill SENT records as a share of all records</p></div><strong className="text-2xl text-emerald-700">{completion.toFixed(1)}%</strong></div><div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${completion}%` }}/></div></div>
        <div className="grid grid-cols-2 gap-3"><Metric label="Sent · last minute" value={m?.sentMinute ?? 0}/><Metric label="Sent · last hour" value={m?.sentHour ?? 0}/><Metric label="Sending rate" value={`${rate.toFixed(1)}/min`}/><Metric label="Estimated remaining" value={eta}/></div>
      </section>
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4"><div><h2 className="font-bold">Recent activity</h2><p className="text-xs text-slate-500">{number(payload?.totalMatching ?? 0)} matching records · refreshed {last || '—'}</p></div><div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row"><label className="relative flex-1 sm:w-72"><Search size={16} className="absolute left-3 top-3 text-slate-400"/><input value={search} onChange={e => { setPage(1); setSearch(e.target.value); }} placeholder="Search Razorpay payment ID" className="w-full rounded-xl border py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-400"/></label><select aria-label="Filter by status" value={status} onChange={e => { setPage(1); setStatus(e.target.value); }} className="rounded-xl border px-3 py-2 text-sm"><option value="all">All statuses</option><option value="SENT">SENT</option><option value="PROCESSING">PROCESSING</option><option value="FAILED">FAILED</option><option value="PENDING">PENDING</option></select></div></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[950px] text-left text-xs"><thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500"><tr>{['Payment ID', 'WhatsApp status', 'Processing status', 'Attempts', 'Last error', 'Sent at', 'Created at'].map(x => <th key={x} className="px-4 py-3 font-semibold">{x}</th>)}</tr></thead><tbody>{(payload?.rows || []).map(row => <tr key={String(row.id)} className="border-t hover:bg-blue-50/40"><td className="max-w-[220px] truncate px-4 py-3 font-medium">{row.id || '—'}</td><td className="px-4 py-3"><Status value={row.WA_Sent_Status}/></td><td className="px-4 py-3">{row.processing_status || '—'}</td><td className="px-4 py-3">{row.attempts ?? '—'}</td><td className="max-w-[320px] px-4 py-3"><span className="block truncate" title={row.last_error || ''}>{row.last_error || '—'}</span></td><td className="px-4 py-3">{date(row.sent_at)}</td><td className="px-4 py-3">{date(row.created_at)}</td></tr>)}{!payload?.rows?.length && <tr><td colSpan={7} className="p-12 text-center text-slate-400">No records found for these filters.</td></tr>}</tbody></table></div>
        <div className="flex items-center justify-between border-t p-4 text-xs"><span className="text-slate-500">Page {page} of {Math.max(1, Math.ceil((payload?.totalMatching || 0) / 25))}</span><div className="flex gap-2"><button disabled={page <= 1} onClick={() => setPage(value => value - 1)} className="flex items-center gap-1 rounded-lg border px-3 py-2 disabled:opacity-40"><ChevronLeft size={14}/> Previous</button><button disabled={page >= Math.ceil((payload?.totalMatching || 0) / 25)} onClick={() => setPage(value => value + 1)} className="flex items-center gap-1 rounded-lg border px-3 py-2 disabled:opacity-40">Next <ChevronRight size={14}/></button></div></div>
      </section>
      <footer className="pb-4 text-center text-xs text-slate-400">WhatsApp Backfill Monitoring · Read-only · Data timestamp {date(payload?.generatedAt)}</footer>
    </main>
  </div>;
}

function Metric({ label, value }: { label: string; value: string | number }) { return <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="text-xs text-slate-500">{label}</div><div className="mt-2 text-lg font-bold">{typeof value === 'number' ? number(value) : value}</div></div>; }
function Status({ value }: { value?: string | null }) { const text = value || 'PENDING'; const style = text.toLowerCase() === 'sent' ? 'bg-emerald-50 text-emerald-700' : text.toLowerCase() === 'failed' ? 'bg-red-50 text-red-700' : text.toLowerCase() === 'processing' ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-700'; return <span className={`rounded-full px-2 py-1 font-semibold ${style}`}>{text}</span>; }
