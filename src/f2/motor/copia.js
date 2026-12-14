/* F2 · Copia de seguridad y exportación de «Mis evaluaciones» (PR-M4b). Funciones puras: sin DOM, almacenamiento, red, reloj ni azar
   (la fecha la aporta el llamador). Formatos:
   · educapp.f2.motor.copia.v1 (JSON): configuraciones y escenarios tal como están guardados; es lo que se importa.
   · educapp.f2.motor.crudo.v1 (JSON): volcado literal de las claves del módulo, para conservar datos dañados o de otra versión. NO se importa.
   · CSV de escenarios (resumen y detalle): UTF-8 con BOM, separador «;», decimales con coma, protección frente a fórmulas; solo para abrir
     en una hoja de cálculo, no se importan.
   Una copia no contiene nombres ni datos del alumnado, salvo lo que el docente escriba en nombre y nota (se avisa en la página). */
(function(root){
'use strict';
const ESQUEMA='educapp.f2.motor.copia.v1', ESQUEMA_CRUDO='educapp.f2.motor.crudo.v1', MAX_TEXTO=2000000;
const CAMPOS=['esquema','creada','catalogo','cfgs','escs'];
const plano=o=>{if(o===null||typeof o!=='object'||Array.isArray(o))return false;const p=Object.getPrototypeOf(o);return p===null||Object.getPrototypeOf(p)===null;};

/* registros: {cfgs:[...], escs:[...]} tal como los devuelve F2_ALMACEN.cargar; ahora: texto ISO aportado por el llamador. */
function crear(registros,catalogo,ahora){
  return {esquema:ESQUEMA,creada:ahora,catalogo:{id:catalogo.id,version:catalogo.version},cfgs:registros.cfgs.slice(),escs:registros.escs.slice()};
}
function crearCrudo(claves,ahora){return {esquema:ESQUEMA_CRUDO,creada:ahora,claves};}
const texto=obj=>JSON.stringify(obj,null,1)+'\n';

/* Analiza el texto de una copia. ctx: {ids, catalogo, C: F2_CASO, A: F2_ALMACEN, existentes:{cfgs,escs}}.
   Devuelve {ok:false,error} o {ok:true, items:[{tipo,registro,estado,motivo}], cuentas}; estado: nuevo | igual | distinto | invalido.
   Los registros devueltos llevan el caso ya normalizado. No toca nada. */
function analizar(t,ctx){
  if(typeof t!=='string'||!t.trim())return {ok:false,error:'El archivo está vacío.'};
  if(t.length>MAX_TEXTO)return {ok:false,error:'El archivo es demasiado grande para ser una copia de Mis evaluaciones.'};
  let j; try{j=JSON.parse(t);}catch(e){return {ok:false,error:'El archivo no es un JSON legible.'};}
  if(!plano(j))return {ok:false,error:'El archivo no tiene el formato de una copia.'};
  if(j.esquema===ESQUEMA_CRUDO)return {ok:false,error:'Es un volcado de datos «tal cual» (para conservarlos); no se puede importar. Pide una copia normal o recupera los datos a mano.'};
  if(j.esquema!==ESQUEMA)return {ok:false,error:'El archivo no es una copia de Mis evaluaciones o es de otra versión del formato.'};
  const extra=Object.keys(j).filter(k=>!CAMPOS.includes(k));
  if(extra.length||typeof j.creada!=='string'||!plano(j.catalogo)||!Array.isArray(j.cfgs)||!Array.isArray(j.escs))return {ok:false,error:'La copia está incompleta o tiene campos desconocidos.'};
  if(j.catalogo.id!==ctx.catalogo.id)return {ok:false,error:`La copia es de otro catálogo (${String(j.catalogo.id).slice(0,60)}); esta página usa ${ctx.catalogo.id}.`};
  const L=ctx.A.LIMITES;
  if(j.cfgs.length>L.cfg||j.escs.length>L.esc)return {ok:false,error:`La copia supera los máximos (${L.cfg} configuraciones y ${L.esc} escenarios).`};
  const items=[], vistos={cfg:new Set(),esc:new Set()};
  const exist={cfg:new Map(ctx.existentes.cfgs.map(r=>[r.id,JSON.stringify(r)])),esc:new Map(ctx.existentes.escs.map(r=>[r.id,JSON.stringify(r)]))};
  for(const [tipo,lista] of [['cfg',j.cfgs],['esc',j.escs]])for(const r of lista){
    const mal=motivo=>items.push({tipo,registro:null,estado:'invalido',motivo,nombre:plano(r)&&typeof r.nombre==='string'?r.nombre.slice(0,80):''});
    const err=ctx.A.validarRegistro(r,tipo); if(err){mal('elemento no válido: '+err);continue;}
    if(vistos[tipo].has(r.id)){mal('identificador repetido en el archivo');continue;} vistos[tipo].add(r.id);
    const v=ctx.C.validar(r.caso,ctx.ids,ctx.catalogo); if(!v.ok){mal('caso no válido: '+v.errores[0]);continue;}
    const registro=Object.assign({},r,{caso:v.caso});
    const previo=exist[tipo].get(r.id);
    items.push({tipo,registro,estado:previo===undefined?'nuevo':previo===JSON.stringify(registro)?'igual':'distinto',motivo:v.avisos.join(' ')});
  }
  const cuentas={nuevo:0,igual:0,distinto:0,invalido:0}; for(const i of items)cuentas[i.estado]++;
  return {ok:true,items,cuentas,creada:j.creada};
}
/* Los registros que se importarían según el modo. «anadir»: lo nuevo y lo que difiere (se guarda como copia); «reemplazar»: todo lo válido. */
function seleccion(analisis,modo){
  const validos=analisis.items.filter(i=>i.estado!=='invalido');
  const elegidos=modo==='reemplazar'?validos:validos.filter(i=>i.estado==='nuevo'||i.estado==='distinto');
  return {cfgs:elegidos.filter(i=>i.tipo==='cfg').map(i=>i.registro),escs:elegidos.filter(i=>i.tipo==='esc').map(i=>i.registro)};
}

/* ---------- CSV ---------- */
const SEP=';';
const FORMULA=/^[\s\u0000-\u001f\u007f-\u009f\u00a0\u1680\u2000-\u200f\u2028\u2029\u202f\u205f\u3000\ufeff]*[=+\-@\uff1d\uff0b\uff0d\uff20]/;
function celda(v){let s=v===null||v===undefined?'':String(v);if(FORMULA.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
function aCSV(cabecera,filas){return '\ufeff'+[cabecera,...filas].map(f=>f.map(celda).join(SEP)).join('\r\n')+'\r\n';}
const decimales=p=>Math.max(0,Math.ceil(-Math.log10(p)-1e-9));
/* número con coma decimal y los decimales de la precisión del caso; vacío si no hay valor */
const num=(v,p)=>{
  if(v===null||v===undefined||!Number.isFinite(v))return '';
  let t=v.toFixed(Math.min(4,decimales(p||0.01))); if(t.includes('.'))t=t.replace(/\.?0+$/,'');
  return t.replace('.',',');
};
const ESTADOS={compatible:'Objetivo compatible',incompatible:'Objetivo incompatible',calculado:'Cálculo directo',error:'Revisa los datos'};
function objetivoTexto(c){const o=c.objetivo;if(o===null)return '';return typeof o==='number'?num(o,0.01):`${num(o.min,0.01)} – ${num(o.max,0.01)}`;}

/* ctx: {escs, D (datos del catálogo), M (F2_MOTOR), C (F2_CASO), ids}. Un escenario cuyo caso ya no es válido sale con estado «No recalculable». */
function evaluar(reg,ctx){
  const v=ctx.C.validar(reg.caso,ctx.ids,{id:ctx.D.catalogo.id,version:ctx.D.catalogo.version});
  if(!v.ok)return {ok:false,motivo:v.errores[0]};
  return {ok:true,caso:v.caso,r:ctx.M.calcular(ctx.C.entrada(v.caso,ctx.M,ctx.ids))};
}
function csvResumen(ctx){
  const cab=['Nombre','Nota','Modificado','Catálogo','Versión del catálogo del escenario','Nota objetivo','Interpretación','Estado','Nota calculada',
    'Alcanzable mín.','Alcanzable máx.','Propuesta común','Criterios fijados','Criterios pendientes'];
  const filas=ctx.escs.map(reg=>{
    const e=evaluar(reg,ctx), c=reg.caso||{};
    const base=[reg.nombre,reg.nota,reg.modificada,c.catalogo&&c.catalogo.id,c.catalogo&&c.catalogo.version];
    if(!e.ok)return [...base,'','','No recalculable','','','','','',''];
    const p=e.caso.precision, r=e.r, fij=Object.keys(e.caso.valores).length;
    return [...base,objetivoTexto(e.caso),e.caso.modo,ESTADOS[r.estado],r.nota===null||r.nota===undefined?'':num(r.nota,p),
      r.estado==='error'?'':num(r.alcanzable.min,p),r.estado==='error'?'':num(r.alcanzable.max,p),r.propuesta?num(r.propuesta.mostrado,p)+(r.propuesta.aproximada?' (aproximada)':''):'',
      fij,ctx.ids.length-fij];
  });
  return aCSV(cab,filas);
}
function csvDetalle(ctx){
  const cab=['Escenario','Criterio','Competencia específica','Texto del criterio','Peso','Peso normalizado (%)','Valor fijado','Situación','Horquilla mín.','Horquilla máx.'];
  const crit=new Map(ctx.D.criterios.map(c=>[c.id,c])), comp=new Map(ctx.D.competencias.map(c=>[c.id,c]));
  const filas=[];
  for(const reg of ctx.escs){
    const e=evaluar(reg,ctx);
    if(!e.ok){filas.push([reg.nombre,'','','','','','','No recalculable','','']);continue;}
    const p=e.caso.precision, pesos=new Map(((e.r.entradas&&e.r.entradas.pesos)||[]).map(x=>[x.id,x])), fij=new Set(((e.r.entradas&&e.r.entradas.fijados)||[]).map(x=>x.id));
    for(const id of ctx.ids){
      const c=crit.get(id), w=pesos.get(id), h=e.r.horquillas&&e.r.horquillas[id], padre=c&&comp.get(c.padre);
      let sit='Pendiente', hmin='', hmax='';
      if(e.r.estado==='error')sit='Revisa los datos';
      else if(w&&w.peso===0)sit='No interviene (peso 0)';
      else if(fij.has(id))sit='Fijado';
      else if(h){hmin=num(h.minMostrado,p);hmax=num(h.maxMostrado,p);}
      filas.push([reg.nombre,c?c.codigo:id,padre?padre.codigo:'',c?c.texto:'',num(e.caso.pesos[id],0.01),w?num(w.porcentaje,0.1):'',
        id in e.caso.valores?num(e.caso.valores[id],0.01):'',sit,hmin,hmax]);
    }
  }
  return aCSV(cab,filas);
}
root.F2_COPIA=Object.freeze({ESQUEMA,ESQUEMA_CRUDO,crear,crearCrudo,texto,analizar,seleccion,celda,aCSV,csvResumen,csvDetalle});
})(typeof window!=='undefined'?window:globalThis);
