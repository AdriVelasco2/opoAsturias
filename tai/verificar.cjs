// Ejecutar con node tai/verificar.cjs. No necesita red ni dependencias.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = vm.createContext({window:{}});
function load(file) {
  vm.runInContext(fs.readFileSync(path.resolve(__dirname,file),'utf8'),context,{filename:file});
}
for(const file of ['programa','preguntas','fuentes','ampliacion','repaso','revision']) load('../'+file+'.js');
load('datos.js');
const {program,taiData:data,bank:legacy}=context.window;
const topics=new Set(program.map(t=>t.id));
const rows=[...data.questions,...data.archive];
const notes=JSON.parse(fs.readFileSync(path.join(__dirname,'../edicion/refuerzo-tai.json'),'utf8')).temas;
const coverage=new Map();
for (const [topic,sections] of Object.entries(notes)) {
  for (const section of sections) {
    for (const note of section.notas) {
      assert(note.texto.trim(),note.ids.join(', '));
      for (const id of note.ids) {
        assert(!coverage.has(id),id);
        coverage.set(id,topic);
      }
    }
  }
}
const ids=new Set(legacy.map(q=>q.id)), refs=new Set();
for (const q of rows) {
  assert(topics.has(q.topic),q.id);
  assert.equal(coverage.get(q.id),q.topic,q.id);
  assert(Number.isInteger(context.window.studyReview.pages[q.id]),q.id);
  assert(!ids.has(q.id),q.id);
  ids.add(q.id);
  assert(/^[ABCD]$/.test(q.answer),q.id);
  for (const r of [q,...q.also||[]]) {
    const sec=data.sections[r.section];
    const exam=data.exams[sec.exam];
    const ref=[r.section,!!r.reserve,r.number].join('/');
    assert(!refs.has(ref),ref);
    refs.add(ref);
    assert.equal(new URL(sec.url).protocol,'https:');
    if(exam.credit!=='ForjaTIC') assert.equal(new URL(sec.key).protocol,'https:');
    assert(Number.isInteger(r.number) && r.number>0);
  }
  if (q.page) assert(q.page>=1 && Number.isInteger(q.page));
}
assert.equal(coverage.size,rows.length);
for(const [id,replacement] of Object.entries(data.replaced)) {
  const prior=legacy.find(q=>q.id===id);
  assert(prior && prior.topic===rows.find(q=>q.id===replacement)?.topic,id);
}
assert(!refs.has('li-2025-p1/false/20'));
assert(!refs.has('li-2025-p2-s1/true/2'));
assert(!refs.has('pi-2025-p2-s1/true/1'));
for (const sec of Object.values(data.sections)) {
  for (const [,file] of sec.context.matchAll(/\(figuras\/([\w-]+\.png)\)/g)) {
    assert(fs.existsSync(path.join(__dirname,'figuras',file)),file);
  }
}
function checkPool() {
  const local=vm.createContext({window:{taiData:data,bank:legacy}});
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../tai.js'),'utf8'),local);
  const pool=vm.runInContext('taiPool',local);
  for(const q of pool) {
    assert(q.prompt.trim() && q.explanation.trim(),q.id);
    assert.equal(q.options.length,4);
    assert.equal(new Set(q.options.map(x=>x.trim())).size,4,q.id);
    assert.equal(q.order.indexOf(0),'ABCD'.indexOf(q.tai.answer),q.id);
    q.order.forEach((v,i)=>assert.equal(q.options[v],q.tai.options[i],q.id));
    if(q.tai.notes) assert(!q.tai.notes[q.order.indexOf(0)],q.id);
  }
  const bank=local.window.bank;
  assert.equal(bank.length,new Set(bank.map(q=>q.id)).size);
  assert(bank.every(q=> !q.tai || data.exams[data.sections[q.tai.section].exam].status==='definitiva'));
  for(const topic of topics) assert(bank.filter(q=>q.topic===topic).length>=50,topic);
  console.log(pool.length+' preguntas TAI cargadas y '+bank.length+' en los tests ordinarios.');
}
checkPool();
if(fs.existsSync(path.join(__dirname,'privado.js'))) {
  load('privado.js');
  const archive=context.window.archivoTAI;
  const byId=new Map(archive.questions.map(q=>[q.id,q]));
  for(const row of data.archive) {
    const q=byId.get(row.id);
    assert(q && q.answer===row.answer && q.topic===row.topic && q.section===row.section,row.id);
  }
  data.questions.push(...archive.questions);
  checkPool();
}
console.log(rows.length+' preguntas únicas y '+refs.size+' referencias de procedencia.');
