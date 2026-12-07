import type {State, Device, FilterType} from './model';
// Business replacement groups. The primary three cartridges are one sold kit.
export const replacementTypes:FilterType[] = [
 {id:'primary', name:'الفلاتر الأولية', ar:'الفلاتر الأولية', months:3},
 {id:'boost', name:'البوستات', ar:'البوستات', months:12},
 {id:'membrane', name:'الممبرين', ar:'الممبرين', months:24},
];
export const serviceOptions = [
 {...replacementTypes[0],groupId:'primary'},
 {...replacementTypes[1],groupId:'boost'},
 {id:'nano',name:'البوستات — نانو',ar:'البوستات — نانو',months:12,groupId:'boost'},
 {id:'carbon',name:'البوستات — كربون',ar:'البوستات — كربون',months:12,groupId:'boost'},
 {id:'mineral',name:'البوستات — معادن',ar:'البوستات — معادن',months:12,groupId:'boost'},
 {id:'alkaline',name:'البوستات — قلوي',ar:'البوستات — قلوي',months:12,groupId:'boost'},
 {...replacementTypes[2],groupId:'membrane'},
];
export type WorkService={id:string;name:string;category:'repair'|'reinstall'|'filter';price:number;months?:number;productId?:string};
export type ServiceCatalogEntry={id:string;productId:string};
export function serviceCatalog(s:State){return [...serviceOptions.map(type=>{
 const configured=s.settings.serviceCatalog?.find(row=>row.id===type.id);
 const product=s.products.find(p=>p.id===configured?.productId);
 return {...type,product};
}),...(s.settings.workServices??[]).filter(w=>w.category==='filter').map(w=>({id:'custom:'+w.id,groupId:'custom:'+w.id,name:w.name,ar:w.name,months:w.months!,product:s.products.find(p=>p.id===w.productId)}))]}
// Replacement-group membership of a saved component (current group ids, older 7-filter ids, or Arabic names).
export function componentGroup(c:{typeId?:string;name:string}){
 const id=c.typeId??'';
 if(['primary','pp','gac','cto'].includes(id)||c.name.includes('الفلاتر الأولية'))return 'primary';
 if(['boost','nano','post','mineral','alkaline','carbon'].includes(id)||c.name.includes('البوستات'))return 'boost';
 if(['membrane','ro'].includes(id)||c.name.includes('الممبرين'))return 'membrane';
 return '';
}
export function replacementIndexes(device:Device,typeId:string){
 const legacy:Record<string,string[]>={primary:['pp','gac','cto'],boost:['post','mineral','alkaline'],membrane:['ro']};
 return device.components.flatMap((f,i)=>f.typeId===typeId||legacy[typeId]?.includes(f.typeId??'')?[i]:[]);
}
export function serviceQuote(s:State,customerId:string,ids:string[],parts:{productId:string;qty:number}[]=[],workIds:string[]=[],override?:number){
 const discount=override??s.customers.find(c=>c.id===customerId)?.serviceDiscount??0;
 const catalog=serviceCatalog(s);
 const lines=[...catalog.filter(r=>ids.includes(r.id)&&r.product).map(r=>({product:r.product!,qty:1,name:r.ar,nonStock:false})),...parts.flatMap(p=>{const product=s.products.find(x=>x.id===p.productId);return product?[{product,qty:p.qty,name:product.ar,nonStock:false}]:[]})];
 for(const work of s.settings.workServices??[])if(work.category!=='filter'&&workIds.includes(work.id))lines.push({product:{id:'work:'+work.id,name:work.name,ar:work.name,retail:work.price,cost:0,stock:{},sku:'',category:'service',wholesale:0,bulk:0,minimum:0},qty:1,name:work.name,nonStock:true});
 const gross=lines.reduce((sum,l)=>sum+l.product.retail*l.qty,0);
 const net=lines.reduce((sum,l)=>sum+Math.round(l.product.retail*(100-discount)/100)*l.qty,0);
 const tax=Math.round(net*s.settings.tax/10000);
 return {discount,gross,discountAmount:gross-net,net,tax,total:net+tax,lines};
}
