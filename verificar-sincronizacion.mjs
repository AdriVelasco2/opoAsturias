import assert from 'node:assert/strict';
import {neonConfig} from '@neondatabase/serverless';
import api from './api/progreso.mjs';
import progress from './datos-progreso.js';

process.env.OPO_ACCESS_KEY='clave-de-prueba';
process.env.DATABASE_URL='postgresql://test:test@db.invalid/test';
let row=null;
neonConfig.fetchFunction=async(_url,options)=>{
  const {query,params}=JSON.parse(options.body);
  let rows=[];
  const fields=[{name:'revision',dataTypeID:23}];
  if(query.includes('SELECT')) {
    fields.push({name:'data',dataTypeID:3802});
    if(row) rows=[[String(row.revision),JSON.stringify(row.data)]];
  } else if(query.includes('INSERT') && !row) {
    row={revision:1,data:JSON.parse(params[0])};
    rows=[['1']];
  } else if(query.includes('UPDATE') && row.revision===Number(params[1])) {
    row={revision:row.revision+1,data:JSON.parse(params[0])};
    rows=[[String(row.revision)]];
  }
  return Response.json({rows,fields});
};
const origin='https://app.example';
function send(method,value,cookie,from=origin) {
  return api.fetch(new Request(origin+'/api/progreso',{
    method,headers:{origin:from,...cookie?{cookie}:{},'content-type':'application/json'},
    ...value?{body:JSON.stringify(value)}:{}
  }));
}
assert.equal((await send('GET')).status,401);
assert.equal((await send('POST',{key:'incorrecta'})).status,401);
assert.equal((await send('POST',{key:process.env.OPO_ACCESS_KEY},null,'https://other.example')).status,403);
async function login() {
  const response=await send('POST',{key:process.env.OPO_ACCESS_KEY});
  assert.equal(response.status,200);
  const cookie=response.headers.get('set-cookie');
  assert.match(cookie,/Secure; HttpOnly; SameSite=Strict/);
  return cookie.split(';')[0];
}
const cookie=await login();
const base={active:null,history:[]};
const a={...base,study:{'G-1':{studied:true,level:0}},topicSets:[{name:'__proto__',topics:['G-1']}]};
const b={...base,study:{'G-2':{studied:false,level:3}}};
const merged=progress.combine(base,b,a);
assert(progress.validate(merged));
assert.deepEqual(merged.study,{...a.study,...b.study});
assert.deepEqual(merged.topicSets,a.topicSets);
assert.equal((await send('PUT',{revision:0,data:a},cookie)).status,200);
assert.equal((await send('PUT',{revision:0,data:b},cookie)).status,409);
assert.equal((await send('PUT',{revision:1,data:merged},cookie)).status,200);
assert.deepEqual((await (await send('GET',null,await login())).json()).data,merged);
for (const key of ['', '   ']) {
  process.env.OPO_ACCESS_KEY=key;
  assert.equal((await send('POST',{key})).status,503);
}
delete process.env.OPO_ACCESS_KEY;
assert.equal((await send('GET',null,cookie)).status,503);
console.log('Acceso privado, revisión concurrente y recuperación probados con transporte Neon simulado.');
