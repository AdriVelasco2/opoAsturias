// Los exámenes antiguos permanecen en el equipo de estudio. En una
// instalación nueva se verifica el contenido de cada archivo de OpoTAI.
(async () => {
  const data = window.taiData;
  const root = 'https://raw.githubusercontent.com/AcidClawX41/OpoTAI-Entrenador-Oposicion-TAI/'+data.version+'/data/banks/';
  const key = 'v1-'+data.version+'-'+data.archive.length;
  const main = document.querySelector('main');
  function script(src) {
    return new Promise((resolve,reject)=>{
      const tag=document.createElement('script');
      tag.src=src;
      tag.onload=resolve;
      tag.onerror=reject;
      document.head.appendChild(tag);
    });
  }
  async function cache(value) {
    const db=await new Promise((resolve,reject)=>{
      const req=indexedDB.open('opoasturias.tai',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('archivo');
      req.onerror=()=>reject(req.error);
      req.onsuccess=()=>resolve(req.result);
    });
    try {
      return await new Promise((resolve,reject)=>{
        const tx=db.transaction('archivo',value?'readwrite':'readonly');
        const store=tx.objectStore('archivo');
        const job=value?store.put(value,key):store.get(key);
        tx.oncomplete=()=>resolve(job.result);
        tx.onabort=()=>reject(tx.error);
      });
    } finally { db.close(); }
  }
  async function read(path,sha) {
    const response=await fetch(root+path,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(15000)});
    if (!response.ok) throw new Error('No se pudo leer '+path);
    const bytes=await response.arrayBuffer();
    const digest=await crypto.subtle.digest('SHA-256',bytes);
    const actual=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
    if (actual!==sha) throw new Error('Huella diferente en '+path);
    return bytes;
  }
  async function collect() {
    const source=new Map(), contexts={}, images={};
    await Promise.all(Object.entries(data.hashes).map(async ([id,sha])=>{
      const bytes=await read('oficiales/tai-'+id+'.json',sha);
      const bank=JSON.parse(new TextDecoder().decode(bytes));
      for (const section of bank.sections) {
        const name=id+'-'+section.id;
        if (section.statement) contexts[name]=section.statement
          .replace(/^!\[.*?\]\(assets\/[^)]+\.svg\).*?$|^\*Original .*?\*\s*$/gm,'')
          .replace(/\(assets\/([\w-]+)\/([\w-]+\.png)\)/g,'(figuras/$1_$2)').trim();
        for (const item of [...section.questions,...section.reserve]) source.set(item.id,item);
      }
    }));
    const questions=data.archive.map(row=>{
      const orig=source.get(row.id);
      if (!orig || orig.annulled || orig.answer!==row.answer) throw new Error('Revisar '+row.id);
      return {...row,prompt:orig.text,options:orig.options,explanation:orig.explanation,notes:orig.option_notes};
    });
    await Promise.all(Object.entries(data.images).map(async ([file,sha])=>{
      const bytes=await read('assets/'+file.replace('_','/'),sha);
      const reader=new FileReader();
      images[file]=await new Promise((resolve,reject)=>{
        reader.onload=()=>resolve(reader.result);
        reader.onerror=()=>reject(reader.error);
        reader.readAsDataURL(new Blob([bytes],{type:'image/png'}));
      });
    }));
    return {questions,contexts,images};
  }
  async function restore() {
    if (location.protocol==='file:' || ['localhost','127.0.0.1','[::1]'].includes(location.hostname)) {
      await script('tai/privado.js').catch(()=>{});
      if (window.archivoTAI) return window.archivoTAI;
    }
    const saved=await cache().catch(()=>null);
    if (saved) return saved;
    main.textContent='Preparando el archivo histórico del TAI para estudiar sin conexión…';
    const result=await collect();
    await cache(result).catch(()=>{ data.cacheFailed=true; });
    return result;
  }
  try {
    const archive=await restore();
    for (const [id,text] of Object.entries(archive.contexts)) {
      if (data.sections[id]) data.sections[id].context=text;
    }
    data.questions.push(...archive.questions);
    data.pictures=archive.images;
  } catch (e) {
    console.warn('Archivo histórico TAI temporalmente sin conexión',e);
    data.missing=true;
  }
  await script('tai.js');
  await script('app.js');
})().catch(err=>{
  document.querySelector('main').textContent='No se pudo iniciar la web. Comprueba los archivos de la aplicación y recarga la página.';
  console.error(err);
});
