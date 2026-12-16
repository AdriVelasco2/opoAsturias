const topicIds = () => program.map(t=>t.id);
const topicSets = () => state.topicSets || [];
const byId = id => document.getElementById(id);
// Agrupamos las adaptaciones sustituidas sin reescribir los ID del historial.
const questionKey = id => tai.replaced[id] && loadedIds.has(tai.replaced[id]) ? tai.replaced[id] : id;
const archiveReview = filter => ['wrong','due','marked','repeated'].includes(filter);
function reviewSchedule() {
  const latest=new Map(), due=new Set(), marked=new Set(), today=dayNumber(Date.now());
  const gaps=[1,3,7,14,30];
  for (const attempt of [...state.history].reverse()) {
    const day=dayNumber(attempt.date);
    for(const item of attempt.items) {
      if(item.reserve || !byQuestion[item.id]) continue;
      const id=questionKey(item.id);
      if(item.marked) marked.add(id);
      else if(item.selected!==null) marked.delete(id);
      if(item.selected===null) continue;
      const old=latest.get(id);
      // Repetir varias veces en un día no adelanta el siguiente intervalo.
      const level=item.selected!==0 ? -1 : old && old.level>=0 ?
        Math.min(gaps.length-1,old.level+Number(day>old.day)) : 0;
      latest.set(id,{day,level,next:day+(gaps[level]||1)});
    }
  }
  for(const [id,x] of latest) if(x.next<=today) due.add(id);
  return {latest,due,marked};
}
function presetOptions() {
  return `<option value="">Todo el temario</option>`+
    groups.map(([id,label])=>`<option value="${id}">${label}</option>`).join('')+
    (topicSets().length?'<optgroup label="Mis grupos">'+topicSets().map((g,i)=>`<option value="set-${i}">${escapeHtml(g.name)}</option>`).join('')+'</optgroup>':'')+
    '<optgroup label="Por tema">'+program.map(t=>`<option value="${t.id}">${t.id} · ${escapeHtml(t.title)}</option>`).join('')+'</optgroup>';
}
function presetIds(value) {
  if(value.startsWith('set-')) return topicSets()[Number(value.slice(4))]?.topics || [];
  return program.filter(t=>!value || t.block===value || t.id===value).map(t=>t.id);
}
function sizeControl(all=true) {
  return `<fieldset class="size"><legend>Número de preguntas</legend><div class="sizes">
    ${[10,20,30,50,...all?['Todas']:[]].map(n=>`<button type="button" data-size="${n}" aria-pressed="${n===20}">${n}</button>`).join('')}
    <input id="amount" aria-label="Otra cantidad de preguntas" type="number" placeholder="Otra" min="1" step="1" inputmode="numeric">
  </div></fieldset>`;
}
function bindSize(initial,update) {
  let size=initial;
  const input=byId('amount');
  const buttons=[...main.querySelectorAll('[data-size]')];
  function paint() {
    for(const b of buttons) b.setAttribute('aria-pressed',String(size)===b.dataset.size);
    input.classList.toggle('chosen',!buttons.some(b=>b.getAttribute('aria-pressed')==='true'));
  }
  for(const b of buttons) b.onclick=()=>{size=Number(b.dataset.size)||'Todas';input.value='';paint();update();};
  input.oninput=()=>{size=input.valueAsNumber;paint();update();};
  paint();
  if(input.classList.contains('chosen') && Number.isInteger(size)) input.value=size;
  return ()=>size;
}
const isAmount = n => n==='Todas' || Number.isSafeInteger(n) && n>0;
let quickDraft=null;
function bindQuickTest() {
  const select=byId('quick-topics'), startButton=byId('quick-start');
  const read=bindSize(20,update);
  function config(){return {ids:presetIds(select.value),size:read(),part:'theory',balance:true};}
  function update(){
    const total=filterQuestions(config()).length;
    startButton.disabled=!isAmount(read()) || !total;
    startButton.innerHTML=icon('shuffle',18)+(read()>total?'Empezar con '+total+' preguntas':'Empezar test');
  }
  select.onchange=update;
  byId('customize').onclick=()=>{quickDraft={...config(),size:isAmount(read())?read():20};};
  startButton.onclick=()=>launchTest(config());
  update();
}
function filterQuestions(config,schedule) {
  const {ids,source,part,history,exam,archive}=config;
  const topics=new Set(ids);
  const includePrior=!source && archiveReview(history);
  const candidates=source==='tai'?taiPool:includePrior?[...bank,...taiPool.filter(q=>examFor(q.tai).status!=='definitiva')]:bank;
  if(history==='repeated' && !schedule.repeated) {
    const misses=repeatMisses();
    schedule.repeated={
      ids:new Set(misses.flatMap(m=>[...m.ids].map(questionKey))),
      keys:new Set(misses.map(m=>m.topic+'|'+m.concept))
    };
  }
  const pool=[];
  for(const q of candidates) {
    if(!topics.has(q.topic)) continue;
    if(source==='real' && !q.source || source==='own' && (q.source || q.reference)) continue;
    if(history) {
      const key=questionKey(q.id), result=schedule.latest.get(key);
      if(history==='marked' && !schedule.marked.has(key)) continue;
      if(history==='repeated' && !schedule.repeated.ids.has(key) &&
         (q.tai && examFor(q.tai).status!=='definitiva' || !schedule.repeated.keys.has(q.topic+'|'+(q.reviewConcept||q.concept)))) continue;
      if(history==='pending' && result || history==='wrong' && result?.level!==-1 ||
          history==='due' && !schedule.due.has(key)) continue;
    }
    const ref=q.tai?taiReference(q,source==='tai'?exam:'',part,includePrior || source==='tai'&&archive):null;
    if(q.tai?!ref:part==='case'||part==='reserve') continue;
    pool.push({q,ref});
  }
  return pool;
}
function shuffle(items) {
  const result=[...items];
  for(let i=result.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1));
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}
// Las dos variantes de una tarjeta se separan si hay suficientes conceptos.
function drawQuestions(pool,size,balance) {
  const seen=new Set(), first=[], rest=[];
  for(const item of shuffle(pool)) {
    const key=item.q.pair || item.q.id;
    (seen.has(key)?rest:first).push(item);
    seen.add(key);
  }
  const n=size==='Todas'?pool.length:Math.min(size,pool.length);
  if(!balance) return first.concat(rest).slice(0,n);
  const buckets=new Map(), picked=[];
  for(const item of rest.reverse().concat(first.reverse())) {
    if(!buckets.has(item.q.topic)) buckets.set(item.q.topic,[]);
    buckets.get(item.q.topic).push(item);
  }
  while(picked.length<n && buckets.size) {
    for(const [id,items] of shuffle([...buckets])) {
      picked.push(items.pop());
      if(!items.length) buckets.delete(id);
      if(picked.length===n) break;
    }
  }
  return picked;
}
function launchTest(config) {
  if(!isAmount(config.size)) return;
  const pool=filterQuestions(config,reviewSchedule());
  const picked=drawQuestions(pool,config.size,config.balance);
  if(!picked.length) return;
  const group=topicSets().find(g=>g.topics.length===config.ids.length && g.topics.every(id=>config.ids.includes(id)));
  const title=config.ids.length===1 ? byTopic[config.ids[0]].title : group?.name ||
    (config.ids.length===program.length?'Test mixto':config.ids.length>4?config.ids.length+' temas':config.ids.join(' · '));
  const tag=({due:'Repaso espaciado',wrong:'Últimos fallos',pending:'Sin contestar',marked:'Mis dudas',repeated:'Conceptos con fallos repetidos'})[config.history];
  const label=[config.source==='tai'?'TAI':config.source==='real'?'Exámenes reales':'',tag,title].filter(Boolean).join(' · ');
  const refs=new Map();
  for(const {q,ref} of picked) if(ref) refs.set(q.id,{section:ref.section,number:ref.number,reserve:!!ref.reserve});
  openTest('personal',label,picked.map(x=>x.q),refs,config.minutes,config);
}
function testBuilder(route) {
  return header('Primer ejercicio','Tests y simulacros','Elige temas de cualquier bloque y combina las preguntas a tu medida.')+
    (state.active?'<div class="notice">Tienes un test en curso. '+href('sesion','Continuar test →','inline')+'</div>':'')+
    `<div class="test-tabs">
      <a href="#tests" ${!['tai','simulacro'].includes(route)?'aria-current="page"':''}>${icon('sliders',17)}A medida</a>
      <a href="#tests/tai" ${route==='tai'?'aria-current="page"':''}>Exámenes TAI</a>
      <a href="#tests/simulacro" ${route==='simulacro'?'aria-current="page"':''}>Simulacro</a>
    </div>`+
    (route==='simulacro'?`<section class="card panel"><h2>Simulacro de turno libre</h2><p>50 preguntas específicas, 10 generales y 10 de reserva. Dispones de 70 minutos. Cada fallo resta un tercio y las reservas se corrigen por separado.</p><button class="button primary" data-start="simulacro">Empezar simulacro</button></section>`:
    `<div class="builder">
      <section class="card panel picker">
        <div class="split"><h2>Temas <small id="picked"></small></h2><button class="plain text-link" id="toggle-all">Quitar todos</button></div>
        <div id="saved-sets"></div>
        <input id="find-topic" type="search" placeholder="Buscar por código, tema o concepto…" aria-label="Buscar temas">
        <div id="topic-picker">${groups.map(([id,label])=>`
          <details data-block="${id}">
            <summary>${label} <small></small></summary>
            <button class="plain text-link" data-toggle="${id}"></button>
            ${program.filter(t=>t.block===id).map(t=>`<label class="check"><input type="checkbox" value="${t.id}"><span class="code">${t.id}</span>${escapeHtml(t.title)}</label>`).join('')}
          </details>`).join('')}</div>
        <button id="save-set" class="button">${icon('folder',17)}Guardar grupo de temas</button>
      </section>
      <section class="card panel settings">
        <h2>Configurar test</h2>
        ${sizeControl()}
        <label>Procedencia<select id="origin">
          <option value="">Banco completo</option><option value="real">Exámenes reales y adaptaciones</option><option value="tai">Solo TAI</option><option value="own">Elaboración propia</option>
        </select></label>
        ${taiFilters()}
        <div class="field-pair">
          <label>Tipo<select id="part"><option value="theory">Teoría</option><option value="">Teoría y supuestos</option><option value="case">Supuestos TAI</option><option value="reserve">Reservas TAI</option></select></label>
          <label>Historial<select id="attempt-filter"><option value="">Cualquiera</option><option value="pending">Sin contestar</option><option value="wrong">Última respuesta fallida</option><option value="marked">Mis dudas</option><option value="repeated">Fallos repetidos por concepto</option><option value="due">Repaso de hoy</option></select></label>
        </div>
        <label class="check"><input id="balance" type="checkbox" checked>Repartir por igual entre temas</label>
        <label class="check"><input id="timed" type="checkbox">Limitar tiempo</label>
        <label id="time-field" hidden>Minutos hasta la entrega automática<input type="number" id="minutes" value="20" min="1" max="600" required></label>
        <div id="pool-count" role="status"></div>
        <button id="build-start" class="button primary wide">${icon('shuffle',18)}Empezar test</button>
        <p class="muted">Selección aleatoria sin repetir preguntas. Cada fallo resta un tercio. La corrección aparece al entregar.</p>
      </section>
    </div>`)+
    (tai.missing?'<p class="notice">Falta el archivo TAI de 2016 a 2021. Recarga con conexión para recuperar sus preguntas y resultados.</p>':'')+
    (tai.cacheFailed?'<p class="notice">No se pudo guardar el archivo para su uso sin conexión.</p>':'')+
    `<div class="actions space"><button class="button" data-start="rapido">Mixto · 12 preguntas</button><button class="button" data-start="oficial">Exámenes reales · 32 preguntas</button></div>`+taiCredits();
}
function bindBuilder(route,topic) {
  if(!byId('topic-picker')) return;
  const draft=quickDraft||{};
  quickDraft=null;
  const schedule=reviewSchedule();
  const inputs=[...main.querySelectorAll('#topic-picker input')];
  const blocks=[...main.querySelectorAll('[data-block]')];
  const select=ids=>inputs.forEach(x=>x.checked=ids.includes(x.value));
  const selected=()=>inputs.filter(x=>x.checked).map(x=>x.value);
  const one=byTopic[route]?.id || byTopic[topic]?.id;
  select(draft.ids || (one?[one]:topicIds()));
  if(one) blocks.find(x=>x.dataset.block===byTopic[one].block).open=true;
  const read=bindSize(draft.size||20,update);
  byId('origin').value=route==='tai'?'tai':'';
  byId('attempt-filter').value=draft.history || ({hoy:'due',fallos:'wrong',dudas:'marked',repetidos:'repeated'})[route]||'';
  byId('part').value=draft.part ?? (byId('attempt-filter').value || one && route!=='tai'?'':'theory');
  byId('balance').checked=draft.balance ?? true;
  if(draft.minutes) {
    byId('timed').checked=true;
    byId('minutes').value=draft.minutes;
  }
  if(draft.exam) byId('tai-exam').value=draft.exam;
  byId('tai-archive').checked=!!draft.archive;
  // Al cambiar de pestaña se mantienen los temas, la cantidad y el tiempo.
  const tabs=main.querySelectorAll('.test-tabs a');
  for(const tab of [tabs[0],tabs[1]]) tab.onclick=event=>{
    if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || tab.hash===location.hash) return;
    quickDraft=config();
    if(!isAmount(quickDraft.size)) quickDraft.size=20;
  };
  byId('origin').onchange=()=>{
    const onlyTai=byId('origin').value==='tai';
    const tab=tabs[Number(onlyTai)];
    tabs[Number(!onlyTai)].removeAttribute('aria-current');
    tab.setAttribute('aria-current','page');
    if(location.hash!==tab.hash) history.replaceState(null,'',tab.hash);
  };
  function config() {
    return {ids:selected(),size:read(),part:byId('part').value,source:byId('origin').value,
      exam:byId('tai-exam').value, archive:byId('tai-archive').checked,history:byId('attempt-filter').value,
      balance:byId('balance').checked,minutes:byId('timed').checked?byId('minutes').valueAsNumber:null};
  }
  function update() {
    const c=config();
    byId('picked').textContent=c.ids.length+' / '+program.length;
    byId('save-set').disabled=!c.ids.length;
    byId('toggle-all').textContent=c.ids.length?'Quitar todos':'Seleccionar todos';
    for(const block of blocks) {
      const n=block.querySelectorAll('input:checked').length,total=block.querySelectorAll('input').length;
      block.querySelector('small').textContent=n+' / '+total;
      block.querySelector('button').textContent=n===total?'Quitar bloque':'Seleccionar bloque';
    }
    byId('tai-panel').hidden=c.source!=='tai';
    byId('time-field').hidden=c.minutes===null;
    const pool=filterQuestions(c,schedule);
    const total=pool.length;
    const n=c.size==='Todas'?total:Math.min(c.size,total);
    const available=new Set(pool.map(x=>x.q.topic)).size;
    const warning=!c.ids.length?'Selecciona al menos un tema.':!isAmount(c.size)?'Escribe una cantidad entera mayor que cero.':
      c.minutes!==null&&!byId('minutes').checkValidity()?'Elige entre 1 y 600 minutos enteros.':
      !total?(c.source==='tai'&&!c.archive&&tai.exams[c.exam]&&tai.exams[c.exam].status!=='definitiva'?
        'Activa el archivo y las adaptaciones para este examen.':'No hay preguntas para esta combinación. Prueba con otros filtros.'):'';
    byId('build-start').disabled=!!warning;
    byId('pool-count').textContent=warning || [
      n+' de '+total+(total===1?' pregunta disponible':' preguntas disponibles'),
      !c.source && archiveReview(c.history) && pool.some(x=>x.ref && examFor(x.ref).status!=='definitiva')?'Incluye preguntas de archivo que ya practicaste':'',
      c.size>total?'Se usarán todas las disponibles':'',
      available<c.ids.length?'Hay preguntas en '+available+' de los '+c.ids.length+' temas':'',
      c.balance && n<available?(n===1?'Se elegirá un tema al azar':'Se elegirán '+n+' temas al azar'):''
    ].filter(Boolean).join(' · ');
  }
  function showGroups() {
    byId('saved-sets').innerHTML=topicSets().map((g,i)=>`<span><button class="plain" data-load="${i}">${escapeHtml(g.name)} (${g.topics.length})</button><button class="plain" aria-label="Eliminar grupo ${escapeHtml(g.name)}" data-remove="${i}">${icon('x',15)}</button></span>`).join('');
  }
  byId('saved-sets').onclick=e=>{
    const button=e.target.closest('button');
    if(!button) return;
    if(button.dataset.load!==undefined) select(topicSets()[button.dataset.load].topics);
    else if(confirm('¿Eliminar este grupo guardado? Los temas y el historial se conservan.')) {
      state.topicSets.splice(Number(button.dataset.remove),1);persist();showGroups();
    }
    update();
  };
  byId('save-set').onclick=()=>{
    const d=popover('Guardar grupo de temas',`<p>${selected().join(' · ')}</p><form><label>Nombre del grupo<input type="text" maxlength="40" placeholder="Ej. Redes y sistemas" required></label><button class="button primary">Guardar</button></form>`);
    const field=d.querySelector('input');
    field.focus();
    field.oninput=()=>field.setCustomValidity('');
    d.querySelector('form').onsubmit=e=>{
      e.preventDefault();
      const name=field.value.trim();
      if(!name || topicSets().some(g=>normalize(name)===normalize(g.name))) {
        field.setCustomValidity(name?'Ya hay un grupo con ese nombre.':'Escribe un nombre.');field.reportValidity();return;
      }
      (state.topicSets??=[]).push({name,topics:selected()});persist();d.close();showGroups();
    };
  };
  byId('toggle-all').onclick=()=>{select(selected().length?[]:topicIds());update();};
  for(const block of blocks) block.querySelector('button').onclick=()=>{
    const check=!!block.querySelector('input:not(:checked)');
    block.querySelectorAll('input').forEach(x=>x.checked=check);update();
  };
  byId('find-topic').oninput=e=>{
    const search=normalize(e.target.value.trim());
    for(const input of inputs) {
      const t=byTopic[input.value];
      input.closest('label').hidden=!normalize([t.id,t.title,t.label,...t.points].join(' ')).includes(search);
    }
    for(const b of blocks){b.hidden=!b.querySelector('label:not([hidden])');b.open=!!search;}
    byId('topic-picker').classList.toggle('no-match',blocks.every(b=>b.hidden));
  };
  main.querySelector('.builder').addEventListener('change',update);
  byId('minutes').oninput=update;
  byId('build-start').onclick=()=>{update();if(!byId('build-start').disabled) launchTest(config());};
  showGroups(); update();
}
