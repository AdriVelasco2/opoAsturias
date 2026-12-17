import {createHash, createHmac, timingSafeEqual} from 'node:crypto';
import {neon} from '@neondatabase/serverless';
import progressData from '../datos-progreso.js';
const {validate}=progressData;

const cookie = '__Host-opoasturias';
const lifetime = 60 * 60 * 24 * 30;
const headers = {'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff'};
const reply = (status, data, extra={}) => Response.json(data,{status,headers:{...headers,...extra}});
const digest = value => createHash('sha256').update(value).digest();
const equal = (a,b) => timingSafeEqual(digest(a),digest(b));
const sign = (time,key) => createHmac('sha256',key).update('opoasturias:'+time).digest('base64url');

export default {async fetch(request) {
  const key = process.env.OPO_ACCESS_KEY;
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!key || key.length < 32 || !url) return reply(503,{error:'Sin configurar'});
  const method=request.method;
  if (method !== 'GET' && request.headers.get('sec-fetch-site') !== 'same-origin' &&
      request.headers.get('origin') !== new URL(request.url).origin) return reply(403,{error:'Origen no permitido'});
  if (method === 'POST') {
    const body = await readBody(request,2048);
    if (!body || typeof body.key !== 'string' || !equal(body.key,key)) return reply(401,{error:'Clave incorrecta'});
    const time = String(Math.floor(Date.now()/1000)+lifetime);
    return reply(200,{ok:true},{'Set-Cookie':cookie+'='+time+'.'+sign(time,key)+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+lifetime});
  }
  if (method === 'DELETE') return reply(200,{ok:true},{'Set-Cookie':cookie+'=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0'});
  const token=(request.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(cookie+'='));
  const [expires, signature] = (token?.slice(cookie.length+1)||'').split('.');
  if (!signature || !/^\d{10}$/.test(expires) || Number(expires)<=Date.now()/1000 ||
      !equal(signature,sign(expires,key))) return reply(401,{error:'Inicia sesión'});
  if (!['GET','PUT'].includes(method)) return reply(405,{error:'Método no permitido'});
  try {
    const sql = neon(url);
    await sql`CREATE TABLE IF NOT EXISTS opoasturias_progress (
      id integer PRIMARY KEY CHECK (id = 1), revision integer NOT NULL, data jsonb NOT NULL
    )`;
    if (method === 'PUT') {
      const body=await readBody(request,3_000_000);
      if (!body || !Number.isSafeInteger(body.revision) || body.revision<0 || !validate(body.data))
        return reply(400,{error:'Copia de progreso inválida o demasiado grande'});
      const data=JSON.stringify(body.data);
      const rows=body.revision===0
        ? await sql`INSERT INTO opoasturias_progress VALUES (1,1,${data}::jsonb) ON CONFLICT DO NOTHING RETURNING revision`
        : await sql`UPDATE opoasturias_progress SET data=${data}::jsonb, revision=revision+1
                    WHERE id=1 AND revision=${body.revision} RETURNING revision`;
      if (rows.length) return reply(200,rows[0]);
      const [current]=await sql`SELECT revision,data FROM opoasturias_progress WHERE id=1`;
      return reply(409,current || {revision:0,data:null});
    }
    const [current]=await sql`SELECT revision,data FROM opoasturias_progress WHERE id=1`;
    return reply(200,current || {revision:0,data:null});
  } catch {
    return reply(503,{error:'Neon no está disponible'});
  }
}};

async function readBody(request,limit) {
  if (!request.body || !request.headers.get('content-type')?.startsWith('application/json')) return null;
  try {
    const reader=request.body.getReader();
    const decoder=new TextDecoder();
    let size=0, json='';
    while (true) {
      const {value,done}=await reader.read();
      if(done) break;
      size+=value.length;
      if(size>limit) {await reader.cancel();return null;}
      json+=decoder.decode(value,{stream:true});
    }
    return JSON.parse(json+decoder.decode());
  } catch {return null;}
}
