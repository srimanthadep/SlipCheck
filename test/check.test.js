const {test} = require('node:test');
const assert = require('node:assert/strict');
const {money,compare,format,report} = require('../check');
const row = ['Pencil', 2, '1.25', 2, '1.25'];
const doc = [0,0,'2.50'];
test('decimal paise',()=>assert.equal(money('0.09')+money('0.1'),19));
test('Indian grouping and sign',()=>assert.equal(format(-12345678),'−₹1,23,456.78'));
test('identical pairs',()=>assert.deepEqual(compare([row],doc,doc).changes,[]));
test('missing item',()=>assert.equal(compare([['A',1,5,0,5]],[0,0,5],[0,0,0]).changes[0][1],-500));
test('offsetting changes remain visible',()=>assert.equal(compare([['A',1,10,2,5]],[0,0,10],[0,0,10]).changes.length,1));
test('printed totals independently checked',()=>assert.equal(compare([row],[0,0,3],[0,0,3]).changes.length,2));
test('discount lowers the receipt',()=>assert.equal(compare([row],doc,[0,1,1.5]).diff,-100));
test('tax increases the receipt',()=>assert.equal(compare([row],doc,[1,0,3.5]).changes[0][1],100));
test('reject invalid amounts',()=>{ for(const x of ['','1e4','0x10',-1,'0.001',Infinity,10000000]) assert.throws(()=>money(x)); });
test('reject invalid quantities',()=>{ for(const x of ['','1.1',-1,10000]) assert.throws(()=>compare([['A',x,1,1,1]],doc,doc)); });
test('reject empty comparisons',()=>assert.throws(()=>compare([],doc,doc)));
test('reject excessive discounts',()=>assert.throws(()=>compare([row],[0,3,0],doc)));
test('report includes discrepancy and net',()=>assert.match(report(compare([row],doc,[0,0,3])),/Receipt total discrepancy.*\nNet difference  \+₹0.50/));
test('changes reconcile across 500 deterministic cases',()=>{
  for(let i=1;i<=500;i++){
    const r=compare([['A',i,1,i%7,'0.29']],[3,i%2,i+1],[2,i%3,i%5]);
    assert.equal(r.changes.reduce((s,c)=>s+c[1],0),r.diff);
  }
});
