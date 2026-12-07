'use client';
import {useEffect,useRef} from 'react';
import {Grid2X2,X} from 'lucide-react';
import WorkspaceNavigation,{type NavigationItem} from './workspace-navigation';
export default function MobileNavigation({items,primary,value,onChange,ar}:{items:NavigationItem[];primary:string[];value:string;onChange:(id:string)=>void;ar:boolean}){
 const dialog=useRef<HTMLDialogElement>(null);
 const tabs=primary.map(id=>items.find(i=>i.id===id)).filter((i):i is NavigationItem=>!!i);
 useEffect(()=>{const q=matchMedia('(min-width:761px)');const close=()=>{if(q.matches)dialog.current?.close()};q.addEventListener('change',close);return()=>q.removeEventListener('change',close)},[]);
 return <><nav className="mobile-tabbar" aria-label={ar?'التنقل الرئيسي':'Основная навигация'}>{tabs.map(({id,label,icon:Icon,count})=><button type="button" key={id} className={value===id?'selected':''} aria-current={value===id?'page':undefined} onClick={()=>onChange(id)}><span className="mobile-tab-icon"><Icon size={23}/>{!!count&&<b>{count>99?'99+':count}</b>}</span><span>{label}</span></button>)}<button type="button" className={!primary.includes(value)?'selected':''} aria-haspopup="dialog" onClick={()=>{dialog.current?.showModal();if(dialog.current)dialog.current.scrollTop=0}}><Grid2X2 size={23}/><span>{ar?'المزيد':'Ещё'}</span></button></nav><dialog ref={dialog} className="mobile-sections" aria-labelledby="mobile-sections-title"><header className="dialog-header"><div><small>Safa</small><h2 id="mobile-sections-title">{ar?'كل الأقسام':'Все разделы'}</h2></div><button className="icon-button" aria-label={ar?'إغلاق':'Закрыть'} onClick={()=>dialog.current?.close()}><X size={22}/></button></header><WorkspaceNavigation items={items} value={value} label={ar?'أقسام التطبيق':'Разделы приложения'} onChange={id=>{dialog.current?.close();onChange(id)}}/><a className="mobile-preview-link" href="/mobile-preview">{ar?'عرض نسخة الهاتف':'Посмотреть телефонную версию'}</a></dialog></>;
}
