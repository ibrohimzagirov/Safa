import {homeServicePlan,type State,type Customer,type Visit,type Invoice} from './model.ts';
// Project the current home only; opening a card never creates a new chat or record.
export function chatContext(s:State,homeId:string):{home:Customer|undefined;visit:Visit|undefined;invoice:Invoice|undefined;plan:ReturnType<typeof homeServicePlan>[number]|undefined;devices:State['devices']}{
 const home=s.customers.find(c=>c.id===homeId);
 if(!home)return {home:undefined,visit:undefined,invoice:undefined,plan:undefined,devices:[]};
 const visits=s.visits.filter(v=>v.customerId===homeId&&v.status!=='cancelled');
 const visit=visits.filter(v=>v.status!=='completed').sort((a,b)=>a.date.localeCompare(b.date)||a.time.localeCompare(b.time))[0]??visits.sort((a,b)=>(b.completedDate??b.date).localeCompare(a.completedDate??a.date))[0];
 const invoice=s.invoices.filter(i=>i.customerId===homeId).sort((a,b)=>b.date.localeCompare(a.date)||b.number.localeCompare(a.number))[0];
 return {home,visit,invoice,plan:homeServicePlan(s,homeId)[0],devices:s.devices.filter(d=>d.customerId===homeId)};
}
export const chatDraftKey=(mode:string,thread:string,home:string)=>'safa-chat-draft-v2:'+mode+':'+thread+':'+home;
