import 'server-only';
import { z } from 'zod';
import { route,date } from '../shared/route';
import { rpc } from '../shared/rpc';
import { reportPdf } from './pdf';
const count=z.coerce.number().nonnegative();
const doctors=z.array(z.object({doctor_id:z.string().uuid(),seen:count,booked:count,no_shows:count}));
const pharmacy=z.object({lines:z.array(z.object({generic_name:z.string(),batch_no:z.string(),pharmacist_id:z.string().uuid(),quantity:count,gross_paisa:count})),netPaisa:count,blocked:count});
export const generate=route({roles:['hospital_admin','doctor','pharmacist'],schema:z.object({kind:z.enum(['doctor_counts','pharmacy_daily']),day:date}).strict(),async handler(i,{client}){
 const data=await rpc(client,'care_report_data',{p_kind:i.kind,p_day:i.day});
 let rows:string[];
 if(i.kind==='doctor_counts')rows=doctors.parse(data).map(d=>`Doctor ${d.doctor_id} | Booked ${d.booked} | Seen ${d.seen} | No-shows ${d.no_shows}`);
 else{const report=pharmacy.parse(data);rows=report.lines.map(l=>`${l.generic_name} | Batch ${l.batch_no} | Qty ${l.quantity} | PKR ${(l.gross_paisa/100).toFixed(2)} | Staff ${l.pharmacist_id}`);
 rows.push(`Net sales PKR ${(report.netPaisa/100).toFixed(2)}`,`Blocked expired scans: ${report.blocked}`);}
 const pdf=await reportPdf(i.kind==='doctor_counts'?'Doctor daily counts':'Pharmacy daily report',i.day,rows);
 return new Response(new Uint8Array(pdf),{headers:{'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="caresync-report.pdf"'}});
}});
