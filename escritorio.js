const icons = {
  inicio:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-8H9v8H4a1 1 0 0 1-1-1Z',
  temario:'M12 6C8 3 5 4 2 4v15c3-1 6-1 10 1 4-2 7-2 10-1V4c-3 0-6-1-10 2v14',
  tests:'M9 5H5v16h14V5h-4M9 3h6v4H9zM8 13l3 3 5-6',
  practico:'M9 7V4h6v3M2 7h20v14H2zM2 12q10 4 20 0M12 13v3',
  progreso:'M12 3a9 9 0 1 0 9 9M8 11l4 4 9-10',
  estadisticas:'M4 20V10m6 10V4m6 16v-7m5 7H2',
  repaso:'M3 4v6h6M3 10a9 9 0 1 1 1 7M12 7v6l3 2',
  metodos:'m1 9 11-5 11 5-11 5zM5 11v6q7 5 14 0v-6m3-1v6',
  outside:'M14 3h7v7m0-7L10 14M9 5H3v16h16v-6',
  timer:'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0M10 2h4m-2 0v3m6 3 2-2m-8 8 3-4',
  calendar:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M8 14h1m3 0h1m3 0h1m-9 3h1m3 0h1',
  moon:'M20.5 14A9 9 0 0 1 10 3.5a9 9 0 1 0 10.5 10.5Z',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  arrow:'M4 12h16m-6-6 6 6-6 6',
  check:'m5 12 5 5L20 6',
  bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
  shuffle:'M3 6h2c6 0 8 12 14 12h2m-3-3 3 3-3 3M3 18h2q2 0 4-3m5-6q2-3 5-3h2m-3-3 3 3-3 3',
  target:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 6-6m-1 1V4l3-3v3h3l-3 3z',
  fire:'M12 22c5 0 8-4 8-8 0-3-1-5-3-7 0 3-2 4-3 4 1-5-1-8-4-10 1 5-6 8-6 14 0 4 3 7 8 7zm0 0c-4-1-3-5 0-8 0 2 3 3 3 5 0 1-1 3-3 3z',
  edit:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
  menu:'M3 6h18M3 12h18M3 18h18',
  x:'M5 5l14 14m0-14L5 19',
  plus:'M4 12h16M12 4v16',
  play:'m6 3 14 9-14 9z',
  sliders:'M3 7h5m4 0h9M3 17h9m4 0h5M8 4h4v6H8zM12 14h4v6h-4z',
  folder:'M2 5h8l2 2h10v13H2zM2 10h20'
};
function icon(id,size=20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[id]}"/></svg>`;
}
const dayNumber = time => {
  const d=new Date(time);
  return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
};
const humanDate = time => {
  const str=new Date(time).toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  return str[0].toUpperCase()+str.slice(1);
};
function frame(section) {
  document.documentElement.dataset.theme=state.dark?'dark':'light';
  nav.innerHTML=navigation.map(([route,label,group])=>
    (group?'<div class="nav-caption">'+group+'</div>':'')+
    `<a href="#${route}" ${route===section?'aria-current="page"':''}>${icon(route)}${label}</a>`).join('')+
    `<a href="${window.bopa}" target="_blank" rel="noopener">${icon('outside')}Consultar BOPA</a>`;
  document.querySelector('#save-status').textContent=storageFailed?'Sin guardado local':'Guardado en este navegador';
  document.querySelector('.sidebar').classList.remove('expanded');
  document.querySelector('#topbar').innerHTML=`
    <button class="plain mobile-toggle" aria-label="Menú" aria-expanded="false" aria-controls="nav">${icon('menu')}</button>
    <span class="today">${icon('calendar',18)}${humanDate(Date.now())}</span>
    <div class="tools"><button id="focus-open" aria-label="Temporizador de estudio" class="plain">${icon('timer',19)}<span id="focus-label">Temporizador</span></button>
    <button id="theme" class="plain" aria-label="Activar modo ${state.dark?'claro':'oscuro'}">${icon(state.dark?'sun':'moon')}</button></div>`;
  const toggle=document.querySelector('.mobile-toggle');
  toggle.onclick=()=>toggle.setAttribute('aria-expanded',document.querySelector('.sidebar').classList.toggle('expanded'));
  nav.onclick=()=>{document.querySelector('.sidebar').classList.remove('expanded'); toggle.setAttribute('aria-expanded','false');};
  document.querySelector('#theme').onclick=()=>{state.dark=!state.dark; persist(); frame(section);};
  document.querySelector('#focus-open').onclick=focusClock;
  updateClock();
}
function popover(title,body) {
  const dialog=document.createElement('dialog');
  dialog.className='card panel';
  dialog.setAttribute('aria-labelledby','dialog-title');
  dialog.innerHTML=`<div class="split"><h2 id="dialog-title">${title}</h2><button class="plain close" aria-label="Cerrar">${icon('x')}</button></div>${body}`;
  document.body.append(dialog);
  dialog.querySelector('.close').onclick=()=>dialog.close();
  dialog.onclose=()=>dialog.remove();
  dialog.showModal();
  return dialog;
}
function updateClock() {
  const label=document.querySelector('#focus-label');
  if(!label) return;
  const seconds=state.clockEnd?Math.max(0,Math.ceil((state.clockEnd-Date.now())/1000)):state.paused;
  const text=seconds>0?Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):seconds===0?'Tiempo cumplido':'Temporizador';
  label.textContent=text;
  label.classList.toggle('running',seconds>0);
  label.parentElement.setAttribute('aria-label','Temporizador de estudio · '+text);
  const display=document.querySelector('#focus-time');
  if(display) display.textContent=text;
  if(seconds===0) document.querySelector('#focus-pause')?.setAttribute('hidden','');
}
function focusClock() {
  const d=popover('Temporizador de estudio',`<p>Organiza una sesión de concentración. El temporizador funciona aparte del tiempo del test.</p><div id="clock"></div>`);
  const draw=()=>{
    const active=state.clockEnd || state.paused;
    d.querySelector('#clock').innerHTML=active?
      `<strong id="focus-time"></strong><div class="actions"><button class="button primary" id="focus-pause">${state.paused?'Reanudar':'Pausar'}</button><button class="button" id="focus-reset">Reiniciar</button></div>`:
      `<form><label>Minutos<input type="number" min="1" max="240" required value="25"></label><button class="button primary">Iniciar</button></form>`;
    const sync=()=>{persist();draw();};
    if(active) {
      d.querySelector('#focus-reset').onclick=()=>{delete state.clockEnd; delete state.paused; sync();};
      d.querySelector('#focus-pause').onclick=()=>{
        if(state.paused){state.clockEnd=Date.now()+state.paused*1000; delete state.paused;}
        else {state.paused=Math.max(1,Math.ceil((state.clockEnd-Date.now())/1000)); delete state.clockEnd;}
        sync();
      };
    } else d.querySelector('form').onsubmit=e=>{e.preventDefault();state.clockEnd=Date.now()+60000*d.querySelector('input').valueAsNumber;sync();};
    updateClock();
  };
  draw();
}
function weekCard(days,today) {
  const monday=today-(new Date().getDay()+6)%7;
  const goal=state.goal||100;
  const answers=state.history.filter(a=>dayNumber(a.date)>=monday && dayNumber(a.date)<=today)
    .reduce((n,a)=>n+a.items.filter(x=>x.selected!==null&&!x.reserve).length,0);
  return `<section class="card dashboard-card week">
    <div class="split"><h2>${icon('calendar',22)}Mi semana</h2><button id="edit-goal" class="plain" title="Editar objetivo" aria-label="Editar objetivo semanal">${icon('edit',17)}</button></div>
    <div class="week-days">${[...'LMXJVSD'].map((letter,i)=>{
      const day=monday+i;
      const done=days.has(day);
      return `<div class="${day===today?'is-today':''} ${done?'done':''}" title="${done?'Con práctica':'Sin práctica'}">${letter}<span>${done?icon('check',16):new Date(day*86400000).getUTCDate()}</span></div>`;
    }).join('')}</div>
    <div class="split goal">Objetivo semanal <span><b>${answers}</b> / ${goal} preguntas</span></div>
    <progress aria-label="Objetivo de preguntas respondidas" value="${Math.min(answers,goal)}" max="${goal}"></progress>
    <a class="text-link" href="#estadisticas">Ver estadísticas ${icon('arrow',16)}</a>
  </section>`;
}
function dashboard() {
  const s=stats(), today=dayNumber(Date.now());
  const days=new Set(state.history.filter(a=>a.items.some(x=>x.selected!==null&&!x.reserve)).map(a=>dayNumber(a.date)));
  let streak=0;
  for(let d=today-(days.has(today)?0:1);days.has(d);d--) streak++;
  const active=state.active;
  const due=reviewSchedule().due.size;
  const studied=program.filter(t=>topicStatus(t.id).studied);
  const overview=[
    ['temario','Temas estudiados',studied.length+' <small>/ '+program.length+'</small>'],
    ['tests','Tests completados',state.history.length],
    ['target','Aciertos',s.answered?Math.round(s.correct*100/s.answered)+' %':'—'],
    ['fire','Racha actual',streak+' <small>'+(streak===1?'día':'días')+'</small>']
  ];
  return `<section class="hero">
    <p class="eyebrow">Informática · Grupo B · Turno libre</p>
    <h1>Mi cuaderno de estudio</h1>
    <a class="journey" href="#progreso" aria-label="Ver progreso. ${studied.length} de ${program.length} temas estudiados">
      <span aria-hidden="true">${program.map((t,i)=>`<i class="${i<studied.length?'filled':''}"></i>`).join('')}</span>
      ${studied.length}/${program.length} temas
    </a>
    <div class="actions"><a class="button primary" href="#${active?'sesion':'tests'}">${icon(active?'play':'plus',18)}${active?'Continuar test':'Crear test'}</a>
    <a class="button" href="#temario">${icon('temario',18)}Ver temario</a></div>
  </section>
  <div class="overview">${overview.map(([symbol,label,value])=>`<a href="#${symbol==='temario'?'progreso':'estadisticas'}" class="card"><span class="tile-icon">${icon(symbol,22)}</span><div><span>${label}</span><strong>${value}</strong></div></a>`).join('')}</div>
  ${active?`<div class="notice split"><span>${escapeHtml(active.label)} · ${active.items.filter(x=>x.selected!==null).length} de ${active.items.length} respondidas</span>${href('sesion','Continuar →','inline')}</div>`:''}
  ${due?`<div class="notice split"><span>Repaso espaciado · ${due} ${due===1?'pregunta pendiente':'preguntas pendientes'}</span>${href('tests/hoy','Preparar repaso →','inline')}</div>`:''}
  <div class="dashboard">
    <section class="card dashboard-card quick">
      <div class="split"><h2>${icon('bolt',22)}Test rápido</h2><a class="text-link" id="customize" href="#tests">${icon('sliders',16)}Personalizar</a></div>
      <label for="quick-topics">Temas</label><select id="quick-topics">${presetOptions()}</select>
      ${sizeControl(false)}
      <button class="button primary wide" id="quick-start">${icon('shuffle',18)}Empezar test</button>
    </section>
    ${weekCard(days,today)}
  </div>
  <div class="split section-title"><h2>Bloques del temario</h2><a class="text-link" href="#temario">Ver todos ${icon('arrow',16)}</a></div>
  <div class="blocks">${groups.map(([id,label,topics],i)=>`<a href="#temario/${id}" class="card"><div class="split"><span class="code">${i?'Bloque '+id:'General'}</span>${icon('arrow',17)}</div><h3>${label}</h3><div class="trail">${program.filter(t=>t.block===id).map(t=>`<span class="${topicStatus(t.id).studied?'filled':''}"></span>`).join('')}</div>
    <span class="muted">${studied.filter(t=>t.block===id).length} de ${topics.length} estudiados</span></a>`).join('')}</div>`;
}
function bindDashboard() {
  document.querySelector('#edit-goal').onclick=()=>{
    const d=popover('Objetivo semanal',`<p>Cuenta las preguntas respondidas en tests entregados, sin reservas del simulacro.</p><form><label>Preguntas por semana<input type="number" min="1" max="99999" value="${state.goal||100}" required></label><button class="button primary">Guardar</button></form>`);
    d.querySelector('form').onsubmit=e=>{e.preventDefault();state.goal=d.querySelector('input').valueAsNumber;persist();d.close();render(false);};
  };
  bindQuickTest();
}
