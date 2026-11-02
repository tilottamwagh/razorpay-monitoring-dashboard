import { NextResponse } from 'next/server';
import { isAuthenticated } from '@/lib/auth';
import { REPORT_VIEW, supabase } from '@/lib/db';
export const dynamic='force-dynamic';
export async function GET(){
 if(!(await isAuthenticated()))return NextResponse.json({error:'Unauthorized'},{status:401});
 try{
  const {data,error,count}=await supabase.from(REPORT_VIEW).select('status,payment_method,project_name,created_at',{count:'exact'}).order('created_at',{ascending:false}).limit(10000);if(error)throw error;
  const rows=data||[];const status:Record<string,number>={},methods:Record<string,{sent:number;failed:number;pending:number}>={},projects:Record<string,number>={},days:Record<string,number>={};
  rows.forEach(r=>{const s=String(r.status||'unknown').toLowerCase(),m=String(r.payment_method||'unknown').toUpperCase(),p=String(r.project_name||'Unclassified');status[s]=(status[s]||0)+1;methods[m]||={sent:0,failed:0,pending:0};if(s==='sent'||s==='failed'||s==='pending')methods[m][s]++;projects[p]=(projects[p]||0)+1;const d=r.created_at?new Date(r.created_at).toISOString().slice(0,10):'Unknown';days[d]=(days[d]||0)+1});
  return NextResponse.json({totals:{records:count??rows.length,sent:status.sent||0,failed:status.failed||0,pending:status.pending||0,other:rows.length-(status.sent||0)-(status.failed||0)-(status.pending||0)},byStatus:status,byMethod:methods,byProject:projects,daily:Object.entries(days).sort(([a],[b])=>a.localeCompare(b)).slice(-30).map(([date,total])=>({date,total})),generatedAt:new Date().toISOString(),truncated:(count??rows.length)>rows.length});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:'Could not load overview.'},{status:500})}
}
