import {env} from 'cloudflare:workers';
import {getChatGPTUser} from '../../chatgpt-auth';
import {emptyState,type State} from '../../../lib/model';
import {cleanWorkspace,counts} from '../../../lib/data-cleanup';
export const dynamic='force-dynamic';
const prefix='archive-cleanup-2026-12-02-',json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
type Row={mode:string;payload:string;revision:number};
async function read(owner:string){const rows=await env.DB!.prepare('SELECT mode,payload,revision FROM workspaces WHERE owner=?').bind(owner).all<Row>();return rows.results;}
const value=(rows:Row[],mode:string)=>{const row=rows.find(r=>r.mode===mode);return {state:row?JSON.parse(row.payload) as State:emptyState(),revision:row?.revision??-1}};
export async function GET(request:Request){const user=await getChatGPTUser();if(!user)return json({error:'auth'},401);const rows=await read(user.userId),live=value(rows,'live'),demo=value(rows,'demo'),metaRow=rows.find(r=>r.mode===prefix+'meta'),meta=metaRow?JSON.parse(metaRow.payload):null;
 if(new URL(request.url).searchParams.get('download')==='1'){if(!meta)return json({error:'missing'},404);return new Response(JSON.stringify({date:meta.date,live:value(rows,prefix+'live').state,demo:value(rows,prefix+'demo').state},null,2),{headers:{'Content-Type':'application/json','Content-Disposition':'attachment; filename="safa-before-cleanup-2026-12-02.json"','Cache-Control':'no-store'}})}
 let ready=true;try{cleanWorkspace(live.state)}catch{ready=false}
 return json({ready,status:meta?.status??'pending',live:counts(live.state),demo:counts(demo.state),customers:live.state.customers.map(c=>({id:c.id,name:c.name,phone:c.phone,district:c.district})),liveRevision:live.revision,demoRevision:demo.revision,canRestore:meta?.status==='cleaned'&&live.revision===meta.liveRevision&&demo.revision===meta.demoRevision});
}
export async function POST(request:Request){
 if(request.headers.get('origin')!==new URL(request.url).origin)return json({error:'origin'},403);
 const user=await getChatGPTUser();if(!user)return json({error:'auth'},401);
 try{
 const body=await request.json() as {action:string;liveRevision:number;demoRevision:number};if(!['clean','restore'].includes(body.action))return json({error:'invalid'},400);
 const rows=await read(user.userId),live=value(rows,'live'),demo=value(rows,'demo'),metaRow=rows.find(r=>r.mode===prefix+'meta'),meta=metaRow?JSON.parse(metaRow.payload):null;
 if(body.action==='clean'&&meta?.status==='cleaned')return GET(request);
 if(live.revision!==body.liveRevision||demo.revision!==body.demoRevision||live.revision<0||demo.revision<0)return json({error:'stale'},409);
 if(body.action==='clean'&&meta)return json({error:'already_archived'},409);
 if(body.action==='restore'&&(!meta||meta.status!=='cleaned'||meta.liveRevision!==live.revision||meta.demoRevision!==demo.revision))return json({error:'restore_conflict'},409);
 const after=body.action==='clean'?cleanWorkspace(live.state):{live:value(rows,prefix+'live').state,demo:value(rows,prefix+'demo').state};
 const date=new Date().toISOString(),nextMeta=JSON.stringify({date:meta?.date??date,status:body.action==='clean'?'cleaned':'restored',liveRevision:live.revision+1,demoRevision:demo.revision+1});
 // NOT NULL guard is the first statement of D1's atomic batch: a concurrent
 // writer aborts the entire transaction, including snapshots and both updates.
 const guard=env.DB!.prepare(`INSERT INTO workspaces(owner,mode,revision,payload,updated) VALUES(?,?,0,CASE WHEN (SELECT revision FROM workspaces WHERE owner=? AND mode='live')=? AND (SELECT revision FROM workspaces WHERE owner=? AND mode='demo')=? THEN ? ELSE NULL END,?) ON CONFLICT(owner,mode) DO UPDATE SET payload=excluded.payload,updated=excluded.updated`).bind(user.userId,prefix+'meta',user.userId,live.revision,user.userId,demo.revision,nextMeta,date);
 const commands=[guard];
 if(body.action==='clean')for(const mode of ['live','demo'])commands.push(env.DB!.prepare('INSERT INTO workspaces(owner,mode,revision,payload,updated) SELECT owner,?,revision,payload,? FROM workspaces WHERE owner=? AND mode=?').bind(prefix+mode,date,user.userId,mode));
 for(const mode of ['live','demo'] as const)commands.push(env.DB!.prepare('UPDATE workspaces SET payload=?,revision=revision+1,updated=? WHERE owner=? AND mode=?').bind(JSON.stringify(after[mode]),date,user.userId,mode));
 await env.DB!.batch(commands);return GET(request);
 }catch(e){return json({error:(e as Error).message==='review_required'?'review_required':'conflict'},409)}
}
