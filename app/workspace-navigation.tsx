'use client';
import type {LucideIcon} from 'lucide-react';
export type NavigationItem={id:string;label:string;icon:LucideIcon;count?:number;countLabel?:string};
// Same navigation contract as Ghiyaro: a single selected section and live counters.
export default function WorkspaceNavigation({items,value,onChange,label}:{items:NavigationItem[];value:string;onChange:(id:string)=>void;label:string}){
 return <nav aria-label={label}>{items.map(({id,label,icon:Icon,count,countLabel})=><button type="button" key={id} className={'nav-item '+(value===id?'active':'')} aria-current={value===id?'page':undefined} onClick={()=>onChange(id)}><Icon size={20} strokeWidth={1.7}/><span>{label}</span>{!!count&&<em className={id==='inbox'?'navigation-unread':''} aria-label={countLabel}>{count>99?'99+':count}</em>}</button>)}</nav>;
}
