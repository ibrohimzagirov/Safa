import {DomainError,type InboxMessage} from '../../../../lib/model';
import {reserveMessage,providerPayload,receiveStatuses} from '../../../../lib/conversations';
import {chatContext,chatJson,chatError,limitedBody,chatState,updateChatState,metaReady,metaFetch,attachmentFor,mediaKey} from '../../../../lib/chat-server';
export const dynamic='force-dynamic';
export async function POST(request:Request){
 try{
  const c=await chatContext(request,true),body=JSON.parse(new TextDecoder().decode(await limitedBody(request,20000))),initial=await chatState(c);
  const prior=initial.state.inbox?.find(m=>m.id==='out-'+body.requestId);
  if(c.mode==='live'&&!prior&&!metaReady(c.env,initial.state))throw new DomainError('not_configured');
  const attachment=body.attachmentId?await attachmentFor(c,body.attachmentId):undefined;
  const input={requestId:body.requestId,customerId:body.customerId,body:body.body,replyTo:body.replyTo,attachment};
  let reserved:ReturnType<typeof reserveMessage>|undefined;
  const saved=await updateChatState(c,s=>{reserved=reserveMessage(s,input,c.mode);return reserved.state});
  if(!reserved||reserved.existing||c.mode==='demo')return chatJson(saved);
  const message=reserved.message;let providerId:string|undefined,status:InboxMessage['status']='unknown',errorCode:string|undefined,sendStarted=false;
  try{
   let mediaId:string|undefined;
   if(attachment){const object=await c.env.BUCKET!.get(mediaKey(c,attachment.id!));if(!object)throw new DomainError('missing');const form=new FormData();form.set('messaging_product','whatsapp');form.set('type',attachment.mime);form.set('file',new Blob([await object.arrayBuffer()],{type:attachment.mime}),attachment.name);const uploaded=await metaFetch(c.env,encodeURIComponent(c.env.WA_PHONE_NUMBER_ID!)+'/media',{method:'POST',body:form});const result:any=await uploaded.json();if(!uploaded.ok||!result.id){status='failed';errorCode=String(result.error?.code??'media_upload');throw new DomainError('provider')}mediaId=result.id}
   sendStarted=true;const sent=await metaFetch(c.env,encodeURIComponent(c.env.WA_PHONE_NUMBER_ID!)+'/messages',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(providerPayload(saved.state,message,mediaId))});const result:any=await sent.json();
   if(sent.ok&&typeof result.messages?.[0]?.id==='string'){providerId=result.messages[0].id;status='sent'}else{status=sent.status>=500?'unknown':'failed';errorCode=String(result.error?.code??'provider')}
  }catch{if(!sendStarted){status='failed';errorCode??='media_upload'}else{status='unknown';errorCode??='connection'}}
  const updated=await updateChatState(c,s=>{if(providerId)return receiveStatuses(s,[{id:providerId,localId:message.id,status:'sent'}]);const n=structuredClone(s),m=n.inbox?.find(m=>m.id===message.id);if(m&&['pending','unknown'].includes(m.status??'')){m.status=status;m.errorCode=errorCode}return n});
  return chatJson(updated);
 }catch(e){return chatError(e)}
}
