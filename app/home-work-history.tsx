'use client';
import React,{useEffect,useRef,useState} from 'react';
import {History,ChevronLeft,ChevronRight,X,Wrench,Phone,PackagePlus,Filter,CalendarClock,Pencil,Check,Ban,Clock} from 'lucide-react';
import {filterLabel,homeTitle,serviceCompletedDate,today,type Action,type Maintenance,type State,type Visit} from '../lib/model';

type Kind='service'|'repair'|'install'|'contact';
type Entry={id:string;date:string;kind:Kind;sort:string;visit?:Visit;upcoming?:boolean;render:()=>React.ReactNode};
export type SaveVisit=(a:Action)=>Promise<string|null>;

// Full client history: one button in the card, opens a separate full screen with every visit and call, newest first.
export default function HomeWorkHistory({state:s,customerId,ar,save}:{state:State;customerId:string;ar:boolean;save?:SaveVisit}){
 const [opened,setOpened]=useState(false),t=(r:string,a:string)=>ar?a:r;
 const count=s.visits.filter(v=>v.customerId===customerId).length;
 return <section className="profile-section client-history-entry">
  <button type="button" className="button secondary client-history-button" onClick={()=>setOpened(true)}><History size={18}/>{t('Все визиты и история клиента','كل الزيارات وسجل العميل')}{count>0&&<span className="ch-count">{count}</span>}{ar?<ChevronLeft size={18}/>:<ChevronRight size={18}/>}</button>
  {opened&&<ClientHistoryScreen state={s} customerId={customerId} ar={ar} save={save} close={()=>setOpened(false)}/>}
 </section>;
}

function formatDate(d:string,ar:boolean){
 const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(d);if(!m)return d;
 try{return new Intl.DateTimeFormat(ar?'ar-SA-u-ca-gregory-nu-latn':'ru-RU',{weekday:'short',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(Date.UTC(+m[1],+m[2]-1,+m[3])))}catch{return d}
}
const sar=(v:number)=>(v/100).toFixed(2)+' SAR';
const visitKind=(v:Visit):Kind=>v.type==='repair'?'repair':v.type==='installation'?'install':'service';

export function ClientHistoryScreen({state:s,customerId,ar,close,save}:{state:State;customerId:string;ar:boolean;close:()=>void;save?:SaveVisit}){
 const ref=useRef<HTMLDialogElement>(null),t=(r:string,a:string)=>ar?a:r;
 const [show,setShow]=useState<'all'|'visits'|'calls'>('all'),[editing,setEditing]=useState<string|null>(null),[saved,setSaved]=useState<string|null>(null);
 useEffect(()=>{const d=ref.current;if(d&&!d.open){try{d.showModal()}catch{d.setAttribute('open','')}}d?.scrollTo?.(0,0)},[]);
 useEffect(()=>{if(!saved)return;const timer=setTimeout(()=>setSaved(null),2500);return ()=>clearTimeout(timer)},[saved]);
 const c=s.customers.find(c=>c.id===customerId);
 const devices=s.devices.filter(d=>d.customerId===customerId),deviceIds=new Set(devices.map(d=>d.id));
 const deviceName=(id?:string)=>{const d=devices.find(d=>d.id===id)??s.devices.find(d=>d.id===id);return d?d.model+(d.serial?' · '+d.serial:''):''};
 const filters=(m?:Maintenance)=>m&&(m.components.length||m.periodic)?<div className="ch-block"><span className="ch-label"><Filter size={14}/>{t('Заменено','تم الاستبدال')}</span><ul className="ch-chips">{m.components.map(f=><li key={f.index}>{filterLabel(f,ar)}<small>{t('след. замена','الاستبدال القادم')} {f.nextDue}</small></li>)}{m.periodic&&<li>{t('Периодическое обслуживание','الصيانة الدورية')}</li>}</ul></div>:null;
 const status={scheduled:t('Запланирован','مجدولة'),enroute:t('Мастер в пути','الفني في الطريق'),completed:t('Выполнен','مكتملة'),cancelled:t('Отменён','ملغاة')};
 const entries:Entry[]=[];
 const visits=s.visits.filter(v=>v.customerId===customerId);
 for(const v of visits){
  const done=v.status==='completed',date=done?serviceCompletedDate(s,v)??v.date:v.date,inv=s.invoices.find(i=>i.id===v.invoiceId),m=(s.maintenance??[]).find(h=>h.visitId===v.id);
  const kind=visitKind(v),upcoming=!done&&v.status!=='cancelled';
  const title=v.serviceDescription||(kind==='repair'?t('Ремонт','إصلاح'):kind==='install'?t('Установка','تركيب'):t('Обслуживание аппарата','صيانة الجهاز'));
  entries.push({id:v.id,date,kind,visit:v,upcoming,sort:date+'T'+(v.time||'12:00'),render:()=><>
   <h4>{title}</h4>
   <dl className="ch-meta">{v.time&&!done&&<div><dt>{t('Время','الوقت')}</dt><dd dir="ltr">{v.time}</dd></div>}{v.tech&&<div><dt>{t('Мастер','الفني')}</dt><dd>{v.tech}</dd></div>}{(inv?.serviceDevice||deviceName(v.deviceId))&&<div><dt>{t('Аппарат','الجهاز')}</dt><dd>{inv?.serviceDevice||deviceName(v.deviceId)}</dd></div>}</dl>
   {filters(m)}
   {v.note&&<div className="ch-block"><span className="ch-label">{done?t('Что сделано','ماذا فعل الفني'):t('Заметка','ملاحظة')}</span><p>{v.note}</p></div>}
   {!!inv?.lines.length&&<div className="ch-block"><span className="ch-label">{t('Материалы и детали','المواد والقطع')}</span><ul className="ch-lines">{inv.lines.map((l,i)=><li key={i}><span>{ar?l.ar:l.name} × {l.qty}</span><span dir="ltr">{sar(l.price*l.qty)}</span></li>)}</ul></div>}
   {v.nextWork&&<p className="note-box"><strong>{t('В следующий раз','في المرة القادمة')}: </strong>{v.nextWork}</p>}
   {inv?<small className="ch-foot">{t('Счёт','الفاتورة')} {inv.number} · {t('Итого','الإجمالي')} <span dir="ltr">{sar(inv.total)}</span></small>:done&&v.servicePrice!==undefined&&<small className="ch-foot">{t('Стоимость','التكلفة')} <span dir="ltr">{sar(v.servicePrice)}</span></small>}
  </>});
 }
 for(const m of (s.maintenance??[]).filter(h=>deviceIds.has(h.deviceId)&&!visits.some(v=>v.id===h.visitId))){
  entries.push({id:m.id,date:m.date,kind:'service',sort:m.date+'T12:00',render:()=><><h4>{t('Замена фильтров','تغيير الفلاتر')}</h4><dl className="ch-meta"><div><dt>{t('Аппарат','الجهاز')}</dt><dd>{deviceName(m.deviceId)}</dd></div></dl>{filters(m)}</>});
 }
 for(const d of devices)if(d.installed)entries.push({id:'install-'+d.id,date:d.installed,kind:'install',sort:d.installed+'T00:00',render:()=><><h4>{t('Установка аппарата','تركيب الجهاز')}</h4><dl className="ch-meta"><div><dt>{t('Аппарат','الجهاز')}</dt><dd>{d.model}{d.serial?' · '+d.serial:''}</dd></div>{d.installationSource&&<div><dt>{t('Кто ставил','من قام بالتركيب')}</dt><dd>{d.installationSource==='company'?t('Наша компания','شركتنا'):t('Другая компания','جهة أخرى')}</dd></div>}</dl></>});
 for(const n of c?.contacts??[]){const date=n.date.slice(0,10);entries.push({id:n.id,date,kind:'contact',sort:n.date,render:()=><><h4>{t('Звонок / договорённость','مكالمة / اتفاق')}</h4><p>{n.note}</p>{n.toDate&&<p>{t('Перенос','تأجيل')}: {n.fromDate} → {n.toDate}</p>}{n.nextCall&&<small className="ch-foot">{t('Повторный звонок','إعادة الاتصال')}: {n.nextCall}</small>}</>})}
 const visible=entries.filter(e=>show==='all'||(show==='calls'?e.kind==='contact':e.kind!=='contact'));
 const upcoming=visible.filter(e=>e.upcoming).sort((a,b)=>a.sort.localeCompare(b.sort)),past=visible.filter(e=>!e.upcoming).sort((a,b)=>b.sort.localeCompare(a.sort));
 const years:[string,Entry[]][]=[];for(const e of past){const y=e.date.slice(0,4)||'—';const last=years[years.length-1];if(last&&last[0]===y)last[1].push(e);else years.push([y,[e]])}
 const doneCount=visits.filter(v=>v.status==='completed').length,first=entries.map(e=>e.date).sort()[0];
 const icon={service:<Filter size={16}/>,repair:<Wrench size={16}/>,install:<PackagePlus size={16}/>,contact:<Phone size={16}/>};
 const label={service:t('Обслуживание','صيانة'),repair:t('Ремонт','إصلاح'),install:t('Установка','تركيب'),contact:t('Звонок','مكالمة')};
 const shut=(e:React.SyntheticEvent)=>{e.stopPropagation();close()};
 const item=(e:Entry)=><li key={e.id} className={'ch-item ch-'+e.kind+(e.visit?.status==='cancelled'?' ch-cancelled':'')+(e.upcoming?' ch-upcoming':'')}><span className="ch-dot" aria-hidden="true">{e.visit?.status==='cancelled'?<Ban size={16}/>:e.upcoming?<Clock size={16}/>:icon[e.kind]}</span><article className="ch-card">
  <header><time dateTime={e.date}>{formatDate(e.date,ar)}</time><span className="ch-badges">{e.visit&&<span className={'ch-status ch-status-'+e.visit.status}>{status[e.visit.status]}</span>}<span className="ch-badge">{label[e.kind]}</span></span></header>
  {e.visit&&editing===e.visit.id&&save?<VisitEditor key={e.visit.id} visit={e.visit} state={s} ar={ar} save={save} cancel={()=>setEditing(null)} done={()=>{setEditing(null);setSaved(e.visit!.id)}}/>:<>
   {e.render()}
   {saved===e.visit?.id&&<p className="ch-saved" role="status"><Check size={15}/>{t('Изменения сохранены','تم حفظ التعديلات')}</p>}
   {e.visit&&save&&<button type="button" className="ch-edit" onClick={()=>setEditing(e.visit!.id)}><Pencil size={15}/>{t('Изменить визит','تعديل الزيارة')}</button>}
  </>}
 </article></li>;
 return <dialog ref={ref} className="client-history-screen" aria-labelledby="client-history-title" onCancel={shut} onClose={shut} onClick={e=>e.stopPropagation()}>
  <div className="dialog-header"><button type="button" className="icon-button" aria-label={t('Назад','رجوع')} onClick={shut}>{ar?<ChevronRight size={22}/>:<ChevronLeft size={22}/>}</button><div className="ch-title"><h2 id="client-history-title">{t('Визиты и история клиента','زيارات وسجل العميل')}</h2>{c&&<small>{c.name} · {homeTitle(c,ar)}</small>}</div><button type="button" className="icon-button" aria-label={t('Закрыть','إغلاق')} onClick={shut}><X size={20}/></button></div>
  <div className="dialog-body">
   <div className="ch-summary"><div><strong>{visits.length}</strong><span>{t('всего визитов','إجمالي الزيارات')}</span></div><div><strong>{doneCount}</strong><span>{t('выполнено','مكتملة')}</span></div><div><strong className="ch-small">{first?formatDate(first,ar):'—'}</strong><span>{t('с нами с','معنا منذ')}</span></div></div>
   <div className="ch-tabs" role="tablist">{([['all',t('Всё','الكل')],['visits',t('Визиты','الزيارات')],['calls',t('Звонки','المكالمات')]] as const).map(([k,l])=><button type="button" role="tab" aria-selected={show===k} key={k} className={show===k?'active':''} onClick={()=>setShow(k)}>{l}</button>)}</div>
   {!visible.length&&<p className="empty"><CalendarClock size={18}/> {t('Здесь пока пусто. Каждый визит и звонок появится здесь с датой.','لا يوجد شيء هنا بعد. ستظهر هنا كل زيارة ومكالمة مع التاريخ.')}</p>}
   {upcoming.length>0&&<section className="ch-year"><h3 className="ch-year-title ch-upcoming-title">{t('Предстоящие визиты','الزيارات القادمة')}</h3><ol className="ch-timeline">{upcoming.map(item)}</ol></section>}
   {years.map(([y,list])=><section className="ch-year" key={y}><h3 className="ch-year-title">{y}</h3><ol className="ch-timeline">{list.map(item)}</ol></section>)}
  </div>
 </dialog>;
}

// Inline form inside a visit card: change date, technician, type, what was done, filters and notes.
export function VisitEditor({visit:v,state:s,ar,save,cancel,done}:{visit:Visit;state:State;ar:boolean;save:SaveVisit;cancel:()=>void;done:()=>void}){
 const t=(r:string,a:string)=>ar?a:r,completed=v.status==='completed';
 const device=completed&&v.deviceId?s.devices.find(d=>d.id===v.deviceId):undefined;
 const m=(s.maintenance??[]).find(h=>h.visitId===v.id&&h.deviceId===v.deviceId);
 const [date,setDate]=useState(completed?serviceCompletedDate(s,v)??v.date:v.date),[time,setTime]=useState(v.time),[tech,setTech]=useState(v.tech),[kind,setKind]=useState(v.type);
 const [description,setDescription]=useState(v.serviceDescription??''),[note,setNote]=useState(v.note??''),[nextWork,setNextWork]=useState(v.nextWork??'');
 const [picked,setPicked]=useState<number[]>(m?.components.map(c=>c.index)??[]),[periodic,setPeriodic]=useState(!!m?.periodic);
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 const techs=[...new Set([...s.settings.techs,v.tech].filter(Boolean))];
 async function submit(e:React.FormEvent){
  e.preventDefault();setBusy(true);setError('');
  const action:Action={type:'visitEdit',id:v.id,date,kind,note,...(!completed?{time}:{}),...(!v.invoiceId?{tech}:{}),...(completed?{serviceDescription:description,nextWork}:{}),...(device?{componentIndexes:picked,periodic}:{})};
  const failed=await save(action);setBusy(false);if(failed)setError(failed);else done();
 }
 return <form className="visit-editor" onSubmit={submit}>
  <div className="visit-editor-row">
   <label className="field"><span>{completed?t('Дата выполнения','تاريخ التنفيذ'):t('Дата визита','تاريخ الزيارة')}</span><input type="date" required value={date} max={completed?today():undefined} onChange={e=>setDate(e.target.value)}/></label>
   {!completed&&<label className="field"><span>{t('Время','الوقت')}</span><input type="time" value={time} onChange={e=>setTime(e.target.value)}/></label>}
  </div>
  <div className="visit-editor-row">
   <label className="field"><span>{t('Мастер','الفني')}</span><select value={tech} disabled={!!v.invoiceId} onChange={e=>setTech(e.target.value)}>{techs.map(x=><option key={x} value={x}>{x}</option>)}</select>{v.invoiceId&&<small className="footnote">{t('У визита есть счёт, мастера менять нельзя.','للزيارة فاتورة، لا يمكن تغيير الفني.')}</small>}</label>
   <label className="field"><span>{t('Тип работы','نوع العمل')}</span><select value={kind} onChange={e=>setKind(e.target.value)}><option value="replacement">{t('Обслуживание','صيانة')}</option><option value="repair">{t('Ремонт','إصلاح')}</option><option value="installation">{t('Установка','تركيب')}</option></select></label>
  </div>
  {completed&&<label className="field"><span>{t('Название работы','عنوان العمل')}</span><input value={description} maxLength={300} onChange={e=>setDescription(e.target.value)} placeholder={t('Например: замена фильтров 1–3','مثال: تغيير الفلاتر ١–٣')}/></label>}
  {device&&(device.components.length>0||device.periodic)&&<fieldset className="visit-editor-filters"><legend>{t('Какие фильтры заменили','الفلاتر التي تم تغييرها')}</legend><div className="ch-pick">{device.components.map((f,i)=><label key={i} className={picked.includes(i)?'on':''}><input type="checkbox" checked={picked.includes(i)} onChange={e=>setPicked(p=>e.target.checked?[...p,i]:p.filter(x=>x!==i))}/>{filterLabel(f,ar)}</label>)}{device.periodic&&<label className={periodic?'on':''}><input type="checkbox" checked={periodic} onChange={e=>setPeriodic(e.target.checked)}/>{t('Периодическое обслуживание','الصيانة الدورية')}</label>}</div><small className="footnote">{t('Дата следующей замены пересчитается сама.','سيُعاد حساب موعد الاستبدال القادم تلقائيًا.')}</small></fieldset>}
  <label className="field"><span>{completed?t('Что сделал мастер','ماذا فعل الفني'):t('Заметка','ملاحظة')}</span><textarea rows={3} maxLength={1000} value={note} onChange={e=>setNote(e.target.value)}/></label>
  {completed&&<label className="field"><span>{t('Что сделать в следующий раз','ماذا يجب في المرة القادمة')}</span><textarea rows={2} maxLength={1000} value={nextWork} onChange={e=>setNextWork(e.target.value)}/></label>}
  {v.invoiceId&&<small className="footnote">{t('Суммы и счёт здесь не меняются. Цены правятся в самом счёте.','المبالغ والفاتورة لا تتغير هنا. تعديل الأسعار يكون من الفاتورة نفسها.')}</small>}
  {error&&<p role="alert" className="form-error">{error}</p>}
  <div className="visit-editor-actions"><button type="button" className="button secondary" disabled={busy} onClick={cancel}>{t('Отмена','إلغاء')}</button><button type="submit" className="button primary" disabled={busy}><Check size={17}/>{busy?t('Сохраняем…','جارٍ الحفظ…'):t('Сохранить','حفظ')}</button></div>
 </form>;
}
