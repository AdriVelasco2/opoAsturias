const program = window.program;
const bank = window.bank;
const byQuestion = Object.fromEntries([...legacyBank,...taiPool].map(q => [q.id,q]));
const byTopic = Object.fromEntries(program.map(t => [t.id,t]));
const main = document.querySelector('main');
const nav = document.querySelector('#nav');
const storageKey = 'opoasturias.study.v1';
let storageFailed = false;
function readState() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
    return {history:[], active:null, ...saved};
  } catch {
    storageFailed = true;
    return {history:[], active:null};
  }
}
const state = readState();
function persist(sync=true) {
  try { localStorage.setItem(storageKey,JSON.stringify(state)); }
  catch { storageFailed = true; }
  if(sync) cloud.queue();
}
const navigation = [
 ['inicio','Inicio','Mi espacio'],['temario','Temario'],['tests','Tests y simulacros'],
 ['practico','Supuestos prácticos'],['progreso','Progreso','Seguimiento'],['estadisticas','Estadísticas'],['repaso','Repaso de fallos'],
 ['metodos','Métodos de estudio','Recursos']
];
const href = (path,label,kind='button') => '<a class="'+kind+'" href="#'+path+'">'+escapeHtml(label)+'</a>';
const escapeHtml = value => String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const fmt = new Intl.NumberFormat('es-ES',{maximumFractionDigits:2});
const dateFmt = new Intl.DateTimeFormat('es-ES',{dateStyle:'short',timeStyle:'short'});
const count = topic => bank.filter(q => q.topic === topic).length;
const header = (eyebrow,title,description) => '<div class="page-head"><p class="eyebrow">'+eyebrow+'</p><h1>'+title+'</h1><p>'+description+'</p></div>';
const bullets = points => '<ul class="points">'+points.map(x=>'<li>'+escapeHtml(x)+'</li>').join('')+'</ul>';
const empty = text => '<div class="empty">'+escapeHtml(text)+'</div>';
function stats() {
  const topics = {}, misses = {};
  let correct=0, answered=0;
  for (const attempt of state.history) {
    for (const item of attempt.items.filter(x=>!x.reserve)) {
      const q = byQuestion[item.id];
      if (!q) continue;
      const topic = topics[q.topic] ??= {right:0,wrong:0,blank:0};
      if (item.selected === null) { topic.blank++; continue; }
      answered++;
      if (item.selected === 0) { topic.right++; correct++; continue; }
      topic.wrong++;
      const concept = q.reviewConcept || q.concept;
      const key = q.topic+'|'+concept;
      const miss = misses[key] ??= {topic:q.topic, concept, count:0, attempts:new Set(), ids:new Set()};
      miss.count++;
      miss.attempts.add(attempt.id);
      miss.ids.add(q.id);
    }
  }
  return {topics,correct,answered,misses:Object.values(misses).sort((a,b)=>b.attempts.size-a.attempts.size || b.count-a.count || a.concept.localeCompare(b.concept,'es'))};
}
const metric = (label,value,detail) => '<section class="card metric"><p>'+label+'</p><strong>'+value+'</strong><small>'+detail+'</small></section>';
const normalize = value => value.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
function topicList(filter='') {
  const s=stats();
  const filtered=program.filter(t=>normalize([t.id,t.title,...t.points,t.label].join(' ')).includes(normalize(filter.trim())));
  if (!filtered.length) return empty('No hay temas que coincidan con la búsqueda.');
  return [...new Set(filtered.map(t=>t.block))].map(block=>{
    const topics=filtered.filter(t=>t.block===block);
    return '<section class="topic-group"><h2>'+(block==='General' ? 'Parte general' : 'Bloque '+block+' · '+topics[0].label)+'</h2><div class="card rows">'+topics.map(t=>'<a class="row" href="#tema/'+t.id+'"><span class="code">'+t.id+'</span><strong>'+escapeHtml(t.title)+'</strong><span class="muted count">'+count(t.id)+' preguntas'+(topicStatus(t.id).studied?' · ✓ Estudiado':'')+(topicStatus(t.id).level?' · Nivel '+topicStatus(t.id).level+'/5':'')+(s.topics[t.id]?.right+s.topics[t.id]?.wrong?' · Practicado':'')+'</span><span class="arrow" aria-hidden="true">→</span></a>').join('')+'</div></section>';
  }).join('');
}
function pdfExercisePage(id) {
  const rows=window.studyReview.contents[id]||[];
  const hit=rows.find(([label])=>/Entrenamiento|Supuesto|Ejercicios/i.test(label));
  return hit?hit[1]:null;
}
function exerciseList() {
  const store=window.topicExercises||{};
  return [...new Set(program.map(t=>t.block))].map(block=>{
    const topics=program.filter(t=>t.block===block);
    const items=topics.map(t=>{
      const ex=store[t.id];
      if (ex) return '<a class="row" href="#ejercicios/'+t.id+'"><span class="code">'+t.id+'</span><strong>'+escapeHtml(t.title)+'</strong><span class="muted count">'+ex.items.length+' ejercicios con solución</span><span class="arrow" aria-hidden="true">→</span></a>';
      const pg=pdfExercisePage(t.id);
      const hrefPdf=escapeHtml(t.pdf)+(pg?'#page='+pg:'');
      const note=pg?'En el PDF del tema (pág. '+pg+')':'En el PDF del tema';
      return '<a class="row exercise-row-pdf" href="'+hrefPdf+'" target="_blank" rel="noopener"><span class="code">'+t.id+'</span><strong>'+escapeHtml(t.title)+'</strong><span class="muted count">'+note+'</span><span class="arrow" aria-hidden="true">↗</span></a>';
    }).join('');
    return '<section class="topic-group"><h2>'+(block==='General' ? 'Parte general' : 'Bloque '+block+' · '+topics[0].label)+'</h2><div class="card rows">'+items+'</div></section>';
  }).join('');
}
function syllabusTabs(active) {
  return '<div class="test-tabs" role="tablist" aria-label="Secciones de Temario">'+
    '<a href="#temario" '+(active!=='ejercicios'?'aria-current="page"':'')+'>Temas del programa (28)</a>'+
    '<a href="#temario/ejercicios" '+(active==='ejercicios'?'aria-current="page"':'')+'>Ejercicios prácticos</a></div>';
}
function syllabus(block) {
  const tabs=syllabusTabs(block);
  if (block==='ejercicios') {
    const store=window.topicExercises||{};
    const webTopics=Object.keys(store).length;
    const totalWeb=Object.values(store).reduce((n,v)=>n+v.items.length,0);
    return header('PRÁCTICA POR TEMA','Ejercicios prácticos',
      webTopics+' temas con '+totalWeb+' ejercicios graduados y solución paso a paso en la web; los 11 temas previos conservan sus ejercicios al final de su PDF.')+
      tabs+exerciseList();
  }
  const filter=groups.find(g=>g[0]===block)?.[1]||'';
  return header('PROGRAMA OFICIAL','Temario','Consulta los 10 temas generales y los 18 específicos del Anexo II.')+
    tabs+
    '<p><a href="output/pdf/Temario-Grupo-B.pdf" target="_blank" rel="noopener">Abrir el temario completo con índice ↗</a> · <a href="output/pdf/Temas-por-separado.zip" download>Descargar los 28 PDF en ZIP</a></p>'+
    '<label class="sr-only" for="topic-search">Buscar un tema</label><input id="topic-search" type="search" value="'+escapeHtml(filter)+'" placeholder="Buscar por tema, código o concepto…"><div id="topic-list">'+topicList(filter)+'</div>';
}
function formatExerciseInline(s) {
  const chunks=[];
  const re=/`([^`]+)`/g;
  let last=0, m;
  while ((m=re.exec(s))!==null) {
    chunks.push(escapeHtml(s.slice(last,m.index)).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>'));
    chunks.push('<code>'+escapeHtml(m[1])+'</code>');
    last=re.lastIndex;
  }
  chunks.push(escapeHtml(s.slice(last)).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>'));
  return chunks.join('').replace(/\n/g,'<br>');
}
function formatExerciseText(text) {
  const src=String(text||'');
  const out=[];
  const re=/```[\w-]*\n([\s\S]*?)```/g;
  let last=0, m;
  function pushProse(chunk) {
    for (const para of chunk.split(/\n\n+/)) {
      const trimmed=para.trim();
      if (trimmed) out.push('<p>'+formatExerciseInline(trimmed)+'</p>');
    }
  }
  while ((m=re.exec(src))!==null) {
    pushProse(src.slice(last,m.index));
    out.push('<pre class="tai-code"><code>'+escapeHtml(m[1].replace(/\n$/,''))+'</code></pre>');
    last=re.lastIndex;
  }
  pushProse(src.slice(last));
  return out.join('');
}
function exercisePage(id) {
  const t=byTopic[id];
  const ex=(window.topicExercises||{})[id];
  if (!t || !ex) return missing();
  const guideCard=ex.guide?.length
    ? '<section class="card panel exercise-guide"><h2>'+escapeHtml(ex.guideTitle||'Guía práctica')+'</h2><ul class="points">'+ex.guide.map(g=>'<li>'+formatExerciseInline(g)+'</li>').join('')+'</ul></section>'
    : '';
  const cards=ex.items.map((item,i)=>
    '<article class="card panel exercise-web" id="'+escapeHtml(item.id)+'">'+
      '<div class="exercise-head"><h2>'+(i+1)+'. '+escapeHtml(item.title)+'</h2><span class="chip">'+escapeHtml(item.level)+'</span></div>'+
      '<div class="exercise-prompt">'+formatExerciseText(item.prompt)+'</div>'+
      (item.options?.length?'<ul class="exercise-options">'+item.options.map(o=>'<li>'+formatExerciseInline(o)+'</li>').join('')+'</ul>':'')+
      '<details class="solution"><summary>Ver solución paso a paso</summary><div class="solution-body">'+formatExerciseText(item.solution)+'</div></details>'+
    '</article>'
  ).join('');
  return href('temario/ejercicios','← Ejercicios del temario','back')+
    header(t.id+' · '+escapeHtml(t.label),'Ejercicios de '+escapeHtml(t.title),
      ex.items.length+' ejercicios graduados con solución detallada paso a paso.')+
    '<div class="actions exercise-actions">'+
      href('tema/'+t.id,'Ver ficha del tema')+
      '<a class="button" href="'+escapeHtml(t.pdf)+'" target="_blank" rel="noopener">Abrir PDF del tema ↗</a>'+
      '<button class="button" type="button" data-toggle-solutions="show">Mostrar todas las soluciones</button>'+
    '</div>'+
    '<div class="stack">'+guideCard+cards+'</div>';
}
function studyLinks(id) {
  const links = window.studySources.filter(([topics]) => topics.split(' ').includes(id));
  return '<details class="space"><summary>Fuentes de estudio ('+links.length+')</summary>'+
    '<p>Según el Anexo II, se aplica la normativa vigente el día en que se publique en el BOPA la resolución que señale el comienzo de las pruebas.</p><ul class="points">' +
    links.map(([, title, url]) => '<li><a href="'+escapeHtml(url)+'" target="_blank" rel="noopener">'+escapeHtml(title)+' ↗</a></li>').join('') + '</ul></details>';
}
function topicPage(id) {
  const t=byTopic[id];
  if (!t) return missing();
  const page=t.block==='General'?14:t.block==='III'?16:15;
  return href('temario','← Temario','back')+header(t.id+' · '+escapeHtml(t.label),escapeHtml(t.title),'Programa de turno libre · Anexo II')+
    studyEditor(id)+'<div class="columns"><div class="stack"><section class="card panel"><h2>Puntos clave</h2>'+bullets(t.points)+'<a href="'+window.bopa+'#page='+page+'" target="_blank" rel="noopener">Consultar el programa oficial ↗</a>'+studyLinks(id)+'</section>'+topicHistory(id)+'</div><div class="stack"><section class="card panel"><h2>PDF del tema</h2>'+
    '<a href="'+escapeHtml(t.pdf)+'" download>Descargar PDF</a>'+
    '<p><strong>Edición del temario</strong> · <time datetime="'+window.studyReview.date+'">'+window.studyReview.date.split('-').reverse().join('/')+'</time></p>'+
    '<details><summary>Índice del PDF</summary><ol class="points">'+window.studyReview.contents[id].map(([label,n]) =>
      '<li><a target="_blank" rel="noopener" href="'+escapeHtml(t.pdf)+'#page='+n+'">'+escapeHtml(label)+' · pág. '+n+'</a></li>').join('')+'</ol></details>'+
    '<p>'+escapeHtml(window.studyReview.scope[id])+'</p><p class="source">'+
    (t.block==='General'||id==='III-7'?'Pendiente de cotejo en la fecha de corte del BOPA.':'Contraste técnico realizado. Las versiones indicadas son referencias de estudio.')+'</p>'+
    '</section>'+
    ((window.topicExercises||{})[id]
      ? '<section class="card panel"><h2>Ejercicios prácticos</h2><p>'+window.topicExercises[id].items.length+' ejercicios graduados con solución detallada en la web.</p>'+href('ejercicios/'+id,'Abrir ejercicios →','button primary')+'</section>'
      : '')+
    '<section class="card panel"><h2>Test del tema</h2><p>'+count(id)+' preguntas disponibles.</p>'+href('tests/'+id,'Configurar test','button primary')+
    (taiPool.some(q=>q.topic===id)?'<p>'+href('tests/tai/'+id,'Practicar solo TAI · '+taiFinal.filter(q=>q.topic===id).length+' con plantilla definitiva','inline')+'</p>':'')+
    (['II-2','II-3','II-4','II-6'].includes(id) ? '<p><a href="https://www.w3schools.com/quiztest/" target="_blank" rel="noopener">Cuestionarios de práctica en W3Schools ↗</a></p>' : '')+
    '</section></div></div>';
}
const modes = {
 rapido:['Test mixto',12,'Selección de temas generales y específicos.'],
  oficial:['Exámenes reales',32,'32 preguntas de teoría seleccionadas entre el TAI con plantilla definitiva y las adaptaciones de Informática de Andalucía.'],
 simulacro:['Simulacro de turno libre',70,'50 específicas, 10 generales y 10 de reserva. Tiempo máximo de 70 minutos.']
};
function mixedPool(pool) {
  const seen = new Set();
  return shuffle(pool).filter(question => {
    const key = question.pair || question.id;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
const theoryBank = bank.filter(q=>!q.tai || !tai.sections[q.tai.section].context);
function start(mode, onlyId) {
  if (mode==='repetir' && state.history.find(x=>x.id===onlyId)?.mode==='simulacro') return start('simulacro');
  const general=q=>byTopic[q.topic].block==='General';
  const refs = new Map();
  let items=[], label=byTopic[mode]?.title || modes[mode]?.[0] || 'Test de repaso';
  if(mode==='simulacro') {
    const tech=mixedPool(theoryBank.filter(q=>!general(q)));
    const gen=mixedPool(theoryBank.filter(general));
    if(tech.length<60 || gen.length<10) return;
    items=[...tech.slice(0,50),...gen.slice(0,10),...tech.slice(50,60)];
  } else if(mode==='rapido') {
    items=shuffle([...mixedPool(theoryBank.filter(general)).slice(0,2),...mixedPool(theoryBank.filter(q=>!general(q))).slice(0,10)]);
  } else if(mode==='oficial') {
    items=shuffle(theoryBank.filter(q=>q.source)).slice(0,modes.oficial[1]);
  } else if(mode==='repetir') {
    const attempt=state.history.find(x=>x.id===onlyId);
    if (!attempt) return;
    items=attempt.items.map(x=>byQuestion[x.id]).filter(Boolean);
    for (const x of attempt.items) if (x.ref) refs.set(x.id,x.ref);
    label=attempt.label;
  } else {
    items=shuffle(bank.filter(q=>q.topic===mode));
  }
  const previous=mode==='repetir'?state.history.find(x=>x.id===onlyId)?.config:null;
  openTest(mode,label,items,refs,mode==='simulacro'?70:previous?.minutes,previous);
}
function openTest(mode,label,items,refs,minutes,config) {
  if(!items.length) return;
  if (state.active && !confirm('Ya tienes un test en curso. ¿Quieres sustituirlo por uno nuevo?')) return;
  const now=Date.now();
  state.active={id:String(now)+'-'+Math.random().toString(36).slice(2,8),label,mode,config,index:0,deadline:minutes?now+minutes*60000:null,
    items:items.map((q,i)=>({id:q.id,order:q.order||shuffle([0,1,2,3]),ref:refs.get(q.id),selected:null,reserve:mode==='simulacro' && i>=60}))};
  persist();
  go('sesion');
}
function session() {
  const a=state.active;
  if(!a) return header('PRIMER EJERCICIO','Test','No tienes ningún test en curso.')+href('tests','Elegir test');
  if (a.items.some(x=>!byQuestion[x.id])) return missingArchive();
  const item=a.items[a.index];
  const q=byQuestion[item.id];
  const total=a.items.length;
  const answered=a.items.filter(x=>x.selected!==null).length;
  return header('PREGUNTA '+(a.index+1)+' DE '+total,escapeHtml(a.label),answered+' de '+total+' respondidas'+(item.reserve?' · Pregunta de reserva':'')+(a.deadline?' · <span id="timer"></span>':''))+
    '<progress class="session-progress" max="'+total+'" value="'+answered+'" aria-label="Preguntas respondidas"></progress><div class="columns session"><section class="card panel"><p class="eyebrow">'+q.topic+' · '+(q.tai?'TAI · '+(tai.sections[(item.ref||q.tai).section].context?'Supuesto':'Teoría'):escapeHtml(q.concept))+'</p>'+taiContext(q,item)+'<fieldset><legend class="tai-text">'+(q.tai?examText(q.prompt):escapeHtml(q.prompt))+'</legend>'+
    item.order.map((option,i)=>'<label class="answer"><input name="answer" type="radio" value="'+option+'" '+(item.selected===option?'checked':'')+'><span class="choice">'+String.fromCharCode(65+i)+'</span><span class="tai-text">'+(q.tai?examText(q.options[option]):escapeHtml(q.options[option]))+'</span></label>').join('')+'</fieldset>'+
    '<label class="mark-question"><input type="checkbox" id="mark-question" '+(item.marked?'checked':'')+'> Marcar como duda</label><div class="actions quiz-actions"><button class="button" data-step="'+(a.index-1)+'" '+(a.index===0?'disabled':'')+'>Anterior</button><button class="button" data-action="clear">Dejar en blanco</button>'+
    (a.index<total-1?'<button class="button primary" data-step="'+(a.index+1)+'">Siguiente →</button>':'<button class="button primary" data-action="finish">Entregar test</button>')+'</div></section>'+
    '<aside class="card panel"><h2>Preguntas</h2><div class="question-grid">'+a.items.map((x,i)=>'<button data-step="'+i+'" class="'+(x.marked?'marked ':'')+(x.selected!==null?'answered ':'')+(i===a.index?'current':'')+'" aria-label="Pregunta '+(i+1)+(x.selected!==null?', respondida':'')+(x.marked?', duda':'')+'" '+(i===a.index?'aria-current="step"':'')+'>'+(i+1)+'</button>').join('')+'</div><button class="button space" data-action="finish">Entregar test</button></aside></div>';
}
function tally(items) {
  const scored=items.filter(x=>!x.reserve);
  const right=scored.filter(x=>x.selected===0).length;
  const blank=scored.filter(x=>x.selected===null).length;
  const wrong=scored.length-right-blank;
  return {right,wrong,blank,net:right-wrong/3,total:scored.length};
}
function finish() {
  if (!state.active) return;
  const a=state.active;
  state.history.unshift({id:a.id,label:a.label,mode:a.mode,config:a.config,items:a.items,date:Math.min(Date.now(),a.deadline||Infinity)});
  state.active=null;
  persist();
  go('resultado/'+a.id);
}
function missingArchive() {
  return header('ARCHIVO TAI','Test guardado','Recarga la página con conexión para recuperar las preguntas de este test. El historial sigue guardado en tu navegador.')+href('tests','Volver a tests');
}
function result(id,topic) {
  const a=state.history.find(x=>x.id===id);
  if(!a) return missing();
  const entries=a.items.map((item,i)=>({item,i})).filter(({item})=>!topic || (!item.reserve && itemTopic(item)===topic));
  if(!entries.length) return missing();
  if(entries.some(({item})=>!byQuestion[item.id])) return missingArchive();
  const t=tally(entries.map(x=>x.item));
  return (topic?href('tema/'+topic+'/historial','← Volver a '+topic,'back'):'')+
    header(topic?'RESULTADO · SOLO '+escapeHtml(topic):'RESULTADO',escapeHtml(a.label),'Puntuación directa: '+fmt.format(t.net)+' aciertos netos de '+t.total+'. Cada fallo resta un tercio.')+
    '<div class="metrics">'+metric('Aciertos',t.right,'Preguntas computables')+metric('Fallos',t.wrong,'Preguntas computables')+metric('En blanco',t.blank,'Sin penalización')+'</div>'+
    (!topic && a.mode==='simulacro'?'<p class="notice">Las 10 preguntas de reserva se corrigen por separado. La calificación oficial depende del corte del tribunal.</p>':'')+
    '<div class="actions space">'+(topic?href('resultado/'+id,'Ver test completo')+href('tests/'+topic,'Practicar '+topic,'button primary'):'<button class="button primary" data-repeat="'+id+'">'+(a.mode==='simulacro'?'Nuevo simulacro':'Repetir test')+'</button>'+(a.config?'<button class="button" data-fresh="'+a.id+'">Nueva selección aleatoria</button>':''))+href('repaso','Ver repaso de fallos')+'</div><h2 class="section-title">Corrección</h2>'+
    '<div class="stack">'+entries.map(({item,i})=>{
      const q=byQuestion[item.id];
      const label=item.selected===null?'En blanco':item.selected===0?'Acierto':'Fallo';
      const source=q.tai?taiCorrection(q,item):q.source?'<p class="source"><a href="'+q.source.url+'" target="_blank" rel="noopener">'+q.source.label+' · pregunta '+q.source.number+'</a>' + (q.source.key ? ' · <a href="'+q.source.key+'" target="_blank" rel="noopener">Plantilla definitiva</a>' : '') + '</p>':'<p class="source">'+(q.reference?'<a href="'+escapeHtml(q.reference.url)+'" target="_blank" rel="noopener">Adaptada de banco externo · '+escapeHtml(q.reference.label)+'</a>':'Elaboración propia')+'</p>';
      const page = studyPage(q);
      const review = '<a target="_blank" rel="noopener" href="'+escapeHtml(byTopic[q.topic].pdf)+(page?'#page='+page:'')+'">Repasar '+q.topic+(page?' · página '+page:'')+' ↗</a>';
      const text = q.tai ? examText : escapeHtml;
      return '<details class="card panel correction" '+((item.marked || item.selected!==0) && !item.reserve?'open':'')+'><summary class="tai-text"><span class="chip '+(item.selected===0?'good':item.selected===null?'':'bad')+'">'+label+(item.marked?' · Duda':'')+'</span> '+(i+1)+'. '+text(q.prompt)+(item.reserve?' · Reserva':'')+'</summary>'+taiContext(q,item)+'<p class="tai-text">Tu respuesta · '+(item.selected===null?'En blanco':text(q.options[item.selected]))+'</p><p class="tai-text"><strong>Respuesta correcta · '+text(q.options[0])+'</strong></p><p class="tai-text">'+text(q.explanation)+'</p>'+review+source+'</details>';
    }).join('')+'</div>';
}
function statistics() {
  const s=stats();
  return header('TU ACTIVIDAD','Estadísticas','Los resultados se guardan en este navegador.')+
    '<div class="metrics">'+metric('Tests completados',state.history.length,'Historial de práctica')+metric('Aciertos',s.answered?fmt.format(s.correct/s.answered*100)+' %':'—','Sobre '+s.answered+' respuestas')+metric('Conceptos con fallos repetidos',s.misses.filter(x=>x.attempts.size>=2).length,'En dos o más tests')+'</div>'+
    '<section class="space"><h2>Rendimiento por tema</h2>'+(Object.keys(s.topics).length?'<div class="card rows">'+program.filter(t=>s.topics[t.id]).map(t=>{
      const x=s.topics[t.id], total=x.right+x.wrong;
      return '<div class="row"><span class="code">'+t.id+'</span><strong>'+escapeHtml(t.title)+'</strong><span class="muted count">'+x.right+' aciertos · '+x.wrong+' fallos · '+x.blank+' en blanco</span><meter min="0" max="100" value="'+(total?x.right/total*100:0)+'" aria-label="Porcentaje de aciertos"></meter></div>';
    }).join('')+'</div>':empty('Completa un test para ver los resultados por tema.'))+'</section>'+
    '<section class="space"><h2>Historial de tests</h2>'+(state.history.length?'<div class="card rows">'+state.history.map(a=>'<a class="row" href="#resultado/'+a.id+'"><span class="code">'+fmt.format(tally(a.items).net)+' netos</span><strong>'+escapeHtml(a.label)+'</strong><span class="muted count">'+dateFmt.format(a.date)+'</span><span class="arrow">→</span></a>').join('')+'</div>':empty('Todavía no hay tests completados.'))+'</section>';
}
const repeatMisses = () => stats().misses.filter(x=>x.attempts.size>=2);
function review() {
  const repeated=repeatMisses(), schedule=reviewSchedule();
  return header('REPASO PERSONALIZADO','Repaso de fallos','El minitemario reúne conceptos fallados en al menos dos tests distintos, ordenados por recurrencia.')+
    '<div class="actions">'+href('tests/fallos','Practicar últimos fallos')+href('tests/dudas','Mis dudas · '+schedule.marked.size)+href('tests/hoy','Repaso espaciado · '+schedule.due.size+' pendientes')+'</div>'+
    (repeated.length?'<div class="actions space">'+href('tests/repetidos','Practicar estos conceptos','button primary')+'<button class="button" data-action="download-review">Descargar minitemario</button></div><div class="stack space">'+repeated.map(m=>'<section class="card panel"><p class="eyebrow">'+m.topic+' · '+m.count+' fallos en '+m.attempts.size+' tests</p><h2>'+escapeHtml(m.concept)+'</h2>'+bullets([...new Set([...m.ids].map(id=>byQuestion[id].explanation))])+href('tema/'+m.topic,'Consultar tema →','inline')+'</section>').join('')+'</div>':
    empty('Todavía no hay conceptos fallados en más de un test.')+href('tests','Ir a tests →','button primary'));
}
function practical() {
  return header('SEGUNDO EJERCICIO','Supuestos prácticos','Entrena la resolución escrita con casos propios vinculados al programa. El ejercicio oficial dura hasta tres horas.')+
    '<div class="shortcuts case-grid">'+window.cases.map(c=>'<section class="card panel"><p class="eyebrow">'+(c.answers?'RESUELTO':'PARA ENTREGAR')+' · '+c.time+' MIN DE PRÁCTICA</p><h2>'+c.title+'</h2><p>'+c.blocks+'</p>'+href('caso/'+c.id,c.answers?'Consultar resolución →':'Abrir ejercicio →')+'</section>').join('')+'</div>';
}
function casePage(id) {
  const c=window.cases.find(x=>x.id===id);
  if(!c) return missing();
  return href('practico','← Supuestos prácticos','back')+header(c.answers?'SUPUESTO RESUELTO':'SUPUESTO PARA ENTREGAR',c.title,c.blocks+' · '+c.time+' minutos orientativos')+
    '<div class="columns"><section class="card panel"><h2>Enunciado</h2><p>'+c.scenario+'</p><ol class="points">'+c.tasks.map((t,i)=>'<li>'+t+(c.answers?'<details class="solution"><summary>Ver respuesta orientativa</summary><p>'+escapeHtml(c.answers[i])+'</p></details>':'')+'</li>').join('')+'</ol></section>'+
    '<section class="card panel"><h2>Cuestiones importantes</h2>'+bullets(c.points)+
    (c.answers?'':'<p>Completa la plantilla y adjúntala al chat para pedir una corrección.</p><button class="button primary" data-download="'+c.id+'">Descargar plantilla Markdown</button>')+'</section></div>';
}
function download(name,content,type='text/markdown;charset=utf-8') {
  const url=URL.createObjectURL(new Blob([content],{type}));
  const link=document.createElement('a');
  link.href=url;
  link.download=name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function downloadCase(id) {
  const c=window.cases.find(x=>x.id===id);
  if (!c || c.answers) return;
  download('supuesto-'+id+'.md',['# '+c.title,'Tiempo empleado:','## Enunciado',c.scenario,...c.tasks.flatMap((x,i)=>['## '+(i+1)+'. '+x,'Respuesta:','']), '## Cuestiones importantes',...c.points.map(p=>'- '+p)].join('\n\n'));
}
function downloadReview() {
  const blocks=repeatMisses().flatMap(m=>['## '+m.topic+' · '+m.concept,m.count+' fallos en '+m.attempts.size+' tests.',...[...new Set([...m.ids].map(id=>byQuestion[id].explanation))].map(x=>'- '+x)]);
  download('minitemario-de-fallos.md',['# Minitemario de fallos',...blocks].join('\n\n'));
}
function missing() { return header('OPOASTURIAS','Página no encontrada','Usa el menú para seguir preparando la oposición.')+href('inicio','Volver al inicio'); }
function go(path) {
  if(location.hash==='#'+path) render();
  else location.hash=path;
}
function tick() {
  const a=state.active;
  if(!a?.deadline || a.items.some(x=>!byQuestion[x.id])) return;
  const seconds=Math.max(0,Math.ceil((a.deadline-Date.now())/1000));
  const label=document.querySelector('#timer');
  if(label) label.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  if(seconds===0) finish();
}
function render(moveFocus=true) {
  const [page,id,subpage]=(location.hash.slice(1)||'inicio').split('/');
  if(page==='content') return;
  const section=({tema:'temario',ejercicios:'temario',caso:'practico',sesion:'tests',resultado:'tests'})[page]||page;
  frame(section);
  const routes={inicio:dashboard,metodos:methods,temario:syllabus,tema:topicPage,ejercicios:exercisePage,tests:testBuilder,sesion:session,resultado:result,practico:practical,caso:casePage,progreso:progressPage,estadisticas:statistics,repaso:review};
  const view=Object.hasOwn(routes,page)?routes[page]:missing;
  main.innerHTML=(storageFailed?'<p class="notice" role="status">No se puede guardar el progreso en este navegador. Los resultados estarán disponibles durante esta sesión.</p>':'')+view(id,subpage);
  const a=state.active;
  if(page==='tests') bindBuilder(id,subpage);
  if(page==='inicio') bindDashboard();
  if(page==='metodos') bindMethods();
  if(page==='tema' || page==='progreso') bindStudy(page);
  if(page==='sesion' && a) document.querySelector('#mark-question')?.addEventListener('change',e=>{
    a.items[a.index].marked=e.target.checked;
    persist();
    const current=main.querySelector('.question-grid .current');
    current.classList.toggle('marked',e.target.checked);
    current.setAttribute('aria-label',current.getAttribute('aria-label').replace(', duda','')+(e.target.checked?', duda':''));
  });
  if(page==='sesion' && a) document.querySelectorAll('input[name="answer"]').forEach(x=>x.addEventListener('change',()=>{
    a.items[a.index].selected=Number(x.value);
    persist();
    if (storageFailed) render();
    else {
      const current=document.querySelector('.question-grid .current');
      if(current) {
        current.classList.add('answered');
        current.setAttribute('aria-label','Pregunta '+(a.index+1)+', respondida'+(a.items[a.index].marked?', duda':''));
      }
      main.querySelector('.session-progress').value=a.items.filter(y=>y.selected!==null).length;
      const sub=main.querySelector('.page-head > p:last-child');
      if(sub?.firstChild) sub.firstChild.textContent=sub.firstChild.textContent.replace(/^\d+ de/,a.items.filter(y=>y.selected!==null).length+' de');
    }
  }));
  document.querySelector('#topic-search')?.addEventListener('input',event=>{document.querySelector('#topic-list').innerHTML=topicList(event.target.value);});
  if(page==='sesion') document.querySelector('.question-grid .current')?.scrollIntoView({block:'nearest'});
  if(moveFocus) { main.focus({preventScroll:true}); window.scrollTo(0,0); }
  if(page==='tema' && subpage==='historial') main.querySelector('.topic-history')?.scrollIntoView({block:'center'});
  tick();
}
document.addEventListener('click',event=>{
  if(event.target.closest('.skip')) {
    event.preventDefault();
    main.focus();
    return;
  }
  const button=event.target.closest('button');
  if(!button) return;
  if(button.dataset.start) return start(button.dataset.start);
  if(button.dataset.fresh) {
    const config=state.history.find(a=>a.id===button.dataset.fresh)?.config;
    if(config && filterQuestions(config,reviewSchedule()).length) launchTest(config);
    else {alert('Ya no quedan preguntas para estos filtros. Elige otra combinación.');go('tests');}
    return;
  }
  if(button.dataset.repeat) return start('repetir',button.dataset.repeat);
  if(button.dataset.download) return downloadCase(button.dataset.download);
  if(button.dataset.toggleSolutions) {
    const open=button.dataset.toggleSolutions==='show';
    main.querySelectorAll('.exercise-web details.solution').forEach(d=>{d.open=open;});
    button.dataset.toggleSolutions=open?'hide':'show';
    button.textContent=open?'Ocultar soluciones':'Mostrar todas las soluciones';
    return;
  }
  if(button.dataset.step!==undefined && state.active) {
    state.active.index=Number(button.dataset.step);
    persist();
    render();
  }
  switch(button.dataset.action) {
    case 'clear':
      if (state.active) { state.active.items[state.active.index].selected=null; persist(); render(); }
      break;
    case 'finish':
      if (state.active && (!state.active.items.some(x=>x.selected===null && !x.reserve) || confirm('Quedan preguntas computables en blanco. ¿Entregar el test?'))) finish();
      break;
    case 'download-review': downloadReview(); break;
  }
});
window.addEventListener('hashchange',()=>render());
setInterval(()=>{tick();updateClock();},1000);
render(false);
cloud.start();
