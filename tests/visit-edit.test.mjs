import test from 'node:test';
import assert from 'node:assert/strict';
import {seed,applyAction,monthsAfter,today} from '../lib/model.ts';

// Days in the past that never fall on Friday (technicians' day off).
const past=(days)=>{let d=new Date(Date.parse(today()+'T12:00:00Z')-days*86400000);while(d.getUTCDay()===5)d=new Date(d.getTime()-86400000);return d.toISOString().slice(0,10)};
function completed(){
 let s=seed();const v=s.visits.find(x=>x.deviceId);const d=s.devices.find(x=>x.id===v.deviceId);
 for(const c of d.components)c.last=d.installed;
 s=applyAction(s,{type:'completeVisit',id:v.id,bill:false,componentIndexes:[0],performedDate:past(10),note:'old'});
 return {s,v,d};
}

test('Completed visit: date, notes and filters can be edited, device schedule follows',()=>{
 const {s,v}=completed();const d0=s.devices.find(x=>x.id===v.deviceId);
 assert.equal(d0.components[0].last,past(10));
 const n=applyAction(s,{type:'visitEdit',id:v.id,date:past(13),note:'  new note ',nextWork:'check pump',componentIndexes:[1]});
 const nv=n.visits.find(x=>x.id===v.id),d=n.devices.find(x=>x.id===v.deviceId),h=n.maintenance.find(x=>x.visitId===v.id);
 assert.equal(nv.completedDate,past(13));assert.equal(nv.note,'new note');assert.equal(nv.nextWork,'check pump');
 assert.deepEqual(h.components.map(c=>c.index),[1]);assert.equal(h.date,past(13));
 // filter 0 is put back to what it was before this visit
 assert.equal(d.components[0].due,s.maintenance.find(x=>x.visitId===v.id).components[0].previousDue);
 assert.equal(d.components[1].last,past(13));assert.equal(d.components[1].due,monthsAfter(past(13),d.components[1].months));
});

test('Removing all filters deletes the maintenance record; future dates are refused',()=>{
 const {s,v}=completed();
 const n=applyAction(s,{type:'visitEdit',id:v.id,date:past(10),componentIndexes:[]});
 assert.equal(n.maintenance.some(x=>x.visitId===v.id),false);
 assert.throws(()=>applyAction(s,{type:'visitEdit',id:v.id,date:'2999-01-01'}),/date/);
 assert.throws(()=>applyAction(s,{type:'visitEdit',id:v.id,date:past(10),componentIndexes:[99]}),/number/);
});

test('Scheduled visit: date, time, type and technician can be changed',()=>{
 const s=seed();const v=s.visits.find(x=>x.status==='scheduled');
 let day=new Date(Date.parse(today()+'T12:00:00Z')+3*86400000);while(day.getUTCDay()===5)day=new Date(day.getTime()+86400000);
 const iso=day.toISOString().slice(0,10),tech=s.settings.techs.find(t=>t!==v.tech)??v.tech;
 const n=applyAction(s,{type:'visitEdit',id:v.id,date:iso,time:'09:30',kind:'repair',tech,note:'call first'});
 const nv=n.visits.find(x=>x.id===v.id);
 assert.equal(nv.date,iso);assert.equal(nv.time,'09:30');assert.equal(nv.type,'repair');assert.equal(nv.tech,tech);assert.equal(nv.note,'call first');
 assert.throws(()=>applyAction(s,{type:'visitEdit',id:v.id,date:iso,time:'99:00'}),/date/);
});
