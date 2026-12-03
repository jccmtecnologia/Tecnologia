/* ===== PAU_CONV: generación pura de exámenes del simulacro PAU (esquema v1) =====
   PAU_CONV.makeExam(conv, data, {rng, id}) → objeto de examen inmutable, sin DOM, sin almacenamiento y sin estado
   compartido entre instancias. pau.js lo crea una vez con (PAU_CFG, PAU_DATA) y se lo pasa a la pantalla.

   conv  configuración v1 de una convocatoria: el bloque "pau" de asignatura.json (PAU_CFG). Se usan exercises y units;
         el resto (textos, extra) lo usa la pantalla. Se copia y se congela: cambiar conv después no afecta al examen.
   data  PAU_DATA (tools/pau_data.js): bancos de problemas por laboratorio, JSON puro. Solo se lee: makeExam copia en
         profundidad data.labs y congela la copia, así que ningún objeto o array del examen (problemas, apartados,
         laboratorios, grupos, pools, configuración, resultados de exam) es de data, de conv ni de otro examen, y cambiar
         data después no afecta al examen. data no se congela ni se modifica.
   rng   contrato: función sin argumentos que devuelve un número finito en [0, 1). Se llama una vez por hueco al sortear
         (draw), en el orden de los huecos, como el código anterior. Si rng no es una función, makeExam lanza TypeError;
         si una llamada devuelve otra cosa, draw lanza RangeError y no devuelve ningún examen. Por defecto, cryptoRng:
         crypto.getRandomValues; si el entorno no tiene crypto lanza Error (nunca recurre a Math.random).
   id    identificador de la convocatoria. En v1 todavía no existe (llega con convocatorias en PR-05): por defecto
         conv.id si lo hay, o null.

   Aislamiento: cada examen tiene sus propios datos, congelados de forma recursiva; exam(idx) devuelve cada vez objetos
   nuevos y congelados que solo apuntan a datos congelados de ese examen.

   El objeto devuelto conserva los nombres de window.__pau: EX, SLOTS, P, MAX, encode, decode, draw, exam, penalty,
   y añade id, esquema (1), conf (la configuración congelada), rng y expand (para los pools de «Fuera del modelo»). */
(function(G){
'use strict';
const AB='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function cryptoRng(){
  const c=G.crypto||(typeof globalThis!=='undefined'&&globalThis.crypto);
  if(!c||typeof c.getRandomValues!=='function')throw new Error('PAU_CONV: este navegador no ofrece crypto.getRandomValues; no se puede sortear un examen');
  const a=new Uint32Array(1);c.getRandomValues(a);return a[0]/4294967296}

const deepFreeze=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)){Object.freeze(o);Object.values(o).forEach(deepFreeze)}return o};
/* copia profunda: la configuración (asignatura.json) y PAU_DATA (salida de JSON.stringify en pau_data.js) son JSON puro */
const clone=o=>o==null?o:JSON.parse(JSON.stringify(o));

function makeExam(conv,data,opts){
  opts=opts||{};
  const rng=opts.rng===undefined?cryptoRng:opts.rng;
  if(typeof rng!=='function')throw new TypeError('PAU_CONV.makeExam: rng tiene que ser una función que devuelva un número en [0, 1)');
  if(!conv||!Array.isArray(conv.exercises)||!Array.isArray(conv.units))throw new TypeError('PAU_CONV.makeExam: conv no es una configuración v1 (faltan exercises o units)');
  if(!data||!data.labs)throw new TypeError('PAU_CONV.makeExam: data no es PAU_DATA (falta labs)');
  /* datos propios de esta instancia: copias profundas congeladas (nada apunta a conv, a data ni a otro examen) */
  const C=deepFreeze(clone(conv)),LABS=deepFreeze(clone(data.labs));

  /* problemas: mapa propio de esta instancia */
  const P={};Object.values(LABS).forEach(l=>l.groups.forEach(g=>g.p.forEach(p=>{P[l.id+':'+p.id]=deepFreeze(Object.assign({lab:l.id},p))})));
  Object.freeze(P);
  const expand=(lab,refs)=>{const out=[];refs.forEach(r=>{const L=LABS[lab];const g=L.groups.find(x=>x.k===r);
   if(g)g.p.forEach(p=>out.push(lab+':'+p.id));else if(P[lab+':'+r])out.push(lab+':'+r);else console.warn('PAU: no existe',lab,r)});
   return Object.freeze(out.filter((x,i)=>out.indexOf(x)===i))};

  /* ejercicios y huecos (1a, 1b, 2a, 2b, 3a, 3b, 4) */
  const EX=C.exercises.map(e=>Object.freeze(Object.assign({},e,{lab:LABS[e.lab],opts:Object.freeze(e.comp?[Object.freeze({k:'',pool:expand(e.lab,e.comp)})]:[Object.freeze({k:'a',pool:expand(e.lab,e.a)}),Object.freeze({k:'b',pool:expand(e.lab,e.b)})])})));
  const SLOTS=[];EX.forEach((e,i)=>e.opts.forEach(o=>SLOTS.push(Object.freeze({ex:i,k:o.k,pool:o.pool}))));
  Object.freeze(EX);Object.freeze(SLOTS);
  const MAX=EX.reduce((a,e)=>a+e.pts,0);

  /* código del examen: un símbolo por hueco + letra de control (formato v1, sin cambios) */
  const check=idx=>AB[idx.reduce((a,v,i)=>a+(v+1)*(i+3),7)%32];
  function encode(idx){const s=idx.map(v=>AB[v]).join('')+check(idx);return s.replace(/(.{4})(?=.)/g,'$1-')}
  function decode(code){const s=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
   if(s.length!==SLOTS.length+1)return null;const idx=[...s.slice(0,-1)].map(ch=>AB.indexOf(ch));
   if(idx.some((v,i)=>v<0||v>=SLOTS[i].pool.length))return null;return check(idx)===s.slice(-1)?idx:null}
  const rnd=()=>{const x=rng();if(typeof x!=='number'||!(x>=0&&x<1))throw new RangeError('PAU_CONV: el rng devolvió '+String(x)+'; tiene que ser un número en [0, 1)');return x};
  /* sorteo: un índice por hueco; avoid (Set de ids) evita repetir problemas entre versiones si quedan otros */
  function draw(avoid){return SLOTS.map(s=>{const free=s.pool.map((_,i)=>i).filter(i=>!(avoid&&avoid.has(s.pool[i])));const L=free.length?free:s.pool.map((_,i)=>i);return L[Math.floor(rnd()*L.length)]})}
  /* ejercicios del examen con el problema de cada opción: objetos nuevos y congelados en cada llamada */
  const exam=idx=>Object.freeze(EX.map((e,i)=>Object.freeze({e,opts:Object.freeze(e.opts.map(o=>{const si=SLOTS.findIndex(s=>s.ex===i&&s.k===o.k);return Object.freeze({k:o.k,p:P[SLOTS[si].pool[idx[si]]]})}))})));

  /* penalización por unidades (global en el examen) */
  const penalty=n=>{for(const [lim,v] of C.units)if(lim==null||n<=lim)return v;return 0};

  const id=opts.id!==undefined?opts.id:(C.id!==undefined?C.id:null);
  return Object.freeze({id,esquema:1,conf:C,EX,SLOTS,P,MAX,encode,decode,draw,exam,penalty,rng:rnd,expand})}

G.PAU_CONV=Object.freeze({makeExam,cryptoRng,AB});
})(typeof window!=='undefined'?window:globalThis);
