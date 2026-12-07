import type {State,Invoice} from './model';
export type ShiftClosure={id:string;tech:string;day:string;amount:number;closedAt:string;closedBy:string;note:string;visits:number;homes:number;sales:number;total:number;cash:number;bank:number;paymentIds:string[]};
export function invoiceTechnician(s:State,i:Invoice){return s.visits.find(v=>v.id===i.visitId||v.invoiceId===i.id)?.tech??s.settings.technicianWarehouses?.find(w=>w.warehouse===i.warehouse)?.tech}
// Never infer the collector of historical payments from the assigned technician.
export function technicianCashReport(s:State,tech:string,day:string){
 const closures=(s.shiftClosures??[]).filter(c=>c.tech===tech).sort((a,b)=>b.day.localeCompare(a.day));
 const payments=s.invoices.flatMap(i=>(i.payments??[]).filter(p=>p.collectorTech===tech).map(p=>({id:p.id,date:p.date,at:p.recordedAt??p.date,amount:p.amount,method:p.method??'cash',invoiceId:i.id,invoice:i.number,customer:i.customerName,home:i.homeName??'',description:i.serviceDescription??'',settled:closures.some(c=>c.paymentIds.includes(p.id))}))).sort((a,b)=>b.at.localeCompare(a.at));
 const collected=payments.filter(p=>p.date===day),cash=collected.filter(p=>p.method==='cash').reduce((sum,p)=>sum+p.amount,0),bank=collected.filter(p=>p.method==='bank').reduce((sum,p)=>sum+p.amount,0);
 const visits=s.visits.filter(v=>v.tech===tech&&v.status==='completed'&&(v.completedDate??v.date)===day);
 const invoices=s.invoices.filter(i=>invoiceTechnician(s,i)===tech&&(i.serviceDate??i.date)===day);
 const closed=closures.find(c=>c.day===day);
 const pending=s.visits.filter(v=>v.tech===tech&&v.date===day&&!['completed','cancelled'].includes(v.status)).length;
 const balance=payments.filter(p=>p.method==='cash'&&!p.settled).reduce((sum,p)=>sum+p.amount,0);
 const unclosedDays=[...new Set([...payments.map(p=>p.date),...s.visits.filter(v=>v.tech===tech&&v.status==='completed').map(v=>v.completedDate??v.date)])].filter(d=>!closures.some(c=>c.day===d)).sort();
 return {tech,day,balance,payments,closures,unclosedDays,closed,pending,daily:{visits:closed?.visits??visits.length,homes:closed?.homes??new Set(visits.map(v=>v.customerId)).size,sales:closed?.sales??invoices.length,total:closed?.total??invoices.reduce((sum,i)=>sum+i.total,0),cash:closed?.cash??cash,bank:closed?.bank??bank},jobs:visits.map(v=>{const i=s.invoices.find(i=>i.id===v.invoiceId),c=s.customers.find(c=>c.id===v.customerId);return {id:v.id,customer:c?.name??'',home:c?.homeName??c?.address??'',description:v.serviceDescription??'',invoice:i?.number??'',total:i?.total??0,paid:i?.paid??0}})};
}
export type TechnicianCashReport=ReturnType<typeof technicianCashReport>;
