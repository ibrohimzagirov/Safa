// Deploy separately as a public HTTPS Worker. The CRM remains owner-private.
// Set secrets with the hosting provider's secret store, never in this file.
import {validMetaSignature} from '../../lib/whatsapp';
type Env={CRM_ORIGIN:string;SITES_SERVICE_TOKEN:string;WA_APP_SECRET:string;WA_VERIFY_TOKEN:string};
export default {async fetch(request:Request,env:Env){
 const url=new URL(request.url);if(url.pathname!=='/webhook')return new Response('Not found',{status:404});
 if(request.method==='GET')return env.WA_VERIFY_TOKEN&&url.searchParams.get('hub.mode')==='subscribe'&&url.searchParams.get('hub.verify_token')===env.WA_VERIFY_TOKEN?new Response(url.searchParams.get('hub.challenge')??''):new Response('Forbidden',{status:403});
 if(request.method!=='POST')return new Response('Method not allowed',{status:405});
 if(Number(request.headers.get('content-length')??0)>1_000_000)return new Response('Too large',{status:413});
 const raw=await request.text();if(raw.length>1_000_000)return new Response('Too large',{status:413});
 const signature=request.headers.get('x-hub-signature-256');if(!await validMetaSignature(raw,signature,env.WA_APP_SECRET))return new Response('Forbidden',{status:403});
 // No caller-controlled destination, path, headers or redirects. Token is scoped to this Site.
 const origin=new URL(env.CRM_ORIGIN);if(origin.protocol!=='https:'||origin.username||origin.password)return new Response('Invalid configuration',{status:503});
 try{const response=await fetch(origin.origin+'/api/whatsapp/webhook',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json','X-Hub-Signature-256':signature!,'OAI-Sites-Authorization':'Bearer '+env.SITES_SERVICE_TOKEN},body:raw,signal:AbortSignal.timeout(15000)});return new Response(response.ok?'OK':'Retry',{status:response.ok?200:503})}catch{return new Response('Retry',{status:503})}
}};
