import {deviceTypes,deviceAccessories,maxHomeDevices,type DeviceAccessory} from './device-types.ts';
import {technicianCashReport,invoiceTechnician,type ShiftClosure} from './technician-cash.ts';
import {serviceOptions,serviceCatalog,replacementIndexes,componentGroup,type ServiceCatalogEntry,type WorkService} from './service-catalog.ts';
import {validPoint,mapSearchUrl,type HomePoint} from './location.ts';
export type Lang = 'ru' | 'ar';
export type Product = { id:string; name:string; ar:string; sku:string; category:string; cost:number; retail:number; wholesale:number; bulk:number; minimum:number; stock:Record<string,number> };
export type Customer = { id:string; name:string; phone:string; district:string; address:string; type:'retail'|'wholesale'; discount:number; serviceDiscount?:number; contactId?:string; homeName?:string; location?:string; locationPoint?:HomePoint; city?:string; street?:string; building?:string; serviceNote?:string; nextServiceDate?:string; confirmations?:{date:string;confirmedAt:string}[]; nextCall?:string; contacts?:{id:string;date:string;note:string;nextCall?:string;fromDate?:string;toDate?:string}[] };
export type FilterType = { id:string; name:string; ar:string; months:number };
export type Component = { stockProductId?:string; stockQty?:number; typeId?:string; name:string; months:number; last:string; due:string };
export type Device = {accessories?:DeviceAccessory[]; filterKitProductId?:string; id:string; customerId:string; model:string; serial:string; installed:string; installationSource?:'company'|'external'; warranty:string; components:Component[]; periodic?:{months:number;last:string;due:string} };
export type Visit = { id:string; customerId:string; deviceId:string; date:string; time:string; tech:string; type:string; status:'scheduled'|'enroute'|'completed'|'cancelled'; note:string; completedDate?:string; nextWork?:string; serviceDescription?:string; servicePrice?:number; invoiceId?:string };
export type Line = { basePrice?:number;discountPercent?:number; productId:string; name:string; ar:string; qty:number; price:number; cost:number };
export type PaymentPromise = {due?:string;note:string;date:string};
export type WholesaleAccount = {id:string;name:string;phone:string;kind?:'person'|'establishment'|'company';discount:number;note:string};
export type WholesaleOrder = {id:string;number:string;accountId:string;date:string;note:string;rate:number;lines:{productId:string;name:string;ar:string;qty:number;price:number}[]};
export type WholesaleCredit = {id:string;accountId:string;date:string;amount:number;note:string;invoiceId?:string};
export type InvoiceReceipt = {taxNumber?:string;nationalAddress?:string;commercialRegistration?:string;shopName:string;phone:string;address:string;tech:string;paidAtIssue:number;next:{name:string;date:string}[]};
export type ReceiptDelivery = {requested:boolean;attempt:number;attachment?:ChatAttachment;messageId?:string;requestId?:string;blocked?:string};
export type Invoice = {documentVersion?:number;receiptDeliveryHistory?:ReceiptDelivery[];revisions?:{date:string;version:number;reason:string;previous:{lines:Line[];service:number;net:number;tax:number;total:number;rate:number;receipt?:InvoiceReceipt;customerName:string;homeName?:string;serviceDescription?:string}}[];receipt?:InvoiceReceipt;receiptDelivery?:ReceiptDelivery;orderId?:string;deferred?:PaymentPromise;paymentPromises?:PaymentPromise[];payments?:{id:string;date:string;amount:number;note:string;source:'cash'|'advance';method?:'cash'|'bank';collectorTech?:string;recordedAt?:string}[]; id:string; number:string; customerId:string; customerName:string; date:string; channel:'retail'|'wholesale'|'service'; warehouse:string; lines:Line[]; service:number; net:number; tax:number; total:number; paid:number; rate:number; serviceDescription?:string; serviceDate?:string; visitId?:string; homeName?:string; serviceDevice?:string };
export type Purchase = { id:string; supplier:string; date:string; productId:string; qty:number; cost:number; paid:number; warehouse:string };
export type Entry = { id:string; date:string; ref:string; description:string; debit:string; credit:string; amount:number };
export type Movement = { id:string; date:string; productId:string; warehouse:string; qty:number; reason:string; ref:string };
export type Campaign = { id:string; name:string; audience:string; message:string; date:string };
export type Maintenance = {id:string;deviceId:string;visitId:string;date:string;components:{index:number;name:string;previousDue:string;nextDue:string}[];periodic:boolean};
export type ChatAttachment = {id?:string;providerId?:string;name:string;mime:string;size?:number;kind:'image'|'audio'|'video'|'document'};
export type InboxMessage = {id:string;phone:string;senderId?:string;customerId:string;name:string;body:string;type:string;timestamp:string;read:boolean;direction?:'in'|'out';status?:'pending'|'sent'|'delivered'|'read'|'failed'|'unknown'|'demo';providerId?:string;replyTo?:string;starred?:boolean;attachment?:ChatAttachment;errorCode?:string;homeId?:string};
export type ChatPreferences = {pinned?:boolean;archived?:boolean;unread?:boolean};
export type ServiceZone = {id:string;name:string;districts:string[];primary:string;backup:string};
export type State = {shiftClosures?:ShiftClosure[];wholesaleAccounts?:WholesaleAccount[];wholesaleOrders?:WholesaleOrder[];wholesaleCredits?:WholesaleCredit[]; inbox?:InboxMessage[]; chats?:Record<string,ChatPreferences>; maintenance?:Maintenance[]; products:Product[]; customers:Customer[]; devices:Device[]; visits:Visit[]; invoices:Invoice[]; purchases:Purchase[]; expenses:{id:string;date:string;name:string;amount:number}[]; entries:Entry[]; movements:Movement[]; campaigns:Campaign[]; audit:{id:string;date:string;action:string;ref:string}[]; settings:{replacementIntervals?:number;stockChecks?:boolean;workServices?:WorkService[];serviceCatalog?:ServiceCatalogEntry[];taxNumber?:string;nationalAddress?:string;commercialRegistration?:string;technicianWarehouses?:{tech:string;warehouse:string}[];technicianAccess?:{email:string;tech:string}[];zones?:ServiceZone[];filterTypes?:FilterType[];name:string;tax:number;techs:string[];warehouses:string[]}; applied:string[] };
export type Action = {type:string; [key:string]:any};
export class DomainError extends Error { code:string; constructor(code:string){super(code);this.code=code} }
export const today = () => new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export function shiftDate(date:string,days:number){ const d=new Date(date+'T12:00:00Z'); d.setUTCDate(d.getUTCDate()+days); return d.toISOString().slice(0,10) }
// Separate weekly calendars. Dates use the Saudi business day, not the browser timezone.
export const isTechnicianDayOff=(day:string)=>new Date(day+'T12:00:00Z').getUTCDay()===5;
export const isCallCenterDayOff=(day:string)=>new Date(day+'T12:00:00Z').getUTCDay()===4;
export const serviceWorkingDate=(day:string)=>isTechnicianDayOff(day)?shiftDate(day,1):day;
export const callWorkingDate=(day:string)=>isCallCenterDayOff(day)?shiftDate(day,1):day;
export const contactDateForService=(day:string)=>shiftDate(serviceWorkingDate(day),-1);
// Compatibility for saved schedules: closed history and actual filter dates are preserved.
// The normalized snapshot is persisted with the next successful workspace action.
export function normalizeWorkCalendar(input:State):State{
 const s=structuredClone(input);
 for(const c of s.customers){
  const moved=new Set<string>();
  if(c.nextServiceDate&&isTechnicianDayOff(c.nextServiceDate)){c.nextServiceDate=serviceWorkingDate(c.nextServiceDate);moved.add(c.nextServiceDate)}
  for(const v of s.visits.filter(v=>v.customerId===c.id&&!['completed','cancelled'].includes(v.status)&&isTechnicianDayOff(v.date))){
   const previous=v.date;v.date=serviceWorkingDate(v.date);v.time='';v.status='scheduled';moved.add(v.date);
   v.note=[v.note,'Выходной мастеров / إجازة الفنيين: '+previous+' → '+v.date].filter(Boolean).join('\n');
  }
  if(c.confirmations)c.confirmations=c.confirmations.filter(x=>!isTechnicianDayOff(x.date)&&!moved.has(x.date));
  if(c.nextCall)c.nextCall=callWorkingDate(c.nextCall);
 }
 // One-time move to owner intervals: primary 3, boost 12, membrane 24 months; next dates follow the last actual replacement.
 if((s.settings.replacementIntervals??0)<2){
  const months:Record<string,number>={primary:3,boost:12,membrane:24};
  for(const d of s.devices)for(const c of d.components){const m=months[componentGroup(c)];if(m&&c.last){c.months=m;c.due=monthsAfter(c.last,m)}}
  s.settings.replacementIntervals=2;
 }
 return s;
}
export function monthsAfter(date:string,months:number){const d=new Date(date+'T12:00:00Z'); const day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+months);const max=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(day,max));return d.toISOString().slice(0,10)}

// Suggested editable templates, not manufacturer-certified service intervals.
export const defaultFilterTypes:FilterType[]=[
 {id:'pp',name:'PP · механический',ar:'PP · رواسب',months:3},
 {id:'gac',name:'GAC · гранулированный уголь',ar:'GAC · كربون حبيبي',months:3},
 {id:'cto',name:'CTO · угольный блок',ar:'CTO · كربون بلوك',months:6},
 {id:'ro',name:'RO · мембрана',ar:'RO · ممبرين',months:24},
 {id:'post',name:'Угольный постфильтр',ar:'كربون نهائي',months:12},
 {id:'mineral',name:'Минерализатор',ar:'فلتر معادن',months:12},
 {id:'alkaline',name:'Щелочной фильтр',ar:'فلتر قلوي',months:12}
];
export function filterLabel(c:{name:string},ar:boolean){const parts=c.name.split(' / ');return parts.length===2?parts[ar?1:0]:c.name}
export function maintenanceDue(s:State){return s.devices.flatMap(d=>[
 ...d.components.map((c,index)=>({device:d,customer:s.customers.find(x=>x.id===d.customerId),index,name:c.name,last:c.last,due:c.due,months:c.months,periodic:false})),
 ...(d.periodic?[{device:d,customer:s.customers.find(x=>x.id===d.customerId),index:-1,name:'periodic',last:d.periodic.last,due:d.periodic.due,months:d.periodic.months,periodic:true}]:[])
]).sort((a,b)=>a.due.localeCompare(b.due)||a.device.id.localeCompare(b.device.id)||a.index-b.index)}
function readComponents(a:any,installed:string):Component[]{
 if(!Array.isArray(a)||!a.length||a.length>20)fail('invalid');
 return a.map((c:any)=>{const months=num(c.months,1,120),last=date(c.last??installed);if(last<installed||last>today())fail('date');return {name:text(c.name),...(c.typeId?{typeId:text(c.typeId,60)}:{}),months,last,due:monthsAfter(last,months)}})
}
function readPeriodic(a:any,installed:string){if(!a)return undefined;const months=num(a.months,1,120),last=date(a.last??installed);if(last<installed||last>today())fail('date');return {months,last,due:monthsAfter(last,months)}}

const id=()=>crypto.randomUUID();
const fail=(code:string):never=>{throw new DomainError(code)};
const text=(v:unknown,max=200)=>typeof v==='string'&&v.trim().length>0&&v.length<=max?v.trim():fail('required');
const num=(v:unknown,min=0,max=1000000000)=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=min&&v<=max?v:fail('number');
const date=(v:unknown)=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v?v:fail('date');
const pick=<T extends {id:string}>(items:T[],key:string)=>items.find(x=>x.id===key)??fail('missing');
const oneOf=(v:any,values:string[])=>values.includes(v)?v:fail('invalid');
export function priceFor(p:Product,qty:number,channel:string,discount=0){return Math.round((channel==='wholesale'?(qty>=50?p.bulk:p.wholesale):p.retail)*(100-discount)/100)}
export function stockTotal(p:Product){return Object.values(p.stock).reduce((a,b)=>a+b,0)}
export function technicianWarehouse(s:State,tech:string){return s.settings.technicianWarehouses?.find(w=>w.tech===tech)?.warehouse}
export function warehouseLabel(s:State,warehouse:string,ar=false){const tech=s.settings.technicianWarehouses?.find(w=>w.warehouse===warehouse)?.tech;return tech?(ar?'سيارة الفني · ':'Машина · ')+tech:warehouse==='main'?(ar?'المستودع الرئيسي':'Основной склад'):warehouse}
export function emptyState():State{return {products:[],customers:[],devices:[],visits:[],invoices:[],purchases:[],expenses:[],entries:[],movements:[],campaigns:[],audit:[],applied:[],settings:{name:'Safa',tax:0,techs:[],warehouses:['main'],replacementIntervals:2}}}
function journal(s:State,ref:string,description:string,debit:string,credit:string,amount:number,d=today()){if(amount)s.entries.push({id:id(),date:d,ref,description,debit,credit,amount:num(amount)});}
// Stock checks for sales are paused until the main warehouse and the technicians' cars are filled in.
// While off, sales may take stock below zero and technicians without a car warehouse sell from 'main'.
// Set settings.stockChecks=true to block sales again when a warehouse does not have enough items.
export const stockChecks=(s:State)=>s.settings.stockChecks===true;
// Discount chosen when the order is placed (0-100 %); without it the customer's saved discount is used.
const orderDiscount=(a:Action,fallback:number)=>a.discount===undefined||a.discount===null||a.discount===''?fallback:num(a.discount,0,50);
function move(s:State,p:Product,warehouse:string,qty:number,reason:string,ref:string){oneOf(warehouse,s.settings.warehouses);if((stockChecks(s)||reason!=='sale')&&(p.stock[warehouse]??0)+qty<0)fail('stock');p.stock[warehouse]=(p.stock[warehouse]??0)+qty;s.movements.push({id:id(),date:today(),productId:p.id,warehouse,qty,reason,ref})}
function recordPayment(s:State,inv:Invoice,amount:number,method:'cash'|'bank',tech?:string,note=''){
 num(amount,1,inv.total-inv.paid);oneOf(method,['cash','bank']);
 if(tech){oneOf(tech,s.settings.techs);if(invoiceTechnician(s,inv)!==tech)fail('access');if(s.shiftClosures?.some(c=>c.tech===tech&&c.day===today()))fail('shiftClosed')}
 inv.paid+=amount;(inv.payments??=[]).push({id:id(),date:today(),recordedAt:new Date().toISOString(),amount,note:optionalNote(note),source:'cash',method,collectorTech:tech});
 journal(s,inv.number,'payment',method==='bank'?'bank':tech?'cash:technician:'+tech:'cash','receivable',amount);
}
function makeInvoice(s:State,a:Action,channel?:'service',order?:WholesaleOrder,workLines:Line[]=[]){
 const mode=channel??oneOf(a.channel,['retail','wholesale']);const c=mode==='wholesale'?{...(wholesaleAccounts(s).find(c=>c.id===a.customerId)??pick(s.customers,a.customerId)),homeName:undefined,address:undefined}:pick(s.customers,a.customerId);const warehouse=oneOf(a.warehouse,s.settings.warehouses);
 if(!Array.isArray(a.lines)||a.lines.length>50)fail('invalid');
 const discount=orderDiscount(a,mode==='wholesale'?c.discount??0:(c as Customer).serviceDiscount??0);
 const combined=new Map<string,number>();for(const l of a.lines){pick(s.products,l.productId);combined.set(l.productId,(combined.get(l.productId)??0)+num(l.qty,1,100000))}
 const lines:Line[]=[...combined].map(([pid,q])=>{const p=pick(s.products,pid);return {productId:p.id,name:p.name,ar:p.ar,qty:q,price:order?pick(order.lines.map(l=>({...l,id:l.productId})),p.id).price:priceFor(p,q,mode,discount),...(mode==='wholesale'?{}:{basePrice:p.retail,discountPercent:discount}),cost:p.cost}});
 lines.push(...workLines);
 const service=num(a.service??0);if(!lines.length&&!service)fail('empty');const net=lines.reduce((n,l)=>n+l.price*l.qty,0)+service;num(net);const tax=Math.round(net*(order?.rate??s.settings.tax)/10000);const total=net+tax;num(total);const paid=num(a.paid??0,0,total);const inv:Invoice={id:id(),number:`SF-${String(s.invoices.length+1).padStart(4,'0')}`,customerId:c.id,customerName:c.name,homeName:c.homeName??c.address,date:today(),channel:mode,warehouse,lines,service,net,tax,total,paid,rate:order?.rate??s.settings.tax};
 if(paid)inv.payments=[{id:id(),date:today(),amount:paid,note:'',source:'cash'}];if(a.deferred)setPaymentPromise(inv,a);
 for(const [pid,qty] of combined)move(s,pick(s.products,pid),warehouse,-qty,'sale',inv.number);
 inv.receipt=captureInvoiceReceipt(s,inv);s.invoices.unshift(inv);journal(s,inv.number,'sale','receivable','revenue',net);journal(s,inv.number,'tax','receivable','tax',tax);journal(s,inv.number,'payment','cash','receivable',paid);journal(s,inv.number,'cost','cost','inventory',lines.reduce((n,l)=>n+l.qty*l.cost,0));return inv;
}
export function wholesaleAccounts(s:State):WholesaleAccount[]{const current=s.wholesaleAccounts??[];return [...current,...s.customers.filter(c=>(c.type==='wholesale'||s.invoices.some(i=>i.channel==='wholesale'&&i.customerId===c.id))&&!current.some(a=>a.id===c.id)).map(c=>({id:c.id,name:c.name,phone:c.phone,discount:c.discount,note:''}))]}
export function wholesaleBalance(s:State,accountId:string){return (s.wholesaleCredits??[]).filter(c=>c.accountId===accountId).reduce((n,c)=>n+c.amount,0)}
export function wholesaleDelivered(s:State,orderId:string,productId:string){return s.invoices.filter(i=>i.orderId===orderId).flatMap(i=>i.lines).filter(l=>l.productId===productId).reduce((n,l)=>n+l.qty,0)}
function optionalNote(value:unknown){if(value===undefined||value==='')return '';if(typeof value!=='string'||value.length>1000)fail('invalid');return (value as string).trim()}
function setPaymentPromise(inv:Invoice,a:Action){if(inv.paid>=inv.total)fail('closed');const due=a.paymentDue?date(a.paymentDue):undefined;if(due&&due<today())fail('date');const promise={due,note:optionalNote(a.paymentNote),date:new Date().toISOString()};inv.deferred=promise;(inv.paymentPromises??=[]).unshift(promise)}
function applyWholesaleCredit(s:State,inv:Invoice,amount:number){num(amount,1,Math.min(inv.total-inv.paid,wholesaleBalance(s,inv.customerId)));inv.paid+=amount;(s.wholesaleCredits??=[]).unshift({id:id(),accountId:inv.customerId,date:today(),amount:-amount,note:inv.number,invoiceId:inv.id});(inv.payments??=[]).push({id:id(),date:today(),amount,note:'',source:'advance'});journal(s,inv.number,'advanceApplied','customerAdvances','receivable',amount)}
function homeDescription(a:Action){if(typeof a.address==='string'&&a.address.trim())return text(a.address,1000);if(validPoint(a.locationPoint)||(typeof a.location==='string'&&a.location.trim()))return '';return text(a.address,1000)}
function readHomeLocation(a:Action,existing?:Customer){
 const result:Partial<Customer>={};for(const field of ['city','street','building'] as const)if(a[field]!==undefined){if(typeof a[field]!=='string'||a[field].length>300)fail('invalid');result[field]=a[field].trim()}
 if(a.location!==undefined){if(typeof a.location!=='string'||a.location.length>1500)fail('invalid');result.location=a.location.trim();if(result.location&&!/^https:\/\//i.test(result.location))fail('invalid')}
 if(a.locationPoint!==undefined){if(a.locationPoint!==null&&!validPoint(a.locationPoint))fail('invalid');result.locationPoint=a.locationPoint??undefined;if(result.locationPoint)result.location=mapSearchUrl(result.locationPoint.lat+','+result.locationPoint.lng)}
 else if(a.location!==undefined&&a.location!==existing?.location)result.locationPoint=undefined;
 return result;
}
function readDeviceAccessories(value:unknown):DeviceAccessory[]{if(!Array.isArray(value)||value.length>2||value.some(x=>!deviceAccessories.some(a=>a.id===x)))fail('invalid');return [...new Set(value as DeviceAccessory[])]}
// One visit per device per day. A visit without a registered device blocks the whole home that day.
const sameDeviceSlot=(a:string,b:string)=>!a||!b||a===b;
function updateHomeDevices(s:State,customerId:string,a:Action){
 if(a.deviceModels!==undefined){if(!a.deviceModels||typeof a.deviceModels!=='object'||Array.isArray(a.deviceModels))fail('invalid');for(const [key,value] of Object.entries(a.deviceModels)){const d=pick(s.devices,key);if(d.customerId!==customerId)fail('invalid');d.model=value===d.model?d.model:oneOf(value,deviceTypes)}}
 if(a.deviceAccessories!==undefined){if(!a.deviceAccessories||typeof a.deviceAccessories!=='object'||Array.isArray(a.deviceAccessories))fail('invalid');for(const [key,value] of Object.entries(a.deviceAccessories)){const d=pick(s.devices,key);if(d.customerId!==customerId)fail('invalid');d.accessories=readDeviceAccessories(value)}}
 // A home may hold several devices (up to maxHomeDevices), each with its own filters, dates and history.
 const added=[...(a.newDevice?[a.newDevice]:[]),...(a.newDevices===undefined?[]:Array.isArray(a.newDevices)?a.newDevices:fail('invalid'))];
 if(added.length){if(s.devices.filter(d=>d.customerId===customerId).length+added.length>maxHomeDevices)fail('deviceLimit');for(const n of added){if(!n||typeof n!=='object')fail('invalid');const installed=date(n.installed);if(installed>today())fail('date');s.devices.unshift({id:id(),customerId,model:oneOf(n.model,deviceTypes),accessories:readDeviceAccessories(n.accessories??[]),serial:'',installed,installationSource:oneOf(n.installationSource,['company','external']),warranty:'',components:[]})}}
}
export function applyAction(input:State,a:Action):State{
 const s=normalizeWorkCalendar(input);let ref='';
 switch(a.type){
 case 'customer':{const c:Customer={id:id(),name:text(a.name),phone:text(a.phone,30),district:text(a.district),address:homeDescription(a),type:oneOf(a.kind,['retail','wholesale']),discount:num(a.discount??0,0,50),serviceDiscount:num(a.serviceDiscount??0,0,50),homeName:typeof a.homeName==='string'&&a.homeName.trim()?text(a.homeName,120):undefined};Object.assign(c,readHomeLocation(a));s.customers.unshift(c);updateHomeDevices(s,c.id,a);ref=c.id;break}
 case 'customerHome':{
  const source=pick(s.customers,a.id),contactId=customerContactId(source),homeName=text(a.homeName,120);
  if(s.customers.some(c=>customerContactId(c)===contactId&&normalizeSearch(c.homeName??'Дом 1 / المنزل ١')===normalizeSearch(homeName)))fail('homeDuplicate');
  const location=typeof a.location==='string'?a.location.trim().slice(0,1500):'';if(location&&!/^https:\/\//i.test(location))fail('invalid');
  const c:Customer={id:id(),contactId,homeName,name:source.name,phone:source.phone,type:source.type,discount:source.discount,serviceDiscount:source.serviceDiscount,district:text(a.district),address:homeDescription(a),location,serviceNote:typeof a.serviceNote==='string'?a.serviceNote.slice(0,1000):''};
  Object.assign(c,readHomeLocation(a));source.contactId=contactId;source.homeName??='Дом 1 / المنزل ١';s.customers.unshift(c);updateHomeDevices(s,c.id,a);ref=c.id;break;
 }
 case 'customerServiceDiscount':{const c=pick(s.customers,a.id),discount=num(a.discount,0,50);for(const related of customerHomes(s,c))related.serviceDiscount=discount;ref=c.id;break}
 case 'customerUpdate':{
  const c=pick(s.customers,a.id),contactId=customerContactId(c),name=text(a.name),phone=text(a.phone,30);
  const homeName=a.homeName===undefined?c.homeName:typeof a.homeName==='string'&&a.homeName.trim()?text(a.homeName,120):undefined;
  if(homeName&&s.customers.some(x=>x.id!==c.id&&customerContactId(x)===contactId&&normalizeSearch(x.homeName??'')===normalizeSearch(homeName)))fail('homeDuplicate');
  for(const related of s.customers.filter(x=>customerContactId(x)===contactId)){related.name=name;related.phone=phone}
  const homeFields=readHomeLocation(a,c);c.homeName=homeName;c.district=text(a.district);c.address=homeDescription(a);c.location=typeof a.location==='string'?a.location.trim().slice(0,1500):'';if(c.location&&!/^https:\/\//i.test(c.location))fail('invalid');if(a.serviceNote!==undefined)c.serviceNote=typeof a.serviceNote==='string'?a.serviceNote.slice(0,1000):'';Object.assign(c,homeFields);updateHomeDevices(s,c.id,a);ref=c.id;break;
 }
 case 'deferService':{const c=pick(s.customers,a.id);const target=date(a.date);if(target<today())fail('date');if(isTechnicianDayOff(target))fail('technicianOff');const previous=c.nextServiceDate??s.visits.filter(v=>v.customerId===c.id&&!['completed','cancelled'].includes(v.status)).map(v=>v.date).sort()[0]??homeServicePlan(s,c.id)[0]?.date??today();const moving=s.visits.filter(v=>v.customerId===c.id&&!['completed','cancelled'].includes(v.status)&&v.date<=previous);for(const v of moving){if(v.time&&s.visits.some(other=>other.id!==v.id&&other.tech===v.tech&&other.date===target&&other.time===v.time&&!['completed','cancelled'].includes(other.status)))fail('conflict');v.date=target}c.confirmations=(c.confirmations??[]).filter(x=>x.date!==previous&&x.date!==target);c.nextServiceDate=target;if(c.nextCall&&c.nextCall<=today())c.nextCall=undefined;(c.contacts??=[]).unshift({id:id(),date:new Date().toISOString(),note:text(a.note??('Перенос / تأجيل: '+target),1000),fromDate:previous,toDate:target});ref=c.id;break}
 case 'confirmService':{const c=pick(s.customers,a.id);const target=date(a.date);if(target<today())fail('date');if(isTechnicianDayOff(target))fail('technicianOff');if(c.nextCall&&c.nextCall<=today())c.nextCall=undefined;c.confirmations=[...(c.confirmations??[]).filter(x=>x.date!==target),{date:target,confirmedAt:new Date().toISOString()}];(c.contacts??=[]).unshift({id:id(),date:new Date().toISOString(),note:'Клиент подтвердил / أكد العميل: '+target});ref=c.id;break}
 case 'contactNote':{const c=pick(s.customers,a.id);c.nextCall=a.nextCall?date(a.nextCall):undefined;if(c.nextCall&&c.nextCall<today())fail('date');if(c.nextCall&&isCallCenterDayOff(c.nextCall))fail('callCenterOff');(c.contacts??=[]).unshift({id:id(),date:new Date().toISOString(),note:text(a.note,1000),nextCall:c.nextCall});ref=c.id;break}
 case 'product':{if(s.products.some(p=>p.sku===a.sku))fail('duplicate');const qty=num(a.qty??0,0,100000);const p:Product={id:id(),name:text(a.name),ar:text(a.ar),sku:text(a.sku,50),category:oneOf(a.category,['system','cartridge','membrane','part']),cost:num(a.cost),retail:num(a.retail),wholesale:num(a.wholesale),bulk:num(a.bulk),minimum:num(a.minimum,0,100000),stock:{}};s.products.unshift(p);move(s,p,'main',qty,'opening',p.sku);journal(s,p.sku,'opening','inventory','equity',p.cost*qty);ref=p.id;break}
 case 'pricing':{const p=pick(s.products,a.productId);p.retail=num(a.retail);p.wholesale=num(a.wholesale);p.bulk=num(a.bulk);p.minimum=num(a.minimum,0,100000);ref=p.id;break}
 case 'purchase':{const p=pick(s.products,a.productId);const qty=num(a.qty,1,100000);const cost=num(a.cost);const total=num(qty*cost);const paid=num(a.paid??0,0,total);const warehouse=oneOf(a.warehouse,s.settings.warehouses);const record:Purchase={id:id(),supplier:text(a.supplier),date:today(),productId:p.id,qty,cost,paid,warehouse};const previous=stockTotal(p);p.cost=Math.round((p.cost*previous+total)/(previous+qty));move(s,p,warehouse,qty,'purchase',record.id);s.purchases.unshift(record);journal(s,record.id,'purchase','inventory','payable',total);journal(s,record.id,'supplierPayment','payable','cash',paid);ref=record.id;break}
 case 'purchasePayment':{const p=pick(s.purchases,a.id);const amount=num(a.amount,1,p.qty*p.cost-p.paid);p.paid+=amount;journal(s,p.id,'supplierPayment','payable','cash',amount);ref=p.id;break}
 case 'technicianWarehouse':{
  const tech=oneOf(a.tech,s.settings.techs);if(technicianWarehouse(s,tech))fail('warehouseAssigned');
  const warehouse=a.warehouse?oneOf(a.warehouse,s.settings.warehouses):'vehicle-'+id();
  if(warehouse==='main'||s.settings.technicianWarehouses?.some(w=>w.warehouse===warehouse))fail('warehouseAssigned');
  if(!s.settings.warehouses.includes(warehouse))s.settings.warehouses.push(warehouse);
  (s.settings.technicianWarehouses??=[]).push({tech,warehouse});ref=warehouse;break;
 }
 case 'transfer':{const p=pick(s.products,a.productId);const q=num(a.qty,1,100000);if(a.from===a.to)fail('invalid');ref=id();move(s,p,a.from,-q,'transfer',ref);move(s,p,a.to,q,'transfer',ref);break}
 case 'invoice':{ref=makeInvoice(s,a).number;break}
 case 'deferPayment':{const inv=pick(s.invoices,a.id);setPaymentPromise(inv,a);ref=inv.number;break}
 case 'payment':{const inv=pick(s.invoices,a.id);recordPayment(s,inv,a.amount,a.method??'cash',a.collectorTech||undefined,a.note);ref=inv.number;break}
 case 'closeTechnicianDay':{const tech=oneOf(a.tech,s.settings.techs),day=date(a.day);if(day>today())fail('date');const report=technicianCashReport(s,tech,day);if(report.closed)fail('shiftClosed');if(report.pending)fail('shiftPending');const amount=num(a.amount);if(amount!==report.daily.cash)fail('cashMismatch');const closure:ShiftClosure={id:id(),tech,day,amount,closedAt:new Date().toISOString(),closedBy:text(a.actor),note:optionalNote(a.note),...report.daily,paymentIds:report.payments.filter(p=>p.date===day).map(p=>p.id)};(s.shiftClosures??=[]).push(closure);journal(s,closure.id,'cashHandover','cash','cash:technician:'+tech,amount);ref=closure.id;break}
 case 'wholesaleAccount':{const existing=a.id?pick(wholesaleAccounts(s),a.id):undefined;const account:WholesaleAccount={id:existing?.id??id(),name:text(a.name),phone:text(a.phone,30),kind:oneOf(a.kind,['person','establishment','company']),discount:num(a.discount??0,0,50),note:optionalNote(a.note)};s.wholesaleAccounts=[account,...(s.wholesaleAccounts??[]).filter(c=>c.id!==account.id)];ref=account.id;break}
 case 'wholesaleDeposit':{const account=pick(wholesaleAccounts(s),a.accountId),amount=num(a.amount,1);const record={id:id(),accountId:account.id,date:today(),amount,note:optionalNote(a.note)};(s.wholesaleCredits??=[]).unshift(record);journal(s,record.id,'customerAdvance','cash','customerAdvances',amount);ref=record.id;break}
 case 'wholesaleOrder':{const account=pick(wholesaleAccounts(s),a.accountId);if(!Array.isArray(a.lines)||!a.lines.length||a.lines.length>50)fail('invalid');const seen=new Set<string>();const lines=a.lines.map((l:any)=>{const p=pick(s.products,l.productId),qty=num(l.qty,1,100000);if(seen.has(p.id))fail('duplicate');seen.add(p.id);return {productId:p.id,name:p.name,ar:p.ar,qty,price:num(a.customPrices===true?l.price:priceFor(p,qty,'wholesale',account.discount))}});num(lines.reduce((n:number,l:any)=>n+l.qty*l.price,0));const order:WholesaleOrder={id:id(),number:'WO-'+String((s.wholesaleOrders?.length??0)+1).padStart(4,'0'),accountId:account.id,date:today(),note:optionalNote(a.note),rate:s.settings.tax,lines};(s.wholesaleOrders??=[]).unshift(order);ref=order.id;break}
 case 'wholesaleDelivery':{const order=pick(s.wholesaleOrders??[],a.orderId);if(!Array.isArray(a.lines)||!a.lines.length||a.lines.length>50)fail('invalid');const seen=new Set<string>();for(const line of a.lines){const planned=order.lines.find(l=>l.productId===line.productId);if(!planned||seen.has(line.productId))fail('invalid');seen.add(line.productId);num(line.qty,1,planned!.qty-wholesaleDelivered(s,order.id,line.productId))}const inv=makeInvoice(s,{...a,deferred:false,customerId:order.accountId,channel:'wholesale',service:0},undefined,order);inv.orderId=order.id;if(a.useCredit){const amount=Math.min(wholesaleBalance(s,order.accountId),inv.total-inv.paid);if(amount>0)applyWholesaleCredit(s,inv,amount)}if(a.deferred)setPaymentPromise(inv,a);inv.receipt=captureInvoiceReceipt(s,inv);ref=inv.id;break}
 case 'wholesaleApplyCredit':{const inv=pick(s.invoices,a.id);if(inv.channel!=='wholesale')fail('invalid');pick(wholesaleAccounts(s),inv.customerId);applyWholesaleCredit(s,inv,num(a.amount,1));ref=inv.number;break}
 case 'expense':{const e={id:id(),date:today(),name:text(a.name),amount:num(a.amount,1)};s.expenses.unshift(e);journal(s,e.id,e.name,'expense','cash',e.amount);ref=e.id;break}
 case 'device':{pick(s.customers,a.customerId);if(s.devices.filter(d=>d.customerId===a.customerId).length>=maxHomeDevices)fail('deviceLimit');const installed=date(a.installed);if(installed>today())fail('date');const device:Device={id:id(),customerId:a.customerId,model:text(a.model),accessories:readDeviceAccessories(a.accessories??[]),serial:text(a.serial),installed,installationSource:a.installationSource?oneOf(a.installationSource,['company','external']):undefined,warranty:date(a.warranty),components:readComponents(a.components,installed),periodic:readPeriodic(a.periodic,installed)};s.devices.unshift(device);ref=device.id;break}
 case 'deviceInstallation':{const d=pick(s.devices,a.id),installed=date(a.installed);if(installed>today()||d.components.some(f=>f.last<installed)||(d.periodic&&d.periodic.last<installed)||s.maintenance?.some(m=>m.deviceId===d.id&&m.date<installed)||s.visits.some(v=>v.deviceId===d.id&&v.status==='completed'&&(v.completedDate??v.date)<installed))fail('date');d.installed=installed;d.installationSource=oneOf(a.installationSource,['company','external']);ref=d.id;break}
 case 'devicePlan':{const d=pick(s.devices,a.id);d.components=readComponents(a.components,d.installed);d.periodic=readPeriodic(a.periodic,d.installed);ref=d.id;break}
 case 'workServices':{
  if(!Array.isArray(a.services)||a.services.length>50)fail('invalid');const seen=new Set<string>(),products=new Set((s.settings.serviceCatalog??[]).map(r=>r.productId));
  s.settings.workServices=a.services.map((r:any)=>{const key=text(r.id,80);if(seen.has(key))fail('duplicate');seen.add(key);const name=text(r.name,150),category=oneOf(r.category,['repair','reinstall','filter']),price=num(r.price,1);if(category!=='filter')return {id:key,name,category,price};
   const months=num(r.months,1,120);let p=r.productId?pick(s.products,r.productId):undefined;if(!p){p={id:id(),name,ar:name,sku:'SERVICE-'+id().slice(0,8),category:'cartridge',cost:0,retail:price,wholesale:price,bulk:price,minimum:0,stock:{}};s.products.push(p)}if(products.has(p.id))fail('duplicate');products.add(p.id);p.retail=price;return {id:key,name,category,price,months,productId:p.id};});break}
 case 'technicianDevice':{const v=pick(s.visits,a.id);if(['completed','cancelled'].includes(v.status))fail('closed');const currentDevice=s.devices.find(d=>d.id===v.deviceId),model=a.model===currentDevice?.model?text(a.model,150):oneOf(a.model,deviceTypes),serial=optionalNote(a.serial);if(v.deviceId){const d=pick(s.devices,v.deviceId);d.model=model;d.serial=serial;if(a.accessories!==undefined)d.accessories=readDeviceAccessories(a.accessories)}else{if(s.devices.filter(d=>d.customerId===v.customerId).length>=maxHomeDevices)fail('deviceLimit');const installed=date(a.installed);if(installed>today())fail('date');const d:Device={id:id(),customerId:v.customerId,model,serial,accessories:readDeviceAccessories(a.accessories??[]),installed,installationSource:oneOf(a.installationSource,['company','external']),warranty:'',components:[]};s.devices.unshift(d);v.deviceId=d.id}ref=v.id;break}
 case 'serviceCatalog':{
  if(!Array.isArray(a.services)||a.services.length!==serviceOptions.length)fail('invalid');
  const ids=new Set<string>(),products=new Set<string>((s.settings.workServices??[]).filter(w=>w.category==='filter'&&w.productId).map(w=>w.productId!));const entries:ServiceCatalogEntry[]=[];
  for(const row of a.services){const type=pick(serviceOptions,row.id);if(ids.has(type.id))fail('duplicate');ids.add(type.id);const price=num(row.price,1);
   let p=row.productId?pick(s.products,row.productId):undefined;
   if(!p){const sku='SAFA-'+type.id.toUpperCase();if(s.products.some(p=>p.sku===sku))fail('duplicate');p={id:id(),name:type.ar,ar:type.ar,sku,category:'cartridge',cost:0,retail:price,wholesale:price,bulk:price,minimum:0,stock:{}};s.products.push(p)}
   if(products.has(p.id))fail('duplicate');products.add(p.id);p.retail=price;entries.push({id:type.id,productId:p.id});
  }
  s.settings.serviceCatalog=entries;break;
 }
 case 'filterTypes':{if(!Array.isArray(a.filters)||a.filters.length!==7)fail('invalid');s.settings.filterTypes=a.filters.map((f:any)=>({id:text(f.id,60),name:text(f.name),ar:text(f.ar),months:num(f.months,1,120)}));if(new Set(s.settings.filterTypes!.map(f=>f.id)).size!==7)fail('invalid');break}
 case 'zones':{if(!Array.isArray(a.zones)||a.zones.length>50)fail('invalid');const seen=new Set<string>();s.settings.zones=a.zones.map((z:any)=>{if(!Array.isArray(z.districts)||!z.districts.length||z.districts.length>100)fail('invalid');const districts=z.districts.map((v:any)=>text(v,100));for(const district of districts){if(seen.has(district))fail('invalid');seen.add(district)}return {id:text(z.id,80),name:text(z.name,100),districts,primary:z.primary?oneOf(z.primary,s.settings.techs):'',backup:z.backup?oneOf(z.backup,s.settings.techs):''}});break}
 case 'dispatch':{const target=date(a.date);if(target<today())fail('date');if(isTechnicianDayOff(target))fail('technicianOff');const tech=oneOf(a.tech,s.settings.techs);if(s.shiftClosures?.some(c=>c.tech===tech&&c.day===target))fail('shiftClosed');if(!Array.isArray(a.customerIds)||!a.customerIds.length||a.customerIds.length>200)fail('invalid');for(const cid of new Set<string>(a.customerIds)){const c=pick(s.customers,cid);c.nextServiceDate=target;const devices=s.devices.filter(d=>d.customerId===cid&& (d.components.some(f=>f.due<=target)||(d.periodic&&d.periodic.due<=target)));const active=s.visits.filter(v=>v.customerId===cid&&!['completed','cancelled'].includes(v.status));const candidates=[...new Set([...devices.map(d=>d.id),...active.filter(v=>v.date===target).map(v=>v.deviceId)])];if(!candidates.length)candidates.push(s.devices.find(d=>d.customerId===cid)?.id??'');for(const deviceId of candidates){const visit=active.find(v=>v.deviceId===deviceId);if(visit){visit.date=target;visit.tech=tech;visit.time='';visit.status='scheduled';}else{s.visits.unshift({id:id(),customerId:cid,deviceId,date:target,time:'',tech,type:'replacement',status:'scheduled',note:'Назначено по району / تعيين حسب الحي'})}}(c.contacts??=[]).unshift({id:id(),date:new Date().toISOString(),note:'План / الجدول: '+target+' · '+tech})}ref=target;break}
 case 'inboxRead':{const m=pick(s.inbox??[],a.id);m.read=true;ref=m.id;break}
 case 'visit':{pick(s.customers,a.customerId);if(a.deviceId&&pick(s.devices,a.deviceId).customerId!==a.customerId)fail('invalid');const visit:Visit={id:id(),customerId:a.customerId,deviceId:a.deviceId??'',date:date(a.date),time:a.time?text(a.time,5):'',tech:oneOf(a.tech,s.settings.techs),type:oneOf(a.kind,['replacement','installation','repair']),status:'scheduled',note:typeof a.note==='string'?a.note.slice(0,1000):''};if(s.shiftClosures?.some(c=>c.tech===visit.tech&&c.day===visit.date))fail('shiftClosed');if(isTechnicianDayOff(visit.date))fail('technicianOff');if(visit.time&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(visit.time))fail('date');if(s.visits.some(v=>v.customerId===visit.customerId&&sameDeviceSlot(v.deviceId,visit.deviceId)&&(v.completedDate??v.date)===visit.date&&v.status!=='cancelled'))fail('sameDay');if(visit.time&&s.visits.some(v=>v.date===visit.date&&v.time===visit.time&&v.tech===visit.tech&&!['completed','cancelled'].includes(v.status)))fail('conflict');s.visits.unshift(visit);ref=visit.id;break}
 case 'visitEdit':{
  // Edit any visit from the client history, including completed ones. Money (invoice, payments) is never touched here.
  const v=pick(s.visits,a.id),done=v.status==='completed',newDate=date(a.date);
  const oldDate=done?(serviceCompletedDate(s,v)??v.date):v.date;
  if(done&&newDate>today())fail('date');
  if(newDate!==oldDate){
   if(!done&&isTechnicianDayOff(newDate))fail('technicianOff');
   if(v.status!=='cancelled'&&s.visits.some(x=>x.id!==v.id&&x.customerId===v.customerId&&sameDeviceSlot(x.deviceId,v.deviceId)&&(x.status==='completed'?(serviceCompletedDate(s,x)??x.date):x.date)===newDate&&x.status!=='cancelled'))fail('sameDay');
  }
  if(a.tech!==undefined&&a.tech!==v.tech){if(v.invoiceId)fail('visitInvoiced');v.tech=oneOf(a.tech,s.settings.techs)}
  if(a.time!==undefined){const time=typeof a.time==='string'?a.time.trim():'';if(time&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))fail('date');v.time=time}
  if(a.kind!==undefined&&a.kind!==v.type)v.type=oneOf(a.kind,['replacement','installation','repair']);
  const clean=(x:unknown,max:number)=>typeof x==='string'?x.trim().slice(0,max):'';
  if(a.note!==undefined)v.note=clean(a.note,1000);
  if(a.nextWork!==undefined)v.nextWork=clean(a.nextWork,1000)||undefined;
  if(a.serviceDescription!==undefined)v.serviceDescription=clean(a.serviceDescription,300)||undefined;
  if(!done)v.date=newDate;else v.completedDate=newDate;
  const d=done&&v.deviceId?s.devices.find(x=>x.id===v.deviceId):undefined;
  if(d){
   if(newDate<d.installed)fail('date');
   const list=(s.maintenance??=[]),h=list.find(x=>x.visitId===v.id&&x.deviceId===d.id),hd=h?.date??oldDate;
   let indexes=new Set<number>(h?.components.map(c=>c.index)??[]);
   if(a.componentIndexes!==undefined){if(!Array.isArray(a.componentIndexes)||a.componentIndexes.length>d.components.length)fail('invalid');indexes=new Set<number>(a.componentIndexes.map((i:unknown)=>num(i,0,d.components.length-1)))}
   const periodic=a.periodic!==undefined?a.periodic===true&&!!d.periodic:!!h?.periodic;
   const others=list.filter(x=>x!==h&&x.deviceId===d.id);
   const latestOther=(match:(x:Maintenance)=>boolean)=>others.filter(match).map(x=>x.date).sort().pop();
   const previous=new Map<number,string>();
   // Undo this visit's effect on the device where it is still the latest replacement, then apply the edited version.
   for(const c of h?.components??[]){const comp=d.components[c.index];if(!comp)continue;previous.set(c.index,c.previousDue);if(comp.last===hd){comp.due=c.previousDue;comp.last=latestOther(x=>x.components.some(y=>y.index===c.index))??monthsAfter(c.previousDue,-comp.months)}}
   if(h?.periodic&&d.periodic&&d.periodic.last===hd){d.periodic.last=latestOther(x=>!!x.periodic)??d.installed;d.periodic.due=monthsAfter(d.periodic.last,d.periodic.months)}
   const components:Maintenance['components']=[];
   for(const i of [...indexes].sort((x,y)=>x-y)){const comp=d.components[i],previousDue=previous.get(i)??comp.due;if(newDate>=comp.last){comp.last=newDate;comp.due=monthsAfter(newDate,comp.months)}components.push({index:i,name:comp.name,previousDue,nextDue:monthsAfter(newDate,comp.months)})}
   if(periodic&&d.periodic&&newDate>=d.periodic.last){d.periodic.last=newDate;d.periodic.due=monthsAfter(newDate,d.periodic.months)}
   if(components.length||periodic){if(h){h.date=newDate;h.components=components;h.periodic=periodic}else list.unshift({id:id(),deviceId:d.id,visitId:v.id,date:newDate,components,periodic})}
   else if(h)s.maintenance=list.filter(x=>x!==h);
  }
  ref=v.id;break}
 case 'deleteVisit':{const v=pick(s.visits,a.id);if(v.status==='completed'||v.invoiceId)fail('closed');s.visits=s.visits.filter(x=>x.id!==v.id);ref=v.id;break}
 case 'visitStatus':{const v=pick(s.visits,a.id);if(['completed','cancelled'].includes(v.status))fail('closed');v.status=oneOf(a.status,['enroute','cancelled']);ref=v.id;break}
 case 'recordService':{const customerId=text(a.customerId),tech=oneOf(a.tech,s.settings.techs),performed=date(a.performedDate??today()),visitId=text(a.id,80);pick(s.customers,customerId);if(s.visits.some(v=>v.id===visitId))fail('duplicate');if(a.deviceId&&pick(s.devices,a.deviceId).customerId!==customerId)fail('invalid');if(s.visits.some(v=>v.customerId===customerId&&v.deviceId===(a.deviceId??'')&&v.tech===tech&&v.date===performed&&!['completed','cancelled'].includes(v.status)))fail('conflict');if(s.visits.some(v=>v.customerId===customerId&&sameDeviceSlot(v.deviceId,a.deviceId??'')&&(v.completedDate??v.date)===performed&&v.status!=='cancelled'))fail('sameDay');s.visits.unshift({id:visitId,customerId,deviceId:a.deviceId??'',tech,date:performed,time:'',type:'replacement',status:'scheduled',note:''});return applyAction(s,{...a,type:'completeVisit',id:visitId})}
 case 'completeVisit':{
  const v=pick(s.visits,a.id);if(['completed','cancelled'].includes(v.status))fail('closed');
  const performed=date(a.performedDate??today());if(s.shiftClosures?.some(c=>c.tech===v.tech&&(c.day===performed||c.day===v.date)))fail('shiftClosed');if(performed>today())fail('date');if(isTechnicianDayOff(performed))fail('technicianOff');
  if(a.serviceSelections!==undefined){
   if(!Array.isArray(a.serviceSelections)||a.serviceSelections.length>50||new Set(a.serviceSelections).size!==a.serviceSelections.length)fail('invalid');
   const selected=a.serviceSelections.map((key:string)=>pick(serviceCatalog(s),key));
   if(new Set(selected.map((x:{groupId:string})=>x.groupId)).size!==selected.length)fail('duplicate');
   const device=v.deviceId?pick(s.devices,v.deviceId):undefined;
   if(selected.length&&!device)fail('serviceDevice');
   if(!Array.isArray(a.lines??[])||(a.lines??[]).length>50)fail('invalid');
   const catalogProductIds=new Set(serviceCatalog(s).map(r=>r.product?.id).filter(Boolean));
   if((a.lines??[]).some((l:any)=>catalogProductIds.has(l.productId)))fail('duplicate');
   const workIds=a.workSelections??[];if(!Array.isArray(workIds)||workIds.length>50||new Set(workIds).size!==workIds.length)fail('invalid');
   const work=workIds.map((key:string)=>pick((s.settings.workServices??[]).filter(w=>w.category!=='filter'),key)),discount=orderDiscount(a,pick(s.customers,v.customerId).serviceDiscount??0);
   const workLines:Line[]=work.map((w:WorkService)=>({productId:'work:'+w.id,name:w.name,ar:w.name,qty:1,basePrice:num(w.price,1),discountPercent:discount,price:Math.round(w.price*(100-discount)/100),cost:0}));
   const lines=[...(a.lines??[])],indexes:number[]=[];
   for(const type of selected){
    if(!type.product||type.product.retail<=0)fail('servicePrice');
    const matching=replacementIndexes(device!,type.groupId);if(!matching.length){device!.components.push({typeId:type.groupId,name:type.ar,months:type.months,last:performed,due:monthsAfter(performed,type.months)});matching.push(device!.components.length-1)}
    for(const i of matching){device!.components[i].months=type.months;indexes.push(i)}
    lines.push({productId:type.product.id,qty:1});
   }
   if(!selected.length&&!lines.length&&!work.length)fail('required');
   a={...a,stockMode:true,lines,componentIndexes:[],componentProducts:[],kitProductId:undefined,service:0,paid:0,bill:lines.length>0||work.length>0,_workLines:workLines,serviceDescription:selected.length||work.length?[...selected.map((x:FilterType)=>x.ar),...work.map((w:WorkService)=>w.name)].join(' + ').slice(0,300):text(a.serviceDescription||'صيانة / فحص',300),periodicServiced:a.periodicServiced===true,_replacementIndexes:indexes};
  }
  const fallback=v.type==='installation'?'Установка / تركيب':v.type==='repair'?'Ремонт / إصلاح':'Замена фильтров / تغيير الفلاتر';
  const description=text(a.serviceDescription??fallback,300);
  // The server derives the stock location from the assigned technician, never the browser.
  const car=technicianWarehouse(s,v.tech);
  if(a.stockMode===true){
   if(!Array.isArray(a.lines??[])||!Array.isArray(a.componentIndexes??[])||!Array.isArray(a.componentProducts??[]))fail('invalid');
   const lines=[...(a.lines??[])],indexes=[...new Set<number>(a.componentIndexes??[])];
   if(indexes.length&&!v.deviceId)fail('invalid');
   const device=v.deviceId?pick(s.devices,v.deviceId):undefined;
   if((a.componentProducts??[]).length!==new Set((a.componentProducts??[]).map((x:any)=>x.index)).size)fail('invalid');
   if((a.componentProducts??[]).some((x:any)=>!indexes.includes(x.index)))fail('invalid');
   if(a.kitProductId){if(!device||device.components.length<3||![0,1,2].every(i=>indexes.includes(i))||(a.componentProducts??[]).some((x:any)=>x.index<3))fail('invalid');pick(s.products,a.kitProductId);lines.push({productId:a.kitProductId,qty:1});device!.filterKitProductId=a.kitProductId}
   for(const index of indexes){
    num(index,0,device!.components.length-1);if(a.kitProductId&&index<3)continue;const component=device!.components[index];
    const chosen=(a.componentProducts??[]).find((x:any)=>x.index===index);
    const productId=chosen?.productId??component.stockProductId;
    if(!productId)fail('filterProduct');pick(s.products,productId);
    const qty=num(chosen?.qty??component.stockQty??1,1,1000);
    lines.push({productId,qty});component.stockProductId=productId;component.stockQty=qty;
   }
   a={...a,lines,warehouse:car??'main'};if(stockChecks(s)&&lines.length&&!car)fail('technicianStock');
  }
  if(a._replacementIndexes)a={...a,componentIndexes:a._replacementIndexes};
  if(car)a={...a,warehouse:car};
  if(a.bill===false&&((a.lines?.length??0)>0||a.service||a.paid))fail('freeVisit');
  v.completedDate=performed;v.nextWork=typeof a.nextWork==='string'?a.nextWork.trim().slice(0,1000):undefined;v.serviceDescription=description;v.servicePrice=num(a.service??0);
  if(a.bill!==false){const inv=makeInvoice(s,{...a,...(a.serviceSelections?{deferred:false}:{}),customerId:v.customerId},'service',undefined,a.serviceSelections?a._workLines:[]);if(a.serviceSelections){for(const type of serviceCatalog(s).filter(r=>a.serviceSelections.includes(r.id))){const line=inv.lines.find(l=>l.productId===type.product?.id);if(line){line.name=type.ar;line.ar=type.ar}}}inv.serviceDescription=description;inv.serviceDate=performed;inv.visitId=v.id;const device=s.devices.find(d=>d.id===v.deviceId);if(device)inv.serviceDevice=device.model+' · '+device.serial;v.invoiceId=inv.id;if(a.serviceSelections){const collected=num(a.collectedAmount??0,0,inv.total);if(collected)recordPayment(s,inv,collected,a.paymentMethod??'cash',v.tech);if(a.deferred&&inv.paid<inv.total)setPaymentPromise(inv,a)}}
  v.status='completed';v.note=typeof a.note==='string'?a.note.slice(0,1000):'';
  if(v.deviceId){
   const d=pick(s.devices,v.deviceId);if(performed<d.installed)fail('date');if(!Array.isArray(a.componentIndexes??[]))fail('invalid');
   const history:Maintenance={id:id(),deviceId:d.id,visitId:v.id,date:performed,components:[],periodic:!!a.periodicServiced};
   for(const i of new Set<number>(a.componentIndexes??[])){num(i,0,d.components.length-1);const c=d.components[i];if(performed<c.last)fail('date');const previousDue=c.due;c.last=performed;c.due=monthsAfter(c.last,c.months);history.components.push({index:i,name:c.name,previousDue,nextDue:c.due})}
   if(a.periodicServiced){if(!d.periodic||performed<d.periodic.last)fail('date');d.periodic!.last=performed;d.periodic!.due=monthsAfter(performed,d.periodic!.months)}
   if(history.components.length||history.periodic)(s.maintenance??=[]).unshift(history);
  }
  if(v.invoiceId){const invoice=pick(s.invoices,v.invoiceId);invoice.receipt=captureInvoiceReceipt(s,invoice);invoice.receiptDelivery={requested:a.sendReceipt===true,attempt:0}}
  ref=v.id;break;
 }
 case 'invoiceEdit':{
  const i=pick(s.invoices,a.id);if(s.shiftClosures?.some(c=>c.tech===invoiceTechnician(s,i)&&c.day===(i.serviceDate??i.date)))fail('shiftClosed');if(!Array.isArray(a.prices)||a.prices.length!==i.lines.length)fail('invalid');const reason=text(a.reason,300);
  const prices=a.prices.map((p:unknown)=>num(p)),service=num(a.service),rate=num(a.rate,0,10000),net=i.lines.reduce((sum,l,n)=>sum+l.qty*prices[n],0)+service;num(net);const tax=Math.round(net*rate/10000),total=num(net+tax);if(total<i.paid)fail('invoicePaid');
  (i.revisions??=[]).push({date:new Date().toISOString(),version:i.documentVersion??1,reason,previous:{lines:structuredClone(i.lines),service:i.service,net:i.net,tax:i.tax,total:i.total,rate:i.rate,receipt:structuredClone(i.receipt),customerName:i.customerName,homeName:i.homeName,serviceDescription:i.serviceDescription}});
  const adjust=(delta:number,account:string)=>{if(delta>0)journal(s,i.number,'invoiceAdjustment','receivable',account,delta);if(delta<0)journal(s,i.number,'invoiceAdjustment',account,'receivable',-delta)};adjust(net-i.net,'revenue');adjust(tax-i.tax,'tax');
  i.lines.forEach((l,n)=>{if(l.price!==prices[n]){l.basePrice=prices[n];l.discountPercent=0}l.price=prices[n]});i.service=service;i.net=net;i.tax=tax;i.total=total;i.rate=rate;i.customerName=text(a.customerName);i.homeName=optionalNote(a.homeName);i.serviceDescription=optionalNote(a.serviceDescription);
  i.receipt??=captureInvoiceReceipt(s,i);i.receipt.shopName=text(a.shopName,80);i.receipt.phone=optionalNote(a.phone);i.receipt.address=optionalNote(a.address);i.receipt.taxNumber=optionalNote(a.taxNumber);i.receipt.nationalAddress=optionalNote(a.nationalAddress);i.receipt.commercialRegistration=optionalNote(a.commercialRegistration);i.receipt.paidAtIssue=i.paid;
  if(i.receiptDelivery)(i.receiptDeliveryHistory??=[]).push(structuredClone(i.receiptDelivery));i.receiptDelivery={requested:false,attempt:0};i.documentVersion=(i.documentVersion??1)+1;
  const visit=s.visits.find(v=>v.id===i.visitId);if(visit)visit.servicePrice=service;
  ref=i.id;break;
 }
 case 'campaign':{const c:Campaign={id:id(),name:text(a.name),audience:oneOf(a.audience,['all','wholesale','due']),message:text(a.message,2000),date:today()};s.campaigns.unshift(c);ref=c.id;break}
 case 'technicianAccess':{if(!Array.isArray(a.accounts)||a.accounts.length>50)fail('invalid');const seen=new Set<string>();s.settings.technicianAccess=a.accounts.map((account:any)=>{const email=text(account.email,254).toLowerCase(),tech=oneOf(account.tech,s.settings.techs);if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||seen.has(email))fail('invalid');seen.add(email);return {email,tech}});break}
 case 'settings':{for(const key of ['taxNumber','nationalAddress','commercialRegistration'] as const)if(a[key]!==undefined)s.settings[key]=optionalNote(a[key]);s.settings.name=text(a.name,80);s.settings.tax=num(a.tax,0,10000);if(a.techs){if(!Array.isArray(a.techs)||a.techs.length>50)fail('invalid');s.settings.techs=[...new Set([...s.settings.techs,...a.techs.map((v:unknown)=>text(v,60))])]}if(a.warehouses){if(!Array.isArray(a.warehouses)||a.warehouses.length>30)fail('invalid');s.settings.warehouses=[...new Set([...s.settings.warehouses,...a.warehouses.map((v:unknown)=>text(v,60))])]}break}
 default:fail('invalid');
 }
 s.audit.unshift({id:id(),date:new Date().toISOString(),action:a.type,ref});return s;
}
export function seed():State{
 let s=emptyState();s.settings.tax=1500;s.settings.techs=['خالد','عمر','يوسف'];s.settings.warehouses=['main','khalid','omar'];
 const products=[['Система RO · 7 ступеней','جهاز تحلية ٧ مراحل','RO-700','system',38000,74900,59000,55000,8,24],['Комплект картриджей · 3 шт.','طقم شمعات ٣ مراحل','CF-003','cartridge',2200,9000,5500,4500,30,18],['Мембрана RO · 75 GPD','ممبرين ٧٥ جالون','MB-075','membrane',3800,15000,8500,7500,12,36],['Угольный постфильтр','فلتر كربون نهائي','PC-010','cartridge',1200,4500,2800,2300,20,64],['Насос высокого давления','مضخة ضغط عالي','PM-024','part',6500,18000,12500,11000,5,12],['Корпус фильтра · 10″','هاوسنج فلتر ١٠ بوصة','HS-010','part',1800,5500,3500,3000,15,42]];
 for(const [name,ar,sku,category,cost,retail,wholesale,bulk,minimum,qty] of products)s=applyAction(s,{type:'product',name,ar,sku,category,cost,retail,wholesale,bulk,minimum,qty});
 for(const [name,phone,district,kind] of [['أحمد العتيبي','0500000101','العزيزية','retail'],['مؤسسة مياه طيبة','0500000102','قربان','wholesale'],['محمد الحربي','0500000103','شوران','retail'],['سارة الأنصاري','0500000104','العوالي','retail'],['متجر النقاء','0500000105','الدفاع','wholesale'],['عبدالله الزهراني','0500000106','الهجرة','retail']])s=applyAction(s,{type:'customer',name,phone,district,kind,address:'المدينة المنورة · '+district,discount:0});
 const ro=s.products.find(p=>p.sku==='RO-700')!;const cartridge=s.products.find(p=>p.sku==='CF-003')!;const membrane=s.products.find(p=>p.sku==='MB-075')!;
 for(let i=0;i<5;i++){
 const c=s.customers[i];s=applyAction(s,{type:'device',customerId:c.id,model:'Safa RO 700',serial:'SF-26-'+(1040+i),installed:shiftDate(today(),-150-i*5),warranty:shiftDate(today(),580),components:defaultFilterTypes.map(f=>({typeId:f.id,name:f.name+' / '+f.ar,months:f.months})),periodic:{months:6}});
 const device=s.devices[0];s=applyAction(s,{type:'visit',customerId:c.id,deviceId:device.id,date:serviceWorkingDate(i<3?today():shiftDate(today(),1)),time:['09:00','11:30','14:00','10:00','16:00'][i],tech:s.settings.techs[i%3],kind:i===1?'installation':'replacement',note:''});
 }
 s.visits[0].status='enroute';
 for(let i=0;i<7;i++){
 const wholesale=i%3===0;const p=wholesale?membrane:i%2===0?ro:cartridge;const c=s.customers[i%6];s=applyAction(s,{type:'invoice',customerId:c.id,channel:wholesale?'wholesale':'retail',warehouse:'main',lines:[{productId:p.id,qty:wholesale?3:1}],service:0,paid:0});const inv=s.invoices[0];s=applyAction(s,{type:'payment',id:inv.id,amount:i%2===0?inv.total:Math.round(inv.total/2)});s.invoices[0].date=shiftDate(today(),i-6);for(const e of s.entries.filter(e=>e.ref===inv.number))e.date=shiftDate(today(),i-6);
 }
 s=applyAction(s,{type:'expense',name:'Транспорт / النقل',amount:18000});s=applyAction(s,{type:'transfer',productId:cartridge.id,qty:4,from:'main',to:'khalid'});
 s.audit=s.audit.slice(0,10);return s;
}


export type ServiceDay = {date:string;customer:Customer;items:ReturnType<typeof maintenanceDue>;visits:Visit[];confirmed:boolean};
// One customer per service date, irrespective of the number of filters/devices.
// Stored cartridge deadlines remain untouched by a visit or a phone confirmation.
export function serviceAgenda(input:State):ServiceDay[]{
 const s=normalizeWorkCalendar(input);
 const rows=new Map<string,ServiceDay>();
 const entry=(customer:Customer,date:string)=>{const key=customer.id+'|'+date;let row=rows.get(key);if(!row){row={date,customer,items:[],visits:[],confirmed:!!customer.confirmations?.some(c=>c.date===date)};rows.set(key,row)}return row};
 for(const item of maintenanceDue(s)){
  if(!item.customer)continue;
  const deferred=item.customer.nextServiceDate&&item.customer.nextServiceDate>item.due?item.customer.nextServiceDate:item.due;
  const visit=s.visits.filter(v=>v.deviceId===item.device.id&&v.type==='replacement'&&!['completed','cancelled'].includes(v.status)&&v.date>=item.due).sort((a,b)=>a.date.localeCompare(b.date))[0];
  entry(item.customer,serviceWorkingDate(visit?.date??deferred)).items.push(item);
 }
 for(const v of s.visits){if(v.status==='cancelled')continue;const c=s.customers.find(c=>c.id===v.customerId);if(c)entry(c,v.date).visits.push(v)}
 const zones=s.settings.zones??[];
 const position=(district:string)=>{const i=zones.findIndex(z=>z.districts.includes(district));return i<0?[zones.length,0]:[i,zones[i].districts.indexOf(district)]};
 return [...rows.values()].sort((a,b)=>{const az=position(a.customer.district),bz=position(b.customer.district);return a.date.localeCompare(b.date)||az[0]-bz[0]||az[1]-bz[1]||a.customer.district.localeCompare(b.customer.district)||a.customer.name.localeCompare(b.customer.name)});
}
export function monthAgenda(s:State,month:string){return /^\d{4}-(0[1-9]|1[0-2])$/.test(month)?serviceAgenda(s).filter(r=>r.date.startsWith(month+'-')):[]}
export function tomorrowConfirmations(s:State,day:string){if(isCallCenterDayOff(day))return [];const tomorrow=shiftDate(day,1);return serviceAgenda(s).filter(r=>r.date===tomorrow&&(r.items.length>0||r.visits.some(v=>v.status!=='completed')))}

export function contactsForDay(s:State,day:string){
 if(isCallCenterDayOff(day))return [];
 const agenda=serviceAgenda(s);
 const rows=tomorrowConfirmations(s,day).filter(r=>!r.confirmed).map(r=>({...r,callback:false}));
 for(const customer of s.customers.filter(c=>c.nextCall&&c.nextCall<=day)){
  const row=rows.find(r=>r.customer.id===customer.id);
  if(row){row.callback=true;continue}
  const next=agenda.find(r=>r.customer.id===customer.id&&r.date>=day&&(r.items.length||r.visits.some(v=>v.status!=='completed')));
  rows.push({date:next?.date??'',customer,items:next?.items??[],visits:next?.visits??[],confirmed:next?.confirmed??false,callback:true});
 }
 return rows.sort((a,b)=>(a.customer.nextCall??day).localeCompare(b.customer.nextCall??day)||a.customer.district.localeCompare(b.customer.district)||a.customer.name.localeCompare(b.customer.name));
}

// Historical completions predate completedDate; prefer actual maintenance/audit evidence.
export function completedServices(s:State,from:string,to=from){
 const valid=(value:string)=>/^\d{4}-\d{2}-\d{2}$/.test(value)&&!isNaN(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
 if(!valid(from)||!valid(to)||from>to)return [];
 const riDate=(stamp:string)=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(stamp));
 return s.visits.filter(v=>v.status==='completed').flatMap(visit=>{
  const invoice=s.invoices.find(i=>i.id===visit.invoiceId);
  const audit=s.audit.find(a=>a.action==='completeVisit'&&a.ref===visit.id);
  const actual=visit.completedDate??s.maintenance?.find(h=>h.visitId===visit.id)?.date??(audit?riDate(audit.date):undefined)??invoice?.serviceDate??invoice?.date;
  // Do not invent an actual completion date from an old planned appointment.
  if(!actual||actual<from||actual>to)return [];
  return [{visit,invoice,customer:s.customers.find(c=>c.id===visit.customerId),date:actual,description:visit.serviceDescription??invoice?.serviceDescription,price:visit.servicePrice??invoice?.service??0}];
 });
}

// A customer row is a service location. Only explicitly linked homes share a contact.
export const customerContactId=(c:Customer)=>c.contactId??c.id;
export const customerHomes=(s:State,c:Customer)=>s.customers.filter(x=>customerContactId(x)===customerContactId(c));
// Devices of one home, oldest first (new devices are always unshifted onto s.devices).
export const homeDevices=(s:State,customerId:string)=>s.devices.filter(d=>d.customerId===customerId).reverse();
// "Аппарат 2 · جهاز ٥ مراحل": numbers devices inside one home so equal models stay distinguishable.
export function homeDeviceLabel(s:State,d:Device,ar:boolean){const list=homeDevices(s,d.customerId),n=list.findIndex(x=>x.id===d.id)+1;return (list.length>1?(ar?'جهاز '+n:'Аппарат '+n)+' · ':'')+d.model+(d.serial?' · '+d.serial:'')}
export const homeTitle=(c:Customer,ar:boolean)=>c.homeName?filterLabel({name:c.homeName},ar):(ar?'المنزل / الموقع':'Дом / объект');
export const customerTitle=(c:Customer,ar:boolean)=>c.name+' · '+homeTitle(c,ar)+' · '+c.district;
export function normalizeSearch(value:string){return value.normalize('NFKC').toLocaleLowerCase().replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/[\u064B-\u065F\u0670ـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ё/g,'е').trim()}
function phoneSearch(value:string){let n=normalizeSearch(value).replace(/\D/g,'');if(n.startsWith('00966'))n=n.slice(5);else if(n.startsWith('966'))n=n.slice(3);if(n.startsWith('0'))n=n.slice(1);return n}
export function matchesCustomer(c:Customer|undefined,query:string,extra:(string|undefined)[]=[]){
 const q=normalizeSearch(query);if(!q)return true;
 const fields=normalizeSearch([c?.name,c?.phone,c?.homeName,c?.district,c?.address,...extra].join(' '));
 if(c&&/^[+\d\s().-]+$/.test(q)){const number=phoneSearch(q);if(number&&phoneSearch(c.phone).includes(number))return true}
 return q.split(/\s+/).every(word=>fields.includes(word));
}
export function serviceCompletedDate(s:State,v:Visit){const audit=s.audit.find(a=>a.action==='completeVisit'&&a.ref===v.id);return v.completedDate??s.maintenance?.find(h=>h.visitId===v.id)?.date??(audit?new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(audit.date)):undefined)??s.invoices.find(i=>i.id===v.invoiceId)?.serviceDate??s.invoices.find(i=>i.id===v.invoiceId)?.date}
export function deviceServiceHistory(s:State,deviceId:string){
 const visits=s.visits.filter(v=>v.deviceId===deviceId&&v.status==='completed');
 const rows:{id:string;date?:string;visit?:Visit;maintenance?:Maintenance;invoice?:Invoice}[]=visits.map(visit=>({id:visit.id,date:serviceCompletedDate(s,visit),visit,maintenance:(s.maintenance??[]).find(h=>h.visitId===visit.id&&h.deviceId===deviceId),invoice:s.invoices.find(i=>i.id===visit.invoiceId)}));
 for(const h of (s.maintenance??[]).filter(h=>h.deviceId===deviceId&&!visits.some(v=>v.id===h.visitId)))rows.push({id:h.id,date:h.date,visit:undefined,maintenance:h,invoice:undefined});
 return rows.sort((a,b)=>(b.date??'').localeCompare(a.date??''));
}

// Directory search shows the owner once. Daily work continues to use individual home IDs.
export function customerGroups(s:State,query=''){
 const groups=new Map<string,Customer[]>();
 for(const c of s.customers){const key=customerContactId(c);const group=groups.get(key)??[];group.push(c);groups.set(key,group)}
 return [...groups.entries()].map(([key,homes])=>({contact:homes.find(c=>c.id===key)??homes[0],homes})).filter(g=>g.homes.some(c=>matchesCustomer(c,query)));
}
export function homeServicePlan(s:State,customerId:string){
 return serviceAgenda(s).filter(r=>r.customer.id===customerId&&(r.items.length||r.visits.some(v=>!['completed','cancelled'].includes(v.status))));
}

// Customer-facing document snapshot; internal costs, notes and stock locations are excluded.
export function captureInvoiceReceipt(s:State,i:Invoice):InvoiceReceipt{
 const c=s.customers.find(c=>c.id===i.customerId),v=s.visits.find(v=>v.id===i.visitId),d=s.devices.find(d=>d.id===v?.deviceId);
 return {taxNumber:s.settings.taxNumber,nationalAddress:s.settings.nationalAddress,commercialRegistration:s.settings.commercialRegistration,shopName:s.settings.name,phone:c?.phone??wholesaleAccounts(s).find(a=>a.id===i.customerId)?.phone??'',address:c?[c.city,c.district,c.street,c.building,c.address].filter(Boolean).join('، '):'',tech:v?.tech??'',paidAtIssue:i.paid,next:d?[...d.components.map(f=>({name:filterLabel(f,true),date:f.due})),...(d.periodic?[{name:'الصيانة الدورية',date:d.periodic.due}]:[])]:[]};
}
