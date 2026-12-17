(function () {
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const id = value => typeof value === 'string' && /^[a-z0-9][a-z0-9_-]{0,135}$/i.test(value);
const topic = value => typeof value === 'string' && /^(G|I|II|III)-[1-9][0-9]?$/.test(value);
const time = value => Number.isSafeInteger(value) && value>=0 && value<8.64e15;
const item = x => object(x) && id(x.id) && [null,0,1,2,3].includes(x.selected) &&
  Array.isArray(x.order) && x.order.length===4 && new Set(x.order).size===4 && x.order.every(n=>[0,1,2,3].includes(n)) &&
  (x.ref===undefined || object(x.ref) && id(x.ref.section) && Number.isInteger(x.ref.number)) &&
  (x.reserve===undefined || typeof x.reserve==='boolean') && (x.marked===undefined || typeof x.marked==='boolean');
const config = x => x==null || object(x) && Array.isArray(x.ids) && x.ids.length<=28 && x.ids.every(topic) &&
  (x.size==='Todas' || Number.isSafeInteger(x.size) && x.size>0) &&
  (x.minutes==null || Number.isInteger(x.minutes) && x.minutes>=1 && x.minutes<=600) &&
  ['part','source','exam','history'].every(k=>x[k]===undefined || typeof x[k]==='string' && x[k].length<140);
const test = x => object(x) && id(x.id) && typeof x.label==='string' && x.label.length<=400 &&
  id(x.mode) && config(x.config) && Array.isArray(x.items) && x.items.length>0 && x.items.length<=4000 && x.items.every(item);

function validate(data) {
  if(!object(data) || !Array.isArray(data.history) || !data.history.every(x=>test(x)&&time(x.date))) return false;
  const a=data.active;
  if(a!==null && (!test(a) || !Number.isInteger(a.index) || a.index<0 || a.index>=a.items.length || !(a.deadline===null || time(a.deadline)))) return false;
  return (data.study===undefined || object(data.study) && Object.entries(data.study).every(([k,x])=>
    topic(k) && object(x) && typeof x.studied==='boolean' && Number.isInteger(x.level) && x.level>=0 && x.level<=5)) &&
    (data.topicSets===undefined || Array.isArray(data.topicSets) && data.topicSets.every(x=>
      object(x) && typeof x.name==='string' && x.name.length<=40 && x.name.trim() && Array.isArray(x.topics) && x.topics.every(topic))) &&
    (data.dark===undefined || typeof data.dark==='boolean') &&
    (data.goal===undefined || Number.isInteger(data.goal) && data.goal>=1 && data.goal<=99999) &&
    ['clockEnd','paused'].every(k=>data[k]===undefined || time(data[k]));
}

function snapshot(state) {
  const clean={history:state.history,active:state.active};
  for(const key of ['study','topicSets','dark','goal','clockEnd','paused'])
    if(state[key]!==undefined) clean[key]=state[key];
  return JSON.parse(JSON.stringify(clean));
}
function same(a,b) {
  if(a===b) return true;
  if(!a || !b || typeof a!=='object' || typeof b!=='object' || Array.isArray(a)!==Array.isArray(b)) return false;
  const keys=Object.keys(a);
  return keys.length===Object.keys(b).length && keys.every(k=>Object.hasOwn(b,k)&&same(a[k],b[k]));
}
const choose = (base,local,remote) => same(base,local)?remote:local;
const own = (map,key) => Object.hasOwn(map,key)?map[key]:undefined;
const records = (a,b,c,merge) => Object.fromEntries([...new Set([...Object.keys(a),...Object.keys(b),...Object.keys(c)])]
  .map(k=>[k,merge(own(a,k),own(b,k),own(c,k))]).filter(([,v])=>v!==undefined));
const sets = data => Object.fromEntries((data.topicSets||[]).map(g=>[g.name,g]));

function combine(base,local,remote) {
  const history=[...new Map([...remote.history,...local.history].map(x=>[x.id,x])).values()].sort((a,b)=>b.date-a.date);
  let active=choose(base.active,local.active,remote.active);
  if(local.active?.id && local.active.id===remote.active?.id && local.active.id===base.active?.id) {
    active={...active,items:active.items.map((item,i)=>({
      ...item,
      selected:choose(base.active.items[i]?.selected,local.active.items[i]?.selected,remote.active.items[i]?.selected),
      marked:!!choose(base.active.items[i]?.marked,local.active.items[i]?.marked,remote.active.items[i]?.marked)
    }))};
  }
  if(history.some(a=>a.id===active?.id)) active=null;
  const study=records(base.study||{},local.study||{},remote.study||{},(a,b,c)=>{
    if(!b || !c) return choose(a,b,c);
    return {studied:choose(a?.studied,b.studied,c.studied),level:choose(a?.level,b.level,c.level)};
  });
  const result={history,active,study,topicSets:Object.values(records(sets(base),sets(local),sets(remote),choose))};
  for(const k of ['dark','goal','clockEnd','paused']) {
    const value=choose(base[k],local[k],remote[k]);
    if(value!==undefined) result[k]=value;
  }
  if(result.clockEnd) delete result.paused;
  return result;
}

const api={validate,snapshot,combine};
if(typeof module==='object') module.exports=api;
else window.progressData=api;
})();
