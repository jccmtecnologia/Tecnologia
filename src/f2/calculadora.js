/* F2 · Calculadora de evaluación (PR-M2): interfaz del motor bidireccional (src/f2/motor/evaluacion.js, F2_MOTOR).
   Datos: el bloque <script type="application/json" id="f2-calc"> que genera build.py a partir del catálogo curricular
   (src/curriculo/<norma>/<materia>.json): competencias y criterios con su código y texto, sin transformarlos.
   Reglas: no guarda nada (ni almacenamiento del navegador, ni cookies, ni red; solo conserva plat.style y plat.palette, que gestiona skin.js); todo el estado vive en memoria y se pierde
   al cerrar la página; el texto de los datos se pinta con textContent. Los resultados son propuestas para el docente, no
   calificaciones oficiales. Pesos iniciales iguales (decisión del profesor, 7-12-2026), siempre editables. */
(function(){
'use strict';
const D=JSON.parse(document.getElementById('f2-calc').textContent);
const M=window.F2_MOTOR, C=window.F2_CASO;
const COMP=D.competencias, CRIT=D.criterios;
const ESCALA={min:0,max:10};
const st={pesos:{},valores:{},objetivo:'',objMin:'',objMax:'',modo:'redondeo',paso:'1',precision:'0.01'};
CRIT.forEach(c=>{st.pesos[c.id]='1';st.valores[c.id]='';});
const IDS=CRIT.map(c=>c.id), CATID={id:D.catalogo.id,version:D.catalogo.version};

/* ---------- utilidades DOM: todo el texto de los datos va por textContent ---------- */
function h(tag,attrs,...kids){
  const e=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs||{})){
    if(v===null||v===undefined||v===false)continue;
    if(k==='text')e.textContent=v; else if(k.startsWith('on'))e.addEventListener(k.slice(2),v); else e.setAttribute(k,v===true?'':v);
  }
  for(const k of kids.flat())if(k!==null&&k!==undefined)e.append(k.nodeType?k:document.createTextNode(String(k)));
  return e;
}
const $=id=>document.getElementById(id);
const decimales=p=>Math.max(0,Math.ceil(-Math.log10(p)-1e-9));
function fmt(v,p){
  if(v===null||v===undefined||!Number.isFinite(v))return '—';
  return v.toLocaleString('es-ES',{minimumFractionDigits:0,maximumFractionDigits:Math.min(4,decimales(p||0.01))});
}
const num=s=>{const t=String(s).trim().replace(',','.');return t===''?null:Number(t);};

/* ---------- configuración ---------- */
const MODOS=[['redondeo','Redondeo («7» = de 6,5 a menos de 7,5)'],['exacto','Exacto («7» = 7,00)'],
  ['truncamiento','Truncamiento («7» = de 7 a menos de 8)'],['intervalo','Intervalo que indique el docente']];
function selectCfg(id,etq,opts,val,on){
  return h('label',{for:id},etq,h('select',{id,onchange:e=>{on(e.target.value);calcular();}},
    opts.map(([v,t])=>h('option',{value:v,selected:v===val},t))));
}
function inputNum(id,etq,val,on,extra){
  return h('label',{for:id},etq,h('input',Object.assign({id,type:'number',inputmode:'decimal',step:'any',value:val,
    oninput:e=>{on(e.target.value);calcular();}},extra||{})));
}
function pintarConfig(){
  const cfg=$('config'); cfg.replaceChildren(
    h('div',{class:'grid'},
      selectCfg('c-modo','Cómo interpretar la nota objetivo',MODOS,st.modo,v=>{st.modo=v;visibilidadObjetivo();}),
      h('span',{id:'w-paso'},selectCfg('c-paso','Paso de la nota',[['1','1 (notas enteras)'],['0.5','0,5'],['0.1','0,1']],st.paso,v=>st.paso=v)),
      selectCfg('c-prec','Precisión al mostrar',[['0.01','0,01'],['0.1','0,1'],['0.5','0,5'],['1','1']],st.precision,v=>st.precision=v)),
    h('div',{class:'grid'},
      h('span',{id:'w-obj'},inputNum('c-obj','Nota objetivo (vacía: solo cálculo directo)',st.objetivo,v=>st.objetivo=v,{min:ESCALA.min,max:ESCALA.max})),
      h('span',{id:'w-omin',hidden:true},inputNum('c-omin','Objetivo: desde',st.objMin,v=>st.objMin=v,{min:ESCALA.min,max:ESCALA.max})),
      h('span',{id:'w-omax',hidden:true},inputNum('c-omax','Objetivo: hasta',st.objMax,v=>st.objMax=v,{min:ESCALA.min,max:ESCALA.max}))),
    h('div',{class:'actions no-print'},
      h('button',{class:'btn',type:'button',id:'b-iguales',onclick:()=>{CRIT.forEach(c=>st.pesos[c.id]='1');pintarTabla();calcular();}},'Pesos iguales'),
      h('button',{class:'btn',type:'button',id:'b-borrar',onclick:()=>{CRIT.forEach(c=>st.valores[c.id]='');pintarTabla();calcular();}},'Borrar los valores'),
      h('button',{class:'btn',type:'button',id:'b-imprimir',onclick:()=>window.print()},'Imprimir')));
  visibilidadObjetivo();
}
function visibilidadObjetivo(){
  const iv=st.modo==='intervalo';
  $('w-obj').hidden=iv; $('w-omin').hidden=!iv; $('w-omax').hidden=!iv;
  $('w-paso').hidden=st.modo==='exacto'||iv;
}

/* ---------- tabla de criterios ---------- */
function pintarTabla(){
  const tb=$('t-criterios');
  const filas=[];
  for(const comp of COMP){
    const cs=CRIT.filter(c=>c.padre===comp.id);
    if(!cs.length)continue;
    filas.push(h('tr',{class:'comp'},h('th',{colspan:'5',scope:'colgroup'},`Competencia específica ${comp.codigo}`)));
    for(const c of cs){
      filas.push(h('tr',{'data-id':c.id},
        h('th',{scope:'row','data-col':'Criterio'},h('span',{class:'cod'},c.codigo),h('span',{text:c.texto||'(texto pendiente de cotejo)'})),
        h('td',{class:'num','data-col':'Peso'},h('input',{type:'number',min:'0',step:'any',inputmode:'decimal',value:st.pesos[c.id],
          'aria-label':`Peso del criterio ${c.codigo}`,'data-peso':c.id,oninput:e=>{st.pesos[c.id]=e.target.value;calcular();}}),
          h('div',{class:'pct','data-pct':c.id})),
        h('td',{class:'num','data-col':'Valor fijado (vacío: pendiente)'},h('input',{type:'number',min:String(ESCALA.min),max:String(ESCALA.max),step:'any',
          inputmode:'decimal',value:st.valores[c.id],placeholder:'pendiente','aria-label':`Valor del criterio ${c.codigo}`,'data-valor':c.id,
          oninput:e=>{st.valores[c.id]=e.target.value;calcular();}})),
        h('td',{class:'horq','data-col':'Horquilla compatible','data-horq':c.id},'—'),
        h('td',{'data-col':'Situación','data-sit':c.id},'')));
    }
  }
  tb.replaceChildren(...filas);
}

/* ---------- cálculo (solo en memoria) ---------- */
function entrada(){
  const valores={};
  CRIT.forEach(c=>{const v=num(st.valores[c.id]);if(v!==null)valores[c.id]=v;});
  const metodo={esquema:M.ESQUEMA_METODO,catalogo:{id:D.catalogo.id,version:D.catalogo.version},escala:ESCALA,
    objetivo:{modo:st.modo,paso:Number(st.paso)},precision:Number(st.precision),
    criterios:CRIT.map(c=>{const p=num(st.pesos[c.id]);return {id:c.id,peso:p===null?NaN:p};})};
  let objetivo=null;
  if(st.modo==='intervalo'){const a=num(st.objMin),b=num(st.objMax);if(a!==null||b!==null)objetivo={min:a===null?NaN:a,max:b===null?NaN:b};}
  else{const o=num(st.objetivo);if(o!==null)objetivo=o;}
  return {metodo,criteriosCatalogo:CRIT.map(c=>c.id),valores,objetivo,modo:st.modo};
}
const ESTADOS={compatible:'Objetivo compatible',incompatible:'Objetivo incompatible',calculado:'Cálculo directo (sin nota objetivo)',error:'Revisa los datos'};
function calcular(){
  const r=M.calcular(entrada()), p=Number(st.precision)||0.01;
  const est=$('r-estado'); est.className='estado '+r.estado;
  const msg={compatible:'El objetivo se puede alcanzar con los valores fijados. Cada horquilla indica entre qué valores puede quedar ese criterio, suponiendo que los demás pendientes se ajustan.',
    incompatible:r.motivo||'El objetivo no se puede alcanzar con los valores fijados.',
    calculado:'Escribe una nota objetivo para ver las horquillas de los criterios pendientes.',
    error:'No se puede calcular: corrige lo que se indica abajo.'}[r.estado];
  est.replaceChildren(h('span',{text:ESTADOS[r.estado]+'. '}),h('span',{class:'muted',text:msg}));
  /* cifras */
  const cif=[];
  if(r.estado!=='error'){
    if(r.nota!==null&&r.nota!==undefined)cif.push(['Nota calculada',fmt(r.nota,p),'Con todos los criterios con peso fijados.']);
    cif.push(['Nota alcanzable',`${fmt(r.alcanzable.min,p)} – ${fmt(r.alcanzable.max,p)}`,'Con los valores fijados y los pendientes entre 0 y 10.']);
    if(r.objetivo)cif.push(['Objetivo',r.objetivo.min===r.objetivo.max?fmt(r.objetivo.min,0.01):`${fmt(r.objetivo.min,0.01)} – ${fmt(r.objetivo.max,0.01)}${r.objetivo.maxAbierto?' (sin incluir)':''}`,'Intervalo que se busca.']);
    if(r.propuesta)cif.push(['Propuesta común',fmt(r.propuesta.mostrado,p)+(r.propuesta.aproximada?' (aproximada)':''),
      'Mismo valor para todos los pendientes; es una referencia, no una recomendación.']);
  }
  $('r-cifras').replaceChildren(...cif.map(([t,v,d])=>h('div',{class:'cifra'},h('span',{text:t}),h('b',{text:v}),h('span',{text:d}))));
  const lista=[...(r.errores||[]).map(e=>e.mensaje),...(r.avisos||[]).map(a=>a.mensaje)];
  $('r-avisos').replaceChildren(...lista.map(t=>h('li',{text:t})));
  $('r-avisos-w').hidden=!lista.length;
  /* tabla */
  const pesos=new Map(((r.entradas&&r.entradas.pesos)||[]).map(x=>[x.id,x]));
  const fij=new Set(((r.entradas&&r.entradas.fijados)||[]).map(x=>x.id));
  CRIT.forEach(c=>{
    const pc=document.querySelector(`[data-pct="${c.id}"]`), hq=document.querySelector(`[data-horq="${c.id}"]`), si=document.querySelector(`[data-sit="${c.id}"]`);
    const w=pesos.get(c.id);
    pc.textContent=w?fmt(w.porcentaje,0.1)+' %':'';
    hq.classList.remove('fijado');
    const hh=r.horquillas&&r.horquillas[c.id];
    if(r.estado==='error'){hq.textContent='—';si.textContent='';return;}
    if(w&&w.peso===0){hq.textContent='—';si.textContent='No interviene (peso 0)';return;}
    if(fij.has(c.id)){hq.textContent=fmt(r.entradas.fijados.find(x=>x.id===c.id).valor,p);hq.classList.add('fijado');si.textContent='Fijado';return;}
    if(hh){hq.textContent=`${fmt(hh.minMostrado,p)} – ${fmt(hh.maxMostrado,p)}`;si.textContent='Pendiente';return;}
    hq.textContent='—';si.textContent=r.estado==='incompatible'?'Pendiente (objetivo incompatible)':'Pendiente';
  });
  $('estado-sr').textContent=ESTADOS[r.estado]+(r.propuesta?`. Propuesta común ${fmt(r.propuesta.mostrado,p)}.`:'.');
  actualizarGuardar();
}

/* ---------- PR-M4a: intercambio con «Mis evaluaciones» (solo por la URL; la calculadora no escribe nada) ---------- */
function estadoACaso(){
  const pesos={}, valores={};
  for(const c of CRIT){
    const p=num(st.pesos[c.id]); if(p===null)return null;
    pesos[c.id]=p;
    const v=num(st.valores[c.id]); if(v!==null)valores[c.id]=v;
  }
  let objetivo=null;
  if(st.modo==='intervalo'){const a=num(st.objMin),b=num(st.objMax);if(a!==null||b!==null){if(a===null||b===null)return null;objetivo={min:a,max:b};}}
  else{const o=num(st.objetivo);if(o!==null)objetivo=o;}
  return {esquema:C.ESQUEMA,catalogo:{id:CATID.id,version:CATID.version},pesos,valores,objetivo,modo:st.modo,paso:Number(st.paso),precision:Number(st.precision)};
}
function actualizarGuardar(){
  const a=$('b-guardar'), caso=estadoACaso(), v=caso?C.validar(caso,IDS,CATID):{ok:false};
  if(v.ok){a.setAttribute('href','../evaluaciones/'+C.hashDe(v.caso));a.removeAttribute('aria-disabled');a.removeAttribute('title');a.removeAttribute('role');}
  else{a.removeAttribute('href');a.setAttribute('role','link');a.setAttribute('aria-disabled','true');a.setAttribute('title','Corrige los datos para poder guardar');}
}
function aplicarCaso(c){
  IDS.forEach(id=>{st.pesos[id]=String(c.pesos[id]);st.valores[id]=id in c.valores?String(c.valores[id]):'';});
  st.modo=c.modo; st.paso=String(c.paso); st.precision=String(c.precision);
  st.objetivo='';st.objMin='';st.objMax='';
  if(c.objetivo!==null){if(typeof c.objetivo==='number')st.objetivo=String(c.objetivo);else{st.objMin=String(c.objetivo.min);st.objMax=String(c.objetivo.max);}}
}
function cargarDesdeUrl(){
  const t=C.desdeHash(location.hash); if(t===null)return;
  const d=C.decodificar(t); let msg, mal=false;
  if(!d.ok){msg=d.error;mal=true;}
  else{
    const v=C.validar(d.caso,IDS,CATID);
    if(v.ok){aplicarCaso(v.caso);msg='Caso cargado desde «Mis evaluaciones». '+v.avisos.join(' ');}
    else{msg='No se pudo cargar el caso del enlace: '+v.errores[0];mal=true;}
  }
  try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}
  const w=$('caso-aviso'); w.textContent=msg.trim(); w.classList.toggle('warn',mal); w.classList.toggle('note',!mal); w.hidden=false;
}
cargarDesdeUrl();
pintarConfig(); pintarTabla(); calcular();
window.F2CALC=Object.freeze({calcular,entrada});
})();
