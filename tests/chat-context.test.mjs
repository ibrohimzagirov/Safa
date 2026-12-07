import test from 'node:test';import assert from 'node:assert/strict';
import {emptyState} from '../lib/model.ts';import {chatContext,chatDraftKey} from '../lib/chat-context.ts';
test('Conversation cards isolate houses of one customer and prefer scheduled work',()=>{
 const s=emptyState();s.customers=['a','b'].map(id=>({id,name:'Same customer',contactId:'contact',phone:'0500000000',homeName:id,district:'Test',address:id,type:'retail',discount:0}));
 s.visits=[{id:'done',customerId:'a',date:'2026-11-01',time:'',status:'completed'},{id:'future',customerId:'a',date:'2026-12-03',time:'',status:'scheduled'},{id:'cancelled',customerId:'a',date:'2026-12-01',time:'',status:'cancelled'},{id:'other',customerId:'b',date:'2026-12-02',time:'',status:'scheduled'}];
 s.invoices=[{id:'ia',customerId:'a',number:'SF-0001',date:'2026-12-01'},{id:'ib',customerId:'b',number:'SF-0002',date:'2026-12-02'}];
 assert.equal(chatContext(s,'a').visit.id,'future');assert.equal(chatContext(s,'a').invoice.id,'ia');assert.equal(chatContext(s,'b').invoice.id,'ib');assert.equal(chatContext(s,'missing').invoice,undefined);
 assert.notEqual(chatDraftKey('live','contact','a'),chatDraftKey('live','contact','b'));assert.notEqual(chatDraftKey('live','contact','a'),chatDraftKey('demo','contact','a'));
});
