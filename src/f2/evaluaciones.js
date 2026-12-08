/* F2 · Mis evaluaciones (PR-M4a): configuraciones y escenarios del motor de evaluación, guardados en este navegador.
   Datos: el bloque <script type="application/json" id="f2-eval"> que genera build.py a partir del catálogo curricular.
   Almacenamiento: solo F2_ALMACEN (prefijo educapp.f2.motor.); la apariencia la gestiona skin.js (plat.style, plat.palette).
   Sin red. El texto de los datos y de las etiquetas libres se pinta SIEMPRE con textContent. Los casos llegan desde la
   calculadora por el fragmento de la URL (#caso=...), se validan y solo se guardan tras confirmarlos aquí. Los resultados son
   propuestas para el docente, no calificaciones oficiales. */
(function(){
'use strict';
const D=JSON.parse(document.getElementById('f2-eval').textContent);
const M=window.F2_MOTOR, C=window.F2_CASO, A=window.F2_ALMACEN;
const IDS=D.criterios.map(c=>c.id), CAT={id:D.catalogo.id,version:D.catalogo.version};
const COD=new Map(D.criterios.map(c=>[c.id,c.codigo]));
const $=id=>document.getElementById(id);
function h(tag,attrs,...kids){
  const e=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs||{})){
    if(v===null||v===undefined||v===false)continue;
    if(k==='text')e.textContent=v; else if(k.startsWith('on'))e.addEventListener(k.slice(2),v); else e.setAttribute(k,v===true?'':v);
  }
  for(const k of kids.flat())if(k!==null&&k!==undefined)e.append(k.nodeType?k:document.createTextNode(String(k)));
  return e;
}
const decimales=p=>Math.max(0,Math.ceil(-Math.log10(p)-1e-9));
const fmt=(v,p)=>(v===null||v===undefined||!Number.isFinite(v))?'—':v.toLocaleString('es-ES',{minimumFractionDigits:0,maximumFractionDigits:Math.min(4,decimales(p||0.01))});
const MODOS={exacto:'exacto',redondeo:'redondeo',truncamiento:'truncamiento',intervalo:'intervalo'};

/* ---------- soporte de almacenamiento: localStorage si se puede; si no, solo memoria y se avisa ---------- */
let backend, motivoMemoria=null;
try{backend=A.localStorageBackend(window.localStorage);}
catch(e){backend=A.memoria();motivoMemoria='El navegador no permite guardar datos (¿navegación privada o almacenamiento bloqueado?).';}
const almacen=A.crear(backend);
const st={cfgs:[],escs:[],ilegibles:[],bloqueado:null,uso:null,recibido:null,errorRecibido:null,confirmando:null,mensaje:''};

/* ---------- resumen de un caso con el motor (el mismo cálculo que la calculadora) ---------- */
function resumen(caso){
  const v=C.validar(caso,IDS,CAT);
  if(!v.ok)return {ok:false,texto:'No se puede recalcular: '+v.errores[0],avisos:[]};
  const r=M.calcular(C.entrada(v.caso,M,IDS)), p=v.caso.precision;
  const partes=[];
  const o=v.caso.objetivo;
  if(o!==null)partes.push('Objetivo '+(typeof o==='number'?fmt(o,0.01):`${fmt(o.min,0.01)} – ${fmt(o.max,0.01)}`)+` (${MODOS[v.caso.modo]})`);
  else partes.push('Sin nota objetivo');
  if(r.estado==='error')partes.push('Revisa los datos');
  else{
    if(r.nota!==null&&r.nota!==undefined)partes.push('nota '+fmt(r.nota,p));
    partes.push(`alcanzable ${fmt(r.alcanzable.min,p)} – ${fmt(r.alcanzable.max,p)}`);
    if(r.estado==='incompatible')partes.push('objetivo incompatible');
    if(r.propuesta)partes.push('propuesta común '+fmt(r.propuesta.mostrado,p)+(r.propuesta.aproximada?' (aproximada)':''));
  }
  return {ok:true,texto:partes.join(' · '),avisos:v.avisos,caso:v.caso,estado:r.estado};
}
const abrirHref=caso=>'../calculadora/'+C.hashDe(caso);
const fechaLeg=iso=>{const d=new Date(iso);return Number.isNaN(d.getTime())?'':d.toLocaleString('es-ES',{dateStyle:'short',timeStyle:'short'});};

/* ---------- acciones ---------- */
function anunciar(t,error){
  st.mensaje=t; const g=$('guardado'); g.textContent=t; g.classList.toggle('error',!!error);
  
}
async function recargar(){
  const r=await almacen.cargar();
  Object.assign(st,{cfgs:r.cfgs,escs:r.escs,ilegibles:r.ilegibles,bloqueado:r.bloqueado});
  try{st.uso=await almacen.uso();}catch(e){st.uso=null;}
  pintar();
}
async function ejecutar(f,ok){
  try{await f();anunciar(ok+(almacen.persistente?' Guardado en este navegador.':' Solo en memoria: se perderá al cerrar la página.'));}
  catch(e){anunciar('No se pudo completar la operación: '+(e&&e.message?e.message:'error del navegador')+'.',true);}
  st.confirmando=null; await recargar();
}
function limpiarHash(){try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}}
function descartarRecibido(){st.recibido=null;st.errorRecibido=null;limpiarHash();pintar();}

/* ---------- vista ---------- */
function bloqueConfirmar(clave,etq,accion){
  if(st.confirmando!==clave)return h('button',{class:'btn peligro',type:'button',onclick:()=>{st.confirmando=clave;pintar();}},etq);
  return h('span',{class:'confirmar',role:'group','aria-label':'Confirmación'},
    h('button',{class:'btn peligro',type:'button',onclick:accion},'Confirmar: '+etq.toLowerCase()),
    h('button',{class:'btn',type:'button',onclick:()=>{st.confirmando=null;pintar();}},'Cancelar'));
}
function tarjeta(tipo,r){
  const res=resumen(r.caso), etiqueta=tipo==='esc'?'Escenario':'Configuración';
  const caso=res.ok?res.caso:null;
  const detalle=[];
  if(res.ok&&tipo==='esc'){
    const fij=IDS.filter(id=>id in caso.valores);
    detalle.push(h('p',{class:'muted',text:fij.length?'Valores fijados: '+fij.map(id=>`${COD.get(id)} = ${fmt(caso.valores[id],0.01)}`).join(' · '):'Sin valores fijados.'}));
  }
  if(res.ok&&tipo==='cfg'){
    const dist=IDS.filter(id=>caso.pesos[id]!==1);
    detalle.push(h('p',{class:'muted',text:dist.length?'Pesos distintos de 1: '+dist.map(id=>`${COD.get(id)} = ${fmt(caso.pesos[id],0.01)}`).join(' · '):'Todos los pesos son 1.'}));
  }
  const clave=tipo+':'+r.id;
  const nombre=h('input',{type:'text',maxlength:String(A.LIMITES.nombre),value:r.nombre,id:'n-'+clave,'data-edit-nombre':clave});
  const nota=h('textarea',{maxlength:String(A.LIMITES.nota),rows:'2',id:'t-'+clave,'data-edit-nota':clave});
  nota.value=r.nota;
  return h('li',{class:'item','data-item':clave},
    h('h3',{text:r.nombre}),
    h('p',{class:'tipo muted',text:`${etiqueta} · ${fechaLeg(r.modificada)}`}),
    r.nota?h('p',{class:'nota-libre',text:r.nota}):null,
    h('p',{class:'resumen'+(res.ok?'':' mal'),text:res.texto}),
    ...res.avisos.map(a=>h('p',{class:'aviso',text:a})),
    ...detalle,
    h('div',{class:'actions'},
      res.ok?h('a',{class:'btn','data-abrir':clave,href:abrirHref(caso)},'Abrir en la calculadora'):null,
      h('details',{class:'editar'},h('summary',{text:'Editar nombre y nota'}),
        h('label',{for:'n-'+clave},'Nombre',nombre),
        h('label',{for:'t-'+clave},'Nota (sin nombres ni datos del alumnado)',nota),
        h('button',{class:'btn',type:'button','data-guardar-edicion':clave,
          onclick:()=>ejecutar(()=>almacen.actualizar(tipo,r.id,{nombre:nombre.value,nota:nota.value}),'Cambios guardados.')},'Guardar cambios')),
      bloqueConfirmar(clave,'Eliminar',()=>ejecutar(()=>almacen.borrar(tipo,r.id),'Elemento eliminado.'))));
}
function seccionLista(titulo,id,items,tipo,vacio){
  return h('section',{class:'panel active','aria-labelledby':'h-'+id,id},h('h2',{id:'h-'+id},`${titulo} (${items.length})`),
    items.length?h('ul',{class:'lista'},items.map(r=>tarjeta(tipo,r))):h('p',{class:'muted',text:vacio}));
}
function panelRecibido(){
  if(st.errorRecibido)return h('section',{class:'panel active',id:'recibido','aria-labelledby':'h-rec'},h('h2',{id:'h-rec'},'Caso recibido de la calculadora'),
    h('div',{class:'warn'},h('p',{text:st.errorRecibido})),h('button',{class:'btn',type:'button',id:'b-descartar',onclick:descartarRecibido},'Cerrar'));
  if(!st.recibido)return null;
  const res=resumen(st.recibido);
  const nombre=h('input',{type:'text',id:'r-nombre',maxlength:String(A.LIMITES.nombre),placeholder:'Por ejemplo: 3.º trim., caso tipo'});
  const nota=h('textarea',{id:'r-nota',maxlength:String(A.LIMITES.nota),rows:'2'});
  const campoNombre=()=>nombre.value.trim();
  const guardar=(tipo,casoG,ok)=>{
    if(!campoNombre()){anunciar('Escribe un nombre para guardar.',true);nombre.focus();return;}
    ejecutar(async()=>{await almacen.guardar(tipo,{nombre:nombre.value,nota:nota.value,caso:casoG});st.recibido=null;limpiarHash();},ok);
  };
  return h('section',{class:'panel active destacado',id:'recibido','aria-labelledby':'h-rec'},h('h2',{id:'h-rec'},'Caso recibido de la calculadora'),
    h('p',{class:'resumen',text:res.texto}),...res.avisos.map(a=>h('p',{class:'aviso',text:a})),
    h('p',{class:'muted',text:'Todavía no está guardado. Ponle un nombre y elige qué conservar.'}),
    h('div',{class:'grid'},h('label',{for:'r-nombre'},'Nombre',nombre),h('label',{for:'r-nota'},'Nota (sin nombres ni datos del alumnado)',nota)),
    h('p',{class:'privacidad',text:'No escribas nombres ni datos que identifiquen al alumnado: el motor no los necesita y se guardan sin cifrar en este navegador.'}),
    h('div',{class:'actions'},
      h('button',{class:'btn principal',type:'button',id:'b-guardar-esc',onclick:()=>guardar('esc',st.recibido,'Escenario guardado.')},'Guardar escenario'),
      h('button',{class:'btn',type:'button',id:'b-guardar-cfg',onclick:()=>guardar('cfg',C.soloConfiguracion(st.recibido),'Configuración guardada (solo pesos e interpretación).')},'Guardar solo los pesos como configuración'),
      h('button',{class:'btn',type:'button',id:'b-descartar',onclick:descartarRecibido},'Descartar')));
}
function panelDatos(){
  const u=st.uso, kb=u?Math.max(1,Math.round(u.caracteres/1024)):null;
  return h('section',{class:'panel active',id:'datos','aria-labelledby':'h-datos'},h('h2',{id:'h-datos'},'Datos guardados en este navegador'),
    h('p',{id:'uso',text:u?`${st.escs.length} ${st.escs.length===1?'escenario':'escenarios'} y ${st.cfgs.length} ${st.cfgs.length===1?'configuración':'configuraciones'} · ${u.claves} ${u.claves===1?'clave':'claves'} · ≈ ${kb} KB (caracteres almacenados).`:'No se pudo medir el espacio ocupado.'}),
    h('p',{class:'muted',text:'Los datos solo están en este navegador de este dispositivo: no se envían ni se sincronizan. Si compartes el equipo (aula, sala de profesores), bórralos al terminar.'}),
    st.bloqueado?null:h('div',{class:'actions'},bloqueConfirmar('todo','Borrar todos los datos del módulo',()=>ejecutar(()=>almacen.borrarTodo(),'Se borraron todos los datos del módulo.'))));
}
function pintar(){
  const aviso=$('aviso-almacen');
  aviso.replaceChildren();
  aviso.hidden=!motivoMemoria&&!st.bloqueado;
  if(motivoMemoria)aviso.append(h('p',{text:motivoMemoria+' La página funciona solo en memoria: lo que crees se perderá al cerrarla.'}));
  if(st.bloqueado)aviso.append(h('p',{text:st.bloqueado+' No se modifican ni se borran; por ahora la página queda en solo lectura.'}));
  const cont=$('contenido-dinamico'); const bloques=[];
  const rec=panelRecibido(); if(rec)bloques.push(rec);
  if(st.bloqueado){bloques.push(panelDatos());}
  else{
    bloques.push(seccionLista('Escenarios','esc',st.escs,'esc','Aún no has guardado ningún escenario. Crea uno en la calculadora y pulsa «Guardar en Mis evaluaciones».'));
    bloques.push(seccionLista('Configuraciones','cfg',st.cfgs,'cfg','Aún no has guardado ninguna configuración de pesos.'));
    if(st.ilegibles.length)bloques.push(h('section',{class:'panel active',id:'ilegibles','aria-labelledby':'h-ileg'},h('h2',{id:'h-ileg'},`Datos que no se pueden leer (${st.ilegibles.length})`),
      h('div',{class:'warn'},h('p',{text:'Estos elementos no se han modificado ni borrado. Se podrán conservar en la copia de seguridad que llegará con la exportación.'})),
      h('ul',{},st.ilegibles.map(i=>h('li',{text:`${i.clave}: ${i.motivo}`})))));
    bloques.push(panelDatos());
  }
  cont.replaceChildren(...bloques);
}

/* ---------- arranque ---------- */
/* El caso llega en el fragmento de la URL; también se atiende un cambio de fragmento sin recargar la página. */
function leerHash(){
  const t=C.desdeHash(location.hash);
  if(t===null)return false;
  st.recibido=null; st.errorRecibido=null;
  const d=C.decodificar(t);
  if(!d.ok)st.errorRecibido=d.error;
  else{const v=C.validar(d.caso,IDS,CAT);if(v.ok)st.recibido=v.caso;else st.errorRecibido='El caso del enlace no es válido: '+v.errores[0];}
  return true;
}
(async function(){
  leerHash();
  try{await recargar();}catch(e){anunciar('No se pudieron leer los datos guardados: '+(e&&e.message?e.message:'error del navegador')+'.',true);pintar();}
  window.addEventListener('hashchange',()=>{if(leerHash())pintar();});
  window.addEventListener('storage',ev=>{if(ev.key===null||String(ev.key).startsWith(A.PREFIJO))recargar().catch(()=>{});});
  window.F2EVAL=Object.freeze({recargar,almacen});
  document.documentElement.setAttribute('data-listo','1');
})();
})();
