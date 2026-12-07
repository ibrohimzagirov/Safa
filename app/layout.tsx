import type { Metadata, Viewport } from 'next';
import './globals.css';
import './mobile.css';
import MobileRuntime from './mobile-runtime';
export const viewport:Viewport={width:'device-width',initialScale:1,viewportFit:'cover',themeColor:'#007d79'};
export const metadata:Metadata={title:'Safa — إدارة فلاتر المياه',description:'مساحة عمل لإدارة عملاء فلاتر المياه والمبيعات والمخزون والصيانة',manifest:'/manifest.webmanifest',appleWebApp:{capable:true,title:'Safa',statusBarStyle:'default'},icons:{icon:'/favicon.svg',apple:'/favicon.svg'}};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="ar" dir="rtl" suppressHydrationWarning><body><MobileRuntime/>{children}</body></html>}
