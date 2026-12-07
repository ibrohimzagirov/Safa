'use client';
import React from 'react';
import {Search,X} from 'lucide-react';
export default function CustomerSearch({ar,value,onChange}:{ar:boolean;value:string;onChange:(value:string)=>void}){const label=ar?'البحث باسم العميل أو رقم الجوال':'Поиск по имени или телефону';return <div className="panel customer-search"><Search size={18} aria-hidden="true"/><input type="search" aria-label={label} placeholder={label} value={value} onChange={e=>onChange(e.target.value)}/>{value&&<button className="icon-button" aria-label={ar?'مسح البحث':'Очистить поиск'} onClick={()=>onChange('')}><X size={17}/></button>}</div>}
