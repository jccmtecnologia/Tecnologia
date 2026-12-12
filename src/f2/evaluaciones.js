/* F2 · Mis evaluaciones (PR-M4a): configuraciones y escenarios del motor de evaluación, guardados en este navegador.
   Datos: el bloque <script type="application/json" id="f2-eval"> que genera build.py a partir del catálogo curricular.
   Almacenamiento: solo F2_ALMACEN (prefijo educapp.f2.motor.); la apariencia la gestiona skin.js (plat.style, plat.palette).
   Sin red. El texto de los datos y de las etiquetas libres se pinta SIEMPRE con textContent. Los casos llegan desde la
   calculadora por el fragmento de la URL (#caso=...), se validan y solo se guardan tras confirmarlos aquí. Los resultados son
   propuestas para el docente, no calificaciones oficiales.
   EV-C2: cada configuración y escenario muestra también su ponderación jerárquica derivada (peso de cada competencia), calculada
   con F2_PESOS a partir de los pesos guardados; no se guarda nada nuevo (educapp.caso.v1 sin cambios).
   EV-D1: los escenarios con criterios pendientes muestran su nota parcial sobre lo evaluado (F2_PESOS.corteParcial).
   M6-A3: cada escenario se puede descargar como libro Excel de evaluación (F2_LIBRO, generado en el navegador, sin red), con sus
   pesos, interpretación, paso, precisión, objetivo y valores; el nombre del escenario solo aparece en la hoja Instrucciones. */
(function(){
'use strict';
const D=JSON.parse(document.getElementById('f2-eval').textContent);
const M=window.F2_MOTOR, C=window.F2_CASO, A=window.F2_ALMACEN, K=window.F2_COPIA, P=window.F2_PESOS, L=window.F2_LIBRO;
const LIBRO=!!(L&&D.modelo&&D.modelo.disponible), FILAS_LIBRO=[30,60,120];   // M6-A3: sin modelo disponible (p. ej. FP bloqueada), sin libro
const IDS=D.criterios.map(c=>c.id), CAT={id:D.catalogo.id,version:D.catalogo.version};
const COD=new Map(D.criterios.map(c=>[c.id,c.codigo]));
const CRITG=D.criterios.map(c=>({id:c.id,grupo:c.padre})), CODG=new Map(D.competencias.map(g=>[g.id,g.codigo]));
/* Peso de cada competencia (%) derivado de los pesos guardados; null si no se puede derivar (p. ej. todo a 0). */
function porCompetencia(pesos){
  const d=P.desdeDirecta({criterios:CRITG,pesos},{normalizar:true}); if(!d.ok)return null;
  const j=P.aJerarquica({criterios:CRITG,efectivos:d.efectivos}); return j.ok?j.grupos:null;
}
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
const st={cfgs:[],escs:[],ilegibles:[],bloqueado:null,uso:null,recibido:null,errorRecibido:null,confirmando:null,mensaje:'',importacion:null,errorImportacion:null};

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
    else{   // EV-D1: corte parcial sobre lo evaluado (los pendientes no cuentan como 0)
      const cp=P.corteParcial({criterios:CRITG,pesos:v.caso.pesos,valores:v.caso.valores});
      if(cp.ok&&cp.nota!==null)partes.push(`nota parcial ${fmt(cp.nota,p)} (${fmt(cp.cobertura,0.1)} % del peso evaluado)`);
    }
    partes.push(`alcanzable ${fmt(r.alcanzable.min,p)} – ${fmt(r.alcanzable.max,p)}`);
    if(r.estado==='incompatible')partes.push('objetivo incompatible');
    if(r.propuesta)partes.push('propuesta común '+fmt(r.propuesta.mostrado,p)+(r.propuesta.aproximada?' (aproximada)':''));
  }
  return {ok:true,texto:partes.join(' · '),avisos:v.avisos,caso:v.caso,estado:r.estado};
}
const abrirHref=caso=>'../calculadora/'+C.hashDe(caso);
const fechaLeg=iso=>{const d=new Date(iso);return Number.isNaN(d.getTime())?'':d.toLocaleString('es-ES',{dateStyle:'short',timeStyle:'short'});};

/* ---------- exportación (PR-M4b): archivos generados en el navegador, sin red ---------- */
const dia=()=>new Date().toISOString().slice(0,10);
const nombreBase=()=>`F2_evaluaciones_${D.catalogo.id.replace(/[^A-Za-z0-9.-]+/g,'-')}_v${D.catalogo.version}_${D.meta.huella}`;
function descargar(nombre,contenido,tipo){
  const u=URL.createObjectURL(new Blob([contenido],{type:typeof contenido==='string'?tipo+';charset=utf-8':tipo})), a=h('a',{href:u,download:nombre});
  document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),2000);
}
const ahoraISO=()=>new Date().toISOString();
function exportarCopia(registros,sufijo,aviso){
  descargar(`${nombreBase()}_${sufijo}_${dia()}.json`,K.texto(K.crear(registros,CAT,ahoraISO())),'application/json');
  anunciar(aviso+' Contiene lo que escribiste en nombres y notas: no incluyas datos del alumnado.');
}
function exportarCSV(tipo){
  const ctx={escs:st.escs,D,M,C,ids:IDS};
  descargar(`${nombreBase()}_escenarios_${tipo}_${dia()}.csv`,tipo==='resumen'?K.csvResumen(ctx):K.csvDetalle(ctx),'text/csv');
  anunciar(`Archivo CSV generado (${tipo} de escenarios, ${st.escs.length}). Codificación UTF-8, separador «;».`);
}
async function exportarCrudo(){
  try{descargar(`${nombreBase()}_datos_tal_cual_${dia()}.json`,K.texto(K.crearCrudo(await almacen.volcado(),ahoraISO())),'application/json');
    anunciar('Datos descargados tal cual. Este archivo sirve para conservarlos; no se puede importar.');}
  catch(e){anunciar('No se pudieron leer los datos para descargarlos: '+(e&&e.message?e.message:'error del navegador')+'.',true);}
}
/* M6-A3 · libro Excel del escenario: la fila «Alumno/a 1» de Grupo lleva sus valores y la hoja Alumno la selecciona. */
function opcionesLibro(r,caso,filas){
  const o={pesos:caso.pesos,modo:caso.modo,paso:caso.paso,precision:caso.precision,filas,grupo:[['Alumno/a 1',caso.valores]],alumno:'Alumno/a 1',
    pruebaInicial:'Escenario exportado',
    origen:`Exportado de «Mis evaluaciones» (EducApp): escenario «${r.nombre}», modificado el ${fechaLeg(r.modificada)}; libro generado el ${fechaLeg(ahoraISO())}. `+
      'Pesos, interpretación, paso, precisión, objetivo y valores son los del escenario; sus valores están en Evidencias como evidencias '+
      'realizadas de «Alumno/a 1» en la prueba «Escenario exportado» (Plan, peso común 1).'};
  const ob=caso.objetivo;
  if(typeof ob==='number')o.objetivo=ob; else if(ob)Object.assign(o,{desde:ob.min,hasta:ob.max});
  return o;
}
/* M6-C1-B · DEFLATE sin cabecera con CompressionStream si el navegador lo ofrece; si no, el libro se guarda sin comprimir. */
async function deflate(bytes){
  const s=new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(s).arrayBuffer());
}
async function exportarLibro(r,caso,filas,boton){
  if(boton)boton.disabled=true;
  try{
    const partes=L.partes(D,opcionesLibro(r,caso,filas)), te=new TextEncoder();
    let comprimidas=null;
    if(typeof CompressionStream==='function'){
      try{comprimidas=await Promise.all(partes.map(([,t])=>deflate(te.encode(t))));}catch(_){comprimidas=null;}
    }
    descargar(`${nombreBase()}_libro_esc-${r.id.slice(0,8)}_${filas}filas_${dia()}.xlsx`,L.empaquetar(partes,comprimidas),
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    anunciar(`Libro Excel de «${r.nombre}» descargado (${filas} filas en Grupo; sus valores, como evidencias de «Alumno/a 1»). Es una copia de trabajo: no se sincroniza con Mis evaluaciones. No escribas en él datos que identifiquen al alumnado.`);
  }catch(e){anunciar('No se pudo generar el libro Excel: '+(e&&e.message?e.message:'error del navegador')+'.',true);}
  finally{if(boton)boton.disabled=false;}
}
/* ---------- importación (PR-M4b): previsualización antes de tocar nada ---------- */
function elegirArchivo(f){
  st.importacion=null; st.errorImportacion=null;
  if(!f){pintar();return;}
  if(f.size>2000000){st.errorImportacion='El archivo es demasiado grande para ser una copia de Mis evaluaciones.';pintar();return;}
  const r=new FileReader();
  r.onload=()=>{
    const an=K.analizar(String(r.result),{ids:IDS,catalogo:CAT,C,A,existentes:{cfgs:st.cfgs,escs:st.escs}});
    if(an.ok)st.importacion=Object.assign({nombre:f.name.slice(0,120)},an); else st.errorImportacion=an.error;
    st.confirmando=null; pintar(); anunciar(an.ok?'Copia leída: revisa la previsualización antes de importar.':st.errorImportacion,!an.ok);
  };
  r.onerror=()=>{st.errorImportacion='No se pudo leer el archivo.';pintar();};
  r.readAsText(f);
}
function aplicarImportacion(modo){
  const an=st.importacion, sel=K.seleccion(an,modo), n=sel.cfgs.length+sel.escs.length;
  ejecutar(async()=>{const res=await almacen.importar(sel,modo);st.importacion=null;st.errorImportacion=null;return res;},
    res=>`Importados ${n} ${n===1?'elemento':'elementos'}${modo==='reemplazar'?' (se reemplazó lo anterior)':''}${res&&res.copias?` (${res.copias} con identificador nuevo porque ya había otro distinto)`:''}.`);
}
const ETQ_ESTADO={nuevo:'Nuevo',igual:'Ya está igual',distinto:'Coincide el identificador pero es distinto (se añadiría como copia)',invalido:'No válido'};
function panelImportacion(){
  if(st.errorImportacion)return h('div',{class:'warn',id:'imp-error'},h('p',{text:st.errorImportacion}),h('button',{class:'btn',type:'button',id:'b-imp-cerrar',onclick:()=>{st.errorImportacion=null;pintar();}},'Cerrar'));
  const an=st.importacion; if(!an)return null; const c=an.cuentas, nuevos=c.nuevo+c.distinto, validos=c.nuevo+c.distinto+c.igual;
  return h('div',{class:'import',id:'importacion'},h('h3',{text:'Previsualización de la importación'}),
    h('p',{class:'muted',text:`Archivo ${an.nombre} · copia del ${an.creada.slice(0,10)}`}),
    h('p',{id:'imp-cuentas',text:`${c.nuevo} nuevos · ${c.distinto} con identificador coincidente pero distintos · ${c.igual} ya iguales · ${c.invalido} no válidos.`}),
    h('ul',{class:'lista-imp'},an.items.map(i=>h('li',{'data-imp':i.estado,text:`${i.tipo==='esc'?'Escenario':'Configuración'} «${i.registro?i.registro.nombre:i.nombre||'(sin nombre)'}»: ${ETQ_ESTADO[i.estado]}${i.motivo?' ('+i.motivo+')':''}`}))),
    h('div',{class:'actions'},
      nuevos?h('button',{class:'btn principal',type:'button',id:'b-imp-anadir',onclick:()=>aplicarImportacion('anadir')},`Añadir lo nuevo (${nuevos})`):null,
      validos?bloqueConfirmar('imp-reemplazar',`Reemplazar todo lo guardado por la copia (${validos})`,()=>aplicarImportacion('reemplazar')):null,
      h('button',{class:'btn',type:'button',id:'b-imp-cancelar',onclick:()=>{st.importacion=null;st.confirmando=null;pintar();}},'Cancelar')),
    h('p',{class:'privacidad',text:'Reemplazar borra lo que tienes guardado y no se puede deshacer: descarga antes una copia. Si algo falla durante la importación, se restaura lo que había.'}));
}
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
  try{const r=await f();anunciar((typeof ok==='function'?ok(r):ok)+(almacen.persistente?' Guardado en este navegador.':' Solo en memoria: se perderá al cerrar la página.'));}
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
  if(res.ok){
    const g=porCompetencia(caso.pesos);
    if(g)detalle.push(h('p',{class:'muted','data-por-competencia':'',text:'Peso por competencia: '+Object.keys(g).map(id=>`CE${CODG.get(id)||id} ${fmt(g[id],0.1)} %`).join(' · ')}));
  }
  const clave=tipo+':'+r.id;
  const nombre=h('input',{type:'text',maxlength:String(A.LIMITES.nombre),value:r.nombre,id:'n-'+clave,'data-edit-nombre':clave});
  const nota=h('textarea',{maxlength:String(A.LIMITES.nota),rows:'2',id:'t-'+clave,'data-edit-nota':clave});
  nota.value=r.nota;
  let libro=null;
  if(LIBRO&&res.ok&&tipo==='esc'){
    const filas=h('select',{id:'x-'+clave,'data-filas':clave},FILAS_LIBRO.map(n=>h('option',{value:String(n),selected:n===L.FILAS_GRUPO},String(n))));
    libro=h('span',{class:'libro',role:'group','aria-label':'Libro Excel del escenario'},
      h('label',{for:'x-'+clave},'Filas del grupo',filas),
      h('button',{class:'btn',type:'button','data-xlsx':clave,onclick:ev=>exportarLibro(r,caso,Number(filas.value),ev.currentTarget)},'Descargar libro Excel (.xlsx)'));
  }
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
      libro,
      h('button',{class:'btn',type:'button','data-exportar':clave,onclick:()=>exportarCopia(tipo==='esc'?{cfgs:[],escs:[r]}:{cfgs:[r],escs:[]},tipo+'-'+r.id.slice(0,8),'Copia de «'+r.nombre+'» descargada.')},'Exportar'),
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
function panelDatosBloqueado(){
  return h('section',{class:'panel active',id:'datos','aria-labelledby':'h-datos'},h('h2',{id:'h-datos'},'Datos guardados en este navegador'),
    h('p',{class:'muted',text:'Los datos no se modifican. Puedes descargarlos tal cual para conservarlos; el archivo no se puede importar.'}),
    h('div',{class:'actions'},h('button',{class:'btn principal',type:'button',id:'b-crudo',onclick:exportarCrudo},'Descargar datos tal cual')));
}
function panelDatos(){
  const u=st.uso, kb=u?Math.max(1,Math.round(u.caracteres/1024)):null;
  return h('section',{class:'panel active',id:'datos','aria-labelledby':'h-datos'},h('h2',{id:'h-datos'},'Datos guardados en este navegador'),
    h('p',{id:'uso',text:u?`${st.escs.length} ${st.escs.length===1?'escenario':'escenarios'} y ${st.cfgs.length} ${st.cfgs.length===1?'configuración':'configuraciones'} · ${u.claves} ${u.claves===1?'clave':'claves'} · ≈ ${kb} KB (caracteres almacenados).`:'No se pudo medir el espacio ocupado.'}),
    h('p',{class:'muted',text:'Los datos solo están en este navegador de este dispositivo: no se envían ni se sincronizan. Si compartes el equipo (aula, sala de profesores), bórralos al terminar.'}),
    h('div',{class:'actions'},
      h('button',{class:'btn principal',type:'button',id:'b-copia',onclick:()=>exportarCopia({cfgs:st.cfgs,escs:st.escs},'copia','Copia de seguridad descargada.')},'Descargar copia de seguridad (JSON)'),
      h('button',{class:'btn',type:'button',id:'b-csv-resumen',onclick:()=>exportarCSV('resumen')},'Descargar CSV de escenarios (resumen)'),
      h('button',{class:'btn',type:'button',id:'b-csv-detalle',onclick:()=>exportarCSV('detalle')},'Descargar CSV de escenarios (detalle por criterio)'),
      h('button',{class:'btn',type:'button',id:'b-crudo',onclick:exportarCrudo},'Descargar datos tal cual')),
    h('p',{class:'privacidad',text:'La copia (JSON) se puede importar de nuevo; los CSV son para abrirlos en una hoja de cálculo y no se importan. «Tal cual» vuelca lo almacenado sin interpretarlo, por si algo no se puede leer. Los archivos incluyen lo que escribiste en nombres y notas.'}),
    h('div',{class:'import-elegir'},h('label',{for:'f-import'},'Importar una copia de seguridad (.json)'),
      h('input',{type:'file',id:'f-import',accept:'.json,application/json',onchange:ev=>{const f=ev.target.files&&ev.target.files[0];elegirArchivo(f||null);ev.target.value='';}})),
    panelImportacion(),
    h('div',{class:'actions'},bloqueConfirmar('todo','Borrar todos los datos del módulo',()=>ejecutar(()=>almacen.borrarTodo(),'Se borraron todos los datos del módulo.'))));
}
function pintar(){
  const aviso=$('aviso-almacen');
  aviso.replaceChildren();
  aviso.hidden=!motivoMemoria&&!st.bloqueado;
  if(motivoMemoria)aviso.append(h('p',{text:motivoMemoria+' La página funciona solo en memoria: lo que crees se perderá al cerrarla.'}));
  if(st.bloqueado)aviso.append(h('p',{text:st.bloqueado+' No se modifican ni se borran; por ahora la página queda en solo lectura.'}));
  const cont=$('contenido-dinamico'); const bloques=[];
  const rec=panelRecibido(); if(rec)bloques.push(rec);
  if(st.bloqueado){bloques.push(panelDatosBloqueado());}
  else{
    bloques.push(seccionLista('Escenarios','esc',st.escs,'esc','Aún no has guardado ningún escenario. Crea uno en la calculadora y pulsa «Guardar en Mis evaluaciones».'));
    bloques.push(seccionLista('Configuraciones','cfg',st.cfgs,'cfg','Aún no has guardado ninguna configuración de pesos.'));
    if(st.ilegibles.length)bloques.push(h('section',{class:'panel active',id:'ilegibles','aria-labelledby':'h-ileg'},h('h2',{id:'h-ileg'},`Datos que no se pueden leer (${st.ilegibles.length})`),
      h('div',{class:'warn'},h('p',{text:'Estos elementos no se han modificado ni borrado. Puedes conservarlos con «Descargar datos tal cual» (en Datos guardados).'})),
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
