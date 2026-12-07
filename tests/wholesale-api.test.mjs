import test from 'node:test';
import assert from 'node:assert/strict';
const base=process.env.SAFA_TEST_URL||'http://127.0.0.1:5173';
if(!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(base))throw Error('Local testing only');
test('Wholesale delivery survives reload and repeated request does not duplicate invoice, credit or stock',async()=>{
 const login=await fetch(base+'/signin-with-chatgpt?return_to=/',{redirect:'manual'}),cookie=login.headers.getSetCookie().map(s=>s.split(';')[0]).join('; '),url=base+'/api/workspace?mode=demo';
 let current=await (await fetch(url,{headers:{cookie}})).json();
 const post=async(action,requestId=crypto.randomUUID(),revision=current.revision)=>{const r=await fetch(url,{method:'POST',headers:{cookie,origin:base,'Content-Type':'application/json'},body:JSON.stringify({action,requestId,revision})});assert.equal(r.status,200,await r.clone().text());current=await r.json();return current};
 await post({type:'wholesaleAccount',name:'LOCAL WHOLESALE '+crypto.randomUUID().slice(0,6),phone:'0500000997',kind:'person'});const accountId=current.state.wholesaleAccounts[0].id;
 await post({type:'product',name:'Local test part',ar:'Local test part',sku:'TEST-'+crypto.randomUUID().slice(0,8),category:'part',cost:100,retail:200,wholesale:150,bulk:120,minimum:1,qty:30});const productId=current.state.products[0].id;
 await post({type:'wholesaleDeposit',accountId,amount:400000});await post({type:'wholesaleOrder',accountId,lines:[{productId,qty:20}]});const orderId=current.state.wholesaleOrders[0].id,revision=current.revision,requestId=crypto.randomUUID(),action={type:'wholesaleDelivery',orderId,warehouse:'main',lines:[{productId,qty:5}],paid:0,useCredit:true};
 await post(action,requestId,revision);const after=structuredClone(current);await post(action,requestId,revision);assert.deepEqual(current,after);
 const reloaded=await (await fetch(url,{headers:{cookie}})).json();assert.equal(reloaded.state.products.find(p=>p.id===productId).stock.main,25);assert.equal(reloaded.state.invoices.filter(i=>i.orderId===orderId).length,1);assert.equal(reloaded.state.wholesaleOrders.find(o=>o.id===orderId).lines[0].qty,20);assert.equal(reloaded.state.wholesaleCredits.filter(c=>c.accountId===accountId).length,2);
});
