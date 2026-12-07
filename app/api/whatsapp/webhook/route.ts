import {parseStatuses,receiveStatuses} from '../../../../lib/conversations';
import {env} from 'cloudflare:workers';
import {validMetaSignature,parseIncoming,receiveMessages} from '../../../../lib/whatsapp';
export const dynamic='force-dynamic';
const config=()=>env as unknown as {DB:D1Database;WA_PHONE_NUMBER_ID?:string;WA_APP_SECRET?:string;WA_VERIFY_TOKEN?:string};
export async function GET(request:Request){const e=config(),p=new URL(request.url).searchParams;return e.WA_VERIFY_TOKEN&&p.get('hub.mode')==='subscribe'&&p.get('hub.verify_token')===e.WA_VERIFY_TOKEN?new Response(p.get('hub.challenge')??''):new Response('Forbidden',{status:403})}
export async function POST(request:Request){
 const e=config();if(!e.WA_APP_SECRET||!e.WA_PHONE_NUMBER_ID)return new Response('Not configured',{status:503});
 if(Number(request.headers.get('content-length')??0)>1_000_000)return new Response('Too large',{status:413});
 const raw=await request.text();if(raw.length>1_000_000)return new Response('Too large',{status:413});
 if(!await validMetaSignature(raw,request.headers.get('x-hub-signature-256'),e.WA_APP_SECRET))return new Response('Forbidden',{status:403});
 try{const payload=JSON.parse(raw),messages=parseIncoming(payload,e.WA_PHONE_NUMBER_ID),statuses=parseStatuses(payload,e.WA_PHONE_NUMBER_ID);if(!messages.length&&!statuses.length)return new Response('OK');
 for(let attempt=0;attempt<5;attempt++){
 const row=await e.DB.prepare("SELECT owner,payload,revision FROM workspaces WHERE mode='live' AND json_extract(payload,'$.settings.whatsappPhoneId')=?").bind(e.WA_PHONE_NUMBER_ID).first<{owner:string;payload:string;revision:number}>();
 if(!row)return new Response('Workspace not bound',{status:503});
 const before=JSON.parse(row.payload),s=receiveStatuses(receiveMessages(before,messages),statuses);if(JSON.stringify(s.inbox)===JSON.stringify(before.inbox))return new Response('OK');
 const result=await e.DB.prepare("UPDATE workspaces SET payload=?,revision=revision+1,updated=? WHERE owner=? AND mode='live' AND revision=?").bind(JSON.stringify(s),new Date().toISOString(),row.owner,row.revision).run();if(result.meta.changes)return new Response('OK');
 }return new Response('Retry',{status:503});
 }catch{return new Response('Unable to ingest',{status:500})}
}
