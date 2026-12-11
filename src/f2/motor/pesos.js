/* ===== F2_PESOS: ponderación directa y jerárquica → pesos efectivos por criterio (EV-C1) =====
   Especificación: docs/F2/MODELO_EVALUACION_Y_REQUISITOS.md §5.1-§5.2 y §7. Núcleo puro: sin DOM, almacenamiento, red,
   reloj ni azar, y sin estado entre llamadas. No sustituye al motor (evaluacion.js): produce el mapa canónico de pesos
   efectivos que el motor ya sabe usar (criterios:[{id, peso}]); el motor normaliza y calcula igual en ambos modos.

   Modelos de autoría (porcentajes):
     directa     el docente asigna a cada criterio su peso global en la materia o módulo.
     jerárquica  el docente asigna un peso a cada grupo (competencia específica en ESO/Bachillerato, resultado de
                 aprendizaje en FP) y reparte ese peso entre sus criterios: peso efectivo = grupo × interno / 100.

   F2_PESOS.desdeDirecta({criterios, pesos}, opciones)                  → resultado
   F2_PESOS.desdeJerarquica({criterios, grupos, internos}, opciones)    → resultado
   F2_PESOS.aJerarquica({criterios, efectivos})                         → {ok, errores, avisos, grupos, internos}
   F2_PESOS.aMetodo(efectivos, criterios)                               → [{id, peso}] en el orden del catálogo
   F2_PESOS.corteParcial({criterios, pesos, valores, escala})           → nota parcial sobre lo evaluado (EV-D1)

   criterios  [{id, grupo}] del catálogo, en su orden (grupo = id de su competencia o RA).
   opciones   {normalizar:true} reescala explícitamente una suma distinta de 100 y lo informa como aviso;
              sin ella, una suma distinta de 100 es un error (§7.5: no se corrige en silencio).
   resultado  {ok, errores:[{codigo,mensaje,…}], avisos:[…], efectivos:{id:%} (suman 100), normalizacion:{…}}
   Los números no se redondean (§7.8). Tolerancia de comparación: 1e-9. Todo resultado se devuelve congelado. */
(function(G){
'use strict';
const VERSION='1.0.0', EPS=1e-9, TOTAL=100;
const num=x=>typeof x==='number'&&Number.isFinite(x);
const esObj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const error=(codigo,mensaje,extra)=>Object.assign({codigo,mensaje},extra||{});
function congelar(x){
  if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.freeze(x);for(const k of Object.keys(x))congelar(x[k]);}
  return x;
}
const suma=v=>v.reduce((s,x)=>s+x,0);
const igual=(a,b)=>Math.abs(a-b)<=EPS*Math.max(1,Math.abs(b));

/* Estructura del catálogo: criterios únicos con grupo. Devuelve {errores, ids, grupos:Map(grupo→[ids])}. */
function estructura(criterios){
  const errores=[], ids=[], grupos=new Map();
  if(!Array.isArray(criterios)||!criterios.length)
    return {errores:[error('criterios-invalidos','La lista de criterios del catálogo está vacía o no es un array.')],ids,grupos};
  const vistos=new Set();
  for(const c of criterios){
    if(!esObj(c)||typeof c.id!=='string'||!c.id||typeof c.grupo!=='string'||!c.grupo){
      errores.push(error('criterio-invalido','Cada criterio necesita id y grupo (competencia o RA).'));continue;}
    if(vistos.has(c.id)){errores.push(error('criterio-duplicado',`Criterio repetido: ${c.id}.`,{id:c.id}));continue;}
    vistos.add(c.id); ids.push(c.id);
    if(!grupos.has(c.grupo))grupos.set(c.grupo,[]);
    grupos.get(c.grupo).push(c.id);
  }
  return {errores,ids,grupos};
}

/* Valida un mapa {clave: peso} frente a las claves esperadas: completo, sin extras, números finitos ≥ 0. */
function validarMapa(mapa,claves,etq,errores){
  if(!esObj(mapa)){errores.push(error(`${etq}-invalidos`,`Faltan los pesos (${etq}).`));return null;}
  const esperadas=new Set(claves), out={};
  for(const k of Object.keys(mapa))if(!esperadas.has(k))errores.push(error('clave-desconocida',`Peso de un elemento que no es del catálogo: ${k}.`,{id:k}));
  for(const k of claves){
    const p=mapa[k];
    if(p===undefined){errores.push(error('peso-ausente',`Falta el peso de ${k}.`,{id:k}));continue;}
    if(!num(p)){errores.push(error('peso-invalido',`El peso de ${k} no es un número.`,{id:k}));continue;}
    if(p<0){errores.push(error('peso-negativo',`El peso de ${k} es negativo.`,{id:k}));continue;}
    out[k]=p;
  }
  return out;
}

/* Comprueba que una suma valga 100; con normalizar, devuelve el factor y un aviso. */
function cuadrar(s,normalizar,ctx,errores,avisos){
  if(!(s>0)){errores.push(error('sin-pesos',`Todos los pesos de ${ctx.etq} son 0: no hay nada que ponderar.`,ctx.extra));return null;}
  if(igual(s,TOTAL))return 1;
  if(!normalizar){errores.push(error(ctx.codigo,`Los pesos de ${ctx.etq} suman ${s}, no 100. Corrígelos o normaliza de forma explícita.`,Object.assign({suma:s},ctx.extra)));return null;}
  avisos.push(error(`normalizado-${ctx.codigo}`,`Los pesos de ${ctx.etq} sumaban ${s}; se han reescalado a 100.`,Object.assign({suma:s,factor:TOTAL/s},ctx.extra)));
  return TOTAL/s;
}

function resultado(errores,avisos,efectivos,normalizacion){
  const ok=!errores.length;
  return congelar({ok,errores,avisos,efectivos:ok?efectivos:null,normalizacion:ok?normalizacion:null,version:VERSION});
}

function desdeDirecta(entrada,opciones){
  const errores=[],avisos=[], norm=!!(opciones&&opciones.normalizar===true);
  if(!esObj(entrada))return resultado([error('entrada-invalida','La entrada no es un objeto.')],avisos,null,null);
  const e=estructura(entrada.criterios); errores.push(...e.errores);
  const pesos=validarMapa(entrada.pesos,e.ids,'directos',errores);
  if(errores.length)return resultado(errores,avisos,null,null);
  const s=suma(e.ids.map(id=>pesos[id]));
  const f=cuadrar(s,norm,{etq:'la materia',codigo:'suma-total'},errores,avisos);
  if(f===null)return resultado(errores,avisos,null,null);
  const efectivos={}; for(const id of e.ids)efectivos[id]=pesos[id]*f;
  return resultado(errores,avisos,efectivos,{modo:'directa',total:{suma:s,factor:f},grupos:{}});
}

function desdeJerarquica(entrada,opciones){
  const errores=[],avisos=[], norm=!!(opciones&&opciones.normalizar===true);
  if(!esObj(entrada))return resultado([error('entrada-invalida','La entrada no es un objeto.')],avisos,null,null);
  const e=estructura(entrada.criterios); errores.push(...e.errores);
  const gids=[...e.grupos.keys()];
  const grupos=validarMapa(entrada.grupos,gids,'grupos',errores);
  const internos=validarMapa(entrada.internos,e.ids,'internos',errores);
  if(errores.length)return resultado(errores,avisos,null,null);
  const sg=suma(gids.map(g=>grupos[g]));
  const fg=cuadrar(sg,norm,{etq:'los grupos (competencias o RA)',codigo:'suma-grupos'},errores,avisos);
  const porGrupo={}, efectivos={};
  for(const g of gids){
    const ids=e.grupos.get(g), G=grupos[g];
    if(G===0){   // un grupo sin peso no interviene; sus pesos internos no se validan ni se pierden en la entrada
      avisos.push(error('grupo-sin-peso',`El grupo ${g} tiene peso 0: sus criterios no intervienen.`,{grupo:g}));
      for(const id of ids)efectivos[id]=0;
      porGrupo[g]={suma:suma(ids.map(id=>internos[id])),factor:null};
      continue;
    }
    const si=suma(ids.map(id=>internos[id]));
    const fi=cuadrar(si,norm,{etq:`los criterios del grupo ${g}`,codigo:'suma-grupo',extra:{grupo:g}},errores,avisos);
    porGrupo[g]={suma:si,factor:fi};
    if(fi===null||fg===null)continue;
    for(const id of ids)efectivos[id]=(G*fg)*(internos[id]*fi)/TOTAL;
  }
  if(errores.length)return resultado(errores,avisos,null,null);
  return resultado(errores,avisos,efectivos,{modo:'jerarquica',total:{suma:sg,factor:fg},grupos:porGrupo});
}

/* Representación jerárquica de unos pesos efectivos (que deben sumar 100). Conserva los efectivos exactamente:
   grupo = suma de sus criterios; interno = efectivo / grupo × 100. Un grupo con suma 0 no tiene reparto interno
   definido: se propone un reparto igual y se avisa (los efectivos siguen siendo 0, así que el resultado no cambia). */
function aJerarquica(entrada){
  const errores=[],avisos=[];
  if(!esObj(entrada))return congelar({ok:false,errores:[error('entrada-invalida','La entrada no es un objeto.')],avisos,grupos:null,internos:null});
  const e=estructura(entrada.criterios); errores.push(...e.errores);
  const ef=validarMapa(entrada.efectivos,e.ids,'efectivos',errores);
  if(!errores.length){
    const s=suma(e.ids.map(id=>ef[id]));
    if(!(s>0))errores.push(error('sin-pesos','Todos los pesos efectivos son 0.'));
    else if(!igual(s,TOTAL))errores.push(error('suma-total',`Los pesos efectivos suman ${s}, no 100.`,{suma:s}));
  }
  if(errores.length)return congelar({ok:false,errores,avisos,grupos:null,internos:null});
  const grupos={}, internos={};
  for(const [g,ids] of e.grupos){
    const sg=suma(ids.map(id=>ef[id])); grupos[g]=sg;
    if(sg>0)for(const id of ids)internos[id]=ef[id]/sg*TOTAL;
    else{
      avisos.push(error('reparto-igual',`El grupo ${g} tiene peso 0: se propone un reparto interno igual.`,{grupo:g}));
      for(const id of ids)internos[id]=TOTAL/ids.length;
    }
  }
  return congelar({ok:true,errores,avisos,grupos,internos});
}

/* Criterios del método del motor (educapp.metodo.v1) a partir de los efectivos, en el orden del catálogo. */
function aMetodo(efectivos,criterios){
  if(!esObj(efectivos)||!Array.isArray(criterios))return null;
  const out=[];
  for(const c of criterios){
    const p=efectivos[c&&c.id];
    if(!num(p)||p<0)return null;
    out.push({id:c.id,peso:p});
  }
  return congelar(out);
}

/* EV-D1 · Corte parcial (MODELO_EVALUACION_Y_REQUISITOS §6.1-§6.2 y §7): valoración sobre los criterios ya evaluados, sin convertir
   en 0 los pendientes. Los pesos del corte son los pesos anuales de los incluidos renormalizados a 100; la ponderación anual no se
   modifica. Devuelve {ok, errores, nota (null si no hay ninguno evaluado), incluidos:[{id, valor, pesoAnual, pesoCorte}],
   excluidos:[{id, motivo:'pendiente'|'peso-0', pesoAnual}], cobertura (% del peso anual que ya está evaluado), regla}.
   pesos: en cualquier unidad (se reescalan a 100 para informar); valores: {id: número dentro de la escala}. */
function corteParcial(entrada){
  const errores=[];
  if(!esObj(entrada))return congelar({ok:false,errores:[error('entrada-invalida','La entrada no es un objeto.')]});
  const e=estructura(entrada.criterios); errores.push(...e.errores);
  const pesos=validarMapa(entrada.pesos,e.ids,'pesos',errores);
  const esc=entrada.escala===undefined?{min:0,max:10}:entrada.escala;
  if(!esObj(esc)||!num(esc.min)||!num(esc.max)||!(esc.min<esc.max))errores.push(error('escala-invalida','La escala necesita min y max numéricos, con min < max.'));
  const valores=esObj(entrada.valores)?entrada.valores:(entrada.valores===undefined?{}:null);
  if(valores===null)errores.push(error('valores-invalidos','Los valores no son un objeto.'));
  else for(const k of Object.keys(valores)){
    if(!e.ids.includes(k))errores.push(error('clave-desconocida',`Valor de un criterio que no es del catálogo: ${k}.`,{id:k}));
    else if(!num(valores[k])||valores[k]<esc.min||valores[k]>esc.max)errores.push(error('valor-invalido',`El valor de ${k} debe estar entre ${esc.min} y ${esc.max}.`,{id:k}));
  }
  if(errores.length)return congelar({ok:false,errores});
  const W=suma(e.ids.map(id=>pesos[id]));
  if(!(W>0))return congelar({ok:false,errores:[error('sin-pesos','Todos los pesos son 0: no hay nada que ponderar.')]});
  const incl=e.ids.filter(id=>pesos[id]>0&&id in valores), WI=suma(incl.map(id=>pesos[id]));
  const incluidos=incl.map(id=>({id,valor:valores[id],pesoAnual:pesos[id]/W*TOTAL,pesoCorte:pesos[id]/WI*TOTAL}));
  const excluidos=e.ids.filter(id=>!incl.includes(id)).map(id=>({id,motivo:pesos[id]>0?'pendiente':'peso-0',pesoAnual:pesos[id]/W*TOTAL}));
  return congelar({ok:true,errores,incluidos,excluidos,
    nota:incl.length?suma(incl.map(id=>pesos[id]*valores[id]))/WI:null,
    cobertura:WI/W*TOTAL,
    regla:'Media ponderada de los criterios evaluados; sus pesos anuales se reescalan a 100 % en este corte. Los pendientes no cuentan (no son 0).'});
}

G.F2_PESOS=Object.freeze({VERSION,EPS,TOTAL,desdeDirecta,desdeJerarquica,aJerarquica,aMetodo,corteParcial});
})(typeof globalThis!=='undefined'?globalThis:this);
