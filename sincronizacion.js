const cloud = (() => {
  const {validate,snapshot,combine}=window.progressData;
  const emptyState={active:null,history:[]};
  const baseKey='opoasturias.sync.base.v1';
  let base;
  try {base=JSON.parse(localStorage.getItem(baseKey));} catch {}
  if(!validate(base)) base=emptyState;
  let online=false, pending=false, running=false, timer, status='Guardado en este navegador';
  const network=location.protocol==='https:' || ['localhost','127.0.0.1'].includes(location.hostname);
  function message(text) {
    status=text;
    const label=document.querySelector('#cloud-status');
    if(label) label.textContent=text;
    const dialog=document.querySelector('#cloud-message');
    if(dialog) dialog.textContent=text;
  }
  async function request(method,body) {
    const response=await fetch('/api/progreso',{
      method,cache:'no-store',signal:AbortSignal.timeout(15000),
      ...(body?{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})
    });
    const data=await response.json().catch(()=>({}));
    return {code:response.status,data};
  }
  function apply(data) {
    if(JSON.stringify(snapshot(state))===JSON.stringify(data)) return;
    const activeChanged=stable(state.active)!==stable(data.active);
    for(const key of Object.keys(snapshot(state))) delete state[key];
    Object.assign(state,data);
    persist(false);
    // Retain a test's position and controls while the user is interacting.
    if(activeChanged && location.hash==='#sesion' ||
       !main.contains(document.activeElement) || document.activeElement===main) render(false);
  }
  async function synchronize() {
    if(!network || running) return;
    running=true;
    pending=false;
    try {
      let response=await request('GET');
      if(response.code===401) {
        online=false;
        message('Progreso local · Inicia sesión para sincronizar');
        return;
      }
      if(response.code!==200) throw Error();
      online=true;
      for(let i=0;i<4;i++) {
        const {revision,data:remote}=response.data;
        if(!Number.isInteger(revision) || remote && !validate(remote)) throw Error();
        const local=snapshot(state);
        const merged=remote?combine(base,local,remote):local;
        if(!validate(merged)) {message('El progreso necesita revisión antes de sincronizar');return;}
        // PostgreSQL can return JSON keys in a different order.
        const unchanged=remote && stable(merged)===stable(remote);
        if(!unchanged) {
          const saved=await request('PUT',{revision,data:merged});
          if(saved.code===409) {response=saved;continue;}
          if(saved.code!==200) throw Error();
        }
        const current=snapshot(state);
        const changed=stable(current)!==stable(local);
        base=merged;
        try {localStorage.setItem(baseKey,JSON.stringify(base));} catch {}
        apply(changed?combine(local,current,merged):merged);
        if(changed) pending=true;
        message(pending?'Cambios pendientes de subir':'Sincronizado con Neon');
        return;
      }
      pending=true;
      message('Cambios pendientes de subir');
    } catch {
      message('Sin conexión con Neon · Progreso local');
    } finally {
      running=false;
      if(pending && online) queue();
    }
  }
  function stable(x) {
    if(Array.isArray(x)) return '['+x.map(stable).join(',')+']';
    if(x && typeof x==='object') return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+stable(x[k])).join(',')+'}';
    return JSON.stringify(x);
  }
  function queue() {
    pending=true;
    if(!online) return;
    message('Cambios pendientes de subir');
    clearTimeout(timer);
    timer=setTimeout(synchronize,900);
  }
  function show() {
    const dialog=popover('Mi cuenta y mis datos',
      '<p id="cloud-message" role="status"></p><form id="cloud-login"><label>Clave privada<input type="password" maxlength="512" autocomplete="current-password" required></label><button class="button primary">Iniciar sesión y sincronizar</button></form>'+
      '<div class="actions"><button class="button" id="cloud-signout">Cerrar sesión</button><button class="button" id="cloud-sync">Sincronizar ahora</button></div>'+
      '<h3 class="space">Copia de seguridad</h3><div class="actions"><button class="button" id="cloud-export">Exportar JSON</button><button class="button" id="cloud-import">Restaurar JSON</button><input id="cloud-file" type="file" accept=".json,application/json" hidden></div>');
    const get=id=>dialog.querySelector('#'+id);
    get('cloud-message').textContent=status;
    get('cloud-login').hidden=!network;
    get('cloud-sync').hidden=!network;
    get('cloud-signout').hidden=!network;
    get('cloud-login').onsubmit=async e=>{
      e.preventDefault();
      const input=e.target.querySelector('input');
      const key=input.value;
      input.value='';
      try {
        const result=await request('POST',{key});
        if(result.code===200) {await synchronize();return;}
        message(result.code===401?'Clave incorrecta':'Acceso privado pendiente de configurar en Vercel');
      } catch {message('No se pudo conectar con Vercel');}
    };
    get('cloud-signout').onclick=async()=>{
      try {
        if((await request('DELETE')).code!==200) throw Error();
        online=false;
        message('Sesión cerrada · La copia local sigue disponible');
      } catch {message('No se pudo cerrar la sesión');}
    };
    get('cloud-sync').onclick=synchronize;
    get('cloud-export').onclick=()=>download('opoasturias-'+new Date().toISOString().slice(0,10)+'.json',
      JSON.stringify({format:'opoasturias',version:1,data:snapshot(state)},null,2),'application/json');
    const file=get('cloud-file');
    get('cloud-import').onclick=()=>file.click();
    file.onchange=async()=>{
      const selected=file.files[0];
      file.value='';
      if(!selected) return;
      try {
        if(selected.size>12_000_000) throw Error();
        const json=JSON.parse(await selected.text());
        const data=json.format==='opoasturias' && json.version===1?json.data:json;
        if(!validate(data) || data.history.some(a=>a.items.some(x=>!knownItem(x))) ||
            data.active?.items.some(x=>!knownItem(x))) throw Error();
        if(!confirm('¿Incorporar esta copia? Se conservarán los tests actuales y se aplicarán las valoraciones de la copia.')) return;
        apply(combine(emptyState,data,snapshot(state)));
        queue();
        dialog.close();
        render(false);
      } catch {message('El archivo no contiene una copia de progreso válida');}
    };
  }
  function knownItem(item) {
    return (Object.hasOwn(byQuestion,item.id)||archivedTopics.has(item.id)) &&
      (!item.ref || Object.hasOwn(tai.sections,item.ref.section));
  }
  function start() {
    if(!network) return;
    synchronize();
    window.addEventListener('online',synchronize);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden) synchronize();});
    setInterval(()=>{if(!document.hidden) synchronize();},30000);
  }
  return {queue,show,start,get status(){return status;}};
})();
