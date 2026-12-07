import type {State,InboxMessage,Customer} from './model';
import {customerContactId} from './model.ts';

export function normalizePhone(input:string){
 let n=input.replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/[^0-9]/g,'');
 if(n.startsWith('00'))n=n.slice(2);if(/^05\d{8}$/.test(n))n='966'+n.slice(1);
 return /^[1-9]\d{7,14}$/.test(n)?n:'';
}
export function reminderText(s:State,c:Customer,date?:string){
 const devices=s.devices.filter(d=>d.customerId===c.id);
 const cutoff=date??c.nextServiceDate??new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const due=devices.flatMap(d=>[...d.components.filter(f=>f.due<=cutoff).map(f=>`${d.model} · ${d.serial}: ${f.name.split(' / ').at(-1)} (آخر استبدال ${f.last}، الموعد ${f.due})`),...(d.periodic&&d.periodic.due<=cutoff?[`${d.model} · ${d.serial}: الصيانة الدورية (آخر صيانة ${d.periodic.last}، الموعد ${d.periodic.due})`]:[])]);
 return `مرحبًا ${c.name}، معكم ${s.settings.name}.\n${'المنزل: '+(c.homeName?.split(' / ').at(-1)||c.address)+'\n'}${due.length?'موعد تغيير الفلاتر: '+due.join('، '):'نود ترتيب موعد صيانة جهاز تنقية المياه.'}${c.serviceNote?'\nالخدمة المطلوبة: '+c.serviceNote:''}\n${date?'نقترح زيارتكم بتاريخ '+date+'. هل الموعد مناسب لكم؟':'ما الموعد المناسب لكم؟'}\nيسعدنا اتصالكم لتأكيد الموعد.`;
}
export async function validMetaSignature(raw:string,signature:string|null,secret:string){
 if(!secret||!signature||!/^sha256=[0-9a-f]{64}$/.test(signature))return false;
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['verify']);
 const bytes=Uint8Array.from(signature.slice(7).match(/../g)!,hex=>parseInt(hex,16));
 return crypto.subtle.verify('HMAC',key,bytes,new TextEncoder().encode(raw));
}
export function parseIncoming(payload:any,phoneId:string):Omit<InboxMessage,'customerId'|'read'>[]{
 const result:Omit<InboxMessage,'customerId'|'read'>[]=[];
 if(payload?.object!=='whatsapp_business_account')return result;
 for(const entry of payload.entry??[])for(const change of entry.changes??[]){
 const v=change.value;if(change.field!=='messages'||v?.metadata?.phone_number_id!==phoneId)continue;
 for(const m of v.messages??[]){
 const phone=normalizePhone(String(m.from??'')),senderId=typeof m.from_user_id==='string'?m.from_user_id.slice(0,200):undefined;
 if(typeof m.id!=='string'||m.id.length>500||(!phone&&!senderId))throw Error('invalid_message');
 const seconds=Number(m.timestamp);if(!Number.isFinite(seconds)||seconds<=0||seconds>253402300799)throw Error('invalid_timestamp');
 const contact=(v.contacts??[]).find((c:any)=>(phone&&normalizePhone(String(c.wa_id??''))===phone)||(senderId&&c.user_id===senderId));
 const kind=String(m.type??'unknown').slice(0,30);
 const body=kind==='text'?String(m.text?.body??''):kind==='interactive'?String(m.interactive?.button_reply?.title??m.interactive?.list_reply?.title??'[interactive]'):kind==='button'?String(m.button?.text??''):kind==='location'?`Location: ${m.location?.latitude}, ${m.location?.longitude}`:`[${kind}] ${String(m[kind]?.caption??'')}`;
 result.push({id:m.id,phone,senderId,name:String(contact?.profile?.name??phone??senderId).slice(0,200),body:body.slice(0,10000),type:kind,timestamp:new Date(seconds*1000).toISOString(),direction:'in',replyTo:typeof m.context?.id==='string'?m.context.id:undefined,...(['image','audio','video','document'].includes(kind)&&typeof m[kind]?.id==='string'?{attachment:{providerId:m[kind].id,name:String(m[kind].filename??kind).slice(0,160),mime:String(m[kind].mime_type??'application/octet-stream'),kind:kind as 'image'|'audio'|'video'|'document'}}:{})});
 }}return result;
}
export function receiveMessages(input:State,messages:ReturnType<typeof parseIncoming>):State{
 const s=structuredClone(input);s.inbox??=[];
 for(const m of messages){if(s.inbox.some(x=>x.id===m.id))continue;
 const known=s.inbox.find(x=>(m.senderId&&x.senderId===m.senderId)||(m.phone&&x.phone===m.phone));
 let c=known?s.customers.find(x=>x.id===known.customerId):undefined;
 const matches=m.phone?s.customers.filter(x=>normalizePhone(x.phone)===m.phone):[];
 if(!c&&matches.length&&new Set(matches.map(customerContactId)).size===1)c=matches.find(x=>x.id===customerContactId(x))??matches[0];
 // An ambiguous phone is left unlinked for human review, never merged arbitrarily.
 if(!c&&!matches.length){c={id:crypto.randomUUID(),name:m.name||m.phone||'WhatsApp',phone:m.phone,district:'—',address:'—',type:'retail',discount:0};s.customers.unshift(c)}
 s.inbox.unshift({...m,customerId:c?.id??'',read:false});
 s.audit.unshift({id:crypto.randomUUID(),date:new Date().toISOString(),action:'whatsappIncoming',ref:m.id});
 }s.inbox.sort((a,b)=>b.timestamp.localeCompare(a.timestamp));return s;
}
