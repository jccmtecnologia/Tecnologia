/* F2.3 · Página de consulta para el profesorado (Tecnología e Ingeniería II).
   Datos: el bloque <script type="application/json" id="f2-datos"> que genera build.py a partir de
     src/curriculo/<norma>/<materia>.json (catálogo) y src/<asignatura>/f2/correspondencias.json,
   conservados literalmente en los datos embebidos; la interfaz aplica solo la normalización editorial documentada de «ámbitos de ingeniería».
   Reglas: la lógica funcional no guarda datos ni usa cookies o red; los filtros solo viven en memoria. La capa visual común conserva únicamente plat.style y plat.palette;
   todo el texto de los datos se pinta con textContent; no calcula notas, pesos ni logros. */
(function(){
'use strict';
const D=JSON.parse(document.getElementById('f2-datos').textContent);
const CAT=D.catalogo, CORR=D.correspondencias, LABS=D.laboratorios, META=D.meta;
const SEP=';';

/* ---------- datos derivados (solo índices, sin inventar relaciones) ---------- */
const EL=CAT.elementos;
const byId=new Map(EL.map(e=>[e.id,e]));
const COMP=EL.filter(e=>e.tipo==='competencia');
const CRIT=EL.filter(e=>e.tipo==='criterio');
const BLOQ=EL.filter(e=>e.tipo==='bloque');
const SAB=BLOQ.flatMap(b=>(b.saberes||[]).map(s=>Object.assign({bloque:b.id},s)));
const PEND=new Map((CAT.pendientes||[]).map(p=>[p.elemento,p.motivo]));
const CS=CORR.correspondencias, SC=CORR.scorm||[];
const labOf=a=>String(a).replace(/^(lab|scorm):/,'');
const corrByCrit=c=>CS.filter(x=>x.elemento===c.id);
const corrByLab=l=>CS.filter(x=>labOf(x.actividad)===l);
const LABIDS=Object.keys(LABS);
const SEM_INGENIERIA='En este contexto, «ámbitos de la ingeniería» y «ámbitos de ingeniería» son expresiones semánticamente equivalentes. La diferencia no implica un cambio curricular ni competencial. EducApp unifica la redacción visible como «ámbitos de la ingeniería».';
function textoCanonico(texto){return String(texto||'').replace(/ámbitos de ingeniería/gi,'ámbitos de la ingeniería')}
function competenciaTexto(e){
 const p=h('p',{text:textoCanonico(e.texto)});
 if(/ámbitos de (?:la )?ingeniería/i.test(String(e.texto||'')))
  p.append(' ',h('abbr',{class:'sem-info',tabindex:'0',title:SEM_INGENIERIA,'aria-label':SEM_INGENIERIA,'data-tooltip':SEM_INGENIERIA,'data-sem-equivalencia':'ingenieria'},'ⓘ'));
 return p;
}

/* ---------- textos de interfaz (definiciones del modelo F2; no son datos curriculares) ---------- */
const EVID={
 'ninguna':'La actividad trabaja el elemento, pero no deja un resultado evaluable.',
 'autoevaluacion':'Juicio del propio alumno. Se muestra aparte y nunca se mezcla con resultados objetivos.',
 'objetiva-autoadministrada':'Resultado con clave o solución obtenido sin control de condiciones (tests, retos, simulacro en pantalla, SCORM).',
 'objetiva-controlada':'Resultado con clave obtenido en condiciones que fija el docente (hojas o exámenes impresos), solo cuando se administra y corrige en clase.'};
const ALC={
 'parcial':'Cubre solo parte de los componentes del criterio.',
 'amplia':'Cubre ampliamente los componentes abordables en la plataforma. No equivale a cobertura completa del criterio.'};
const MOT={'fuera-de-plataforma':'fuera de la plataforma','no-trabajado':'no trabajado','solo-conocimiento':'solo como conocimiento'};
const EST={'propuesta':'Propuesta (no validada por el docente)','validada':'Validada'};

/* ---------- utilidades DOM: todo el texto de los datos va por textContent ---------- */
function h(tag,attrs,...kids){const e=document.createElement(tag);
 if(attrs)for(const k in attrs){const v=attrs[k];if(v==null||v===false)continue;if(k==='class')e.className=v;else if(k==='text')e.textContent=v;else e.setAttribute(k,v===true?'':v)}
 for(const k of kids.flat()){if(k==null||k===false)continue;e.appendChild(typeof k==='string'?document.createTextNode(k):k)}return e}
const $=id=>document.getElementById(id);
const pages=r=>r&&r.paginas?(r.paginas[0]===r.paginas[1]?'p. '+r.paginas[0]:'pp. '+r.paginas[0]+'-'+r.paginas[1]):'';
const fuente=id=>(CAT.fuentes||[]).find(f=>f.id===id)||{};
function refLine(e){const r=e.ref||{},f=fuente(r.fuente),v=e.verificacion||{};
 return h('p',{class:'ref'},`${f.norma||r.fuente||''}${f.boletin?' ('+f.boletin+(f.numero?' n.º '+f.numero:'')+(f.fecha?', '+f.fecha:'')+')':''}${pages(r)?', '+pages(r):''} · Verificación: ${v.estado||'sin dato'}${v.fecha?' ('+v.fecha+')':''}${v.persona?' · '+v.persona:''}`)}
function labName(id){const l=LABS[id];return l?`${l.icono?l.icono+' ':''}${l.nombre}`:id}

/* ---------- estado de los filtros: solo en memoria, se pierde al recargar ---------- */
const F={criterio:'',bloque:'',lab:'',estado:'',q:''};
const norm=s=>String(s||'').toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function corrText(x){const c=byId.get(x.elemento)||{};return norm([x.id,x.actividad,labName(labOf(x.actividad)),c.codigo,c.texto,x.justificacion,...(x.trabaja||[]),...(x.noTrabaja||[]).map(n=>n.componente)].join(' '))}
function corrPasa(x){
 if(F.criterio&&x.elemento!==F.criterio)return false;
 const lab=labOf(x.actividad);
 if(F.lab&&lab!==F.lab)return false;
 if(F.bloque&&(LABS[lab]||{}).bloque!==F.bloque)return false;
 if(F.estado&&x.estado!==F.estado)return false;
 if(F.q&&!corrText(x).includes(norm(F.q)))return false;
 return true}
const filtrosLab=()=>F.lab||F.bloque;
function critPasa(c){
 if(F.criterio&&c.id!==F.criterio)return false;
 const cs=corrByCrit(c);
 if(filtrosLab()||F.estado)return cs.some(corrPasa);
 if(F.q)return norm(c.codigo+' '+textoCanonico(c.texto)).includes(norm(F.q))||cs.some(corrPasa);
 return true}
const visibles=()=>CS.filter(corrPasa);

/* ---------- piezas comunes ---------- */
function semantica(){return h('div',{class:'note'},h('strong',{text:'Cómo leer esta página'}),
 h('dl',{class:'def'},
  h('dt',{text:'Correspondencia curricular'}),h('dd',{text:'Relación razonada entre una actividad de la plataforma y un criterio. Es lo único que muestra esta página.'}),
  h('dt',{text:'Evidencia potencial'}),h('dd',{text:'Tipo de resultado que la actividad podría producir si se usa.'}),
  h('dt',{text:'Evidencia real'}),h('dd',{text:'Resultado de un instrumento aplicado a un alumno concreto. Esta página no la recoge ni la guarda.'}),
  h('dt',{text:'Logro del criterio'}),h('dd',{text:'Juicio del docente a partir del conjunto de evidencias. Esta página no lo calcula.'})),
 h('p',{text:'Una actividad autocorregida o un resultado SCORM no demuestran por sí solos el logro de un criterio. Ninguna cobertura, parcial o amplia, equivale a evaluar el criterio completo.'}))}
function aviso(){const p=[];
 if(CORR.estado!=='publicado')p.push(`Las correspondencias están en estado «${CORR.estado}» (versión ${CORR.version}).`);
 const n=CS.filter(x=>x.estado==='propuesta').length;if(n)p.push(`${n} de ${CS.length} correspondencias son propuestas que el docente aún no ha validado.`);
 if(CS.some(x=>x.lecturaProvisional))p.push('La descomposición de los criterios en componentes es una lectura provisional.');
 return p.length?h('div',{class:'warn',role:'note'},h('strong',{text:'Datos en borrador y propuesta'}),...p.map(t=>h('p',{text:t}))):null}
function corrCard(x,modo){
 const c=byId.get(x.elemento)||{},lab=labOf(x.actividad);
 const head=modo==='crit'?h('h4',null,labName(lab),' ',h('span',{class:'id',text:`(${x.actividad})`}))
  :h('h4',null,`Criterio ${c.codigo||'?'} `,h('span',{class:'id',text:`(${x.elemento})`}));
 return h('article',{class:'corr','data-corr':x.id,'data-alcance':x.alcance,'data-estado':x.estado},head,
  modo==='crit'?null:h('p',{text:c.texto||''}),
  h('div',{class:'tags'},
   h('span',{class:'tag est','data-estado':x.estado,text:'Estado: '+(EST[x.estado]||x.estado)}),
   h('span',{class:'tag alc','data-alcance':x.alcance,text:'Alcance: '+x.alcance}),
   x.lecturaProvisional?h('span',{class:'tag',text:'Lectura provisional'}):null,
   h('span',{class:'tag id',text:x.id})),
  x.estado==='validada'&&x.validacion?h('p',{class:'ref',text:`Validada el ${x.validacion.fecha} por ${x.validacion.persona}`}):null,
  h('p',{class:'ref',text:'Alcance '+x.alcance+': '+(ALC[x.alcance]||'valor no reconocido')}),
  h('h4',{text:'Componentes que trabaja'}),h('ul',null,(x.trabaja||[]).map(t=>h('li',{text:t}))),
  h('h4',{text:'Componentes que no trabaja'}),(x.noTrabaja||[]).length?h('ul',null,x.noTrabaja.map(n=>h('li',null,n.componente+' \u2014 ',h('em',{text:MOT[n.motivo]||n.motivo}),' ',h('code',{text:n.motivo})))):h('p',{class:'muted',text:'El dato no registra componentes no trabajados.'}),
  h('h4',{text:'Justificación'}),h('p',{text:x.justificacion||''}),
  h('h4',{text:'Evidencia potencial (no es evidencia real ni logro)'}),
  h('ul',null,(x.evidenciaPotencial||[]).map(e=>h('li',null,h('code',{text:e}),': '+(EVID[e]||'tipo no reconocido')))),
  h('p',null,h('strong',{text:'Autoevaluación del alumnado: '}),x.autoevaluacion?'sí. Se presenta aparte; nunca se suma a la evidencia objetiva.':'no registrada.'),
  x.codigoPAU?h('p',{class:'ref',text:(META.sinPAU?'Bloque de saberes: ':'Código PAU (informativo, no curricular): ')+x.codigoPAU}):null)}
function sinCorr(c){const m=PEND.get(c.id);return h('div',{class:'card','data-sin':c.id},h('p',{class:'empty',text:'Sin correspondencia registrada'}),
 h('p',{class:'muted',text:m?'Pendiente en el catálogo: '+m:'Ninguna actividad tiene una correspondencia registrada con este criterio.'}))}

/* ---------- vistas ---------- */
function vResumen(p){
 const nLabs=new Set(CS.map(x=>labOf(x.actividad))).size;
 const st=(n,t)=>h('div',{class:'stat'},h('b',{text:String(n)}),t);
 p.append(h('h2',{text:'Resumen'}),aviso()||'',
  h('div',{class:'stats'},st(COMP.length,'competencias específicas'),st(CRIT.length,'criterios de evaluación'),st(BLOQ.length,'bloques de saberes'),st(SAB.length,'saberes básicos'),
   st(CS.length,'correspondencias registradas'),st(nLabs,'laboratorios con correspondencias'),st(CRIT.filter(c=>!corrByCrit(c).length).length,'criterios sin correspondencia registrada'),st(SC.length,'paquetes SCORM descritos')),
  h('h3',{text:'Versiones y estado de los datos'}),
  h('dl',{class:'def'},
   h('dt',{text:'Catálogo curricular'}),h('dd',null,h('code',{text:CAT.id}),` · versión ${CAT.version} · estado «${CAT.estado}» · `,h('code',{text:META.catalogoRuta})),
   h('dt',{text:'Correspondencias'}),h('dd',null,`versión ${CORR.version} · estado «${CORR.estado}» · `,h('code',{text:META.correspondenciasRuta})),
   h('dt',{text:'Huella de los datos'}),h('dd',null,h('code',{text:META.huella}),' (SHA-256 de los dos archivos)')),
  semantica(),
  h('h3',{text:'Alcances'}),h('dl',{class:'def'},...Object.entries(ALC).flatMap(([k,v])=>[h('dt',null,h('code',{text:k})),h('dd',{text:v})])),
  h('h3',{text:'Tipos de evidencia potencial'}),h('p',{class:'muted',text:'Se muestran con las etiquetas del modelo, sin sumarlas ni convertirlas en una escala.'}),
  h('dl',{class:'def'},...Object.entries(EVID).flatMap(([k,v])=>[h('dt',null,h('code',{text:k})),h('dd',{text:v})])),
  h('div',{class:'note'},h('strong',{text:'Qué no es esta página'}),h('p',{text:'No es un cuaderno de evaluación, un libro de calificaciones ni una herramienta de programación, y no sustituye a EducamosCLM. No contiene datos de alumnos, notas, pesos ni cálculos de calificación, y no guarda nada en este dispositivo.'})))}
function vCurriculo(p){
 p.append(h('h2',{text:'Currículo'}),h('p',{class:'muted',text:`Textos completos del catálogo ${CAT.id} (versión ${CAT.version}). La interfaz aplica la normalización editorial documentada sin modificar el JSON de origen. En esta vista el filtro de bloque se aplica a los bloques de saberes.`}));
 const q=norm(F.q);
 for(const ce of COMP){
  const crs=CRIT.filter(c=>c.padre===ce.id&&(!F.criterio||c.id===F.criterio)&&(!q||norm(c.codigo+' '+c.texto).includes(q)||norm(textoCanonico(ce.texto)).includes(q)));
  if((F.criterio||q)&&!crs.length)continue;
  p.append(h('section',{class:'card','data-el':ce.id},h('h3',null,`Competencia específica ${ce.codigo} `,h('span',{class:'id',text:`(${ce.id})`})),competenciaTexto(ce),refLine(ce),
   h('h4',{text:'Criterios de evaluación'}),
   ...crs.map(c=>h('div',{class:'corr','data-el':c.id},h('p',null,h('strong',{text:c.codigo+' '}),c.texto),h('p',{class:'id',text:c.id}),refLine(c)))));
 }
 const huer=CRIT.filter(c=>!COMP.some(ce=>ce.id===c.padre));
 if(huer.length)p.append(h('p',{class:'warn',text:'Criterios sin competencia en el catálogo: '+huer.map(c=>c.codigo).join(', ')}));
 p.append(h('h3',{text:'Bloques y saberes básicos'}));
 for(const b of BLOQ){
  if(F.bloque&&b.codigo!==F.bloque)continue;
  const ss=(b.saberes||[]).filter(s=>!q||norm(s.texto).includes(q));
  if(q&&!ss.length&&!norm(b.texto).includes(q))continue;
  p.append(h('section',{class:'card','data-el':b.id},h('h3',null,`Bloque ${b.codigo}. ${b.texto} `,h('span',{class:'id',text:`(${b.id})`})),refLine(b),
   h('ol',null,ss.map(s=>h('li',{'data-el':s.id},s.texto,' ',h('span',{class:'id',text:`(${s.id})`}))))));
 }}
function vCriterios(p){
 p.append(h('h2',{text:'Cobertura por criterio'}),aviso()||'');
 const crs=CRIT.filter(critPasa);
 if(!crs.length)p.append(h('p',{class:'empty',text:'Ningún criterio coincide con los filtros.'}));
 for(const c of crs){
  const cs=corrByCrit(c).filter(corrPasa);
  p.append(h('section',{class:'card','data-crit':c.id},h('h3',null,`Criterio ${c.codigo} `,h('span',{class:'id',text:`(${c.id})`})),h('p',{text:c.texto}),refLine(c),
   corrByCrit(c).length?(cs.length?cs.map(x=>corrCard(x,'crit')):h('p',{class:'muted',text:'Ninguna de sus correspondencias coincide con los filtros.'})):sinCorr(c),
   h('p',{class:'muted',text:'Ninguna cobertura equivale a evaluar este criterio completo; el logro lo valora el docente.'})));
 }}
function vLabs(p){
 p.append(h('h2',{text:'Cobertura por laboratorio'}),aviso()||'');
 const ids=LABIDS.filter(l=>(!F.lab||l===F.lab)&&(!F.bloque||LABS[l].bloque===F.bloque));
 let n=0;
 for(const l of ids){
  const all=corrByLab(l),cs=all.filter(corrPasa);
  if((F.criterio||F.estado||F.q)&&!cs.length)continue;n++;
  const L=LABS[l];
  p.append(h('section',{class:'card','data-lab':l},h('h3',null,labName(l),' ',h('span',{class:'id',text:`(lab:${l})`})),
   h('p',{class:'ref'},`Bloque del laboratorio: ${L.bloque||'\u2014'} · `,h('a',{href:'../'+l+'/?educapp_context=f2',text:'Abrir el laboratorio'})),
   all.length?cs.map(x=>corrCard(x,'lab')):h('p',{class:'empty',text:'Sin correspondencia registrada'})));
 }
 if(!n)p.append(h('p',{class:'empty',text:'Ningún laboratorio coincide con los filtros.'}))}
function vScorm(p){
 p.append(h('h2',{text:'Paquetes SCORM'}),
  h('div',{class:'warn',role:'note'},h('strong',{text:'Orientación, no funcionalidad confirmada'}),
   h('p',{text:'Cada paquete comunica a Moodle una sola nota global, no notas desglosadas por criterio.'}),
   h('p',{text:'La recomendación curricular no acredita que EducamosCLM permita asignar esa nota a varios criterios de forma independiente. Esta página no suma, reparte ni duplica la nota de un paquete entre criterios.'}),
   h('p',{text:'Es una nota autoadministrada: el alumno puede repetir la prueba sin control de condiciones. Las ponderaciones se fijan en el cuaderno de evaluación de EducamosCLM.'})));
 let n=0;
 for(const s of SC){
  const l=labOf(s.actividad);
  if(F.lab&&l!==F.lab)continue;if(F.bloque&&(LABS[l]||{}).bloque!==F.bloque)continue;
  if(F.criterio&&!(s.recomendada||[]).includes(F.criterio))continue;
  if(F.q&&!norm([s.actividad,labName(l),...(s.recomendada||[]).map(id=>(byId.get(id)||{}).texto)].join(' ')).includes(norm(F.q)))continue;
  n++;const t=s.tecnica||{};
  p.append(h('section',{class:'card','data-scorm':s.actividad},h('h3',null,labName(l),' ',h('span',{class:'id',text:`(${s.actividad})`})),
   h('h4',{text:'Asociación curricular recomendada (propuesta)'}),
   (s.recomendada||[]).length?h('ul',null,s.recomendada.map(id=>{const c=byId.get(id)||{};return h('li',null,h('strong',{text:(c.codigo||'?')+' '}),c.texto||'',' ',h('span',{class:'id',text:`(${id})`}))})):h('p',{class:'empty',text:'Sin criterios recomendados registrados'}),
   h('h4',{text:'Datos que el paquete comunica (técnicamente disponible)'}),h('ul',null,(t.envia||[]).map(e=>h('li',{text:e}))),
   h('p',{'data-npc':String(!!t.notasPorCriterio)},h('strong',{text:'Notas por criterio: '}),t.notasPorCriterio?'el dato indica que sí.':'no. El paquete comunica una nota global.'),
   h('h4',{text:'Asociación comprobada en EducamosCLM'}),
   s.comprobada==null?h('p',{class:'empty','data-comprobada':'no',text:'No comprobada'}):h('p',{'data-comprobada':'si',text:'Registro: '+JSON.stringify(s.comprobada)})));
 }
 if(!n)p.append(h('p',{class:'empty',text:'Ningún paquete coincide con los filtros.'}))}
const VIEWS=[['resumen','Resumen',vResumen],['curriculo','Currículo',vCurriculo],['criterios','Cobertura por criterio',vCriterios],['laboratorios','Cobertura por laboratorio',vLabs],['scorm','SCORM',vScorm]];

/* ---------- CSV: UTF-8 con BOM, RFC 4180, separador «;», protección frente a fórmulas ---------- */
const FORMULA=/^[\s\u0000-\u001f\u007f-\u009f\u00a0\u1680\u2000-\u200f\u2028\u2029\u202f\u205f\u3000\ufeff]*[=+\-@\uff1d\uff0b\uff0d\uff20]/;
function csvCell(v){let s=v==null?'':String(v);if(FORMULA.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
function toCSV(head,rows){return '\ufeff'+[head,...rows].map(r=>r.map(csvCell).join(SEP)).join('\r\n')+'\r\n'}
function isoLocal(d){const z=-d.getTimezoneOffset(),s=z>=0?'+':'-',p=n=>String(Math.abs(n)).padStart(2,'0');
 return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}${s}${p(Math.trunc(z/60))}:${p(z%60)}`}
const AVISO='Correspondencia curricular; no es evidencia real ni logro del criterio; ninguna cobertura es completa';
function csvCorrespondencias(todas,gen){
 const head=['generado','catalogo_id','catalogo_version','catalogo_estado','correspondencias_version','correspondencias_estado','datos_huella','correspondencia_id','actividad_id','laboratorio','elemento_id','criterio_codigo','criterio_texto','estado','validacion_fecha','validacion_persona','origen','alcance','trabaja','no_trabaja','justificacion','evidencia_potencial','autoevaluacion','lectura_provisional',(META.sinPAU?'bloque':'codigo_pau'),'aviso'];
 const base=[gen,CAT.id,CAT.version,CAT.estado,CORR.version,CORR.estado,META.huella];
 const rows=[];
 for(const c of CRIT){
  if(!todas&&!critPasa(c))continue;
  const cs=corrByCrit(c).filter(x=>todas||corrPasa(x));
  for(const x of cs){const l=labOf(x.actividad),v=x.validacion||{};
   rows.push([...base,x.id,x.actividad,(LABS[l]||{}).nombre||l,x.elemento,c.codigo,c.texto,x.estado,v.fecha||'',v.persona||'',x.origen,x.alcance,(x.trabaja||[]).join(' | '),(x.noTrabaja||[]).map(n=>`${n.componente} (${n.motivo})`).join(' | '),x.justificacion||'',(x.evidenciaPotencial||[]).join(' | '),x.autoevaluacion?'sí':'no',x.lecturaProvisional?'sí':'no',x.codigoPAU||'',AVISO])}
  if(!corrByCrit(c).length&&(todas||!filtrosLab()&&!F.estado))
   rows.push([...base,'','','',c.id,c.codigo,c.texto,'sin-correspondencia-registrada','','','','','','','','','','','',PEND.get(c.id)||'Sin correspondencia registrada'])}
 return toCSV(head,rows)}
function csvCurriculo(gen){
 const head=['generado','catalogo_id','catalogo_version','catalogo_estado','datos_huella','elemento_id','tipo','codigo','padre_id','curso_id','texto','fuente','paginas','verificacion_estado','verificacion_fecha','verificacion_persona'];
 const row=(e,tipo,padre,curso)=>{const r=e.ref||{},v=e.verificacion||{};return [gen,CAT.id,CAT.version,CAT.estado,META.huella,e.id,tipo,e.codigo,padre||'',curso||'',textoCanonico(e.texto),r.fuente||'',pages(r),v.estado||'',v.fecha||'',v.persona||'']};
 const rows=[];
 for(const e of EL){rows.push(row(e,e.tipo,e.padre,e.curso));if(e.tipo==='bloque')for(const s of e.saberes||[])rows.push(row(s,'saber',e.id,e.curso))}
 return toCSV(head,rows)}
function csvScorm(gen){
 const head=['generado','correspondencias_version','correspondencias_estado','datos_huella','actividad_id','laboratorio','criterios_recomendados','criterios_codigos','datos_comunicados','notas_por_criterio','comprobada_educamosclm','aviso'];
 const rows=SC.map(s=>{const l=labOf(s.actividad),t=s.tecnica||{};return [gen,CORR.version,CORR.estado,META.huella,s.actividad,(LABS[l]||{}).nombre||l,(s.recomendada||[]).join(' | '),(s.recomendada||[]).map(id=>(byId.get(id)||{}).codigo||'?').join(' | '),(t.envia||[]).join(' | '),t.notasPorCriterio?'sí':'no',s.comprobada==null?'no comprobada':JSON.stringify(s.comprobada),'Nota global del paquete: no se suma, reparte ni duplica entre criterios; la asociación por criterio no está comprobada en EducamosCLM']});
 return toCSV(head,rows)}
function descargar(nombre,texto){const b=new Blob([texto],{type:'text/csv;charset=utf-8'}),u=URL.createObjectURL(b),a=h('a',{href:u,download:nombre});
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)}
function exportar(tipo){const d=new Date(),gen=isoLocal(d),dia=gen.slice(0,10);
 const f={'corr-filtradas':['correspondencias_vista_filtrada',()=>csvCorrespondencias(false,gen),CORR.version],'corr-todas':['correspondencias_completas',()=>csvCorrespondencias(true,gen),CORR.version],
  'curriculo':['curriculo',()=>csvCurriculo(gen),CAT.version],'scorm':['scorm',()=>csvScorm(gen),CORR.version]}[tipo];
 descargar(`F2_TEI2_${f[0]}_v${f[2]}_${META.huella}_${dia}.csv`,f[1]());
 $('estado').textContent='Archivo CSV generado ('+f[0].replace(/_/g,' ')+'). Codificación UTF-8, separador «;».'}

/* ---------- montaje ---------- */
const tabs=$('tabs'),panels=$('vistas');let actual='resumen';
function pintar(){for(const [id,,fn] of VIEWS){const p=$('v-'+id);p.replaceChildren();if(id===actual)fn(p)}
 const nc=visibles().length;$('estado').textContent=`Filtros: ${nc} de ${CS.length} correspondencias visibles.`}
function activar(id,foco){actual=id;for(const b of tabs.querySelectorAll('[role=tab]')){const on=b.dataset.v===id;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;if(on&&foco)b.focus()}
 for(const [v] of VIEWS)$('v-'+v).hidden=v!==id;pintar()}
for(const [id,t] of VIEWS){
 tabs.append(h('button',{type:'button',role:'tab',id:'t-'+id,'aria-controls':'v-'+id,'data-v':id,'aria-selected':'false',tabindex:'-1',text:t}));
 panels.append(h('section',{role:'tabpanel',id:'v-'+id,'aria-labelledby':'t-'+id,tabindex:'0',hidden:true}))}
tabs.addEventListener('click',e=>{const b=e.target.closest('[role=tab]');if(b)activar(b.dataset.v)});
tabs.addEventListener('keydown',e=>{const k=e.key,i=VIEWS.findIndex(v=>v[0]===actual);let j=null;
 if(k==='ArrowRight')j=(i+1)%VIEWS.length;else if(k==='ArrowLeft')j=(i-1+VIEWS.length)%VIEWS.length;else if(k==='Home')j=0;else if(k==='End')j=VIEWS.length-1;
 if(j!=null){e.preventDefault();activar(VIEWS[j][0],true)}});
/* opciones de los filtros, solo con valores presentes en los datos */
const opt=(v,t)=>h('option',{value:v,text:t});
$('f-criterio').append(...CRIT.map(c=>opt(c.id,`${c.codigo} · ${c.texto.slice(0,70)}${c.texto.length>70?'\u2026':''}`)));
$('f-bloque').append(...BLOQ.map(b=>opt(b.codigo,`${b.codigo} · ${b.texto}`)));
$('f-lab').append(...LABIDS.map(l=>opt(l,labName(l))));
$('f-estado').append(...[...new Set(CS.map(x=>x.estado))].map(s=>opt(s,EST[s]||s)));
for(const [k,id] of [['criterio','f-criterio'],['bloque','f-bloque'],['lab','f-lab'],['estado','f-estado']])$(id).addEventListener('change',e=>{F[k]=e.target.value;pintar()});
$('f-q').addEventListener('input',e=>{F.q=e.target.value.trim();pintar()});
$('f-limpiar').addEventListener('click',()=>{for(const k in F)F[k]='';for(const id of ['f-criterio','f-bloque','f-lab','f-estado','f-q'])$(id).value='';pintar()});
for(const b of document.querySelectorAll('[data-csv]'))b.addEventListener('click',()=>exportar(b.dataset.csv));
$('imprimir').addEventListener('click',()=>window.print());
addEventListener('beforeprint',()=>{$('impreso').textContent=`Impreso el ${isoLocal(new Date()).slice(0,16).replace('T',' ')} · Catálogo ${CAT.id} v${CAT.version} («${CAT.estado}») · Correspondencias v${CORR.version} («${CORR.estado}») · Huella ${META.huella}. Correspondencias propuestas: no son evidencia real ni logro.`});
activar('resumen');
/* interfaz de pruebas (solo lectura): funciones puras del CSV y datos tal como se cargaron */
window.F2PROF=Object.freeze({csvCell,toCSV,csvCorrespondencias,csvCurriculo,csvScorm,textoCanonico,filtros:F,datos:D});
})();
