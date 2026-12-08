import test,{mock} from 'node:test';
import assert from 'node:assert/strict';
import {emptyState,applyAction,homeDeviceLabel,homeDevices} from '../lib/model.ts';
import {deviceTypes,maxHomeDevices} from '../lib/device-types.ts';
mock.timers.enable({apis:['Date'],now:new Date('2026-12-03T09:00:00Z')});
function fixture(){const s=emptyState();s.settings.techs=['منهاج'];s.settings.warehouses=['main'];s.customers=[{id:'c',name:'C',phone:'0500000001',district:'D',address:'H',type:'retail',discount:0}];return s}
const nd=(i)=>({model:deviceTypes[i],installed:'2026-01-01',installationSource:'company'});
const upd={type:'customerUpdate',id:'c',name:'C',phone:'0500000001',district:'D',address:'H',deviceModels:{}};
test('One home can hold up to five devices of different models, added together or one by one',()=>{
 let s=applyAction(fixture(),{...upd,newDevices:[nd(2),nd(0)]});
 assert.deepEqual(homeDevices(s,'c').map(d=>d.model),[deviceTypes[2],deviceTypes[0]]);
 s=applyAction(s,{...upd,newDevices:[nd(1)]});
 assert.equal(s.devices.length,3);
 assert.equal(homeDeviceLabel(s,homeDevices(s,'c')[2],false),'Аппарат 3 · '+deviceTypes[1]);
 s=applyAction(s,{type:'device',customerId:'c',model:deviceTypes[2],serial:'S1',installed:'2026-01-01',warranty:'2027-01-01',installationSource:'company',components:[{name:'Kit',months:3}]});
 s=applyAction(s,{...upd,newDevice:nd(3)});
 assert.equal(s.devices.length,maxHomeDevices);
 const before=JSON.stringify(s);
 assert.throws(()=>applyAction(s,{...upd,newDevices:[nd(0)]}),/deviceLimit/);
 assert.throws(()=>applyAction(s,{type:'device',customerId:'c',model:'X',serial:'S2',installed:'2026-01-01',warranty:'2027-01-01',components:[]}),/deviceLimit/);
 assert.equal(JSON.stringify(s),before);
 assert.throws(()=>applyAction(fixture(),{...upd,newDevices:[nd(0),nd(0),nd(0),nd(0),nd(0),nd(0)]}),/deviceLimit/);
});
test('Each device of a home can be serviced on the same day, but each device only once',()=>{
 let s=applyAction(fixture(),{...upd,newDevices:[nd(2),nd(0)]});
 const [a,b]=homeDevices(s,'c'),visit=(deviceId)=>({type:'visit',customerId:'c',deviceId,date:'2026-12-05',time:'',tech:'منهاج',kind:'replacement',note:''});
 s=applyAction(s,visit(a.id));s=applyAction(s,visit(b.id));
 assert.equal(s.visits.length,2);
 assert.throws(()=>applyAction(s,visit(a.id)),/sameDay/);
 assert.throws(()=>applyAction(s,visit('')),/sameDay/);
});
