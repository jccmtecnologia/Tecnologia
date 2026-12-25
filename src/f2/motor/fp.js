/* ===== F2_FP: evaluación por resultados de aprendizaje en Formación Profesional (EV-D2) =====
   Especificación: docs/F2/MODELO_EVALUACION_Y_REQUISITOS.md §6.3 y §10 (EV-D2). Núcleo puro: sin DOM, almacenamiento, red, reloj
   ni azar, y sin estado entre llamadas. No sustituye a F2_MOTOR ni a F2_PESOS, que siguen sirviendo al modelo competencial.
   Sus resultados son propuestas para el docente, no calificaciones oficiales.

   Reglas:
     · Nota de un RA: media ponderada de sus criterios. Un criterio sin nota está pendiente: nunca cuenta como 0.
     · Un RA solo está superado cuando el docente lo marca. Llegar a 5 lo sugiere (SUGERENCIA), no lo decide.
     · Un RA superado conserva la nota con que se marcó, aunque después cambien sus criterios: no se vuelve a evaluar.
     · El módulo se supera con todos los RA superados, también los de peso 0. Si falta alguno, la nota no pasa de 4 (TOPE).
     · Nota del módulo: entero de 1 a 10. El docente elige cómo pasar de la media al entero: «cercano» (6,5 → 7) o «truncar»
       (6,9 → 6). La norma consultada no lo fija, y el resultado lo avisa siempre que la elección cambie la nota.
     · Pérdida de la evaluación continua: prueba completa de todos los RA, sin notas ni RA superados anteriores (reiniciar).

   Formato del escenario: educapp.caso-fp.v1, propio de FP. educapp.caso.v1 no cambia. Guarda pesos, notas, marcas de los RA, los RA
   que pide la empresa y la forma de redondear. NO contiene nombres ni datos del alumnado, ni si se perdió la evaluación continua.

   F2_FP.nuevo(criterios, catalogo)               → caso inicial: RA con el mismo peso y criterios con el mismo peso dentro del RA
   F2_FP.validar(caso, criterios, catalogo)       → {ok, errores, avisos, caso normalizado}
   F2_FP.calcular(caso, criterios, {pruebaCompleta}) → resultado congelado
   F2_FP.superar(caso, criterios, ra, nota?)      → {ok, error, caso}: marca el RA y fija su nota (la calculada, si no se da otra)
   F2_FP.recuperar(caso, criterios, ra) · F2_FP.desmarcar(caso, criterios, ra) → {ok, error, caso}
   F2_FP.reiniciar(caso) · F2_FP.soloConfiguracion(caso) → caso sin notas ni marcas (conserva pesos, empresa y redondeo)

   criterios  [{id, grupo}] del catálogo, en su orden (grupo = id de su RA). Ninguna función modifica su entrada. */
(function(G){
'use strict';
const VERSION='1.0.0', ESQUEMA='educapp.caso-fp.v1', ESQUEMA_RESULTADO='educapp.fp.resultado.v1', EPS=1e-9;
const ESCALA=Object.freeze({min:0,max:10}), NOTA_MIN=1, TOPE=4, SUGERENCIA=5, PESO_MAX=1000;
const REDONDEOS=Object.freeze(['cercano','truncar']), MARCAS=Object.freeze(['superado','recuperacion']);
const ESTADOS_RA=Object.freeze(['no-iniciado','en-proceso','evaluado-no-superado','por-confirmar','recuperacion','superado']);
const CAMPOS=['esquema','catalogo','pesosRA','pesosCriterios','valores','marcas','empresa','redondeo'];
const num=x=>typeof x==='number'&&Number.isFinite(x);
const texto=(x,n)=>typeof x==='string'&&x.length>0&&x.length<=n;
const plano=o=>{if(o===null||typeof o!=='object'||Array.isArray(o))return false;const p=Object.getPrototypeOf(o);return p===null||Object.getPrototypeOf(p)===null;};
const tiene=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const suma=v=>v.reduce((s,x)=>s+x,0);
const enEscala=x=>num(x)&&x>=ESCALA.min&&x<=ESCALA.max;
function congelar(x){
  if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.freeze(x);for(const k of Object.keys(x))congelar(x[k]);}
  return x;
}
const aviso=(codigo,mensaje,extra)=>Object.assign({codigo,mensaje},extra||{});

/* RA del catálogo con sus criterios. Un catálogo mal formado es un error de programación, no del docente: lanza. */
function estructura(criterios){
  if(!Array.isArray(criterios)||!criterios.length)throw new Error('F2_FP: faltan los criterios del catálogo.');
  const ids=[], ras=new Map(), vistos=new Set();
  for(const c of criterios){
    if(!c||!texto(c.id,200)||!texto(c.grupo,200)||vistos.has(c.id))throw new Error('F2_FP: criterio del catálogo sin id, sin RA o repetido.');
    vistos.add(c.id); ids.push(c.id);
    if(!ras.has(c.grupo))ras.set(c.grupo,[]);
    ras.get(c.grupo).push(c.id);
  }
  return {ids,ras,rids:[...ras.keys()]};
}

function nuevo(criterios,catalogo){
  const e=estructura(criterios), pesosRA={}, pesosCriterios={};
  for(const r of e.rids)pesosRA[r]=1;
  for(const id of e.ids)pesosCriterios[id]=1;
  return {esquema:ESQUEMA,catalogo:{id:catalogo.id,version:catalogo.version},pesosRA,pesosCriterios,valores:{},marcas:{},empresa:[],redondeo:'cercano'};
}

/* Pesos: número de 0 a PESO_MAX en cualquier unidad; se normalizan al calcular. Mapa completo y sin claves ajenas. */
function leerPesos(mapa,claves,etq,errores){
  const out={};
  if(!plano(mapa)){errores.push(`Faltan los pesos de ${etq}.`);return out;}
  const k=Object.keys(mapa), esperadas=new Set(claves);
  if(k.length!==esperadas.size||k.some(x=>!esperadas.has(x))){errores.push(`Los pesos de ${etq} no coinciden con los del catálogo.`);return out;}
  for(const c of claves)if(!num(mapa[c])||mapa[c]<0||mapa[c]>PESO_MAX)errores.push(`Peso no válido en ${etq} (de 0 a ${PESO_MAX}).`);else out[c]=mapa[c];
  return out;
}

function validar(caso,criterios,catalogo){
  const e=estructura(criterios), errores=[], avisos=[];
  if(!plano(caso))return {ok:false,errores:['El caso no es un objeto.'],avisos,caso:null};
  if(caso.esquema!==ESQUEMA)return {ok:false,errores:['El caso no tiene el formato de Formación Profesional.'],avisos,caso:null};
  if(Object.keys(caso).some(k=>!CAMPOS.includes(k)))errores.push('El caso contiene campos desconocidos.');
  const cat=caso.catalogo;
  if(!plano(cat)||!texto(cat.id,80)||!texto(cat.version,40)||Object.keys(cat).length!==2)errores.push('Falta el catálogo de referencia.');
  else if(catalogo){
    if(cat.id!==catalogo.id)errores.push(`El caso es de otro catálogo (${cat.id}).`);
    else if(cat.version!==catalogo.version)avisos.push(`El caso se creó con la versión ${cat.version} del catálogo; la actual es la ${catalogo.version}.`);
  }
  const pesosRA=leerPesos(caso.pesosRA,e.rids,'los RA',errores), pesosCriterios=leerPesos(caso.pesosCriterios,e.ids,'los criterios',errores);
  if(!errores.length){
    if(!(suma(e.rids.map(r=>pesosRA[r]))>0))errores.push('Todos los RA tienen peso 0.');
    for(const r of e.rids)if(!(suma(e.ras.get(r).map(id=>pesosCriterios[id]))>0)){errores.push('Hay un RA con todos sus criterios a peso 0: no se puede evaluar.');break;}
  }
  const valores={};
  if(!plano(caso.valores))errores.push('Faltan las notas de los criterios.');
  else{
    if(Object.keys(caso.valores).some(k=>!e.ids.includes(k)))errores.push('Hay notas de criterios que no existen en el catálogo.');
    for(const id of e.ids)if(tiene(caso.valores,id)){
      if(!enEscala(caso.valores[id]))errores.push('Nota de un criterio fuera de la escala (de 0 a 10).');else valores[id]=caso.valores[id];
    }
  }
  const marcas={};
  if(!plano(caso.marcas))errores.push('Faltan las marcas de los RA.');
  else{
    if(Object.keys(caso.marcas).some(k=>!e.ras.has(k)))errores.push('Hay marcas de RA que no existen en el catálogo.');
    for(const r of e.rids)if(tiene(caso.marcas,r)){
      const m=caso.marcas[r], campos=plano(m)?Object.keys(m).sort().join():'';
      if(campos==='estado,nota'&&m.estado==='superado'&&enEscala(m.nota))marcas[r]={estado:'superado',nota:m.nota};
      else if(campos==='estado'&&m.estado==='recuperacion')marcas[r]={estado:'recuperacion'};
      else errores.push('Marca de RA no válida.');
    }
  }
  let empresa=[];
  if(!Array.isArray(caso.empresa)||caso.empresa.some(r=>!e.ras.has(r))||new Set(caso.empresa).size!==caso.empresa.length)errores.push('Lista de RA para la empresa no válida.');
  else empresa=e.rids.filter(r=>caso.empresa.includes(r));
  if(!REDONDEOS.includes(caso.redondeo))errores.push('Forma de redondear no válida.');
  if(errores.length)return {ok:false,errores:[...new Set(errores)],avisos,caso:null};
  return {ok:true,errores,avisos,caso:{esquema:ESQUEMA,catalogo:{id:cat.id,version:cat.version},pesosRA,pesosCriterios,valores,marcas,empresa,redondeo:caso.redondeo}};
}

/* Media → entero de 1 a 10. Tolera el ruido de coma flotante: 6,4999999999 es 6,5 y 6,9999999999 es 7. */
function entero(media,redondeo){
  if(!enEscala(media))throw new Error('F2_FP: media fuera de la escala.');
  if(!REDONDEOS.includes(redondeo))throw new Error('F2_FP: forma de redondear desconocida.');
  const n=Math.floor(media+(redondeo==='cercano'?0.5:0)+EPS);
  return Math.min(ESCALA.max,Math.max(NOTA_MIN,n));
}

/* Nota de un RA a partir de sus criterios, sin mirar la marca. */
function evaluarRA(ids,pesos,valores){
  const total=suma(ids.map(id=>pesos[id])), cuentan=ids.filter(id=>pesos[id]>0);
  const con=cuentan.filter(id=>tiene(valores,id)), pend=cuentan.filter(id=>!tiene(valores,id));
  const wc=suma(con.map(id=>pesos[id])), acum=suma(con.map(id=>pesos[id]*valores[id]));
  let necesaria=null;                                      // misma nota en todos los pendientes para que el RA llegue a 5
  if(pend.length){const x=(SUGERENCIA*total-acum)/suma(pend.map(id=>pesos[id]));necesaria=x>ESCALA.max+EPS?null:Math.max(ESCALA.min,Math.min(ESCALA.max,x));}
  return {media:con.length?acum/wc:null,cobertura:wc/total*100,evaluados:con,pendientes:pend,completo:!pend.length,necesaria};
}

function calcular(caso,criterios,opciones){
  const v=validar(caso,criterios), completa=!!(opciones&&opciones.pruebaCompleta===true);
  if(!v.ok)return congelar({esquema:ESQUEMA_RESULTADO,ok:false,errores:v.errores,avisos:[],ras:null,modulo:null,empresa:null,version:VERSION});
  const c=v.caso, e=estructura(criterios), avisos=[], WR=suma(e.rids.map(r=>c.pesosRA[r]));
  const ras=e.rids.map(id=>{
    const x=evaluarRA(e.ras.get(id),c.pesosCriterios,c.valores), m=c.marcas[id]||null, sup=!!m&&m.estado==='superado';
    const llega=x.completo&&x.media>=SUGERENCIA-EPS;
    const estado=sup?'superado':llega?'por-confirmar':m?'recuperacion':x.completo?'evaluado-no-superado':x.evaluados.length?'en-proceso':'no-iniciado';
    if(sup&&m.nota<SUGERENCIA-EPS)avisos.push(aviso('superado-bajo-5','Hay un RA marcado como superado con una nota menor que 5. Revísalo.',{ra:id}));
    if(estado==='por-confirmar')avisos.push(aviso('por-confirmar','Un RA llega a 5. Márcalo como superado si lo consideras alcanzado.',{ra:id}));
    if(sup&&x.completo&&Math.abs(x.media-m.nota)>EPS)avisos.push(aviso('nota-conservada','Un RA superado conserva su nota aunque sus criterios den otra: no se vuelve a evaluar.',{ra:id}));
    return {id,estado,bloqueado:sup,nota:sup?m.nota:x.media,definitiva:sup||x.completo,peso:c.pesosRA[id]/WR*100,sugiereSuperado:estado==='por-confirmar',
      mediaCriterios:x.media,cobertura:x.cobertura,evaluados:x.evaluados,pendientes:sup?[]:x.pendientes,necesaria:sup?null:x.necesaria};
  });
  const conNota=ras.filter(r=>r.nota!==null&&r.peso>0), faltan=ras.filter(r=>!r.bloqueado).map(r=>r.id), superado=!faltan.length;
  const provisional=ras.some(r=>!r.definitiva);
  const wn=suma(conNota.map(r=>c.pesosRA[r.id])), media=conNota.length?Math.min(ESCALA.max,Math.max(ESCALA.min,suma(conNota.map(r=>c.pesosRA[r.id]*r.nota))/wn)):null;
  const conTope=n=>superado?n:Math.min(TOPE,n);
  const alternativas=media===null?null:REDONDEOS.reduce((o,k)=>(o[k]=conTope(entero(media,k)),o),{});
  const nota=media===null?null:alternativas[c.redondeo];
  if(media!==null&&alternativas.cercano!==alternativas.truncar)
    avisos.push(aviso('redondeo-decide','La forma de redondear cambia la nota del módulo. La norma consultada no la fija: decídela según tu programación.',{cercano:alternativas.cercano,truncar:alternativas.truncar}));
  if(superado&&nota!==null&&nota<SUGERENCIA)avisos.push(aviso('superado-nota-baja','Todos los RA están superados, pero la nota del módulo es menor que 5. Revisa las notas de los RA.'));
  if(completa)avisos.push(aviso('prueba-completa','Pérdida de la evaluación continua: prueba completa de todos los RA, sin notas anteriores.'));
  const estado=superado?'superado':ras.every(r=>r.estado==='no-iniciado')?'sin-datos':'no-superado';
  const cumplen=c.empresa.filter(r=>!faltan.includes(r));
  return congelar({esquema:ESQUEMA_RESULTADO,ok:true,errores:[],avisos,ras,
    modulo:{estado,superado,faltan,provisional,media,nota,topeAplicado:media!==null&&!superado&&entero(media,c.redondeo)>TOPE,redondeo:c.redondeo,alternativas,
      cobertura:suma(ras.map(r=>r.bloqueado?r.peso:r.peso*r.cobertura/100))},
    empresa:{requisitos:c.empresa,superados:cumplen,faltan:c.empresa.filter(r=>faltan.includes(r)),cumple:c.empresa.length?cumplen.length===c.empresa.length:null},
    version:VERSION});
}

/* ---------- cambios de marca: devuelven un caso nuevo ---------- */
function conMarca(caso,criterios,ra,f){
  const v=validar(caso,criterios);
  if(!v.ok)return {ok:false,error:v.errores[0],caso:null};
  const e=estructura(criterios);
  if(!e.ras.has(ra))return {ok:false,error:'El RA no existe en el catálogo.',caso:null};
  const err=f(v.caso,e.ras.get(ra));
  return err?{ok:false,error:err,caso:null}:{ok:true,error:null,caso:v.caso};
}
function superar(caso,criterios,ra,nota){
  return conMarca(caso,criterios,ra,(c,ids)=>{
    const m=c.marcas[ra];
    if(m&&m.estado==='superado')return 'El RA ya está superado: su nota no se vuelve a calcular.';
    let n=nota;
    if(n===undefined||n===null){
      const x=evaluarRA(ids,c.pesosCriterios,c.valores);
      if(!x.completo)return 'Faltan criterios por evaluar: complétalos o escribe la nota del RA.';
      n=x.media;
    }
    if(!enEscala(n))return 'La nota del RA debe estar entre 0 y 10.';
    c.marcas[ra]={estado:'superado',nota:n}; return null;
  });
}
function recuperar(caso,criterios,ra){
  return conMarca(caso,criterios,ra,c=>{
    if(c.marcas[ra]&&c.marcas[ra].estado==='superado')return 'Un RA superado no va a recuperación.';
    c.marcas[ra]={estado:'recuperacion'}; return null;
  });
}
function desmarcar(caso,criterios,ra){return conMarca(caso,criterios,ra,c=>{delete c.marcas[ra];return null;});}

/* Caso sin notas ni marcas. Sirve para guardar la configuración y para la prueba completa por pérdida de la evaluación continua. */
function reiniciar(caso){
  return {esquema:ESQUEMA,catalogo:Object.assign({},caso.catalogo),pesosRA:Object.assign({},caso.pesosRA),pesosCriterios:Object.assign({},caso.pesosCriterios),
    valores:{},marcas:{},empresa:caso.empresa.slice(),redondeo:caso.redondeo};
}

G.F2_FP=Object.freeze({VERSION,ESQUEMA,ESQUEMA_RESULTADO,ESCALA,NOTA_MIN,TOPE,SUGERENCIA,PESO_MAX,REDONDEOS,MARCAS,ESTADOS_RA,
  nuevo,validar,calcular,entero,superar,recuperar,desmarcar,reiniciar,soloConfiguracion:reiniciar});
})(typeof globalThis!=='undefined'?globalThis:this);
