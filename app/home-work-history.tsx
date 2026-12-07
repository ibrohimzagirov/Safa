'use client';
import React,{useEffect,useRef,useState} from 'react';
import {History,ChevronLeft,ChevronRight,X,Wrench,Phone,PackagePlus,Filter,CalendarClock} from 'lucide-react';
import {filterLabel,homeTitle,serviceCompletedDate,type Maintenance,type State} from '../lib/model';

type Entry={id:string;date:string;kind:'service'|'repair'|'install'|'contact';sort:string;render:()=>React.ReactNode};

// Full client history: one button in the card, opens a separate full screen with every action, newest first.
export default function HomeWorkHistory({state:s,customerId,ar}:{state:State;customerId:string;ar:boolean}){
 const [opened,setOpened]=useState(false),t=(r:string,a:string)=>ar?a:r;
 return <section className="profile-section client-history-entry">
  <button type="button" className="button secondary client-history-button" onClick={()=>setOpened(true)}><History size={18}/>{t('Полная история клиента','سجل العميل الكامل')}{ar?<ChevronLeft size={18}/>:<ChevronRight size={18}/>}</button>
  {opened&&<ClientHistoryScreen state={s} customerId={customerId} ar={ar} close={()=>setOpened(false)}/>}
 </section>;
}

function formatDate(d:string,ar:boolean){
 const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(d);if(!m)return d;
 try{return new Intl.DateTimeFormat(ar?'ar-SA-u-ca-gregory-nu-latn':'ru-RU',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(Date.UTC(+m[1],+m[2]-1,+m[3])))}catch{return d}
}
const sar=(v:number)=>(v/100).toFixed(2)+' SAR';

export function ClientHistoryScreen({state:s,customerId,ar,close}:{state:State;customerId:string;ar:boolean;close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null),t=(r:string,a:string)=>ar?a:r;
 useEffect(()=>{const d=ref.current;if(d&&!d.open){try{d.showModal()}catch{d.setAttribute('open','')}}d?.scrollTo?.(0,0)},[]);
 const c=s.customers.find(c=>c.id===customerId);
 const devices=s.devices.filter(d=>d.customerId===customerId),deviceIds=new Set(devices.map(d=>d.id));
 const deviceName=(id?:string)=>{const d=devices.find(d=>d.id===id)??s.devices.find(d=>d.id===id);return d?d.model+(d.serial?' · '+d.serial:''):''};
 const filters=(m?:Maintenance)=>m&&(m.components.length||m.periodic)?<div className="ch-block"><span className="ch-label"><Filter size={14}/>{t('Заменено','تم الاستبدال')}</span><ul className="ch-chips">{m.components.map(f=><li key={f.index}>{filterLabel(f,ar)}<small>{t('след. замена','الاستبدال القادم')} {f.nextDue}</small></li>)}{m.periodic&&<li>{t('Периодическое обслуживание','الصيانة الدورية')}</li>}</ul></div>:null;
 const entries:Entry[]=[];
 const visits=s.visits.filter(v=>v.customerId===customerId&&v.status==='completed');
 for(const v of visits){
  const date=serviceCompletedDate(s,v)??v.date,inv=s.invoices.find(i=>i.id===v.invoiceId),m=(s.maintenance??[]).find(h=>h.visitId===v.id);
  const kind=v.type==='repair'?'repair':v.type==='installation'?'install':'service';
  const title=v.serviceDescription||(kind==='repair'?t('Ремонт','إصلاح'):kind==='install'?t('Установка','تركيب'):t('Обслуживание аппарата','صيانة الجهاز'));
  entries.push({id:v.id,date,kind,sort:date+'T'+(v.time||'12:00'),render:()=><>
   <h4>{title}</h4>
   <dl className="ch-meta">{v.tech&&<div><dt>{t('Мастер','الفني')}</dt><dd>{v.tech}</dd></div>}{(inv?.serviceDevice||deviceName(v.deviceId))&&<div><dt>{t('Аппарат','الجهاز')}</dt><dd>{inv?.serviceDevice||deviceName(v.deviceId)}</dd></div>}</dl>
   {filters(m)}
   {v.note&&<div className="ch-block"><span className="ch-label">{t('Что сделано','ماذا فعل الفني')}</span><p>{v.note}</p></div>}
   {!!inv?.lines.length&&<div className="ch-block"><span className="ch-label">{t('Материалы и детали','المواد والقطع')}</span><ul className="ch-lines">{inv.lines.map((l,i)=><li key={i}><span>{ar?l.ar:l.name} × {l.qty}</span><span dir="ltr">{sar(l.price*l.qty)}</span></li>)}</ul></div>}
   {v.nextWork&&<p className="note-box"><strong>{t('В следующий раз','في المرة القادمة')}: </strong>{v.nextWork}</p>}
   {inv?<small className="ch-foot">{t('Счёт','الفاتورة')} {inv.number} · {t('Итого','الإجمالي')} <span dir="ltr">{sar(inv.total)}</span></small>:v.servicePrice!==undefined&&<small className="ch-foot">{t('Стоимость','التكلفة')} <span dir="ltr">{sar(v.servicePrice)}</span></small>}
  </>});
 }
 for(const m of (s.maintenance??[]).filter(h=>deviceIds.has(h.deviceId)&&!visits.some(v=>v.id===h.visitId))){
  entries.push({id:m.id,date:m.date,kind:'service',sort:m.date+'T12:00',render:()=><><h4>{t('Замена фильтров','تغيير الفلاتر')}</h4><dl className="ch-meta"><div><dt>{t('Аппарат','الجهاز')}</dt><dd>{deviceName(m.deviceId)}</dd></div></dl>{filters(m)}</>});
 }
 for(const d of devices)if(d.installed)entries.push({id:'install-'+d.id,date:d.installed,kind:'install',sort:d.installed+'T00:00',render:()=><><h4>{t('Установка аппарата','تركيب الجهاز')}</h4><dl className="ch-meta"><div><dt>{t('Аппарат','الجهاز')}</dt><dd>{d.model}{d.serial?' · '+d.serial:''}</dd></div>{d.installationSource&&<div><dt>{t('Кто ставил','من قام بالتركيب')}</dt><dd>{d.installationSource==='company'?t('Наша компания','شركتنا'):t('Другая компания','جهة أخرى')}</dd></div>}</dl></>});
 for(const n of c?.contacts??[]){const date=n.date.slice(0,10);entries.push({id:n.id,date,kind:'contact',sort:n.date,render:()=><><h4>{t('Звонок / договорённость','مكالمة / اتفاق')}</h4><p>{n.note}</p>{n.toDate&&<p>{t('Перенос','تأجيل')}: {n.fromDate} → {n.toDate}</p>}{n.nextCall&&<small className="ch-foot">{t('Повторный звонок','إعادة الاتصال')}: {n.nextCall}</small>}</>})}
 entries.sort((a,b)=>b.sort.localeCompare(a.sort));
 const years:[string,Entry[]][]=[];for(const e of entries){const y=e.date.slice(0,4)||'—';const last=years[years.length-1];if(last&&last[0]===y)last[1].push(e);else years.push([y,[e]])}
 const works=entries.filter(e=>e.kind!=='contact'&&!e.id.startsWith('install-')).length,first=entries[entries.length-1]?.date;
 const icon={service:<Filter size={16}/>,repair:<Wrench size={16}/>,install:<PackagePlus size={16}/>,contact:<Phone size={16}/>};
 const label={service:t('Обслуживание','صيانة'),repair:t('Ремонт','إصلاح'),install:t('Установка','تركيب'),contact:t('Звонок','مكالمة')};
 const shut=(e:React.SyntheticEvent)=>{e.stopPropagation();close()};
 return <dialog ref={ref} className="client-history-screen" aria-labelledby="client-history-title" onCancel={shut} onClose={shut} onClick={e=>e.stopPropagation()}>
  <div className="dialog-header"><button type="button" className="icon-button" aria-label={t('Назад','رجوع')} onClick={shut}>{ar?<ChevronRight size={22}/>:<ChevronLeft size={22}/>}</button><div className="ch-title"><h2 id="client-history-title">{t('Полная история клиента','سجل العميل الكامل')}</h2>{c&&<small>{c.name} · {homeTitle(c,ar)}</small>}</div><button type="button" className="icon-button" aria-label={t('Закрыть','إغلاق')} onClick={shut}><X size={20}/></button></div>
  <div className="dialog-body">
   <div className="ch-summary"><div><strong>{works}</strong><span>{t('работ выполнено','أعمال منجزة')}</span></div><div><strong>{devices.length}</strong><span>{t('аппаратов','أجهزة')}</span></div><div><strong className="ch-small">{first?formatDate(first,ar):'—'}</strong><span>{t('с нами с','معنا منذ')}</span></div></div>
   {!entries.length&&<p className="empty"><CalendarClock size={18}/> {t('История пока пустая. Здесь появится каждая работа мастера с датой.','السجل فارغ حاليًا. سيظهر هنا كل عمل للفني مع التاريخ.')}</p>}
   {years.map(([y,list])=><section className="ch-year" key={y}><h3 className="ch-year-title">{y}</h3><ol className="ch-timeline">{list.map(e=><li key={e.id} className={'ch-item ch-'+e.kind}><span className="ch-dot" aria-hidden="true">{icon[e.kind]}</span><article className="ch-card"><header><time dateTime={e.date}>{formatDate(e.date,ar)}</time><span className="ch-badge">{label[e.kind]}</span></header>{e.render()}</article></li>)}</ol></section>)}
  </div>
 </dialog>;
}
