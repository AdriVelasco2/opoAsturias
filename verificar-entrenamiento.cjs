// Ejecutar con node verificar-entrenamiento.cjs. No accede al progreso personal.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const context=vm.createContext({window:{},assert});
function load(file) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,file),'utf8'),context,{filename:file});
}
for(const file of ['programa','preguntas','ampliacion','repaso','tai/datos','tai','escritorio','entrenamiento']) load(file+'.js');
vm.runInContext(`
const state={history:[]}, program=window.program, bank=window.bank;
const byQuestion=Object.fromEntries([...legacyBank,...taiPool].map(q=>[q.id,q]));
const topics=['III-5','G-3'];
const sample=filterQuestions({ids:topics,part:'theory'});
for(const n of [1,17,20,50,sample.length+1,'Todas']) {
  for(const balance of [true,false]) {
    const picked=drawQuestions(sample,n,balance);
    assert.equal(picked.length,n==='Todas'?sample.length:Math.min(sample.length,n));
    assert.equal(new Set(picked.map(x=>x.q.id)).size,picked.length);
    assert(picked.every(x=>topics.includes(x.q.topic)));
    if(balance && n<=50) {
      const first=picked.filter(x=>x.q.topic===topics[0]).length;
      assert(Math.abs(first-(n-first))<=1);
    }
  }
}
assert(!isAmount(0) && !isAmount(-2) && !isAmount(2.2) && !isAmount(NaN));
assert(isAmount('Todas') && isAmount(20));
assert.equal(filterQuestions({ids:[]}).length,0);
for(const id of topicIds()) {
  const full=filterQuestions({ids:[id],part:''});
  assert.equal(full.length,bank.filter(q=>q.topic===id).length);
}
const taiCases=filterQuestions({ids:topicIds(),source:'tai',part:'case',exam:'li'});
assert(taiCases.length>0);
assert(taiCases.every(x=>x.ref.section.startsWith('li-') && tai.sections[x.ref.section].context && examFor(x.ref).status==='definitiva'));
const historical=taiPool.find(q=>examFor(q.tai).status!=='definitiva');
const [a,b,c]=sample.map(x=>x.q.id);
function at(days) {
  const d=new Date();
  d.setHours(12,0,0,0);
  d.setDate(d.getDate()-days);
  return d.getTime();
}
state.history=[
  {date:at(2),items:[{id:a,selected:0},{id:b,selected:2,marked:true},{id:c,selected:null},{id:historical.id,selected:1}]},
  {date:at(3),items:[{id:a,selected:0},{id:b,selected:0},{id:c,selected:0,reserve:true}]}
];
function hits(history) {
  return filterQuestions({ids:topicIds(),part:'',history},reviewSchedule()).map(x=>x.q.id);
}
assert.equal(reviewSchedule().latest.get(a).next,dayNumber(at(0))+1);
assert.deepEqual(hits('due').sort(),[historical.id,b].sort());
assert.deepEqual(hits('wrong').sort(),[historical.id,b].sort());
assert.deepEqual(hits('marked'),[b]);
assert(hits('pending').includes(c) && !hits('pending').includes(a));
state.history.unshift({date:at(0),items:[{id:b,selected:0}]});
assert.deepEqual(hits('marked'),[]);
assert(!hits('due').includes(b));
assert.equal(reviewSchedule().latest.get(b).next,dayNumber(at(0))+1);
`,context);
console.log('Selección, reparto, filtros TAI, dudas y calendario de repaso correctos.');
