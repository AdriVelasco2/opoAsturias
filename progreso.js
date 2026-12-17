// La valoración es independiente de los tests y del estado de lectura.
const knowledgeLevels=['Sin valorar','Muy bajo','Bajo','Medio','Alto','Muy alto'];
const topicStatus=id=>state.study?.[id] || {studied:false,level:0};
const archivedTopics=new Map(window.taiData.archive.map(q=>[q.id,q.topic]));
const itemTopic=item=>byQuestion[item.id]?.topic || archivedTopics.get(item.id);
const accuracy=({right,wrong})=>right+wrong?fmt.format(100*right/(right+wrong))+' %':'—';
const quantity=(n,word)=>n+' '+word+(n===1?'':'s');

function topicRecords() {
  const records=Object.fromEntries(program.map(t=>[t.id,{tests:[],right:0,wrong:0,blank:0}]));
  for(const attempt of state.history) {
    const parts=new Map();
    for(const item of attempt.items) {
      const topic=itemTopic(item);
      if(item.reserve || !records[topic]) continue;
      if(!parts.has(topic)) parts.set(topic,[]);
      parts.get(topic).push(item);
    }
    for(const [id,items] of parts) {
      const score=tally(items), record=records[id];
      record.tests.push({attempt,score});
      for(const field of ['right','wrong','blank']) record[field]+=score[field];
    }
  }
  return records;
}

function studiedCheck(id) {
  return `<input type="checkbox" data-studied="${id}" aria-label="He estudiado ${id}" ${topicStatus(id).studied?'checked':''}>`;
}
function levelSelect(id) {
  const level=topicStatus(id).level;
  return `<select data-level="${id}" aria-label="Mi nivel de conocimientos en ${id}">${knowledgeLevels.map((name,i)=>
    `<option value="${i}" ${i===level?'selected':''}>${i?i+' · ':''}${name}</option>`).join('')}</select>`;
}
function studyEditor(id) {
  return `<section class="card study-editor">
    <label>${studiedCheck(id)}He estudiado este tema</label>
    <label>Mi nivel de conocimientos ${levelSelect(id)}</label>
    <a class="text-link" href="#progreso">Ver progreso ${icon('arrow',16)}</a>
  </section>`;
}
function topicHistory(id) {
  const record=topicRecords()[id];
  return `<section class="card panel topic-history">
    <div class="split"><h2>Historial de tests</h2><span class="code">${record.tests.length} ${record.tests.length===1?'test':'tests'}</span></div>
    ${record.tests.length?`<p>${record.right+record.wrong?'<b>'+accuracy(record)+'</b> de aciertos sobre '+quantity(record.right+record.wrong,'respuesta')+'.':'Todas las preguntas quedaron en blanco.'} En los tests mixtos se cuentan solo las preguntas de ${id}. Se excluyen las reservas del simulacro.</p>
    <div class="attempts">${record.tests.map(({attempt,score})=>`
      <a href="#resultado/${attempt.id}/${id}">
        <div><small>${dateFmt.format(attempt.date)}</small>
        <strong>${escapeHtml(attempt.label)}</strong>
        <small>${quantity(score.right,'acierto')} · ${quantity(score.wrong,'fallo')} · ${score.blank} en blanco</small></div>
        <b>${fmt.format(score.net)} / ${score.total}<small>Netos</small></b>${icon('arrow',17)}
      </a>`).join('')}</div>`:'<p>Aquí aparecerán los tests que incluyan preguntas de este tema.</p>'}
    ${href('tests/'+id,'Practicar '+id,'button')}
  </section>`;
}

function progressSummary(records) {
  const statuses=program.map(t=>topicStatus(t.id));
  const done=statuses.filter(s=>s.studied).length;
  const percent=Math.round(100*done/program.length);
  const practiced=Object.values(records).filter(r=>r.right+r.wrong).length;
  const assessed=statuses.filter(s=>s.level).length;
  return `<section class="card study-overview">
    <div class="study-total">
      <strong class="study-ring" style="--pct:${percent}%">${percent} %</strong>
      <div><h2>${done} de ${program.length} temas estudiados</h2>
      <p>${quantity(assessed,'valorado')} · ${quantity(practiced,'practicado')}</p></div>
    </div>
    <div class="study-blocks">${groups.map(([block,label])=>{
      const topics=program.filter(t=>t.block===block);
      const n=topics.filter(t=>topicStatus(t.id).studied).length;
      return `<div><div class="split">${label}<b>${n} / ${topics.length}</b></div>
        <progress aria-label="Temas estudiados de ${label}" value="${n}" max="${topics.length}"></progress></div>`;
    }).join('')}</div>
  </section>`;
}
function progressPage() {
  return header('Seguimiento','Progreso','Marca los temas que has estudiado y compara tu valoración con los resultados de los tests.')+
    `<section class="card panel split cloud-panel"><div><h2>Mi cuenta y mis datos</h2><p id="cloud-status" role="status">${cloud.status}</p></div><button class="button" id="cloud-open">Sincronizar o gestionar copias</button></section>
    <div id="study-summary"></div>
    <div class="split space"><h2>Estado por tema</h2>${href('estadisticas','Ver estadísticas →','text-link')}</div>
    <div class="study-filters">
      <select id="study-block" aria-label="Filtrar por bloque"><option value="">Todos los bloques</option>
        ${groups.map(([id,label])=>`<option value="${id}">${label}</option>`).join('')}
      </select>
      <select id="study-filter" aria-label="Filtrar por estado">
        <option value="">Todos los temas</option><option value="pending">Sin estudiar</option>
        <option value="done">Estudiados</option><option value="unrated">Sin valorar</option>
        <option value="low">Nivel bajo o muy bajo</option><option value="untried">Sin practicar</option>
      </select>
      <span class="muted" id="visible-topics" role="status"></span>
    </div>
    <div id="study-rows"></div>
    <p class="muted space">El porcentaje de aciertos se calcula sobre las respuestas de cada tema, sin contar blancos ni reservas del simulacro. Abre un tema para ver su historial.</p>`;
}
function progressRows(records) {
  const block=byId('study-block').value, filter=byId('study-filter').value;
  const topics=program.filter(t=>{
    if(block && t.block!==block) return false;
    const {studied,level}=topicStatus(t.id), record=records[t.id];
    switch(filter) {
      case 'pending':return !studied;
      case 'done':return studied;
      case 'unrated':return !level;
      case 'low':return level===1 || level===2;
      case 'untried':return !record.right && !record.wrong;
      default:return true;
    }
  });
  byId('visible-topics').textContent=topics.length+' de '+program.length+' temas';
  byId('study-rows').innerHTML=topics.length?`<div class="card rows">
    <div class="study-row study-head"><span>Tema</span><span>Estudiado</span><span>Mi nivel</span><span>Tests</span><span>Aciertos</span></div>
    ${topics.map(t=>{
      const r=records[t.id];
      return `<div class="study-row" data-record="${t.id}">
        <a href="#tema/${t.id}"><span class="code">${t.id}</span>${escapeHtml(t.title)}</a>
        <label>${studiedCheck(t.id)}<span>Estudiado</span></label>
        ${levelSelect(t.id)}
        <a class="history-count" href="#tema/${t.id}/historial" aria-label="Historial de ${t.id}, ${quantity(r.tests.length,'test')}">${r.tests.length}<span> ${r.tests.length===1?'test':'tests'}</span></a>
        <div><b>${accuracy(r)}</b><small>${r.right+r.wrong} resp.</small></div>
      </div>`;
    }).join('')}</div>`:empty('No hay temas con esos filtros.');
}
function bindStudy(page) {
  const records=page==='progreso'?topicRecords():null;
  if(records) {
    byId('cloud-open').onclick=cloud.show;
    byId('study-summary').innerHTML=progressSummary(records);
    progressRows(records);
  }
  const container=main.querySelector(records?'#study-rows':'.study-editor');
  if(!container) return;
  if(records) for(const key of ['study-block','study-filter']) byId(key).onchange=()=>progressRows(records);
  container.onchange=e=>{
    const input=e.target, id=input.dataset.studied || input.dataset.level;
    if(!byTopic[id]) return;
    const status={...topicStatus(id)};
    if(input.dataset.studied) status.studied=input.checked;
    else status.level=Number(input.value);
    (state.study??={})[id]=status;
    persist();
    if(storageFailed && !main.querySelector('.save-error')) {
      main.insertAdjacentHTML('afterbegin','<p class="notice save-error" role="alert">No se han podido guardar los cambios en este navegador.</p>');
      byId('save-status').textContent='Sin guardado local';
    }
    if(!records) return;
    byId('study-summary').innerHTML=progressSummary(records);
    if(byId('study-filter').value) {
      const key=input.dataset.studied?'studied':'level';
      progressRows(records);
      (container.querySelector('[data-'+key+'="'+id+'"]') || byId('study-filter')).focus({preventScroll:true});
    }
  };
}
