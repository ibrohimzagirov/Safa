import {DomainError,customerContactId,type State,type Invoice,type ChatAttachment,type InboxMessage} from './model.ts';
import {canReply} from './conversations.ts';
import {normalizePhone} from './whatsapp.ts';
import {receiptCaption} from './receipt-content.ts';
export type ReceiptConfig={mode:string;connected:boolean;template?:string;language?:string};
export function receiptDeliveryStatus(s:State,i:Invoice){const d=i.receiptDelivery,m=s.inbox?.find(m=>m.id===d?.messageId);return m?.status??d?.blocked??(d?.attachment?'ready':'available')}
export function reserveReceipt(input:State,id:string,attachment:ChatAttachment,config:ReceiptConfig,manualRequest?:string){
 const s=structuredClone(input),i=s.invoices.find(i=>i.id===id);if(!i?.receipt)throw new DomainError('missing');
 if(attachment.id!=='invoice-'+i.id+'-v'+(i.documentVersion??1))return {state:input,send:false};
 const d=i.receiptDelivery??={requested:false,attempt:0};d.attachment=attachment;
 const previous=s.inbox?.find(m=>m.id===d.messageId);
 if(previous&&previous.status!=='failed')return {state:s,send:false,message:previous};
 if(previous&&(!manualRequest||manualRequest===d.requestId))return {state:s,send:false,message:previous};
 if(manualRequest)d.requested=true;
 if(!d.requested)return {state:s,send:false};
 const phone=normalizePhone(i.receipt.phone),customer=s.customers.find(c=>c.id===i.customerId);
 if(!phone){d.blocked='phone';return {state:s,send:false}}
 if(config.mode==='live'&&!config.connected){d.blocked='not_configured';return {state:s,send:false}}
 const windowOpen=!!customer&&normalizePhone(customer.phone)===phone&&canReply(s,customerContactId(customer));
 if(config.mode==='live'&&!windowOpen&&!config.template){d.blocked='reply_window';return {state:s,send:false}}
 d.attempt++;d.requestId=manualRequest;delete d.blocked;
 const message:InboxMessage={id:'receipt-'+i.id+'-v'+(i.documentVersion??1)+'-'+d.attempt,customerId:i.customerId,homeId:i.customerId,name:i.customerName,phone,body:receiptCaption(i),type:'document',attachment,timestamp:new Date().toISOString(),read:true,direction:'out',status:config.mode==='demo'?'demo':'pending'};
 d.messageId=message.id;(s.inbox??=[]).unshift(message);const key=customer?customerContactId(customer):i.customerId;s.chats??={};s.chats[key]={...s.chats[key],archived:false};
 return {state:s,send:config.mode==='live',message,template:!windowOpen?config.template:undefined};
}
export function receiptPayload(i:Invoice,m:InboxMessage,mediaId:string,template?:string,language='ar'){
 const common={messaging_product:'whatsapp',recipient_type:'individual',to:m.phone,biz_opaque_callback_data:m.id};
 return template?{...common,type:'template',template:{name:template,language:{code:language},components:[{type:'header',parameters:[{type:'document',document:{id:mediaId,filename:m.attachment!.name}}]},{type:'body',parameters:[i.customerName.slice(0,150),i.number,(i.total/100).toFixed(2)+' SAR'].map(text=>({type:'text',text}))}]}}:{...common,type:'document',document:{id:mediaId,filename:m.attachment!.name,caption:m.body}};
}
