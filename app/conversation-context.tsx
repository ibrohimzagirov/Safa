'use client';
import {useState} from 'react';
import {Home,CalendarDays,FileText} from 'lucide-react';
import {homeTitle,filterLabel,type State} from '../lib/model';
import {chatContext} from '../lib/chat-context';
export default function ConversationContext({state,homeId,ar,open}:{state:State;homeId:string;ar:boolean;open:(kind:string,item?:any)=>void}){
 const [tab,setTab]=useState('home'),t=(r:string,a:string)=>ar?a:r,{home,visit,invoice,plan,devices}=chatContext(state,homeId);
 if(!home)return null;
 const items=[{id:'home',label:t('Дом','المنزل'),icon:Home},{id:'visit',label:t('Обслуживание','الصيانة'),icon:CalendarDays},{id:'invoice',label:t('Фактура','الفاتورة'),icon:FileText}],Icon=items.find(i=>i.id===tab)!.icon;
 const title=tab==='home'?homeTitle(home,ar):tab==='visit'?(visit?.serviceDescription||home.serviceNote||(plan?t('Плановая замена','تغيير دوري'):t('Нет назначенного обслуживания','لا توجد صيانة مجدولة'))):(invoice?.number??t('Пока нет фактур','لا توجد فواتير بعد'));
 const detail=tab==='home'?[home.district,...devices.map(d=>d.model)].filter(Boolean).join(' · '):tab==='visit'?(visit?[visit.date,visit.tech,visit.status==='completed'?t('Выполнено','مكتملة'):t('Назначено','مجدولة')].filter(Boolean).join(' · '):plan?.date??''):(invoice?invoice.date+' · '+(invoice.total/100).toFixed(2)+' SAR':'');
 const summary=tab==='invoice'?(invoice?invoice.lines.map(l=>(ar?l.ar:l.name)+' × '+l.qty).join(' · '):t('Фактура появится после завершения платной работы.','تظهر الفاتورة بعد إنجاز العمل المدفوع.')):plan?(t('Далее','القادم')+': '+plan.date+' · '+plan.items.map(f=>f.periodic?t('Обслуживание','صيانة دورية'):filterLabel(f,ar)).join('، ')):t('История работ и адрес дома','سجل الأعمال وعنوان المنزل');
 function show(){if(tab==='invoice'){if(invoice)open('invoiceDetails',invoice)}else if(tab==='visit'&&visit)open('visitDetails',visit);else open('customerDetails',home)}
 return <section className="conversation-context" aria-label={t('Данные выбранного дома','بيانات المنزل المحدد')}><div className="context-tabs" role="group" aria-label={t('Что показать в переписке','عرض سياق المحادثة')}>{items.map(({id,label,icon:ItemIcon})=><button type="button" key={id} aria-pressed={tab===id} className={tab===id?'selected':''} onClick={()=>setTab(id)}><ItemIcon size={16}/>{label}</button>)}</div><button type="button" className="chat-service-card" disabled={tab==='invoice'&&!invoice} onClick={show} aria-label={t('Открыть','فتح')+': '+title}><span className="chat-service-icon"><Icon size={24}/></span><span className="chat-service-copy"><span className="chat-service-caption">{homeTitle(home,ar)}{tab==='invoice'&&invoice&&<span>{invoice.paid>=invoice.total?t('Оплачено','مدفوعة'):t('Осталось','المتبقي')+' '+((invoice.total-invoice.paid)/100).toFixed(2)+' SAR'}</span>}</span><strong>{title}</strong>{detail&&<span>{detail}</span>}<small>{summary}</small></span></button></section>;
}
