import {env} from 'cloudflare:workers';
import {technicianForEmail} from './technician';
import type {State} from './model';
export async function technicianMemberships(email:string,ownId:string){
 const rows=await env.DB!.prepare("SELECT owner,payload,revision FROM workspaces WHERE mode='live' AND owner<>? AND EXISTS (SELECT 1 FROM json_each(workspaces.payload,'$.settings.technicianAccess') AS account WHERE lower(json_extract(account.value,'$.email'))=?)").bind(ownId,email.trim().toLowerCase()).all<{owner:string;payload:string;revision:number}>();
 return rows.results.flatMap(row=>{const state=JSON.parse(row.payload) as State,tech=technicianForEmail(state,email);return tech?[{owner:row.owner,state,tech,revision:row.revision}]:[]});
}
