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


/* ===== Esquema v2: escenarios y códigos de convocatoria =====
   Se mantiene makeExam (v1) intacto. makeExamV2 solo admite escenarios autorizados, con todos sus valores
   competenciales resueltos (true o false), exactamente cuatro ejercicios (dos optativos y dos únicos: el código guarda
   cuatro bloques y seis huecos) y una asignación posible de problemas distintos a los seis huecos; no activa por sí
   mismo ninguna convocatoria. tools/validar_pau.py (reglas_v2) exige lo mismo antes de generar. */
const V2_EJERCICIOS=4,V2_OPTATIVOS=2;
/* Emparejamiento de huecos con problemas distintos (camino de aumento, Kuhn): devuelve un Map problema → hueco
   que cubre todos los huecos de «huecos» sin usar los ids de «vetados», o null si no existe (condición de Hall). */
function emparejar(SLOTS,huecos,vetados){
  const dueno=new Map();
  const probar=(h,vistos)=>{for(const id of SLOTS[h].pool){if(vetados.has(id)||vistos.has(id))continue;vistos.add(id);
    const o=dueno.get(id);if(o===undefined||probar(o,vistos)){dueno.set(id,h);return true}}return false};
  for(const h of huecos)if(!probar(h,new Set()))return null;
  return dueno;
}
function makeExamV2(conv,data,opts){
  opts=opts||{};
  if(!conv||conv.esquema!==2)throw new TypeError('PAU_CONV.makeExamV2: se necesita esquema 2');
  if(!data||!data.labs)throw new TypeError('PAU_CONV.makeExamV2: faltan los bancos');
  const code=conv.codigo||{};
  if(code.formato!=='v2'||typeof code.etiqueta!=='string'||code.etiqueta.length!==2||
     [...code.etiqueta].some(x=>!AB.includes(x)))throw new TypeError('PAU_CONV.makeExamV2: codigo.formato v2 y etiqueta de dos símbolos obligatorios');
  const width=code.simbolosPorIndice===undefined?1:code.simbolosPorIndice;
  if(width!==1&&width!==2)throw new TypeError('PAU_CONV.makeExamV2: simbolosPorIndice tiene que ser 1 o 2');
  const scenarios=conv.escenarios;
  if(!Array.isArray(scenarios)||!scenarios.length||scenarios.length>AB.length)throw new TypeError('PAU_CONV.makeExamV2: escenarios tiene que ser una lista de 1 a 32 elementos');
  const scenarioIndex=opts.scenarioIndex===undefined?0:opts.scenarioIndex;
  if(!Number.isInteger(scenarioIndex)||scenarioIndex<0||scenarioIndex>=scenarios.length)throw new RangeError('PAU_CONV.makeExamV2: escenario fuera de rango');
  const scenario=scenarios[scenarioIndex];
  if(!scenario||scenario.autorizado!==true)throw new Error('PAU_CONV.makeExamV2: el escenario no está autorizado por el profesorado');
  const rules=conv.reglas||{};
  if(rules.ejercicios!==undefined&&rules.ejercicios!==V2_EJERCICIOS)throw new TypeError('PAU_CONV.makeExamV2: el esquema v2 exige exactamente 4 ejercicios (reglas.ejercicios)');
  if(rules.optativos!==undefined&&rules.optativos!==V2_OPTATIVOS)throw new TypeError('PAU_CONV.makeExamV2: el esquema v2 exige 2 ejercicios optativos y 2 únicos (reglas.optativos)');
  const template=scenario.plantilla;
  if(!Array.isArray(template)||template.length!==V2_EJERCICIOS)throw new TypeError('PAU_CONV.makeExamV2: la plantilla tiene que tener exactamente 4 ejercicios');
  const nOpt=template.filter(x=>x&&x.tipo==='optativo').length;
  const nUnique=template.filter(x=>x&&x.tipo==='unico').length;
  if(nOpt!==V2_OPTATIVOS||nOpt+nUnique!==template.length||
     template.some(x=>!x||!['optativo','unico'].includes(x.tipo)))throw new TypeError('PAU_CONV.makeExamV2: plantilla debe respetar optatividad y ejercicios únicos');
  const blocks=scenario.bloques;
  if(!Array.isArray(blocks)||blocks.length!==V2_EJERCICIOS)throw new TypeError('PAU_CONV.makeExamV2: el escenario guardado debe asignar un bloque a cada uno de los 4 ejercicios');
  const resolved=template.map(e=>e.competencial);
  if(resolved.some(x=>typeof x!=='boolean'))throw new TypeError('PAU_CONV.makeExamV2: competencial null debe resolverse y guardarse en el escenario antes de generar códigos');
  const nComp=template.reduce((n,e,i)=>n+(e.tipo==='unico'&&resolved[i]?1:0),0);
  if(nComp<(rules.competencialesMin===undefined?1:rules.competencialesMin))throw new TypeError('PAU_CONV.makeExamV2: faltan ejercicios únicos competenciales');
  if(rules.opcionesMismoBloque!==false&&template.some((e,i)=>e.tipo==='optativo'&&!blocks[i]))throw new TypeError('PAU_CONV.makeExamV2: un ejercicio optativo necesita un único bloque para sus dos opciones');
  const LABS=deepFreeze(clone(data.labs)),P={};
  Object.values(LABS).forEach(l=>l.groups.forEach(g=>g.p.forEach(p=>{P[l.id+':'+p.id]=deepFreeze(Object.assign({lab:l.id},p))})));
  Object.freeze(P);
  const blockDefs=conv.bloques||{};
  const resolvedBlocks=blocks.map((b,i)=>{
    const id=String(b),def=blockDefs[id];
    if(!/^[1-8]$/.test(id)||!def)throw new TypeError('PAU_CONV.makeExamV2: bloque '+id+' no definido (rango 1-8)');
    if(!def.pool||!Object.keys(def.pool).length)throw new TypeError('PAU_CONV.makeExamV2: bloque '+id+' no tiene pool');
    return id;
  });
  const expand=(lab,refs)=>{
    const L=LABS[lab];if(!L||!Array.isArray(refs))throw new TypeError('PAU_CONV.makeExamV2: pool inválido para '+lab);
    const out=[];
    refs.forEach(ref=>{
      const g=L.groups.find(x=>x.k===ref);
      if(g)g.p.forEach(p=>out.push(lab+':'+p.id));
      else if(P[lab+':'+ref])out.push(lab+':'+ref);
      else throw new TypeError('PAU_CONV.makeExamV2: no existe '+lab+':'+ref);
    });
    return out;
  };
  const marked=conv.competenciales||{};
  const SLOTS=[],EX=[];
  template.forEach((e,i)=>{
    const bid=resolvedBlocks[i],def=blockDefs[bid],all=[],excluded=new Set(def.excluir||[]);
    Object.entries(def.pool).forEach(([lab,refs])=>expand(lab,refs).forEach(id=>{if(!excluded.has(id)&&!all.includes(id))all.push(id)}));
    if(resolved[i]) {
      const filtered=all.filter(id=>Object.prototype.hasOwnProperty.call(marked,id));
      all.splice(0,all.length,...filtered);
    }
    if(!all.length)throw new TypeError('PAU_CONV.makeExamV2: bloque '+bid+' sin problemas elegibles');
    if(all.length>Math.pow(AB.length,width))throw new TypeError('PAU_CONV.makeExamV2: bloque '+bid+' supera '+Math.pow(AB.length,width)+' problemas por hueco');
    if(width===1&&all.length>AB.length)throw new TypeError('PAU_CONV.makeExamV2: bloque '+bid+' supera 32 problemas; declara simbolosPorIndice=2');
    const labName=Object.keys(def.pool).join(', ');
    const optsFor=e.tipo==='optativo'?['a','b']:[''];
    const exercise={name:e.name||('Bloque '+bid),tipo:e.tipo,competencial:resolved[i],bloque:bid,pts:e.pts===undefined?(rules.pts||2.5):e.pts,lab:LABS[Object.keys(def.pool)[0]],opts:[]};
    optsFor.forEach(k=>{
      const pool=Object.freeze(all.slice());
      const slot={ex:i,k,pool,bloque:bid};SLOTS.push(Object.freeze(slot));
      exercise.opts.push(Object.freeze({k,pool}));
    });
    exercise.opts=Object.freeze(exercise.opts);EX.push(Object.freeze(exercise));
  });
  Object.freeze(SLOTS);Object.freeze(EX);
  const TODOS=SLOTS.map((_,i)=>i);
  if(!emparejar(SLOTS,TODOS,new Set()))throw new TypeError('PAU_CONV.makeExamV2: no existe ninguna asignación de problemas distintos para los '+SLOTS.length+' huecos (pools solapados o exclusiones)');
  const MAX=EX.reduce((a,e)=>a+e.pts,0);
  if(Math.abs(MAX-10)>1e-8)throw new TypeError('PAU_CONV.makeExamV2: los puntos deben sumar 10');
  const rng=opts.rng===undefined?cryptoRng:opts.rng;
  if(typeof rng!=='function')throw new TypeError('PAU_CONV.makeExamV2: rng tiene que ser función');
  const rnd=()=>{const x=rng();if(typeof x!=='number'||!(x>=0&&x<1))throw new RangeError('PAU_CONV: rng fuera de [0,1)');return x};
  const checksum=s=>AB[[...s].reduce((a,ch,i)=>a+(AB.indexOf(ch)+1)*(i+3),7)%32];
  const clean=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  /* un código v2 nunca representa dos veces el mismo problema: [hueco, hueco, id] de la primera repetición o null */
  const repetido=indices=>{const visto=new Map();
    for(let i=0;i<indices.length;i++){const id=SLOTS[i].pool[indices[i]];if(visto.has(id))return [visto.get(id),i,id];visto.set(id,i)}
    return null};
  const encode=(indices)=>{
    if(!Array.isArray(indices)||indices.length!==SLOTS.length)throw new TypeError('PAU_CONV: índices v2 incorrectos');
    indices.forEach((v,i)=>{if(!Number.isInteger(v)||v<0||v>=SLOTS[i].pool.length)throw new RangeError('PAU_CONV: índice fuera del pool '+i)});
    const rep=repetido(indices);
    if(rep)throw new RangeError('PAU_CONV: los huecos '+rep[0]+' y '+rep[1]+' repiten el problema '+rep[2]);
    const ix=indices.map(v=>width===1?AB[v]:AB[Math.floor(v/32)]+AB[v%32]).join('');
    const s=code.etiqueta+AB[scenarioIndex]+resolvedBlocks.map(b=>AB[Number(b)-1]).join('')+ix;
    return (s+checksum(s)).replace(/(.{4})(?=.)/g,'$1-');
  };
  const decode=(raw)=>{
    const s=clean(raw);
    // 2 etiqueta + 1 escenario + 4 bloques + índices + 1 checksum.
    if(s.length!==8+SLOTS.length*width||s.slice(0,2)!==code.etiqueta)return null;
    const body=s.slice(0,-1);
    if(checksum(body)!==s.slice(-1))return null;
    const si=AB.indexOf(s[2]);if(si!==scenarioIndex)return null;
    const bs=[...s.slice(3,7)].map(x=>AB.indexOf(x)+1);
    if(bs.some((b,i)=>b!==Number(resolvedBlocks[i])))return null;
    const ix=[];let pos=7;
    for(let i=0;i<SLOTS.length;i++){
      let v;
      if(width===1)v=AB.indexOf(s[pos++]);
      else{const a=AB.indexOf(s[pos++]),b=AB.indexOf(s[pos++]);if(a<0||b<0)return null;v=a*32+b} // cada símbolo, del alfabeto
      if(v<0||v>=SLOTS[i].pool.length)return null;ix.push(v);
    }
    if(repetido(ix))return null;
    return Object.freeze({scenarioIndex:si,bloques:Object.freeze(bs.map(String)),indices:Object.freeze(ix)});
  };
  /* Sorteo hueco a hueco, una llamada a rng por hueco. Solo son candidatos los problemas que dejan una asignación de
     problemas distintos para los huecos que faltan (emparejamiento), así que una elección temprana nunca deja a otro
     hueco sin problema. Cuando ningún candidato bloquea a los demás, el resultado es el mismo que el del sorteo voraz. */
  /* PR-10: draw(avoid) prefiere problemas que no estén en avoid (versiones de un examen impreso); si en un hueco no
     queda ninguno, usa los demás. Sin avoid, el sorteo es exactamente el de siempre (mismas llamadas a rng). */
  const draw=(avoid)=>{
    const chosen=new Set(),out=[];
    SLOTS.forEach((slot,i)=>{
      const resto=TODOS.slice(i+1),M=emparejar(SLOTS,resto,chosen),usados=new Set(M?M.keys():[]);
      const vale=id=>!chosen.has(id)&&M!==null&&(!usados.has(id)||emparejar(SLOTS,resto,new Set([...chosen,id]))!==null);
      let free=slot.pool.map((id,k)=>({id,i:k})).filter(x=>vale(x.id));
      if(avoid&&avoid.size){const f2=free.filter(x=>!avoid.has(x.id));if(f2.length)free=f2}
      if(!free.length)throw new RangeError('PAU_CONV.makeExamV2: no existe asignación de problemas distintos para todos los huecos');
      const pick=free[Math.floor(rnd()*free.length)];
      chosen.add(pick.id);out.push(pick.i);
    });
    return out;
  };
  const exam=indices=>Object.freeze(EX.map((e,i)=>Object.freeze({e,opts:Object.freeze(e.opts.map(o=>{
    const slotIndex=SLOTS.findIndex(s=>s.ex===i&&s.k===o.k),p=P[SLOTS[slotIndex].pool[indices[slotIndex]]];
    return Object.freeze({k:o.k,p});
  }))})));
  const penalty=n=>{for(const [lim,v] of (conv.units||[]))if(lim==null||n<=lim)return v;return 0};
  return Object.freeze({id:conv.id||null,esquema:2,scenarioIndex,scenario:deepFreeze(clone(scenario)),bloques:Object.freeze(resolvedBlocks),
    conf:deepFreeze(clone(conv)),EX,SLOTS,P,MAX,encode,decode,draw,exam,rng:rnd,penalty});
}
function detect(code,convocatorias){
  const s=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(s.length===8)return 1;
  if(s.length!==14&&s.length!==20)return null;
  let list=[];
  if(Array.isArray(convocatorias))list=convocatorias;
  else if(convocatorias&&convocatorias.convocatorias)list=Array.isArray(convocatorias.convocatorias)?convocatorias.convocatorias:Object.values(convocatorias.convocatorias);
  else if(convocatorias&&convocatorias.codigo)list=[convocatorias];
  const width=s.length===14?1:2;
  return list.some(c=>c&&c.esquema===2&&c.codigo&&c.codigo.formato==='v2'&&
    c.codigo.etiqueta===s.slice(0,2)&&(c.codigo.simbolosPorIndice||1)===width)?2:null;
}
function drawBlocksV2(blocks,count,rng){
  if(!blocks||typeof blocks!=='object'||!Number.isInteger(count)||count<1)throw new TypeError('PAU_CONV.drawBlocksV2: argumentos inválidos');
  rng=rng||cryptoRng;if(typeof rng!=='function')throw new TypeError('PAU_CONV.drawBlocksV2: rng inválido');
  const candidates=Object.keys(blocks).map(id=>({id:String(id),weight:Number(blocks[id].peso),pool:blocks[id].pool}));
  const eligible=candidates.filter(x=>Number.isFinite(x.weight)&&x.weight>0&&x.pool&&Object.keys(x.pool).length);
  if(eligible.length<count)throw new RangeError('PAU_CONV.drawBlocksV2: no hay suficientes bloques con pool');
  const out=[],left=eligible.slice();
  while(out.length<count){
    const total=left.reduce((s,x)=>s+x.weight,0),r=rng();
    if(typeof r!=='number'||!(r>=0&&r<1))throw new RangeError('PAU_CONV.drawBlocksV2: rng fuera de [0, 1)');
    let n=r*total,at=left.length-1;
    for(let i=0;i<left.length;i++){n-=left[i].weight;if(n<0){at=i;break}}
    out.push(left[at].id);left.splice(at,1);
  }
  return Object.freeze(out);
}

/* ===== PR-08: una convocatoria como examen de pantalla =====
   PAU_CONV.convocatoria(conv, data, {rng, id}) devuelve lo que monta pau.js con la misma forma para los dos esquemas:
   EX, P, MAX, encode, decode, draw, exam, penalty, XL, rng, id, esquema, conf y codigoMax (caracteres del campo).
   · Esquema 1: el examen de makeExam tal cual (2025-26 no cambia) más codigoMax = 14.
   · Esquema 2: un examen «virtual». Un examen concreto es un vector de 11 enteros [escenario, b1, b2, b3, b4, i1 … i6]:
     el escenario, los cuatro bloques (1-8) de los ejercicios y un índice por hueco. El código v2 ya guarda escenario y
     bloques, así que encode/decode son los de makeExamV2 para esos bloques (una instancia por combinación, en caché).
     EX describe la plantilla (tipo, competencial y puntos), igual para todos los exámenes del escenario; exam(idx)
     devuelve los ejercicios concretos con su bloque. Escenario: opts.scenarioIndex o el primero autorizado.
     Con «sorteo»: «ponderado» en el escenario, cada examen sortea cuatro bloques distintos con drawBlocksV2 (peso de
     cada bloque); los ejercicios competenciales reciben un bloque del sorteo con problemas marcados como competenciales
     y el resto, los demás bloques en el orden del sorteo. Si el sorteo no admite ninguna asignación (pocos problemas o
     sin bloques competenciales), se repite (máximo 200 intentos; después RangeError). Sin «sorteo», los bloques son los
     del escenario. decode solo acepta bloques que el escenario puede producir. */
const MAX_INTENTOS=200;
function convocatoria(conv,data,opts){
  opts=opts||{};
  if(!conv)throw new TypeError('PAU_CONV.convocatoria: falta la convocatoria');
  if(conv.esquema===undefined||conv.esquema===1){
    const X=makeExam(conv,data,opts);
    return Object.freeze(Object.assign({},X,{codigoMax:14}));
  }
  if(conv.esquema!==2)throw new TypeError('PAU_CONV.convocatoria: esquema '+conv.esquema+' no admitido');
  if(!data||!data.labs)throw new TypeError('PAU_CONV.convocatoria: faltan los bancos');
  const C=deepFreeze(clone(conv)),SC=C.escenarios||[];
  const si=opts.scenarioIndex===undefined?SC.findIndex(s=>s&&s.autorizado===true):opts.scenarioIndex;
  if(!Number.isInteger(si)||si<0||si>=SC.length||!SC[si]||SC[si].autorizado!==true)
    throw new Error('PAU_CONV.convocatoria: '+(C.id||'la convocatoria')+' no tiene ningún escenario autorizado');
  const esc=SC[si],T=esc.plantilla||[],ponderado=esc.sorteo==='ponderado';
  if(esc.sorteo!==undefined&&!ponderado)throw new TypeError('PAU_CONV.convocatoria: sorteo «'+esc.sorteo+'» no admitido (solo «ponderado»)');
  const code=C.codigo||{},width=code.simbolosPorIndice===undefined?1:code.simbolosPorIndice;
  const rng=opts.rng===undefined?cryptoRng:opts.rng;
  if(typeof rng!=='function')throw new TypeError('PAU_CONV.convocatoria: rng tiene que ser una función');
  const rnd=()=>{const x=rng();if(typeof x!=='number'||!(x>=0&&x<1))throw new RangeError('PAU_CONV: el rng devolvió '+String(x)+'; tiene que ser un número en [0, 1)');return x};
  const nombre=b=>{const d=(C.bloques||{})[b];return d&&typeof d.nombre==='string'&&d.nombre.trim()?d.nombre:'Bloque '+b};
  /* problemas competenciales de cada bloque (para colocar los ejercicios competenciales en el sorteo) */
  const comp=C.competenciales||{},conComp=new Set(),INFO=[];
  Object.entries(C.bloques||{}).forEach(([b,d])=>{const excl=new Set(d.excluir||[]),ids=new Set();Object.entries(d.pool||{}).forEach(([lab,refs])=>{
    const L=data.labs[lab];if(!L)return;(refs||[]).forEach(r=>{const g=L.groups.find(x=>x.k===r);
      (g?g.p.map(p=>lab+':'+p.id):[lab+':'+r]).forEach(id=>{if(!excl.has(id))ids.add(id)})})});
    const nc=[...ids].filter(id=>Object.prototype.hasOwnProperty.call(comp,id)).length;if(nc)conComp.add(b);
    INFO.push(Object.freeze({id:b,nombre:nombre(b),peso:d.peso,problemas:ids.size,competenciales:nc,labs:Object.freeze(Object.keys(d.pool||{}))}))});
  /* un examen de makeExamV2 por combinación de bloques (todas comparten rng) */
  const cache=new Map();
  const sub=bloques=>{const k=bloques.join(',');if(cache.has(k))return cache.get(k);
    const escs=SC.map((s,j)=>j!==si?s:Object.assign({},s,{bloques:bloques.slice(),plantilla:T.map((e,i)=>Object.assign({},e,{name:e.name||nombre(bloques[i])}))}));
    const X=makeExamV2(Object.assign({},C,{escenarios:escs}),data,{rng:rnd,scenarioIndex:si});cache.set(k,X);return X};
  const posComp=T.map((e,i)=>e&&e.competencial===true?i:-1).filter(i=>i>=0);
  function sortear(){
    if(!ponderado)return esc.bloques.map(String);
    for(let n=0;n<MAX_INTENTOS;n++){
      const set=[...drawBlocksV2(C.bloques,T.length,rnd)],out=new Array(T.length),usados=new Set();
      let vale=true;
      posComp.forEach(p=>{const cand=set.filter(b=>conComp.has(b)&&!usados.has(b));
        if(!cand.length){vale=false;return}const b=cand[Math.floor(rnd()*cand.length)];out[p]=b;usados.add(b)});
      if(!vale)continue;
      const resto=set.filter(b=>!usados.has(b));T.forEach((_,i)=>{if(out[i]===undefined)out[i]=resto.shift()});
      try{sub(out);return out}catch(e){if(e instanceof RangeError)throw e}
    }
    throw new RangeError('PAU_CONV.convocatoria: '+MAX_INTENTOS+' sorteos de bloques sin ninguna asignación posible');
  }
  /* bloques que el escenario puede producir: los suyos o, con sorteo, cuatro distintos con pool y los competenciales
     en un bloque con problemas marcados (makeExamV2 comprueba además pools, puntos y emparejamiento) */
  const admite=bs=>ponderado?(new Set(bs).size===bs.length&&bs.every(b=>(C.bloques||{})[b])&&posComp.every(p=>conComp.has(bs[p])))
    :bs.join(',')===esc.bloques.map(String).join(',');
  const parte=idx=>{if(!Array.isArray(idx)||idx.length!==5+6||idx[0]!==si)throw new TypeError('PAU_CONV: examen v2 mal formado');
    return {bloques:idx.slice(1,5).map(String),indices:idx.slice(5)}};
  const draw=(avoid)=>{const bs=sortear(),X=sub(bs);return [si,...bs.map(Number),...X.draw(avoid)]};
  /* PR-10 (profesorado): bloques que admite cada ejercicio, validez de una combinación, sus huecos y un sorteo de
     problemas con los bloques fijados (avoid: problemas ya usados en otras versiones) */
  const conPool=Object.keys(C.bloques||{}).filter(b=>INFO.some(x=>x.id===b&&x.problemas>0));
  const candidatos=i=>T[i]&&T[i].competencial===true?conPool.filter(b=>conComp.has(b)):conPool.slice();
  const bloquesValidos=bs=>{const bl=(bs||[]).map(String);if(bl.length!==T.length||!admite(bl))return false;try{sub(bl);return true}catch(e){return false}};
  const slotsDe=bs=>sub(bs.map(String)).SLOTS;
  const drawCon=(bs,avoid)=>{const bl=bs.map(String);if(!bloquesValidos(bl))throw new RangeError('PAU_CONV: combinación de bloques no válida: '+bl.join(','));
    return [si,...bl.map(Number),...sub(bl).draw(avoid)]};
  const encode=idx=>{const p=parte(idx);return sub(p.bloques).encode(p.indices)};
  const clean=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  const decode=raw=>{const s=clean(raw);
    if(s.length!==8+6*width||s.slice(0,2)!==code.etiqueta||AB.indexOf(s[2])!==si)return null;
    const bs=[...s.slice(3,7)].map(x=>AB.indexOf(x)+1);
    if(bs.some(b=>b<1||b>8))return null;const bl=bs.map(String);
    if(!admite(bl))return null;
    let X;try{X=sub(bl)}catch(e){return null}
    const r=X.decode(s);return r?Object.freeze([si,...bs,...r.indices]):null};
  const adapta=e=>Object.freeze(Object.assign({},e,{comp:e.tipo==='unico',
    note:e.competencial?'Ejercicio competencial, sin opciones.':'Ejercicio único, sin opciones.'}));
  const exam=idx=>{const p=parte(idx);return Object.freeze(sub(p.bloques).exam(p.indices).map(x=>Object.freeze({e:adapta(x.e),opts:x.opts})))};
  /* plantilla del escenario: lo que no cambia de un examen a otro */
  const pts=e=>e.pts===undefined?((C.reglas&&C.reglas.pts)||2.5):e.pts;
  const EX=Object.freeze(T.map((e,i)=>Object.freeze({name:e.name||('Ejercicio '+(i+1)),tipo:e.tipo,competencial:e.competencial===true,
    comp:e.tipo==='unico',pts:pts(e),opts:Object.freeze((e.tipo==='optativo'?['a','b']:['']).map(k=>Object.freeze({k})))})));
  const P={};Object.values(data.labs).forEach(l=>l.groups.forEach(g=>g.p.forEach(p=>{P[l.id+':'+p.id]=deepFreeze(Object.assign({lab:l.id},clone(p)))})));
  const penalty=n=>{for(const [lim,v] of (C.units||[]))if(lim==null||n<=lim)return v;return 0};
  const codigoMax=(8+6*width)+Math.floor((8+6*width-1)/4);
  const id=opts.id!==undefined?opts.id:(C.id!==undefined?C.id:null);
  return Object.freeze({id,esquema:2,conf:C,escenario:si,ponderado,EX,SLOTS:Object.freeze([]),P:Object.freeze(P),
    MAX:EX.reduce((a,e)=>a+e.pts,0),encode,decode,draw,exam,penalty,XL:Object.freeze([]),rng:rnd,codigoMax,
    bloquesDe:idx=>Object.freeze(parte(idx).bloques),nombreBloque:nombre,candidatos,bloquesValidos,slotsDe,drawCon,
    bloques:Object.freeze(INFO.sort((a,b)=>Number(a.id)-Number(b.id))),aviso:typeof esc.aviso==='string'?esc.aviso:null});
}

G.PAU_CONV=Object.freeze({makeExam,makeExamV2,detect,drawBlocksV2,cryptoRng,AB,convocatoria});
})(typeof window!=='undefined'?window:globalThis);
