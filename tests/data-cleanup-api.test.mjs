import test from 'node:test';import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';
import {emptyState,seed} from '../lib/model.ts';import {retainedForms} from '../lib/data-cleanup.ts';
const base=process.env.SAFA_TEST_URL||'http://127.0.0.1:5173';if(!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(base))throw Error('Local only');
test('Owner cleanup is authenticated, revision guarded, backed up, idempotent and reversible',{skip:!process.env.SAFA_TEST_DB},async()=>{
 const path=process.env.SAFA_TEST_DB;if(!path.includes('/.wrangler/state/'))throw Error('Local DB only');const db=new DatabaseSync(path),owner='local_seedy';
 const original=db.prepare('SELECT * FROM workspaces WHERE owner=?').all(owner);
 const s=emptyState();s.customers=retainedForms.map(([id,phone])=>({id,name:'Local cleanup '+id,phone,district:'Test',address:'Test',type:'retail',discount:0}));s.inbox=[{id:'original',customerId:'2442',body:'Original history'}];
 const insert=db.prepare('INSERT INTO workspaces(owner,mode,revision,payload,updated) VALUES(?,?,?,?,?)');
 const login=await fetch(base+'/signin-with-chatgpt?return_to=/',{redirect:'manual'}),cookie=login.headers.getSetCookie().map(s=>s.split(';')[0]).join('; ');
 const get=async()=>{const r=await fetch(base+'/api/data-cleanup',{headers:{cookie}});assert.equal(r.status,200);return r.json()};
 const post=(action,liveRevision,demoRevision,origin=base)=>fetch(base+'/api/data-cleanup',{method:'POST',headers:{cookie,origin,'Content-Type':'application/json'},body:JSON.stringify({action,liveRevision,demoRevision})});
 try{
 db.prepare('DELETE FROM workspaces WHERE owner=?').run(owner);insert.run(owner,'live',7,JSON.stringify(s),'test');insert.run(owner,'demo',9,JSON.stringify(seed()),'test');
 assert.equal((await fetch(base+'/api/data-cleanup')).status,401);assert.equal((await post('clean',7,9,'https://foreign.invalid')).status,403);
 const ready=await get();assert.equal(ready.ready,true);assert.equal(ready.live.customers,13);
 assert.equal((await post('clean',6,9)).status,409);assert.equal((await get()).live.customers,13);
 let response=await post('clean',7,9);assert.equal(response.status,200,await response.clone().text());let result=await response.json();assert.equal(result.live.customers,14);assert.equal(result.demo.customers,0);assert.equal(result.live.inbox,1);assert.equal(result.canRestore,true);
 response=await post('clean',7,9);assert.equal(response.status,200);assert.equal((await response.json()).liveRevision,8);
 const backup=await(await fetch(base+'/api/data-cleanup?download=1',{headers:{cookie}})).json();assert.deepEqual(backup.live,s);assert.equal(backup.demo.customers.length,6);
 response=await post('restore',8,10);assert.equal(response.status,200,await response.clone().text());result=await response.json();assert.equal(result.status,'restored');assert.equal(result.live.customers,13);assert.equal(result.demo.customers,6);
 assert.deepEqual(JSON.parse(db.prepare("SELECT payload FROM workspaces WHERE owner=? AND mode='live'").get(owner).payload),s);
 }finally{db.prepare('DELETE FROM workspaces WHERE owner=?').run(owner);for(const row of original)insert.run(row.owner,row.mode,row.revision,row.payload,row.updated);db.close()}
});
