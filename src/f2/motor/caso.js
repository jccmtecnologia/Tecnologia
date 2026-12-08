/* F2 · Caso de evaluación (PR-M4a): formato de intercambio entre la calculadora y «Mis evaluaciones» (educapp.caso.v1).
   Funciones puras: sin DOM, almacenamiento, red, reloj ni azar. Un caso es el estado de la calculadora que el docente decide
   conservar: pesos, valores fijados, nota objetivo y la interpretación. NO contiene nombres ni datos del alumnado.
   Viaja en el fragmento de la URL (#caso=<base64url del JSON UTF-8>), que el navegador no envía a ningún servidor. */
(function(root){
'use strict';
const ESQUEMA='educapp.caso.v1';
const MODOS=['exacto','redondeo','truncamiento','intervalo'], PASOS=[1,0.5,0.1], PRECISIONES=[0.01,0.1,0.5,1];
const ESCALA=Object.freeze({min:0,max:10}), PESO_MAX=1000, MAX_CODIFICADO=60000, CLAVE='caso=';
const CAMPOS=['esquema','catalogo','pesos','valores','objetivo','modo','paso','precision'];
const esNum=x=>typeof x==='number'&&Number.isFinite(x);
const esTexto=(x,n)=>typeof x==='string'&&x.length>0&&x.length<=n;
const plano=o=>{if(o===null||typeof o!=='object'||Array.isArray(o))return false;const p=Object.getPrototypeOf(o);return p===null||Object.getPrototypeOf(p)===null;};   // objeto literal (sin clases ni prototipos propios), de cualquier realm

/* Valida y normaliza un caso. ids: identificadores de los criterios del catálogo de la página (todos deben tener peso).
   catalogo: {id,version} de la página; un catálogo de otro id es un error y otra versión, un aviso.
   Devuelve {ok, errores, avisos, caso}; caso solo existe si ok. Nunca modifica la entrada. */
function validar(caso,ids,catalogo){
  const errores=[], avisos=[];
  if(!plano(caso))return {ok:false,errores:['El caso no es un objeto.'],avisos,caso:null};
  const extra=Object.keys(caso).filter(k=>!CAMPOS.includes(k));
  if(extra.length)errores.push('El caso contiene campos desconocidos.');
  if(caso.esquema!==ESQUEMA)errores.push('Esquema de caso no reconocido.');
  const cat=caso.catalogo;
  if(!plano(cat)||!esTexto(cat.id,80)||!esTexto(cat.version,40))errores.push('Falta el catálogo de referencia.');
  else if(catalogo){
    if(cat.id!==catalogo.id)errores.push(`El caso es de otro catálogo (${cat.id}).`);
    else if(cat.version!==catalogo.version)avisos.push(`El caso se creó con la versión ${cat.version} del catálogo; la actual es la ${catalogo.version}.`);
  }
  const idset=new Set(ids), pesos={}, valores={};
  if(!plano(caso.pesos))errores.push('Faltan los pesos.');
  else{
    const k=Object.keys(caso.pesos);
    if(k.length!==idset.size||k.some(x=>!idset.has(x)))errores.push('Los criterios del caso no coinciden con los del catálogo.');
    else for(const id of ids){
      const p=caso.pesos[id];
      if(!esNum(p)||p<0||p>PESO_MAX)errores.push(`Peso no válido (de 0 a ${PESO_MAX}).`); else pesos[id]=p;
    }
  }
  if(!plano(caso.valores))errores.push('Faltan los valores fijados.');
  else{
    const k=Object.keys(caso.valores);
    if(k.some(x=>!idset.has(x)))errores.push('Hay valores de criterios que no existen en el catálogo.');
    else for(const id of ids)if(id in caso.valores){
      const v=caso.valores[id];
      if(!esNum(v)||v<ESCALA.min||v>ESCALA.max)errores.push(`Valor fuera de la escala (de ${ESCALA.min} a ${ESCALA.max}).`); else valores[id]=v;
    }
  }
  if(!MODOS.includes(caso.modo))errores.push('Modo de interpretación no válido.');
  if(!PASOS.includes(caso.paso))errores.push('Paso de la nota no válido.');
  if(!PRECISIONES.includes(caso.precision))errores.push('Precisión no válida.');
  let objetivo=null; const o=caso.objetivo;
  if(o===null){objetivo=null;}
  else if(esNum(o)){
    if(o<ESCALA.min||o>ESCALA.max)errores.push('La nota objetivo está fuera de la escala.');
    else if(caso.modo==='intervalo')errores.push('Con el modo «intervalo» el objetivo debe tener mínimo y máximo.');
    else objetivo=o;
  }else if(plano(o)){
    if(Object.keys(o).sort().join()!=='max,min'||!esNum(o.min)||!esNum(o.max)||o.min<ESCALA.min||o.max>ESCALA.max||o.min>o.max)errores.push('Intervalo objetivo no válido.');
    else if(caso.modo!=='intervalo')errores.push('Un intervalo objetivo requiere el modo «intervalo».');
    else objetivo={min:o.min,max:o.max};
  }else errores.push('Nota objetivo no válida.');
  if(errores.length)return {ok:false,errores:[...new Set(errores)],avisos,caso:null};
  return {ok:true,errores,avisos,caso:{esquema:ESQUEMA,catalogo:{id:cat.id,version:cat.version},pesos,valores,objetivo,modo:caso.modo,paso:caso.paso,precision:caso.precision}};
}
/* De un caso, solo la configuración del método: pesos e interpretación, sin valores ni objetivo. */
function soloConfiguracion(caso){
  return {esquema:ESQUEMA,catalogo:{id:caso.catalogo.id,version:caso.catalogo.version},pesos:Object.assign({},caso.pesos),valores:{},objetivo:null,
    modo:caso.modo,paso:caso.paso,precision:caso.precision};
}
/* Entrada para F2_MOTOR.calcular (la misma que construye la calculadora a partir de su estado). M = F2_MOTOR. */
function entrada(caso,M,ids){
  const metodo={esquema:M.ESQUEMA_METODO,catalogo:{id:caso.catalogo.id,version:caso.catalogo.version},escala:{min:ESCALA.min,max:ESCALA.max},
    objetivo:{modo:caso.modo,paso:caso.paso},precision:caso.precision,criterios:ids.map(id=>({id,peso:caso.pesos[id]}))};
  return {metodo,criteriosCatalogo:ids.slice(),valores:Object.assign({},caso.valores),objetivo:caso.objetivo,modo:caso.modo};
}
/* Codificación para el fragmento de la URL. */
function aBase64Url(texto){
  const b=new TextEncoder().encode(texto); let s=''; for(let i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);
  return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function deBase64Url(t){
  if(!/^[A-Za-z0-9_-]*$/.test(t))throw new Error('caracteres no válidos');
  const s=atob(t.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((t.length+3)%4));
  const b=new Uint8Array(s.length); for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);
  return new TextDecoder('utf-8',{fatal:true}).decode(b);
}
function codificar(caso){
  const t=aBase64Url(JSON.stringify(CAMPOS.reduce((o,k)=>(o[k]=caso[k],o),{})));
  if(t.length>MAX_CODIFICADO)throw new Error('caso demasiado grande');
  return t;
}
/* Decodifica el texto; NO valida el contenido (usar validar). Devuelve {ok,caso,error}. */
function decodificar(texto){
  if(typeof texto!=='string'||!texto)return {ok:false,caso:null,error:'No hay caso en el enlace.'};
  if(texto.length>MAX_CODIFICADO)return {ok:false,caso:null,error:'El caso del enlace es demasiado grande.'};
  try{return {ok:true,caso:JSON.parse(deBase64Url(texto)),error:null};}
  catch(e){return {ok:false,caso:null,error:'El enlace no contiene un caso legible.'};}
}
/* Extrae el texto codificado de un fragmento «#caso=...»; null si no lo hay. */
function desdeHash(hash){
  const h=String(hash||'').replace(/^#/,'');
  return h.startsWith(CLAVE)?h.slice(CLAVE.length):null;
}
const hashDe=caso=>'#'+CLAVE+codificar(caso);
root.F2_CASO=Object.freeze({ESQUEMA,MODOS,PASOS,PRECISIONES,ESCALA,validar,soloConfiguracion,entrada,codificar,decodificar,desdeHash,hashDe});
})(typeof window!=='undefined'?window:globalThis);
