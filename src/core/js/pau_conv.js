/* ===== PAU_CONV: generación pura de exámenes del simulacro PAU (esquema v1) =====
   PAU_CONV.makeExam(conv, data, {rng, id}) → objeto de examen inmutable, sin DOM, sin almacenamiento y sin estado
   compartido entre instancias. pau.js lo crea una vez con la convocatoria predeterminada y PAU_DATA.

   conv  convocatoria v1: el bloque config de asignatura.json (PAU_CFG) más id y congelacion (de PAU_CONVS). Se usan
         exercises, units, extra.labs, id y congelacion; el resto (textos) lo usa la pantalla. Se copia y se congela.
         congelacion = {huecos: [{ejercicio, opcion, problemas: ["lab:id", …]}], fueraDelModelo: [{lab, problemas}]}:
         las listas de src/<asignatura>/pau/<id>.json (D-19). Con ellas, los pools son exactamente esas listas en ese
         orden (la posición es el índice que guarda el código), aunque los bancos cambien. Tienen que corresponder a conv
         (un hueco por opción de cada ejercicio y los laboratorios de extra.labs, en orden; ids existentes, del
         laboratorio del hueco, sin repetir, ≤ 32 por hueco); si no, TypeError (el build lo garantiza: validar_pau.py).
         Sin congelacion (null o ausente), los pools se expanden desde los grupos de conv, como antes de PR-05b.
   data  PAU_DATA (tools/pau_data.js), JSON puro. Solo se lee: makeExam copia en profundidad data.labs y congela la
         copia, así que ningún objeto o array del examen es de data, de conv ni de otro examen. P lleva todos los
         problemas del banco (la hoja de problemas del profesorado los usa), también los que no están congelados.
   rng   contrato: función sin argumentos que devuelve un número finito en [0, 1). Se llama una vez por hueco al sortear
         (draw), en el orden de los huecos. Si rng no es una función, makeExam lanza TypeError; si una llamada devuelve
         otra cosa, draw lanza RangeError y no devuelve ningún examen. Por defecto, cryptoRng: crypto.getRandomValues;
         si el entorno no tiene crypto lanza Error (nunca recurre a Math.random).
   id    identificador de la convocatoria: por defecto conv.id (en el simulacro, «2025-26»), o null.

   Aislamiento: cada examen tiene sus propios datos, congelados de forma recursiva; exam(idx) devuelve cada vez objetos
   nuevos y congelados que solo apuntan a datos congelados de ese examen.

   El objeto devuelto conserva los nombres de window.__pau: EX, SLOTS, P, MAX, encode, decode, draw, exam, penalty y XL
   («Fuera del modelo» con sus pools), y añade id, esquema (1), congelada (pools de la congelación), conf (la
   convocatoria congelada), rng y expand (expansión de grupos de v1). */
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

  /* listas congeladas (D-19): se comprueban contra conv y data antes de usarlas; nunca un examen a medias */
  const CG=C.congelacion==null?null:C.congelacion,XC=(C.extra&&C.extra.labs)||[];
  let HP=null,XP=null;
  if(CG!==null){
    const mal=m=>{throw new TypeError('PAU_CONV.makeExam: la congelación no corresponde a la convocatoria: '+m)};
    if(typeof CG!=='object'||!Array.isArray(CG.huecos)||!Array.isArray(CG.fueraDelModelo))mal('tiene que ser {huecos: [...], fueraDelModelo: [...]}');
    const esp=[];C.exercises.forEach((e,i)=>(e.comp?['']:['a','b']).forEach(k=>esp.push([i+1,k,e.lab])));
    if(CG.huecos.length!==esp.length)mal(CG.huecos.length+' huecos y la configuración tiene '+esp.length);
    const vistos=new Set();
    const lista=(L,lab,donde,max)=>{
      if(!Array.isArray(L)||!L.length)mal(donde+': la lista de problemas falta o está vacía');
      if(max&&L.length>max)mal(donde+': '+L.length+' problemas; el código v1 admite '+max);
      L.forEach(x=>{if(typeof x!=='string'||!Object.prototype.hasOwnProperty.call(P,x))mal(donde+': «'+x+'» no existe en los bancos');
        if(P[x].lab!==lab)mal(donde+': «'+x+'» no es de '+lab);
        if(vistos.has(x))mal(donde+': «'+x+'» repetido');vistos.add(x)});
      return L};
    HP=CG.huecos.map((h,j)=>{const [ej,k,lab]=esp[j];
      if(!h||h.ejercicio!==ej||(h.opcion||'')!==k)mal('el hueco '+(j+1)+' tiene que ser el '+ej+k);
      return lista(h.problemas,lab,'hueco '+ej+k,AB.length)});
    if(CG.fueraDelModelo.length!==XC.length||CG.fueraDelModelo.some((x,j)=>!x||x.lab!==XC[j].lab))
      mal('los laboratorios de «Fuera del modelo» tienen que ser los de extra.labs ('+XC.map(l=>l.lab).join(', ')+')');
    XP=CG.fueraDelModelo.map(x=>lista(x.problemas,x.lab,'Fuera del modelo '+x.lab,0));
  }

  /* ejercicios y huecos (1a, 1b, 2a, 2b, 3a, 3b, 4): pools congelados o, sin congelación, expandidos desde los grupos */
  let h=0;const pool=(lab,refs)=>HP?HP[h++]:expand(lab,refs);
  const EX=C.exercises.map(e=>Object.freeze(Object.assign({},e,{lab:LABS[e.lab],opts:Object.freeze(e.comp?[Object.freeze({k:'',pool:pool(e.lab,e.comp)})]:[Object.freeze({k:'a',pool:pool(e.lab,e.a)}),Object.freeze({k:'b',pool:pool(e.lab,e.b)})])})));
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

  /* «Fuera del modelo»: laboratorios de extra.labs con su pool (congelado o, sin congelación, como hacía pau.js) */
  const XL=Object.freeze((XP?XC.map((l,j)=>Object.assign({},l,{pool:XP[j]}))
   :XC.filter(l=>LABS[l.lab]).map(l=>Object.assign({},l,{pool:expand(l.lab,l.groups)})).filter(l=>l.pool.length)).map(Object.freeze));

  const id=opts.id!==undefined?opts.id:(C.id!==undefined?C.id:null);
  return Object.freeze({id,esquema:1,congelada:CG!==null,conf:C,EX,SLOTS,P,MAX,encode,decode,draw,exam,penalty,XL,rng:rnd,expand})}

G.PAU_CONV=Object.freeze({makeExam,cryptoRng,AB});
})(typeof window!=='undefined'?window:globalThis);
