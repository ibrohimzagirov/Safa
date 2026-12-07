import { env } from 'cloudflare:workers';
import { getChatGPTUser } from '../../../chatgpt-auth';
import { normalizeWorkCalendar, type State } from '../../../../lib/model';
export const dynamic='force-dynamic';

// Replaces the signed-in owner's workspace with a backup file: either the
// JSON this app's "download backup" produces or the raw GET /api/workspace
// response of another Safa deployment ({state, revision}).
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
const LIST_KEYS=['products','customers','devices','visits','invoices','purchases','expenses','entries','movements','campaigns','audit','applied'] as const;

export async function POST(request:Request){
  try{
    const origin=request.headers.get('origin');
    if(!origin||origin!==new URL(request.url).origin)return json({error:'origin'},403);
    const user=await getChatGPTUser();if(!user)return json({error:'auth'},401);
    const mode=new URL(request.url).searchParams.get('mode')==='demo'?'demo':'live';
    const raw=await request.text();
    if(raw.length>20_000_000)return json({error:'too_large'},413);
    const body=JSON.parse(raw);
    const state=(body&&typeof body==='object'&&body.state&&typeof body.state==='object'?body.state:body) as State;
    if(!state||typeof state!=='object'||!state.settings||typeof state.settings!=='object')return json({error:'invalid'},400);
    for(const key of LIST_KEYS){if(state[key]===undefined)(state as Record<string,unknown>)[key]=[];if(!Array.isArray(state[key]))return json({error:'invalid'},400)}
    const normalized=normalizeWorkCalendar(state);
    const now=new Date().toISOString(),payload=JSON.stringify(normalized);
    await env.DB!.prepare('INSERT INTO workspaces (owner,mode,revision,payload,updated) VALUES (?,?,1,?,?) ON CONFLICT(owner,mode) DO UPDATE SET payload=excluded.payload, revision=workspaces.revision+1, updated=excluded.updated').bind(user.userId,mode,payload,now).run();
    return json({ok:true,customers:normalized.customers.length,devices:normalized.devices.length,visits:normalized.visits.length,invoices:normalized.invoices.length});
  }catch{return json({error:'invalid'},400)}
}
