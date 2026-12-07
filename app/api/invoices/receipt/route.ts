import {DomainError} from '../../../../lib/model';
import {receiptContext,receiptDocument,processInvoiceReceipt,receiptInfo} from '../../../../lib/receipt-server';
import {chatJson,chatError,limitedBody} from '../../../../lib/chat-server';
export const dynamic='force-dynamic';
export async function GET(request:Request){try{
 const p=new URL(request.url).searchParams,id=p.get('id')??'',c=await receiptContext(request,id);
 if(p.get('info')==='1')return chatJson(await receiptInfo(c,id));
 const {bytes,attachment}=await receiptDocument(c,id);
 return new Response(bytes as BodyInit,{headers:{'Content-Type':'application/pdf','Content-Disposition':"attachment; filename*=UTF-8''"+encodeURIComponent(attachment.name),'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
 }catch(e){return chatError(e)}}
export async function POST(request:Request){try{
 const b=JSON.parse(new TextDecoder().decode(await limitedBody(request,2000)));if(typeof b.id!=='string'||!/^[a-zA-Z0-9-]{10,80}$/.test(b.requestId))throw new DomainError('invalid');
 const c=await receiptContext(request,b.id,true);await processInvoiceReceipt(c,b.id,b.requestId);return chatJson(await receiptInfo(c,b.id));
 }catch(e){return chatError(e)}}
