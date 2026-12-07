'use client';
import {useEffect,useRef,useState} from 'react';

// Restore only navigation preferences. Forms and access rights are never stored here.
export function useNavigationState(key:string,initial:string,allowed?:readonly string[]){
 const storageKey='safa-navigation-v1:'+key;
 const [value,setValue]=useState(initial),[restoredKey,setRestoredKey]=useState('');
 const defaults=useRef({initial,allowed});defaults.current={initial,allowed};
 useEffect(()=>{
  let saved:string|null=null;
  try{saved=sessionStorage.getItem(storageKey)}catch{}
  if(saved===null)try{saved=localStorage.getItem(storageKey)}catch{}
  const {initial,allowed}=defaults.current;
  setValue(saved!==null&&saved.length<=200&&(!allowed||allowed.includes(saved))?saved:initial);
  setRestoredKey(storageKey);
 },[storageKey]);
 useEffect(()=>{
  if(restoredKey!==storageKey)return;
  try{sessionStorage.setItem(storageKey,value)}catch{}
  try{localStorage.setItem(storageKey,value)}catch{}
 },[storageKey,restoredKey,value]);
 return [value,setValue] as const;
}
