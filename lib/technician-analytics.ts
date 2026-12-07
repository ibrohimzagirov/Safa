import {completedServices,serviceCompletedDate,technicianWarehouse,type State} from './model.ts';

export function monthRange(month:string){
 if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)||month<'1900-01'||month>'9999-12')throw Error('date');
 const [year,n]=month.split('-').map(Number);
 return {from:month+'-01',to:month+'-'+new Date(Date.UTC(year,n,0)).getUTCDate()};
}

// Completed homes count once; repeated work and separate devices remain separate visits.
export function technicianMonthlyReport(s:State,tech:string,month:string){
 const {from,to}=monthRange(month),car=technicianWarehouse(s,tech);
 const completed=completedServices(s,from,to).filter(r=>r.visit.tech===tech);
 const invoices=s.invoices.flatMap(i=>{
  const visit=s.visits.find(v=>v.id===i.visitId||v.invoiceId===i.id);
  if(visit?(visit.tech!==tech||visit.status!=='completed'):(!car||i.warehouse!==car))return [];
  const date=i.serviceDate??(visit?serviceCompletedDate(s,visit):undefined)??i.date;
  if(date<from||date>to)return [];
  return [{id:i.id,number:i.number,date,customerId:i.customerId,customer:i.customerName,home:i.homeName??'',description:i.serviceDescription??'',total:i.total,net:i.net,tax:i.tax,paid:i.paid,service:i.service,lines:i.lines.map(l=>({productId:l.productId,name:l.name,ar:l.ar,qty:l.qty,price:l.price}))}];
 }).sort((a,b)=>b.date.localeCompare(a.date)||b.number.localeCompare(a.number));
 const products=new Map<string,{id:string;name:string;ar:string;qty:number;amount:number}>();
 for(const inv of invoices)for(const l of inv.lines){const p=products.get(l.productId)??{id:l.productId,name:l.name,ar:l.ar,qty:0,amount:0};p.qty+=l.qty;p.amount+=l.qty*l.price;products.set(l.productId,p)}
 return {tech,month,from,to,homes:new Set(completed.map(r=>r.visit.customerId)).size,visits:completed.length,sales:invoices.length,
  total:invoices.reduce((n,i)=>n+i.total,0),net:invoices.reduce((n,i)=>n+i.net,0),paid:invoices.reduce((n,i)=>n+i.paid,0),debt:invoices.reduce((n,i)=>n+i.total-i.paid,0),service:invoices.reduce((n,i)=>n+i.service,0),
  products:[...products.values()].sort((a,b)=>b.qty-a.qty||a.name.localeCompare(b.name)),invoices,
  completed:completed.map(r=>({id:r.visit.id,date:r.date,customerId:r.visit.customerId,customer:r.customer?.name??'',home:r.customer?.homeName??r.customer?.address??'',description:r.description??'',invoice:r.invoice?.number??''})).sort((a,b)=>b.date.localeCompare(a.date))};
}
export type TechnicianMonthlyReport=ReturnType<typeof technicianMonthlyReport>;

export function technicianStockSummary(s:State,tech:string,from='',to=''){
 const warehouse=technicianWarehouse(s,tech),moves=warehouse?s.movements.filter(m=>m.warehouse===warehouse&&(!from||m.date>=from)&&(!to||m.date<=to)):[];
 const rows=s.products.map(p=>{
  const own=moves.filter(m=>m.productId===p.id);
  return {id:p.id,name:p.name,ar:p.ar,sku:p.sku,current:warehouse?(p.stock[warehouse]??0):0,
   issued:own.filter(m=>m.reason==='transfer'&&m.qty>0).reduce((n,m)=>n+m.qty,0),
   returned:own.filter(m=>m.reason==='transfer'&&m.qty<0).reduce((n,m)=>n-m.qty,0),
   used:own.filter(m=>m.reason==='sale'&&m.qty<0).reduce((n,m)=>n-m.qty,0)};
 }).filter(p=>p.current||p.issued||p.returned||p.used);
 return {warehouse,moves,rows,current:rows.reduce((n,p)=>n+p.current,0),issued:rows.reduce((n,p)=>n+p.issued,0),returned:rows.reduce((n,p)=>n+p.returned,0),used:rows.reduce((n,p)=>n+p.used,0)};
}
