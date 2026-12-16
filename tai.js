// El fichero de datos es independiente. Las cuatro letras del cuadernillo
// se conservan incluso si la respuesta correcta no es la primera.
const tai = window.taiData;
const examFor = ref => tai.exams[tai.sections[ref.section].exam];
const taiRefs = q => [q.tai, ...(q.tai.also || [])];
const taiPool = tai.questions.map(row => {
  const correct = 'ABCD'.indexOf(row.answer);
  const positions = [correct, ...[0,1,2,3].filter(n => n !== correct)];
  const sec = tai.sections[row.section];
  const exam = examFor(row);
  return {
    id:row.id, topic:row.topic, concept:row.concept, prompt:row.prompt,
    explanation:row.explanation, options:positions.map(i => row.options[i]),
    source:{url:sec.url, key:sec.key, label:'TAI · '+exam.label+' · '+sec.title, number:row.number},
    tai:row, order:[0,1,2,3].map(i=>positions.indexOf(i))
  };
});
const taiFinal = taiPool.filter(q => examFor(q.tai).status === 'definitiva');
const legacyBank = window.bank;
const loadedIds = new Set(taiPool.map(q=>q.id));
window.bank = [...legacyBank.filter(q=>!loadedIds.has(tai.replaced[q.id])), ...taiFinal];

function taiPanel(topic) {
  const options = (values) => values.map(([value,label]) =>
    '<option value="'+escapeHtml(value)+'">'+escapeHtml(label)+'</option>').join('');
  const topics = program.filter(t => taiPool.some(q=>q.topic===t.id));
  const available = new Set(taiPool.flatMap(q=>taiRefs(q).map(r=>tai.sections[r.section].exam)));
  const exams = Object.entries(tai.exams).filter(([id])=>available.has(id)).sort(([a],[b]) => Number(b.slice(3,7))-Number(a.slice(3,7)));
  const selectedTopic = topics.some(t=>t.id===topic) ? topic : '';
  return `<section class="card panel tai-panel" id="tai-panel">
    <p class="eyebrow">EXÁMENES TAI · INAP</p>
    <h2>Practicar preguntas de examen</h2>
    <p>${fmt.format(taiFinal.length)} preguntas y adaptaciones con plantilla definitiva en ${topics.length} temas del BOPA. Puedes añadir ${taiPool.length-taiFinal.length} preguntas de archivo y de práctica. Las reservas puntúan igual que las demás en este modo.</p>
    ${tai.missing?'<p class="notice">Falta el archivo de 2016 a 2021. Recarga con conexión para recuperar sus preguntas y los resultados asociados.</p>':''}
    ${tai.cacheFailed?'<p class="notice">El navegador no ha podido guardar el archivo para su uso sin conexión.</p>':''}
    <div class="tai-controls">
      <label>Tema de Asturias<select id="tai-topic" data-topic="${selectedTopic}"><option value="">Todos los temas compatibles</option>${options(topics.map(t=>[t.id,t.id+' · '+t.title]))}</select></label>
      <label>Examen y turno<select id="tai-exam"><option value="">Todos los exámenes</option><option value="li">Solo acceso libre</option><option value="pi">Solo promoción interna</option>${options(exams.map(([key,e])=>[key,e.label+(e.status==='definitiva'?'':' · '+e.status)]))}</select></label>
      <label>Parte<select id="tai-part"><option value="theory">Teoría</option><option value="case">Supuestos</option><option value="">Teoría y supuestos</option><option value="reserve">Solo reservas</option></select></label>
      <label>Preguntas por test<select id="tai-limit">${options([10,20,30,50,80].map(n=>[n,'Hasta '+n]))}<option value="0">Todas las seleccionadas</option></select></label>
    </div>
    <div class="tai-checks">
      <label><input id="tai-pending" type="checkbox"> Solo sin contestar</label>
      <label><input id="tai-archive" type="checkbox"> Incluir archivo y adaptaciones de ForjaTIC</label>
    </div>
    <div class="actions"><button id="tai-start" class="button primary" data-action="tai">Empezar TAI</button><span id="tai-count" aria-live="polite"></span></div>
    <details class="space"><summary>Procedencia, criterios y otros tests TAI</summary>
      <p>Las transcripciones mantienen el orden de las opciones. Las adaptaciones se identifican en la corrección, junto al enlace a la fuente. Cada respuesta se refiere a la versión o fecha del examen. El simulacro asturiano usa solo preguntas TAI con plantilla definitiva.</p>
      <p>Las explicaciones son didácticas. Las transcripciones, figuras y comentarios de exámenes desde 2016 proceden de <a href="https://github.com/AcidClawX41/OpoTAI-Entrenador-Oposicion-TAI" target="_blank" rel="noopener">OpoTAI · Eric Valls Gramunt</a>. Las adaptaciones de 2006 a 2008 y las basadas en ForjaTIC llevan explicación propia. El archivo opcional incluye claves históricas y provisionales que se identifican al practicar.</p>
      <p><a href="tai/FUENTES.md" target="_blank" rel="noopener">Inventario y criterios</a> · <a href="tai/COPYING.txt" target="_blank" rel="noopener">Licencia GPL v3 de OpoTAI</a> · <a href="tai/datos.js" download>Datos e índice del archivo</a></p>
      <p>Más práctica externa en <a href="https://oposiciontai.es/tests/" target="_blank" rel="noopener">Oposición TAI</a>, <a href="https://opotai.es/examenes/tai/" target="_blank" rel="noopener">OpoTAI</a> y <a href="https://www.hacertest.com/oposiciones-tecnicos-auxiliares-informatica-estado/" target="_blank" rel="noopener">HacerTest</a>. Estos sitios siguen el programa estatal completo.</p>
    </details>
  </section>`;
}
function taiSelection() {
  const get = name => document.querySelector('#tai-'+name);
  const exam = get('exam').value, topic = get('topic').value, part = get('part').value;
  const archive = get('archive').checked;
  const answered = new Set(state.history.flatMap(a=>a.items.filter(x=>x.selected!==null).map(x=>tai.replaced[x.id]||x.id)));
  const pending = get('pending').checked;
  const pool = [];
  for (const q of taiPool) {
    if ((topic && topic!==q.topic) || (pending && answered.has(q.id))) continue;
    const ref = taiRefs(q).find(r=>{
      const sec = tai.sections[r.section];
      if (!archive && examFor(r).status!=='definitiva') return false;
      if (exam && exam!==sec.exam && !(exam.length===2 && sec.exam.startsWith(exam+'-'))) return false;
      return !part || (part==='reserve' ? r.reserve : part==='case' ? !!sec.context : !sec.context);
    });
    if (ref) pool.push({q,ref});
  }
  const total = pool.length;
  const n = Math.min(total,Number(get('limit').value)||total);
  get('start').disabled = n===0;
  const count = get('count');
  const extra = tai.exams[exam]?.status;
  count.textContent = total ? n+' de '+total+' disponibles · '+pool.filter(x=>!answered.has(x.q.id)).length+' sin contestar'
    : (!archive && extra && extra!=='definitiva' ? 'Activa el archivo y las adaptaciones para practicar esta selección.' : 'Sin preguntas para estos filtros.');
  return {pool,n,label:['TAI',topic,get('part').selectedOptions[0].textContent,exam && get('exam').selectedOptions[0].textContent].filter(Boolean).join(' · ')};
}
function bindTaiFilters() {
  const panel = document.querySelector('#tai-panel');
  if (!panel) return;
  const topic = document.querySelector('#tai-topic');
  topic.value = topic.dataset.topic;
  document.querySelector('#tai-limit').value = '20';
  panel.addEventListener('change',taiSelection);
  taiSelection();
}
// Solo se interpretan fragmentos de código, énfasis y las imágenes locales
// referenciadas por nombre. Los ejemplos de HTML son siempre texto.
function examText(value) {
  return escapeHtml(value).replace(/```[a-z0-9#+-]*\r?\n([\s\S]*?)```|`([^`\n]+)`|\*\*([^*\n]+)\*\*|!\[([^\n]*?)\]\(figuras\/([\w-]+\.png)\)/gi,
    (_,block,code,bold,alt,file) => file ? '<img loading="lazy" src="'+(tai.pictures?.[file]||'tai/figuras/'+file)+'" alt="'+alt+'">' :
    block!==undefined ? '<code class="tai-code">'+block.trimEnd()+'</code>' :
    code!==undefined ? '<code>'+code+'</code>' : '<strong>'+bold+'</strong>');
}
function taiContext(q,item) {
  if (!q.tai) return '';
  const ref = item.ref||q.tai;
  const section = tai.sections[ref.section];
  const status = examFor(ref).status;
  if (status==='práctica') return '<p class="notice">Adaptación de ForjaTIC · Corrección propia</p>';
  return (status!=='definitiva'?'<p class="notice">Archivo TAI · Plantilla '+status+'. Practica con la versión del examen.</p>':'')+
    (section.context?'<details class="tai-context"><summary>Leer enunciado y datos del supuesto</summary><div class="tai-text">'+examText(section.context)+'</div></details>':'');
}
function taiCorrection(q,item) {
  const ref = item.ref||q.tai, sec = tai.sections[ref.section], exam = examFor(ref);
  const link = (url,text) => '<a href="'+escapeHtml(url)+'" target="_blank" rel="noopener">'+escapeHtml(text)+' ↗</a>';
  if (exam.credit==='ForjaTIC') {
    return '<p class="source">'+link(sec.url,'Adaptada de ForjaTIC · '+exam.label+' · pregunta '+ref.number+' de la web')+' · Resolución propia</p>';
  }
  if (exam.credit==='Archivo') {
    return '<p class="source">'+link(sec.url,'Adaptada del TAI · '+exam.label+' · '+sec.title+' · '+(ref.reserve?'reserva ':'pregunta ')+ref.number)+' · '+
      link(sec.key,'Plantilla '+exam.status+' del original')+' · Enunciado, opciones y explicación propios</p>';
  }
  const notes = q.tai.notes;
  return (notes?.some(Boolean)?'<details><summary>Por qué se descartan las otras opciones</summary>'+
    notes.map((note,i)=>note?'<p class="tai-text"><strong>'+String.fromCharCode(65+i)+'.</strong> '+examText(q.tai.options[i])+'<br>'+examText(note)+'</p>':'').join('')+'</details>':'')+
    '<p class="source">'+link(sec.url,'TAI · '+exam.label+' · '+sec.title+' · '+(ref.reserve?'reserva ':'pregunta ')+ref.number)+' · '+
    link(sec.key,'Plantilla '+exam.status+' · '+q.tai.answer)+' · Explicación '+(exam.credit==='Archivo'?'propia':'de OpoTAI')+'</p>';
}