import {processInvoiceReceipt} from '../../../lib/receipt-server';
import {chatEnv} from '../../../lib/chat-server';
import { env } from 'cloudflare:workers';
import { getChatGPTUser } from '../../chatgpt-auth';
import { applyAction, normalizeWorkCalendar, emptyState, DomainError, type State } from '../../../lib/model';
import {receiveMessages,normalizePhone} from '../../../lib/whatsapp';
export const dynamic='force-dynamic';
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
async function context(request:Request){const user=await getChatGPTUser();if(!user)return null;const mode=new URL(request.url).searchParams.get('mode')==='live'?'live':'demo';return {owner:user.userId,mode,db:env.DB!};}
async function getState(c:NonNullable<Awaited<ReturnType<typeof context>>>){
 let row=await c.db.prepare('SELECT payload, revision FROM workspaces WHERE owner=? AND mode=?').bind(c.owner,c.mode).first<{payload:string;revision:number}>();
 if(!row){const state=emptyState();await c.db.prepare('INSERT OR IGNORE INTO workspaces (owner,mode,revision,payload,updated) VALUES (?,?,0,?,?)').bind(c.owner,c.mode,JSON.stringify(state),new Date().toISOString()).run();row=await c.db.prepare('SELECT payload, revision FROM workspaces WHERE owner=? AND mode=?').bind(c.owner,c.mode).first<{payload:string;revision:number}>()}
 return {state:normalizeWorkCalendar(JSON.parse(row!.payload) as State),revision:row!.revision};
}
async function receiptAfter(c:NonNullable<Awaited<ReturnType<typeof context>>>,state:State,action:any){if(!['completeVisit','recordService','invoiceEdit'].includes(action?.type))return;const id=action.type==='invoiceEdit'?action.id:state.visits.find(v=>v.id===action.id)?.invoiceId;if(id)try{await processInvoiceReceipt({owner:c.owner,mode:c.mode,env:chatEnv()},id)}catch{}}
export async function GET(request:Request){try{const c=await context(request);if(!c)return json({error:'auth'},401);return json(await getState(c))}catch{return json({error:'server'},500)}}
export async function POST(request:Request){
 try{const origin=request.headers.get('origin');if(!origin||origin!==new URL(request.url).origin)return json({error:'origin'},403);const c=await context(request);if(!c)return json({error:'auth'},401);const raw=await request.text();if(raw.length>50000)return json({error:'invalid'},413);const body=JSON.parse(raw);if(typeof body.requestId!=='string'||body.requestId.length>80||!Number.isInteger(body.revision))return json({error:'invalid'},400);const current=await getState(c);if(current.state.applied.includes(body.requestId)){await receiptAfter(c,current.state,body.action);return json(await getState(c))}if(body.revision!==current.revision)return json({error:'stale'},409);
 if(body.action.type==='waDemo'&&c.mode!=='demo')return json({error:'invalid'},400);
 const state=body.action.type==='waDemo'?receiveMessages(current.state,[{id:'demo-'+crypto.randomUUID(),phone:normalizePhone(current.state.customers.find(c=>c.id===body.action.customerId)?.phone??current.state.customers[0]?.phone??'0500000199'),name:'عميل تجريبي',body:'السلام عليكم، هل يمكن تغيير الفلاتر غدًا؟',type:'text',timestamp:new Date().toISOString()}]):applyAction(current.state,{...body.action,...(body.action.type==='closeTechnicianDay'?{actor:c.owner}:{})});state.applied=[...state.applied.slice(-99),body.requestId];const result=await c.db.prepare('UPDATE workspaces SET payload=?, revision=revision+1, updated=? WHERE owner=? AND mode=? AND revision=?').bind(JSON.stringify(state),new Date().toISOString(),c.owner,c.mode,current.revision).run();if(!result.meta.changes)return json({error:'stale'},409);await receiptAfter(c,state,body.action);return json(await getState(c));
 }catch(e){return json({error:e instanceof DomainError?e.code:'server'},e instanceof DomainError?400:500)}
}
