import {emptyState,technicianWarehouse,normalizeWorkCalendar,isTechnicianDayOff,type State} from './model.ts';
export function technicianView(input:State,tech:string,day:string){
 const s=normalizeWorkCalendar(input),jobs=isTechnicianDayOff(day)?[]:s.visits.filter(v=>v.tech===tech&&v.date===day&&v.status!=='cancelled');
 const zones=s.settings.zones??[];const districtOrder=(district:string)=>{const zi=zones.findIndex(z=>z.districts.includes(district));return zi<0?999:zi*100+zones[zi].districts.indexOf(district)};
 jobs.sort((a,b)=>{const ac=s.customers.find(c=>c.id===a.customerId),bc=s.customers.find(c=>c.id===b.customerId);return districtOrder(ac?.district??'')-districtOrder(bc?.district??'')||(ac?.district??'').localeCompare(bc?.district??'')||a.time.localeCompare(b.time)||a.id.localeCompare(b.id)});
 const homes=new Set(jobs.map(v=>v.customerId)),devices=s.devices.filter(d=>homes.has(d.customerId)),deviceIds=new Set(devices.map(d=>d.id));
 const warehouse=technicianWarehouse(s,tech);const safe=emptyState();safe.settings={name:s.settings.name,tax:s.settings.tax,serviceCatalog:s.settings.serviceCatalog,workServices:s.settings.workServices,techs:[tech],warehouses:warehouse?[warehouse]:[],technicianWarehouses:warehouse?[{tech,warehouse}]:[]};safe.products=s.products.map(p=>({...p,stock:warehouse?{[warehouse]:p.stock[warehouse]??0}:{},cost:0,wholesale:0,bulk:0}));safe.customers=s.customers.filter(c=>homes.has(c.id));safe.devices=devices;safe.visits=s.visits.filter(v=>homes.has(v.customerId));safe.maintenance=s.maintenance?.filter(m=>deviceIds.has(m.deviceId));safe.invoices=s.invoices.filter(i=>homes.has(i.customerId)).map(i=>({...i,revisions:undefined,receiptDeliveryHistory:undefined,lines:i.lines.map(line=>({...line,cost:0}))}));
 safe.shiftClosures=s.shiftClosures?.filter(c=>c.tech===tech);safe.movements=warehouse?s.movements.filter(m=>m.warehouse===warehouse):[];
 return {state:safe,jobs};
}
export function technicianForEmail(s:State,email:string){return s.settings.technicianAccess?.find(a=>a.email.toLowerCase()===email.trim().toLowerCase()&&s.settings.techs.includes(a.tech))?.tech}
