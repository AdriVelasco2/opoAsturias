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
function persist() {
  try { localStorage.setItem(storageKey,JSON.stringify(state)); }
  catch { storageFailed = true; }
}
const navigation = [
 ['inicio','⌂','Inicio'],['temario','▤','Temario'],['tests','▦','Tests'],
 ['practico','▧','Supuestos prácticos'],['progreso','◴','Estadísticas'],['repaso','↻','Repaso de fallos']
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
function home() {
  const s = stats();
  return '<section class="hero"><div><p class="eyebrow"><span class="work-dot"></span> PRINCIPADO DE ASTURIAS · TURNO LIBRE</p><h1>Tu preparación<br>empieza aquí<span>.</span></h1><p>El programa oficial, los tests y los supuestos prácticos del Cuerpo Técnico de Informática en un solo sitio.</p><div class="actions">'+href('temario','Explorar temario →','button primary')+href('tests','Hacer un test','button ghost')+'</div></div><div class="hero-art" aria-hidden="true"><div class="orbit o1"></div><div class="orbit o2"></div><div class="orbit o3"></div><div class="art-center">B</div><i></i><b></b></div></section>'+
    '<div class="metrics">'+metric('Temas oficiales',program.length,'Anexo II del BOPA')+metric('Preguntas en el banco',bank.length,taiFinal.length+' del TAI con plantilla definitiva')+metric('Tests completados',state.history.length,s.answered ? fmt.format(s.correct/s.answered*100)+' % de aciertos sobre respondidas' : 'Tu progreso aparecerá aquí')+'</div>'+
    '<div class="section-title"><h2>Continúa tu preparación</h2></div><div class="shortcuts">'+shortcut('▤','Temario oficial','Consulta los puntos clave y practica por tema.','temario')+shortcut('▦','Tests y simulacros','Entrena con cuatro opciones y penalización de un tercio.','tests')+shortcut('▧','Supuesto práctico','Estudia resoluciones y descarga ejercicios para entregar.','practico')+'</div>';
}
const metric = (label,value,detail) => '<section class="card metric"><p>'+label+'</p><strong>'+value+'</strong><small>'+detail+'</small></section>';
const shortcut = (icon,title,desc,path) => '<a class="card shortcut" href="#'+path+'"><span class="tile-icon" aria-hidden="true">'+icon+'</span><h3>'+title+'</h3><p>'+desc+'</p><span class="arrow" aria-hidden="true">→</span></a>';
const normalize = value => value.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
function topicList(filter='') {
  const s=stats();
  const filtered=program.filter(t=>normalize([t.id,t.title,...t.points,t.label].join(' ')).includes(normalize(filter.trim())));
  if (!filtered.length) return empty('No hay temas que coincidan con la búsqueda.');
  return [...new Set(filtered.map(t=>t.block))].map(block=>{
    const topics=filtered.filter(t=>t.block===block);
    return '<section class="topic-group"><h2>'+(block==='General' ? 'Parte general' : 'Bloque '+block+' · '+topics[0].label)+'</h2><div class="card rows">'+topics.map(t=>'<a class="row" href="#tema/'+t.id+'"><span class="code">'+t.id+'</span><strong>'+escapeHtml(t.title)+'</strong><span class="muted count">'+count(t.id)+' preguntas'+(s.topics[t.id] ? ' · practicado' : '')+'</span><span class="arrow" aria-hidden="true">→</span></a>').join('')+'</div></section>';
  }).join('');
}
function syllabus() {
  return header('PROGRAMA OFICIAL','Temario','Consulta los 10 temas generales y los 18 específicos del Anexo II.')+
    '<p><a href="output/pdf/Temario-Grupo-B.pdf" target="_blank" rel="noopener">Abrir el temario completo con índice ↗</a> · <a href="output/pdf/Temas-por-separado.zip" download>Descargar los 28 PDF en ZIP</a></p>'+
    '<label class="sr-only" for="topic-search">Buscar un tema</label><input id="topic-search" type="search" placeholder="Buscar por tema, código o concepto…"><div id="topic-list">'+topicList()+'</div>';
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
    '<div class="columns"><section class="card panel"><h2>Puntos clave</h2>'+bullets(t.points)+'<a href="'+window.bopa+'#page='+page+'" target="_blank" rel="noopener">Consultar el programa oficial ↗</a>'+studyLinks(id)+'</section><div class="stack"><section class="card panel"><h2>PDF del tema</h2>'+
    '<a href="'+escapeHtml(t.pdf)+'" download>Descargar PDF</a>'+
    '<p><strong>Edición del temario</strong> · <time datetime="'+window.studyReview.date+'">'+window.studyReview.date.split('-').reverse().join('/')+'</time></p>'+
    '<details><summary>Índice del PDF</summary><ol class="points">'+window.studyReview.contents[id].map(([label,n]) =>
      '<li><a target="_blank" rel="noopener" href="'+escapeHtml(t.pdf)+'#page='+n+'">'+escapeHtml(label)+' · pág. '+n+'</a></li>').join('')+'</ol></details>'+
    '<p>'+escapeHtml(window.studyReview.scope[id])+'</p><p class="source">'+
    (t.block==='General'||id==='III-7'?'Pendiente de cotejo en la fecha de corte del BOPA.':'Contraste técnico realizado. Las versiones indicadas son referencias de estudio.')+'</p>'+
    '</section><section class="card panel"><h2>Test del tema</h2><p>'+count(id)+' preguntas disponibles.</p><button class="button primary" data-start="'+id+'">Empezar test</button>'+
    (taiPool.some(q=>q.topic===id)?'<p>'+href('tests/'+id,'Practicar solo TAI · '+taiFinal.filter(q=>q.topic===id).length+' con plantilla definitiva','inline')+'</p>':'')+
    (['II-2','II-3','II-4','II-6'].includes(id) ? '<p><a href="https://www.w3schools.com/quiztest/" target="_blank" rel="noopener">Cuestionarios de práctica en W3Schools ↗</a></p>' : '')+
    '</section></div></div>';
}
const modes = {
 rapido:['Test mixto',12,'Selección de temas generales y específicos.'],
  oficial:['Exámenes reales',32,'32 preguntas de teoría seleccionadas entre el TAI con plantilla definitiva y las adaptaciones de Informática de Andalucía.'],
 simulacro:['Simulacro de turno libre',70,'50 específicas, 10 generales y 10 de reserva. Tiempo máximo de 70 minutos.']
};
function tests(topic) {
  return header('PRIMER EJERCICIO','Tests y simulacros','Practica por tema, haz un test mixto o reproduce la estructura del primer ejercicio.')+
    (state.active ? '<div class="notice">Tienes un test en curso. '+href('sesion','Continuar test →','inline')+'</div>' : '')+
    taiPanel(topic)+
    '<div class="shortcuts space">'+Object.entries(modes).map(([id,[label,,desc]])=>'<section class="card panel"><h2>'+label+'</h2><p>'+desc+'</p><button class="button '+(id==='simulacro'?'primary':'')+'" data-start="'+id+'">Empezar</button></section>').join('')+'</div>'+
    '<section class="card panel space"><h2>Test por tema</h2><div class="actions"><label class="sr-only" for="test-topic">Tema del test</label><select id="test-topic">'+program.map(t=>'<option value="'+t.id+'">'+t.id+' · '+escapeHtml(t.title)+'</option>').join('')+'</select><button class="button" data-action="chosen">Practicar tema</button></div></section>'+
    '<section class="card panel space"><h2>Procedencia de las preguntas</h2><p>Cada pregunta está vinculada al programa asturiano. Se priorizan exámenes reales, después preguntas pertinentes de bancos o libros verificables y, cuando no hay una referencia adecuada, preguntas de elaboración propia identificadas como tales.</p></section>';
}
function shuffle(items) {
  const result=[...items];
  for(let i=result.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1));
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}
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
  if (state.active && !confirm('Ya tienes un test en curso. ¿Quieres sustituirlo por uno nuevo?')) return;
  const general=q=>byTopic[q.topic].block==='General';
  const refs = new Map();
  let items=[], label=byTopic[mode]?.title || modes[mode]?.[0] || 'Test de repaso';
  if(mode==='tai') {
    const selection=taiSelection();
    const picked=shuffle(selection.pool).slice(0,selection.n);
    for(const {q,ref} of picked) refs.set(q.id,{section:ref.section,number:ref.number,reserve:!!ref.reserve});
    items=picked.map(x=>x.q);
    label=selection.label;
  } else if(mode==='simulacro') {
    const tech=mixedPool(theoryBank.filter(q=>!general(q)));
    const gen=mixedPool(theoryBank.filter(general));
    if(tech.length<60 || gen.length<10) return;
    items=[...tech.slice(0,50),...gen.slice(0,10),...tech.slice(50,60)];
  } else if(mode==='rapido') {
    items=shuffle([...mixedPool(theoryBank.filter(general)).slice(0,2),...mixedPool(theoryBank.filter(q=>!general(q))).slice(0,10)]);
  } else if(mode==='oficial') {
    items=shuffle(theoryBank.filter(q=>q.source)).slice(0,modes.oficial[1]);
  } else if(mode==='fallos') {
    const keys=new Set(stats().misses.filter(m=>m.attempts.size>=2).map(m=>m.topic+'|'+m.concept));
    const ids=new Set(stats().misses.filter(m=>m.attempts.size>=2).flatMap(m=>[...m.ids].map(id=>tai.replaced[id]||id)));
    items=shuffle([...bank,...taiPool.filter(q=>examFor(q.tai).status!=='definitiva' && ids.has(q.id))]
      .filter(q=>ids.has(q.id) || keys.has(q.topic+'|'+(q.reviewConcept || q.concept))));
  } else if(mode==='repetir') {
    const attempt=state.history.find(x=>x.id===onlyId);
    if (!attempt) return;
    items=attempt.items.map(x=>byQuestion[x.id]).filter(Boolean);
    for (const x of attempt.items) if (x.ref) refs.set(x.id,x.ref);
    label=attempt.label;
  } else {
    items=shuffle(bank.filter(q=>q.topic===mode));
  }
  if(!items.length) return;
  const now=Date.now();
  state.active={id:String(now)+'-'+Math.random().toString(36).slice(2,8),label,mode,index:0,deadline:mode==='simulacro'?now+70*60000:null,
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
    '<div class="columns session"><section class="card panel"><p class="eyebrow">'+q.topic+' · '+(q.tai?'TAI · '+(tai.sections[(item.ref||q.tai).section].context?'Supuesto':'Teoría'):escapeHtml(q.concept))+'</p>'+taiContext(q,item)+'<fieldset><legend class="tai-text">'+(q.tai?examText(q.prompt):escapeHtml(q.prompt))+'</legend>'+
    item.order.map((option,i)=>'<label class="answer"><input name="answer" type="radio" value="'+option+'" '+(item.selected===option?'checked':'')+'><span class="choice">'+String.fromCharCode(65+i)+'</span><span class="tai-text">'+(q.tai?examText(q.options[option]):escapeHtml(q.options[option]))+'</span></label>').join('')+'</fieldset>'+
    '<div class="actions quiz-actions"><button class="button" data-step="'+(a.index-1)+'" '+(a.index===0?'disabled':'')+'>Anterior</button><button class="button" data-action="clear">Dejar en blanco</button>'+
    (a.index<total-1?'<button class="button primary" data-step="'+(a.index+1)+'">Siguiente →</button>':'<button class="button primary" data-action="finish">Entregar test</button>')+'</div></section>'+
    '<aside class="card panel"><h2>Preguntas</h2><div class="question-grid">'+a.items.map((x,i)=>'<button data-step="'+i+'" class="'+(x.selected!==null?'answered ':'')+(i===a.index?'current':'')+'" aria-label="Pregunta '+(i+1)+(x.selected!==null?', respondida':'')+'" '+(i===a.index?'aria-current="step"':'')+'>'+(i+1)+'</button>').join('')+'</div><button class="button space" data-action="finish">Entregar test</button></aside></div>';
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
  state.history.unshift({id:a.id,label:a.label,mode:a.mode,items:a.items,date:Date.now()});
  state.active=null;
  persist();
  go('resultado/'+a.id);
}
function missingArchive() {
  return header('ARCHIVO TAI','Test guardado','Recarga la página con conexión para recuperar las preguntas de este test. El historial sigue guardado en tu navegador.')+href('tests','Volver a tests');
}
function result(id) {
  const a=state.history.find(x=>x.id===id);
  if(!a) return missing();
  if (a.items.some(x=>!byQuestion[x.id])) return missingArchive();
  const t=tally(a.items);
  return header('RESULTADO',escapeHtml(a.label),'Puntuación directa: '+fmt.format(t.net)+' aciertos netos de '+t.total+'. Cada fallo resta un tercio.')+
    '<div class="metrics">'+metric('Aciertos',t.right,'Preguntas computables')+metric('Fallos',t.wrong,'Preguntas computables')+metric('En blanco',t.blank,'Sin penalización')+'</div>'+
    (a.mode==='simulacro'?'<p class="notice">Las 10 preguntas de reserva se corrigen por separado. La calificación oficial depende del corte del tribunal.</p>':'')+
    '<div class="actions space"><button class="button primary" data-repeat="'+id+'">'+(a.mode==='simulacro'?'Nuevo simulacro':'Repetir test')+'</button>'+href('repaso','Ver repaso de fallos')+'</div><h2 class="section-title">Corrección</h2>'+
    '<div class="stack">'+a.items.map((item,i)=>{
      const q=byQuestion[item.id];
      const label=item.selected===null?'En blanco':item.selected===0?'Acierto':'Fallo';
      const source=q.tai?taiCorrection(q,item):q.source?'<p class="source"><a href="'+q.source.url+'" target="_blank" rel="noopener">'+q.source.label+' · pregunta '+q.source.number+'</a>' + (q.source.key ? ' · <a href="'+q.source.key+'" target="_blank" rel="noopener">Plantilla definitiva</a>' : '') + '</p>':'<p class="source">'+(q.reference?'<a href="'+escapeHtml(q.reference.url)+'" target="_blank" rel="noopener">Adaptada de banco externo · '+escapeHtml(q.reference.label)+'</a>':'Elaboración propia')+'</p>';
      const page = q.tai ? q.tai.page : studyPage(q);
      const review = '<a target="_blank" rel="noopener" href="'+escapeHtml(byTopic[q.topic].pdf)+(page?'#page='+page:'')+'">Repasar '+q.topic+(page?' · página '+(q.tai?'relacionada ':'')+page:'')+' ↗</a>';
      const text = q.tai ? examText : escapeHtml;
      return '<details class="card panel correction" '+(item.selected!==0 && !item.reserve?'open':'')+'><summary class="tai-text"><span class="chip '+(item.selected===0?'good':item.selected===null?'':'bad')+'">'+label+'</span> '+(i+1)+'. '+text(q.prompt)+(item.reserve?' · Reserva':'')+'</summary>'+taiContext(q,item)+'<p class="tai-text">Tu respuesta · '+(item.selected===null?'En blanco':text(q.options[item.selected]))+'</p><p class="tai-text"><strong>Respuesta correcta · '+text(q.options[0])+'</strong></p><p class="tai-text">'+text(q.explanation)+'</p>'+review+source+'</details>';
    }).join('')+'</div>';
}
function progress() {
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
  const repeated=repeatMisses();
  return header('REPASO PERSONALIZADO','Repaso de fallos','El minitemario reúne conceptos fallados en al menos dos tests distintos, ordenados por recurrencia.')+
    (repeated.length?'<div class="actions"><button class="button primary" data-start="fallos">Practicar estos conceptos</button><button class="button" data-action="download-review">Descargar minitemario</button></div><div class="stack space">'+repeated.map(m=>'<section class="card panel"><p class="eyebrow">'+m.topic+' · '+m.count+' fallos en '+m.attempts.size+' tests</p><h2>'+escapeHtml(m.concept)+'</h2>'+bullets([...new Set([...m.ids].map(id=>byQuestion[id].explanation))])+href('tema/'+m.topic,'Consultar tema →','inline')+'</section>').join('')+'</div>':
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
function download(name,content) {
  const url=URL.createObjectURL(new Blob([content],{type:'text/markdown;charset=utf-8'}));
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
  const [page,id]=(location.hash.slice(1)||'inicio').split('/');
  if(page==='content') return;
  const section=({tema:'temario',caso:'practico',sesion:'tests',resultado:'tests'})[page]||page;
  nav.innerHTML=navigation.map(([route,icon,label])=>'<a href="#'+route+'" '+(route===section?'aria-current="page"':'')+'><span aria-hidden="true">'+icon+'</span>'+label+'</a>').join('');
  const routes={inicio:home,temario:syllabus,tema:topicPage,tests,sesion:session,resultado:result,practico:practical,caso:casePage,progreso:progress,repaso:review};
  const view=Object.hasOwn(routes,page)?routes[page]:missing;
  main.innerHTML=(storageFailed?'<p class="notice" role="status">No se puede guardar el progreso en este navegador. Los resultados estarán disponibles durante esta sesión.</p>':'')+view(id);
  const a=state.active;
  if(page==='tests') bindTaiFilters();
  if(page==='sesion' && a) document.querySelectorAll('input[name="answer"]').forEach(x=>x.addEventListener('change',()=>{
    a.items[a.index].selected=Number(x.value);
    persist();
    if (storageFailed) render();
    else {
      const current=document.querySelector('.question-grid .current');
      if(current) {
        current.classList.add('answered');
        current.setAttribute('aria-label','Pregunta '+(a.index+1)+', respondida');
      }
      const sub=main.querySelector('.page-head > p:last-child');
      if(sub?.firstChild) sub.firstChild.textContent=sub.firstChild.textContent.replace(/^\d+ de/,a.items.filter(y=>y.selected!==null).length+' de');
    }
  }));
  document.querySelector('#topic-search')?.addEventListener('input',event=>{document.querySelector('#topic-list').innerHTML=topicList(event.target.value);});
  if(page==='sesion') document.querySelector('.question-grid .current')?.scrollIntoView({block:'nearest'});
  if(moveFocus) { main.focus({preventScroll:true}); window.scrollTo(0,0); }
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
  if(button.dataset.repeat) return start('repetir',button.dataset.repeat);
  if(button.dataset.download) return downloadCase(button.dataset.download);
  if(button.dataset.step!==undefined && state.active) {
    state.active.index=Number(button.dataset.step);
    persist();
    render();
  }
  switch(button.dataset.action) {
    case 'tai': start('tai'); break;
    case 'chosen': start(document.querySelector('#test-topic').value); break;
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
setInterval(tick,1000);
render(false);
