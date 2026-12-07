import {getChatGPTUser} from '../app/chatgpt-auth';
import {technicianMemberships} from './technician-server';
import {DomainError,captureInvoiceReceipt,type Invoice,type ChatAttachment,type InboxMessage} from './model';
import {chatEnv,chatState,updateChatState,mediaKey,metaReady,metaFetch,type ChatContext} from './chat-server';
import {receiptFilename,receiptCaption} from './receipt-content';
import {invoicePdf} from './invoice-receipt';
import {reserveReceipt,receiptPayload,receiptDeliveryStatus} from './receipt-delivery';
import {receiveStatuses} from './conversations';
import {normalizePhone} from './whatsapp';

export async function receiptContext(request:Request,id:string,write=false){
 if(write&&request.headers.get('origin')!==new URL(request.url).origin)throw new DomainError('origin');
 const user=await getChatGPTUser();if(!user)throw new DomainError('auth');
 const params=new URL(request.url).searchParams,workspace=params.get('workspace');
 let c:ChatContext={owner:user.userId,mode:params.get('mode')==='live'?'live':'demo',env:chatEnv()};
 if(workspace){const membership=(await technicianMemberships(user.email,user.userId)).find(m=>m.owner===workspace);if(!membership)throw new DomainError('missing');const invoice=membership.state.invoices.find(i=>i.id===id),visit=membership.state.visits.find(v=>v.id===invoice?.visitId);if(!invoice||!visit||visit.tech!==membership.tech||visit.status!=='completed')throw new DomainError('missing');c={...c,owner:membership.owner,mode:'live'}}
 const current=await chatState(c);if(!current.state.invoices.some(i=>i.id===id))throw new DomainError('missing');return c;
}
export async function receiptDocument(c:ChatContext,id:string){
 const saved=await updateChatState(c,s=>{const i=s.invoices.find(i=>i.id===id);if(!i)throw new DomainError('missing');if(i.receipt)return s;const n=structuredClone(s),invoice=n.invoices.find(i=>i.id===id)!;invoice.receipt=captureInvoiceReceipt(n,invoice);return n});
 const i=saved.state.invoices.find(i=>i.id===id)!,attachmentId='invoice-'+i.id+'-v'+(i.documentVersion??1),key=mediaKey(c,attachmentId),filename=receiptFilename(i);
 const existing=await c.env.BUCKET?.get(key);if(existing)return {bytes:new Uint8Array(await existing.arrayBuffer()),attachment:{id:attachmentId,name:filename,mime:'application/pdf',size:existing.size,kind:'document'} as ChatAttachment};
 const bytes=invoicePdf(i);if(c.env.BUCKET)await c.env.BUCKET.put(key,bytes,{httpMetadata:{contentType:'application/pdf'},customMetadata:{name:filename}});
 return {bytes,attachment:{id:attachmentId,name:filename,mime:'application/pdf',size:bytes.length,kind:'document'} as ChatAttachment};
}
export async function processInvoiceReceipt(c:ChatContext,id:string,manualRequest?:string){
 let attachment:ChatAttachment;
 try{({attachment}=await receiptDocument(c,id));if(!c.env.BUCKET)throw new DomainError('storage')}
 catch{await updateChatState(c,s=>{const n=structuredClone(s),i=n.invoices.find(i=>i.id===id);if(i){i.receiptDelivery??={requested:false,attempt:0};i.receiptDelivery.blocked='pdf_failed'}return n});return chatState(c)}
 let reservation:ReturnType<typeof reserveReceipt>|undefined;
 const template=/^[a-z0-9_]{1,512}$/.test(c.env.WA_RECEIPT_TEMPLATE_NAME??'')?c.env.WA_RECEIPT_TEMPLATE_NAME:undefined;
 const saved=await updateChatState(c,s=>{reservation=reserveReceipt(s,id,attachment,{mode:c.mode,connected:metaReady(c.env,s),template},manualRequest);return reservation.state});
 if(!reservation?.send||!reservation.message)return saved;
 const message=reservation.message,invoice=saved.state.invoices.find(i=>i.id===id)!;let sendStarted=false,providerId:string|undefined,status:InboxMessage['status']='failed',errorCode='media_upload';
 try{
  const object=await c.env.BUCKET!.get(mediaKey(c,attachment.id!));if(!object)throw Error('missing');
  const form=new FormData();form.set('messaging_product','whatsapp');form.set('type','application/pdf');form.set('file',new Blob([await object.arrayBuffer()],{type:'application/pdf'}),attachment.name);
  const uploaded=await metaFetch(c.env,encodeURIComponent(c.env.WA_PHONE_NUMBER_ID!)+'/media',{method:'POST',body:form}),media:any=await uploaded.json();if(!uploaded.ok||!media.id)throw Error('media');
  sendStarted=true;
  const response=await metaFetch(c.env,encodeURIComponent(c.env.WA_PHONE_NUMBER_ID!)+'/messages',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(receiptPayload(invoice,message,media.id,reservation.template,c.env.WA_RECEIPT_TEMPLATE_LANGUAGE||'ar'))});const body:any=await response.json();
  if(response.ok&&typeof body.messages?.[0]?.id==='string'){providerId=body.messages[0].id;status='sent'}else{status=response.status>=500?'unknown':'failed';errorCode=String(body.error?.code??'provider')}
 }catch{status=sendStarted?'unknown':'failed';errorCode=sendStarted?'connection':'media_upload'}
 return updateChatState(c,s=>{if(providerId)return receiveStatuses(s,[{id:providerId,localId:message.id,status:'sent'}]);const n=structuredClone(s),m=n.inbox?.find(m=>m.id===message.id);if(m&&['pending','unknown'].includes(m.status??'')){m.status=status;m.errorCode=errorCode}return n});
}
export async function receiptInfo(c:ChatContext,id:string){const {state}=await chatState(c),i=state.invoices.find(i=>i.id===id)!;const receipt=i.receipt??captureInvoiceReceipt(state,i);return {status:receiptDeliveryStatus(state,i),phone:normalizePhone(receipt.phone),caption:receiptCaption(i),filename:receiptFilename(i),pdfReady:!!i.receiptDelivery?.attachment,number:i.number,customerName:i.customerName,homeName:i.homeName,total:i.total,connected:metaReady(c.env,state)}}
