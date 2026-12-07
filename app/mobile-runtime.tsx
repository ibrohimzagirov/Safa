'use client';
import {useEffect} from 'react';
// visualViewport includes the space left above the on-screen keyboard in Safari.
export default function MobileRuntime(){
 useEffect(()=>{
  const viewport=window.visualViewport;
  const update=()=>{document.documentElement.style.setProperty('--visible-height',`${viewport?.height??window.innerHeight}px`);document.documentElement.classList.toggle('keyboard-visible',window.innerHeight-(viewport?.height??window.innerHeight)>150)};
  update();viewport?.addEventListener('resize',update);window.addEventListener('resize',update);
  return()=>{viewport?.removeEventListener('resize',update);window.removeEventListener('resize',update)};
 },[]);
 return null;
}
