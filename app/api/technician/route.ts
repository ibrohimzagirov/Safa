import {technicianCashReport,invoiceTechnician} from '../../../lib/technician-cash';
import {processInvoiceReceipt} from '../../../lib/receipt-server';
import {chatEnv,chatState} from '../../../lib/chat-server';
import {env} from 'cloudflare:workers';
import {getChatGPTUser} from '../../chatgpt-auth';
import {technicianMemberships} from '../../../lib/technician-server';
import {monthRange,technicianMonthlyReport} from '../../../lib/technician-analytics';
import {technicianView} from '../../../lib/technician';
import {applyAction,DomainError,today,type State} from '../../../lib/model';
export const dynamic='force-dynamic';
const json=(v:unknown,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'no-store'}});
export async function GET(request:Request){try{const user=await getChatGPTUser();if(!user)return json({error:'auth'},401);const p=new URL(request.url).searchParams,day=p.get('day')||today(),month=p.get('month')||today().slice(0,7);try{monthRange(month)}catch{return json({error:'date'},400)};if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(Date.parse(day))||!Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day)return json({error:'date'},400);
 if(p.get('preview')==='1'){const mode=p.get('mode')==='live'?'live':'demo',row=await env.DB!.prepare('SELECT payload FROM workspaces WHERE owner=? AND mode=?').bind(user.userId,mode).first<{payload:string}>();if(!row)return json({error:'missing'},404);const state=JSON.parse(row.payload) as State,tech=p.get('tech')??'';if(!state.settings.techs.includes(tech))return json({error:'missing'},404);return json({...technicianView(state,tech,day),cash:technicianCashReport(state,tech,day),report:technicianMonthlyReport(state,tech,month),tech,day,preview:true})}
 const memberships=await technicianMemberships(user.email,user.userId),selected=p.has('workspace')?memberships.find(m=>m.owner===p.get('workspace')):memberships[0];if(!selected)return json({error:'access'},403);return json({...technicianView(selected.state,selected.tech,day),cash:technicianCashReport(selected.state,selected.tech,day),report:technicianMonthlyReport(selected.state,selected.tech,month),revision:selected.revision,tech:selected.tech,day,workspace:selected.owner,workspaces:memberships.map(m=>({id:m.owner,name:m.state.settings.name}))});
 }catch{return json({error:'server'},500)}}

export async function POST(request:Request){try{
 if(request.headers.get('origin')!==new URL(request.url).origin)return json({error:'origin'},403);const user=await getChatGPTUser();if(!user)return json({error:'auth'},401);
 const raw=await request.text();if(raw.length>30000)return json({error:'invalid'},413);const body=JSON.parse(raw),p=new URL(request.url).searchParams,owner=p.get('workspace'),month=p.get('month')||today().slice(0,7);try{monthRange(month)}catch{return json({error:'date'},400)};if(!/^[a-zA-Z0-9-]{10,80}$/.test(body.requestId)||!Number.isInteger(body.revision)||!['completeVisit','collectPayment','technicianDevice'].includes(body.action?.type))return json({error:'invalid'},400);
 const memberships=await technicianMemberships(user.email,user.userId),membership=memberships.find(m=>m.owner===owner);if(!membership)return json({error:'access'},403);const {state,tech,revision}=membership,a=body.action;
 const visit=a.type!=='collectPayment'?state.visits.find(v=>v.id===a.id):state.visits.find(v=>v.invoiceId===a.id);
 if(!visit||visit.tech!==tech||visit.date>today())return json({error:'access'},403);
 const day=p.get('day')||today();if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day)return json({error:'date'},400);
 const result=(s:State,rev:number)=>({...technicianView(s,tech,day),cash:technicianCashReport(s,tech,day),report:technicianMonthlyReport(s,tech,month),tech,day,revision:rev,workspace:owner,workspaces:memberships.map(m=>({id:m.owner,name:m.state.settings.name}))});
 const receiptAfter=async(s:State,rev:number)=>{if(a.type!=='completeVisit')return result(s,rev);const id=s.visits.find(v=>v.id===visit.id)?.invoiceId;if(!id)return result(s,rev);const c={owner:owner!,mode:'live',env:chatEnv()};try{await processInvoiceReceipt(c,id)}catch{}const saved=await chatState(c);return result(saved.state,saved.revision)};
 if(state.applied.includes(body.requestId))return json(await receiptAfter(state,revision));if(body.revision!==revision)return json({error:'stale'},409);
 if(a.type==='completeVisit'&&!Array.isArray(a.serviceSelections))return json({error:'invalid'},400);
 const updated=applyAction(state,a.type==='technicianDevice'?{type:a.type,id:visit.id,model:a.model,accessories:a.accessories,serial:a.serial,installed:a.installed,installationSource:a.installationSource}:a.type==='collectPayment'?{type:'payment',id:a.id,amount:a.amount,method:a.method,collectorTech:tech,note:a.note}:{type:'completeVisit',id:visit.id,serviceSelections:a.serviceSelections,workSelections:a.workSelections,sendReceipt:a.sendReceipt===true,serviceDescription:a.serviceDescription,performedDate:a.performedDate,periodicServiced:a.periodicServiced===true,note:a.note,nextWork:a.nextWork,lines:a.lines,paid:0,collectedAmount:a.collectedAmount,paymentMethod:a.paymentMethod,deferred:a.deferred===true,paymentDue:a.paymentDue,paymentNote:a.paymentNote,discount:a.discount});updated.applied=[...state.applied.slice(-99),body.requestId];
 const saved=await env.DB!.prepare("UPDATE workspaces SET payload=?,revision=revision+1,updated=? WHERE owner=? AND mode='live' AND revision=?").bind(JSON.stringify(updated),new Date().toISOString(),owner,revision).run();if(!saved.meta.changes)return json({error:'stale'},409);return json(await receiptAfter(updated,revision+1));
 }catch(e){return json({error:e instanceof DomainError?e.code:'server'},e instanceof DomainError?400:500)}}
