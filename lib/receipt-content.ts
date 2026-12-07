import type {Invoice} from './model.ts';
export const receiptFilename=(i:Invoice)=>'Safa-'+i.number.replace(/[^a-zA-Z0-9-]/g,'')+(i.documentVersion&&i.documentVersion>1?'-v'+i.documentVersion:'')+'.pdf';
export function receiptCaption(i:Invoice){return `السلام عليكم ${i.customerName.slice(0,150)}. ${i.visitId?'تم إنجاز الصيانة. ':''}${i.homeName?'المنزل: '+i.homeName.slice(0,150)+'. ':''}مرفق ${i.documentVersion&&i.documentVersion>1?'فاتورتكم المحدثة':'فاتورتكم'} رقم ${i.number}. الإجمالي ${(i.total/100).toFixed(2)} ريال. شكرًا لثقتكم بنا.`}
