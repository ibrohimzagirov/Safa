import {customerContactId,customerGroups,normalizeSearch,DomainError,type State,type InboxMessage,type ChatAttachment,type Action} from './model.ts';
import {normalizePhone} from './whatsapp.ts';
export const incoming=(m:InboxMessage)=>m.direction!=='out';
export function threadId(s:State,m:Pick<InboxMessage,'customerId'|'phone'|'senderId'|'id'>){const c=s.customers.find(c=>c.id===m.customerId);return c?customerContactId(c):'sender:'+(m.senderId||normalizePhone(m.phone)||m.id)}
export function conversationList(s:State,query='',includeContacts=false){
 const groups=customerGroups(s),rows=groups.map(({contact,homes})=>({id:customerContactId(contact),contact,homes,messages:(s.inbox??[]).filter(m=>threadId(s,m)===customerContactId(contact))}));
 const unknown=new Map<string,InboxMessage[]>();for(const m of s.inbox??[]){if(s.customers.some(c=>c.id===m.customerId))continue;const key=threadId(s,m);unknown.set(key,[...(unknown.get(key)??[]),m])}
 const all:{id:string;contact:State['customers'][number]|undefined;homes:State['customers'];messages:InboxMessage[]}[]=[...rows,...[...unknown].map(([id,messages])=>({id,contact:undefined,homes:[],messages}))];
 const matched=new Set(customerGroups(s,query).map(g=>customerContactId(g.contact)));
 return all.filter(r=>(includeContacts||query.trim()||r.messages.length)&&(!query.trim()||matched.has(r.id)||r.messages.some(m=>normalizeSearch(m.body+' '+m.name+' '+m.phone).includes(normalizeSearch(query))))).map(r=>{const messages=r.messages.slice().sort((a,b)=>a.timestamp.localeCompare(b.timestamp));return {...r,messages,last:messages.at(-1),preferences:s.chats?.[r.id]??{},unread:messages.filter(m=>incoming(m)&&!m.read).length}}).sort((a,b)=>Number(!!b.preferences.pinned)-Number(!!a.preferences.pinned)||(b.last?.timestamp??'').localeCompare(a.last?.timestamp??'')||(a.contact?.name??'').localeCompare(b.contact?.name??''));
}
export function applyChatAction(input:State,a:Action){
 const s=structuredClone(input);const key=String(a.threadId??'');
 if(!conversationList(s,'',true).some(r=>r.id===key))throw new DomainError('missing');
 s.chats??={};const prefs=s.chats[key]??={};
 if(a.type==='chatRead'){for(const m of s.inbox??[])if(threadId(s,m)===key&&incoming(m)&&(!Array.isArray(a.ids)||a.ids.includes(m.id)))m.read=true;prefs.unread=false}
 else if(a.type==='chatPreference'){if(!['pinned','archived','unread'].includes(a.field)||typeof a.value!=='boolean')throw new DomainError('invalid');Object.assign(prefs,{[a.field]:a.value})}
 else if(a.type==='chatStar'){const m=s.inbox?.find(m=>m.id===a.id&&threadId(s,m)===key);if(!m||typeof a.value!=='boolean')throw new DomainError('invalid');m.starred=a.value}
 else throw new DomainError('invalid');
 return s;
}
export const mediaKind=(mime:string):ChatAttachment['kind']|undefined=>mime.startsWith('image/')?'image':mime.startsWith('audio/')?'audio':mime.startsWith('video/')?'video':documentTypes.includes(mime)?'document':undefined;
export const documentTypes=['application/pdf','text/plain','application/msword','application/vnd.ms-excel','application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/vnd.openxmlformats-officedocument.presentationml.presentation'];
export const supportedMime=(mime:string,demo=false)=>['image/jpeg','image/png','image/webp','audio/mpeg','audio/mp4','audio/ogg','audio/aac','audio/amr','video/mp4','video/3gpp',...documentTypes,...(demo?['audio/webm']:[])].includes(mime.split(';')[0]);
export const attachmentLimit=(mime:string)=>mime.startsWith('image/')?5*1024*1024:16*1024*1024;
export function canReply(s:State,key:string,now=Date.now()){return (s.inbox??[]).some(m=>threadId(s,m)===key&&incoming(m)&&new Date(m.timestamp).getTime()<=now&&now-new Date(m.timestamp).getTime()<24*3600*1000)}
export function reserveMessage(input:State,a:{requestId:string;customerId:string;body:string;replyTo?:string;attachment?:ChatAttachment},mode:string){
 if(!/^[a-zA-Z0-9-]{10,80}$/.test(a.requestId)||typeof a.body!=='string'||a.body.length>4096||(!a.body.trim()&&!a.attachment))throw new DomainError('invalid');
 const c=input.customers.find(c=>c.id===a.customerId);if(!c)throw new DomainError('missing');const key=customerContactId(c),id='out-'+a.requestId;
 const prior=input.inbox?.find(m=>m.id===id);if(prior){if(prior.customerId!==c.id||prior.body!==a.body.trim()||prior.attachment?.id!==a.attachment?.id||prior.replyTo!==(a.replyTo||undefined))throw new DomainError('duplicate');return {state:input,message:prior,existing:true}}
 const phone=normalizePhone(c.phone);if(!phone)throw new DomainError('phone');
 if(mode==='live'&&!canReply(input,key))throw new DomainError('reply_window');
 if(a.replyTo&&!input.inbox?.some(m=>(m.id===a.replyTo||m.providerId===a.replyTo)&&threadId(input,m)===key))throw new DomainError('invalid');
 if(a.attachment&&a.attachment.kind!=='audio'&&a.body.length>1024)throw new DomainError('caption');
 if(a.attachment?.kind==='audio'&&a.body.trim())throw new DomainError('audio_caption');
 const s=structuredClone(input),message:InboxMessage={id,customerId:c.id,homeId:c.id,name:c.name,phone,body:a.body.trim(),type:a.attachment?.kind??'text',attachment:a.attachment,replyTo:a.replyTo||undefined,timestamp:new Date().toISOString(),read:true,direction:'out',status:mode==='demo'?'demo':'pending'};
 (s.inbox??=[]).unshift(message);s.chats??={};s.chats[key]={...s.chats[key],archived:false,unread:false};return {state:s,message,existing:false};
}
export function providerPayload(s:State,m:InboxMessage,mediaId?:string){
 const quoted=m.replyTo?s.inbox?.find(x=>x.id===m.replyTo||x.providerId===m.replyTo):undefined,context=quoted&&(quoted.providerId||incoming(quoted))?{message_id:quoted.providerId??quoted.id}:undefined;
 const common={messaging_product:'whatsapp',recipient_type:'individual',to:m.phone,biz_opaque_callback_data:m.id,...(context?{context}:{})};
 if(!m.attachment)return {...common,type:'text',text:{body:m.body,preview_url:true}};
 return {...common,type:m.attachment.kind,[m.attachment.kind]:{id:mediaId,...(m.attachment.kind==='document'?{filename:m.attachment.name}:{}),...(m.body&&m.attachment.kind!=='audio'?{caption:m.body}:{})}};
}
export function parseStatuses(payload:any,phoneId:string){const result:{id:string;localId?:string;status:string;errorCode?:string}[]=[];if(payload?.object!=='whatsapp_business_account')return result;for(const entry of payload.entry??[])for(const change of entry.changes??[]){const v=change.value;if(change.field!=='messages'||v?.metadata?.phone_number_id!==phoneId)continue;for(const status of v.statuses??[])if(typeof status.id==='string'&&['sent','delivered','read','failed'].includes(status.status))result.push({id:status.id,localId:typeof status.biz_opaque_callback_data==='string'?status.biz_opaque_callback_data:undefined,status:status.status,errorCode:status.errors?.[0]?.code?String(status.errors[0].code):undefined})}return result}
export function receiveStatuses(input:State,statuses:ReturnType<typeof parseStatuses>){const s=structuredClone(input),rank:Record<string,number>={pending:0,unknown:0,failed:0,sent:1,delivered:2,read:3};for(const update of statuses){const m=s.inbox?.find(m=>m.direction==='out'&&(m.providerId===update.id||m.id===update.localId));if(!m)continue;if((rank[m.status??'pending']??0)>(rank[update.status]??0))continue;m.providerId=update.id;m.status=update.status as InboxMessage['status'];m.errorCode=update.errorCode}return s}
