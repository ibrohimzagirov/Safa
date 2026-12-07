import {emptyState,type State} from './model.ts';
// Public example of the historical import. All contact details are synthetic.
// Configure and review your own retention list before using this migration.
export const retainedForms=[['2442','0500000001'],['1476','0500000002'],['1027','0500000003'],['1908','0500000004'],['2198','0500000005'],['2580','0500000006'],['1426','0500000007'],['2260','0500000008'],['1717','0500000009'],['2254','0500000010'],['2868','0500000011'],['2224?','0500000012'],['1250','0500000013']] as const;
const phoneKey=(s:string)=>s.replace(/\D/g,'').slice(-9);
export function cleanWorkspace(live:State){
 const s=structuredClone(live),known=new Set(retainedForms.map(([,phone])=>phoneKey(phone)));
 const unexpected=s.customers.filter(c=>!known.has(phoneKey(c.phone))&&c.id!=='historical-form-2796');
 const missing=retainedForms.filter(([,phone])=>!s.customers.some(c=>phoneKey(c.phone)===phoneKey(phone))).map(([form])=>form);
 if(unexpected.length||missing.length)throw Error('review_required');
 // Preserve every existing live record, ID, note, message, home and relationship.
 if(!s.customers.some(c=>c.id==='historical-form-2796'))s.customers.unshift({id:'historical-form-2796',name:'عميل تجريبي ١٤',phone:'',district:'حي تجريبي',address:'عنوان تجريبي',type:'retail',discount:0,serviceNote:'رقم الاستمارة الأصلية: 2796. فلتر حسب كشف الصيانة القديم. الاسم ورقم الجوال والحي بحاجة إلى تحقق من الأصل. لم يُحدد موعد جديد ولم تُسجل صيانة منفذة.'});
 return {live:s,demo:emptyState()};
}
export function counts(s:State){return Object.fromEntries(['customers','products','devices','visits','invoices','purchases','expenses','entries','movements','inbox'].map(k=>[k,(s[k as keyof State] as unknown[]|undefined)?.length??0]));}
