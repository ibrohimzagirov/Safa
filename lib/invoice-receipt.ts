import {jsPDF} from 'jspdf';
import {invoiceFont} from './fonts/dejavu.ts';
import type {Invoice} from './model.ts';
export function invoicePdf(i:Invoice,example=false):Uint8Array{
 if(!i.receipt)throw Error('receipt_snapshot');
 const r=i.receipt,doc=new jsPDF({unit:'pt',format:'a4',compress:true,putOnlyUsedFonts:true});
 doc.addFileToVFS('DejaVuSans.ttf',invoiceFont);doc.addFont('DejaVuSans.ttf','Safa','normal');doc.setFont('Safa');
 doc.setProperties({title:'Safa '+i.number,subject:'Service invoice',author:r.shopName,creator:'Safa'});
 const left=42,right=553,width=511;let y=0;
 const clean=(s:string)=>String(s).replace(/[\x00-\x1f\x7f]/g,' ').trim().replace(/الله/g,'ﺍ\u200bﻟﻠﻪ');
 function draw(text:string,x:number,at:number,size=10,align:'left'|'right'='right'){
  doc.setFontSize(size);doc.text(clean(text),x,at,{align,isInputVisual:false,isOutputVisual:true} as any);
 }
 function header(){doc.setFillColor(0,125,121);doc.rect(0,0,595,7,'F');doc.setTextColor(0,125,121);draw('safa',left,49,26,'left');doc.setTextColor(32,43,54);draw(example?'نموذج تجريبي — غير مستحق للسداد':'فاتورة خدمة',right,45,example?14:21);draw(i.number,left,72,11,'left');draw(r.shopName,right,70,11);doc.setDrawColor(225,232,235);doc.line(left,87,right,87);y=110}
 function space(height:number){if(y+height>778){doc.addPage();header()}}
 function textBlock(text:string,size=10,maxWidth=width){doc.setFontSize(size);const lines=doc.splitTextToSize(clean(text),maxWidth) as string[];for(const line of lines){space(15);draw(line,right,y,size);y+=15}}
 function field(label:string,value:string){if(!value)return;space(36);doc.setTextColor(110,122,130);draw(label,right,y,9);y+=14;doc.setTextColor(32,43,54);textBlock(value,11);y+=4}
 function pair(a:[string,string],b:[string,string]){const height=(value:string)=>{doc.setFontSize(11);return (doc.splitTextToSize(clean(value),235) as string[]).length*15+18};space(Math.max(height(a[1]),height(b[1])));const start=y;for(const [label,value,x] of [[...a,right],[...b,285]] as [string,string,number][]){doc.setTextColor(110,122,130);draw(label,x,start,9);doc.setTextColor(32,43,54);doc.setFontSize(11);const lines=doc.splitTextToSize(clean(value),235) as string[];lines.forEach((line,n)=>draw(line,x,start+14+n*15,11))}y+=Math.max(height(a[1]),height(b[1]))+3}
 function tableHead(){space(34);doc.setFillColor(235,245,243);doc.roundedRect(left,y-13,width,28,5,5,'F');draw('المنتج / الخدمة',right-10,y+5,10);draw('الكمية',300,y+5,10);draw('السعر',210,y+5,10);draw('الإجمالي',120,y+5,10);y+=35}
 header();if(r.taxNumber||r.commercialRegistration)pair(['الرقم الضريبي',r.taxNumber||'—'],['السجل التجاري',r.commercialRegistration||'—']);if(r.nationalAddress)field('العنوان الوطني للمنشأة',r.nationalAddress);if((i.documentVersion??1)>1)field('نسخة معدلة',String(i.documentVersion));pair(['العميل',i.customerName],['المنزل',i.homeName||'—']);pair(['الجوال',r.phone],['تاريخ الفاتورة / الإنجاز',i.date+' / '+(i.serviceDate??i.date)]);field('العنوان',r.address);pair(['الفني',r.tech||'—'],['الجهاز',i.serviceDevice||'—']);field('نوع الصيانة',i.serviceDescription??'');
 tableHead();const rows=[...i.lines.map(l=>({name:l.ar||l.name,qty:l.qty,price:l.price,total:l.price*l.qty})),...(i.service?[{name:'أجرة عمل الفني',qty:1,price:i.service,total:i.service}]:[])];
 for(const row of rows){doc.setFontSize(10);const lines=doc.splitTextToSize(clean(row.name),220) as string[];for(let n=0;n<lines.length;n++){if(y+21>778){doc.addPage();header();tableHead()}draw(lines[n],right-10,y,10);if(n===0){draw(String(row.qty),300,y);draw((row.price/100).toFixed(2),210,y);draw((row.total/100).toFixed(2),120,y)}y+=16}doc.setDrawColor(232,237,240);doc.line(left,y-5,right,y-5);y+=10}
 y+=10;space(150);
 const totals=[['الإجمالي دون الضريبة',i.net],['الضريبة',i.tax],['الإجمالي شامل الضريبة',i.total],['المدفوع عند إصدار المستند',r.paidAtIssue],['المتبقي عند إصدار المستند',i.total-r.paidAtIssue]] as const;
 for(const [label,value]of totals){space(30);if(label==='الإجمالي شامل الضريبة'){doc.setFillColor(235,245,243);doc.rect(left,y-15,width,27,'F')}draw(label,right-10,y,11);if(label==='الضريبة')draw((i.rate/100).toFixed(2)+'%',right-115,y,11);draw((value/100).toFixed(2)+' SAR',left+10,y,11,'left');y+=30}
 if(i.deferred?.due)field('موعد السداد المتفق عليه',i.deferred.due);
 if(r.next.length){y+=10;space(Math.min(280,75+r.next.length*21));draw('مواعيد الصيانة القادمة',right,y,13);y+=25;for(const next of r.next){space(22);draw(next.date,left,y,10,'left');doc.setFontSize(10);const lines=doc.splitTextToSize(clean(next.name),350) as string[];for(const line of lines){space(17);draw(line,right,y,10);y+=17}y+=4}}
 y+=12;space(42);doc.setTextColor(110,122,130);textBlock('هذا المستند ليس فاتورة إلكترونية معتمدة من هيئة الزكاة والضريبة والجمارك.',8);textBlock('حالة الدفع موضحة وقت إصدار المستند. شكرًا لثقتكم بنا.',8);
 const count=doc.getNumberOfPages();for(let n=1;n<=count;n++){doc.setPage(n);doc.setTextColor(110,122,130);draw(i.number,left,817,8,'left');draw(n+' / '+count,right,817,8)}
 return new Uint8Array(doc.output('arraybuffer'));
}
