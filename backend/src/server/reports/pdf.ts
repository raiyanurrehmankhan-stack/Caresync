import 'server-only';
import PDFDocument from 'pdfkit';
import { reportFooter } from './rules';
export async function reportPdf(title:string,day:string,rows:readonly string[]):Promise<Buffer>{
 return new Promise((resolve,reject)=>{
  const doc=new PDFDocument({size:'A4',margin:45,bufferPages:true});const chunks:Buffer[]=[];
  doc.on('data',(chunk:Buffer)=>chunks.push(chunk));doc.on('error',reject);doc.on('end',()=>resolve(Buffer.concat(chunks)));
  doc.fontSize(18).text(title);doc.fontSize(11).text(day);doc.moveDown();
  for(const row of rows){doc.fontSize(10).text(row);doc.moveDown(0.4);}
  const pages=doc.bufferedPageRange();
  for(let i=pages.start;i<pages.start+pages.count;i++){
   doc.switchToPage(i);const oldBottom=doc.page.margins.bottom;doc.page.margins.bottom=0;
   doc.fontSize(9).text(reportFooter,45,doc.page.height-30,{align:'center',lineBreak:false});doc.page.margins.bottom=oldBottom;
  }
  doc.end();
 });
}
