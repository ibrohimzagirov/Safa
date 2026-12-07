import {today,type Invoice} from './model.ts';
export function exampleInvoice():Invoice {
 return {id:'example',number:'DEMO-0001',customerId:'example',customerName:'عميل تجريبي',homeName:'المنزل التجريبي',date:today(),channel:'service',warehouse:'',lines:[
 {productId:'kit',name:'Комплект из трёх фильтров',ar:'طقم ثلاث شمعات',qty:1,price:10000,cost:0},
 {productId:'post',name:'Постфильтр',ar:'بوست كربون',qty:1,price:10000,cost:0},
 {productId:'membrane',name:'Мембрана',ar:'ممبرين',qty:1,price:25000,cost:0}],service:0,net:45000,tax:0,total:45000,paid:0,rate:0,
 serviceDescription:'تغيير طقم ثلاث شمعات والبوست والممبرين — مثال فقط',
 receipt:{shopName:'Safa — نموذج تجريبي',taxNumber:'يُضاف من إعدادات المحل',commercialRegistration:'يُضاف من إعدادات المحل',nationalAddress:'يُضاف من إعدادات المحل',phone:'غير محدد — نموذج تجريبي',address:'المدينة المنورة — عنوان تجريبي',tech:'فني تجريبي',paidAtIssue:0,next:[]}};
}
