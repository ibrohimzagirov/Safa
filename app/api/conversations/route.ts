import {applyChatAction} from '../../../lib/conversations';
import {chatContext,chatJson,chatError,limitedBody,updateChatState} from '../../../lib/chat-server';
export const dynamic='force-dynamic';
export async function POST(request:Request){try{const c=await chatContext(request,true),body=JSON.parse(new TextDecoder().decode(await limitedBody(request,20000)));return chatJson(await updateChatState(c,s=>applyChatAction(s,body.action)))}catch(e){return chatError(e)}}
