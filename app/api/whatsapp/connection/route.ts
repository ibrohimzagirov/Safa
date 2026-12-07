import {env} from 'cloudflare:workers';
import {getChatGPTUser} from '../../../chatgpt-auth';
export const dynamic='force-dynamic';
const json=(b:unknown,status=200)=>Response.json(b,{status,headers:{'Cache-Control':'no-store'}});
const config=()=>env as unknown as {DB:D1Database;WA_ACCESS_TOKEN?:string;WA_PHONE_NUMBER_ID?:string;WA_APP_SECRET?:string;WA_VERIFY_TOKEN?:string};
export async function GET(){const user=await getChatGPTUser();if(!user)return json({error:'auth'},401);const e=config();const row=await e.DB.prepare("SELECT payload FROM workspaces WHERE owner=? AND mode='live'").bind(user.userId).first<{payload:string}>();const s=row?JSON.parse(row.payload):null;return json({canSend:!!e.WA_ACCESS_TOKEN,configured:!!(e.WA_PHONE_NUMBER_ID&&e.WA_APP_SECRET&&e.WA_VERIFY_TOKEN),bound:!!(e.WA_PHONE_NUMBER_ID&&s?.settings?.whatsappPhoneId===e.WA_PHONE_NUMBER_ID),lastReceived:s?.inbox?.[0]?.timestamp??null})}
export async function POST(request:Request){
 if(request.headers.get('origin')!==new URL(request.url).origin)return json({error:'origin'},403);
 const user=await getChatGPTUser();if(!user)return json({error:'auth'},401);const e=config();if(!e.WA_PHONE_NUMBER_ID||!e.WA_APP_SECRET||!e.WA_VERIFY_TOKEN)return json({error:'not_configured'},409);
 const row=await e.DB.prepare("SELECT payload,revision FROM workspaces WHERE owner=? AND mode='live'").bind(user.userId).first<{payload:string;revision:number}>();if(!row)return json({error:'open_live_workspace'},409);
 const existing=await e.DB.prepare("SELECT owner FROM workspaces WHERE mode='live' AND json_extract(payload,'$.settings.whatsappPhoneId')=?").bind(e.WA_PHONE_NUMBER_ID).first<{owner:string}>();if(existing&&existing.owner!==user.userId)return json({error:'already_bound'},409);
 const s=JSON.parse(row.payload);s.settings.whatsappPhoneId=e.WA_PHONE_NUMBER_ID;
 const result=await e.DB.prepare("UPDATE workspaces SET payload=?,revision=revision+1,updated=? WHERE owner=? AND mode='live' AND revision=?").bind(JSON.stringify(s),new Date().toISOString(),user.userId,row.revision).run();return result.meta.changes?json({bound:true}):json({error:'stale'},409);
}
