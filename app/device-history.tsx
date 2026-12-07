'use client';
import {DeviceAccessoryInfo} from './device-accessories';
import {MobileTable} from './responsive-table';
import React from 'react';
import InstallationInfo from './installation-info';
import {customerTitle,deviceServiceHistory,filterLabel,type Device,type State} from '../lib/model';
type Props={device:Device;state:State;ar:boolean;open:(kind:string,item?:any)=>void};
export function DeviceHistory({device,state:s,ar,open}:Props){
 const t=(r:string,a:string)=>ar?a:r,rows=deviceServiceHistory(s,device.id);
 return <section className="device-history"><h4>{t('История замен и ремонта','سجل الاستبدال والإصلاح')}</h4>{rows.map(row=><article className="history-row" key={row.id}>
  <div className="history-heading"><time>{row.date??t('Дата не записана','التاريخ غير مسجل')}</time><strong>{row.visit?.serviceDescription??(row.visit?.type==='repair'?t('Ремонт','إصلاح'):row.visit?.type==='installation'?t('Установка','تركيب'):t('Обслуживание аппарата','صيانة الجهاز'))}</strong></div>
  {!!row.maintenance?.components.length&&<ul>{row.maintenance.components.map(f=><li key={f.index}><strong>{filterLabel(f,ar)}</strong><span> · {t('Заменён','تم الاستبدال')}: {row.date} · {t('Следующая замена','الاستبدال القادم')}: {f.nextDue}</span></li>)}</ul>}
  {row.maintenance?.periodic&&<p>{t('Выполнено периодическое обслуживание','تمت الصيانة الدورية')}</p>}
  {!row.maintenance?.components.length&&!row.maintenance?.periodic&&<p>{t('Состав замен не указан','تفاصيل الفلاتر المستبدلة غير مسجلة')}</p>}
  {row.visit?.tech&&<p>{t('Мастер','الفني')}: {row.visit.tech}</p>}{row.visit?.nextWork&&<p><strong>{t('На следующий раз','للصيانة القادمة')}: </strong>{row.visit.nextWork}</p>}{row.visit?.note&&<p>{row.visit.note}</p>}
  {(row.invoice||row.visit?.servicePrice!==undefined)&&<p>{t('Стоимость без налога','الإجمالي قبل الضريبة')}: <span dir="ltr">{((row.invoice?.net??row.visit?.servicePrice??0)/100).toFixed(2)} SAR</span></p>}
  <div className="profile-actions">{row.visit&&<button type="button" className="text-link" onClick={()=>open('visitDetails',row.visit)}>{t('Детали работы','تفاصيل العمل')}</button>}{row.invoice&&<button type="button" className="text-link" onClick={()=>open('invoiceDetails',row.invoice)}>{t('Счёт','الفاتورة')} · {row.invoice.number}</button>}</div>
 </article>)}<div className="history-row"><time>{device.installed}</time><p>{t('Дата установки аппарата','تاريخ تركيب الجهاز')} · {device.serial}</p></div>{!rows.length&&<p className="footnote">{t('Завершённые замены и ремонт этого аппарата появятся здесь.','تظهر هنا الاستبدالات والإصلاحات المنجزة لهذا الجهاز.')}</p>}</section>;
}
export function DeviceProfile({device:d,state:s,ar,open}:Props){
 const t=(r:string,a:string)=>ar?a:r,c=s.customers.find(c=>c.id===d.customerId);
 return <div className="dialog-body"><h3>{d.model} · {d.serial}</h3><DeviceAccessoryInfo ar={ar} accessories={d.accessories}/>{c&&<button className="text-link" onClick={()=>open('customerDetails',c)}>{customerTitle(c,ar)}</button>}<p>{c?.address}</p><InstallationInfo device={d} ar={ar} onEdit={()=>open('deviceInstallation',d)}/><div className="profile-actions"><button className="button secondary" onClick={()=>open('devicePlan',d)}>{t('Настроить график','تعديل الجدول')}</button><button className="button secondary" onClick={()=>open('visit',{customerId:d.customerId,deviceId:d.id})}>{t('Назначить визит','جدولة زيارة')}</button></div><div className="table-scroll"><MobileTable><thead><tr><th>{t('Фильтр','الفلتر')}</th><th>{t('Установка / последняя замена','التركيب / آخر استبدال')}</th><th>{t('Следующая замена','الاستبدال القادم')}</th></tr></thead><tbody>{d.components.map((f,i)=><tr key={i}><td>{filterLabel(f,ar)}</td><td>{f.last}</td><td>{f.due}</td></tr>)}{d.periodic&&<tr><td>{t('Периодическое обслуживание','الصيانة الدورية')}</td><td>{d.periodic.last}</td><td>{d.periodic.due}</td></tr>}</tbody></MobileTable></div><DeviceHistory device={d} state={s} ar={ar} open={open}/></div>;
}
