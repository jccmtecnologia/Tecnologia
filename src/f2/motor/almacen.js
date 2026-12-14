/* F2 · Almacén de «Mis evaluaciones» (PR-M4a): configuraciones y escenarios en el navegador del docente.
   Todo bajo el prefijo educapp.f2.motor.; clave índice educapp.f2.motor.v1 con la versión del esquema. No lee ni escribe claves
   de la plataforma (plat.*), del simulacro PAU ni de los laboratorios. Sin red.
   La API es asíncrona (promesas) y recibe el soporte (backend) como argumento: hoy localStorage; pasar a IndexedDB solo requiere
   otro backend con el mismo contrato {get,set,remove,claves}. Un dato ilegible o de versión desconocida NUNCA se borra ni se
   reescribe: se informa y el módulo queda en solo lectura. Los errores del soporte (cuota, bloqueo) se propagan al llamador. */
(function(root){
'use strict';
const PREFIJO='educapp.f2.motor.', CLAVE_INDICE=PREFIJO+'v1';
const ESQ=Object.freeze({indice:'educapp.f2.motor.v1',cfg:'educapp.f2.motor.cfg.v1',esc:'educapp.f2.motor.esc.v1'});
const LIM=Object.freeze({nombre:80,nota:500,cfg:200,esc:500});
const TIPOS=['cfg','esc'], ID_RE=/^[a-z0-9]{8,24}$/;
const claveDe=(tipo,id)=>PREFIJO+tipo+'.'+id;
const plano=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);

/* ---------- soportes ---------- */
function memoria(){
  const m=new Map();
  return {persistente:false,
    get:async k=>m.has(k)?m.get(k):null, set:async(k,v)=>{m.set(k,String(v));}, remove:async k=>{m.delete(k);},
    claves:async()=>[...m.keys()].filter(k=>k.startsWith(PREFIJO))};
}
/* ls: un objeto con la interfaz de Storage (window.localStorage). Lanza si no se puede usar (navegación privada, bloqueo). */
function localStorageBackend(ls){
  const sonda=PREFIJO+'sonda';
  ls.setItem(sonda,'1'); ls.removeItem(sonda);
  return {persistente:true,
    get:async k=>ls.getItem(k), set:async(k,v)=>{ls.setItem(k,String(v));}, remove:async k=>{ls.removeItem(k);},
    claves:async()=>{const r=[];for(let i=0;i<ls.length;i++){const k=ls.key(i);if(typeof k==='string'&&k.startsWith(PREFIJO))r.push(k);}return r;}};
}

/* ---------- validación de la envoltura (el caso lo valida F2_CASO) ---------- */
function validarTexto(valor,max,obligatorio,etq){
  const t=typeof valor==='string'?valor.trim():'';
  if(obligatorio&&!t)return {error:`${etq}: escribe un valor.`};
  if(t.length>max)return {error:`${etq}: máximo ${max} caracteres.`};
  return {valor:t};
}
function validarRegistro(r,tipo){
  if(!plano(r))return 'no es un objeto';
  if(r.esquema!==ESQ[tipo])return 'esquema desconocido';
  if(r.tipo!==tipo||typeof r.id!=='string'||!ID_RE.test(r.id))return 'identificador no válido';
  if(typeof r.nombre!=='string'||!r.nombre||r.nombre.length>LIM.nombre)return 'nombre no válido';
  if(typeof r.nota!=='string'||r.nota.length>LIM.nota)return 'nota no válida';
  if(typeof r.creada!=='string'||typeof r.modificada!=='string')return 'fechas no válidas';
  if(!plano(r.caso))return 'falta el caso';
  return null;
}

function crear(backend,opciones){
  const o=Object.assign({ahora:()=>new Date().toISOString(),azar:()=>Math.random()},opciones||{});
  let cola=Promise.resolve();   // serializa las escrituras de esta pestaña (lectura-modificación-escritura del índice)
  const serie=f=>{const p=cola.then(f,f);cola=p.then(()=>{},()=>{});return p;};
  const nuevoId=()=>{let s='';while(s.length<12)s+=Math.floor(o.azar()*36).toString(36);return (Date.now().toString(36)+s).slice(-16).padStart(8,'0');};

  async function leerIndice(){
    const t=await backend.get(CLAVE_INDICE);
    if(t===null||t===undefined)return {bloqueado:null,indice:{esquema:ESQ.indice,version:1,cfg:[],esc:[]},existe:false};
    let j; try{j=JSON.parse(t);}catch(e){return {bloqueado:'El índice guardado no se puede leer.',indice:null,existe:true};}
    if(!plano(j)||j.esquema!==ESQ.indice)return {bloqueado:'El índice guardado tiene un formato desconocido.',indice:null,existe:true};
    if(j.version!==1)return {bloqueado:`Los datos se guardaron con una versión más reciente del esquema (${String(j.version)}).`,indice:null,existe:true};
    if(!Array.isArray(j.cfg)||!Array.isArray(j.esc)||![...j.cfg,...j.esc].every(x=>typeof x==='string'&&ID_RE.test(x)))
      return {bloqueado:'El índice guardado está dañado.',indice:null,existe:true};
    return {bloqueado:null,indice:{esquema:ESQ.indice,version:1,cfg:j.cfg.slice(),esc:j.esc.slice()},existe:true};
  }
  async function cargar(){
    const {bloqueado,indice}=await leerIndice();
    const res={bloqueado,cfgs:[],escs:[],ilegibles:[]};
    if(bloqueado)return res;
    const conocidas=new Set([CLAVE_INDICE]);
    for(const tipo of TIPOS)for(const id of indice[tipo]){
      const clave=claveDe(tipo,id); conocidas.add(clave);
      const t=await backend.get(clave);
      if(t===null||t===undefined){res.ilegibles.push({clave,motivo:'falta el elemento'});continue;}
      let r; try{r=JSON.parse(t);}catch(e){res.ilegibles.push({clave,motivo:'no se puede leer'});continue;}
      const err=validarRegistro(r,tipo);
      if(err||r.id!==id){res.ilegibles.push({clave,motivo:err||'identificador distinto del índice'});continue;}
      (tipo==='cfg'?res.cfgs:res.escs).push(r);
    }
    for(const k of await backend.claves())if(!conocidas.has(k)&&k!==PREFIJO+'sonda')res.ilegibles.push({clave:k,motivo:'no figura en el índice'});
    const orden=(a,b)=>a.modificada<b.modificada?1:a.modificada>b.modificada?-1:0;
    res.cfgs.sort(orden); res.escs.sort(orden);
    return res;
  }
  /* datos: {nombre, nota, caso}; el caso ya validado por el llamador (F2_CASO.validar). */
  function guardar(tipo,datos){
    return serie(async()=>{
      if(!TIPOS.includes(tipo))throw new Error('tipo desconocido');
      const n=validarTexto(datos.nombre,LIM.nombre,true,'Nombre'); if(n.error)throw new Error(n.error);
      const t=validarTexto(datos.nota,LIM.nota,false,'Nota'); if(t.error)throw new Error(t.error);
      if(!plano(datos.caso))throw new Error('Falta el caso.');
      const {bloqueado,indice}=await leerIndice(); if(bloqueado)throw new Error(bloqueado);
      if(indice[tipo].length>=LIM[tipo])throw new Error(`Se alcanzó el máximo de ${LIM[tipo]} elementos de este tipo.`);
      let id; do{id=nuevoId();}while(indice[tipo].includes(id)||await backend.get(claveDe(tipo,id))!==null);
      const ahora=o.ahora();
      const r={esquema:ESQ[tipo],tipo,id,nombre:n.valor,nota:t.valor,creada:ahora,modificada:ahora,caso:datos.caso};
      await backend.set(claveDe(tipo,id),JSON.stringify(r));        // primero el elemento, después el índice
      indice[tipo].push(id);
      await backend.set(CLAVE_INDICE,JSON.stringify(indice));
      return r;
    });
  }
  function actualizar(tipo,id,cambios){
    return serie(async()=>{
      const {bloqueado,indice}=await leerIndice(); if(bloqueado)throw new Error(bloqueado);
      if(!TIPOS.includes(tipo)||!indice[tipo].includes(id))throw new Error('El elemento ya no existe.');
      const txt=await backend.get(claveDe(tipo,id)); let r; try{r=JSON.parse(txt);}catch(e){r=null;}
      if(!r||validarRegistro(r,tipo))throw new Error('El elemento guardado no se puede leer; no se modifica.');
      const n=validarTexto(cambios.nombre,LIM.nombre,true,'Nombre'); if(n.error)throw new Error(n.error);
      const t=validarTexto(cambios.nota,LIM.nota,false,'Nota'); if(t.error)throw new Error(t.error);
      const nuevo=Object.assign({},r,{nombre:n.valor,nota:t.valor,modificada:o.ahora()});
      await backend.set(claveDe(tipo,id),JSON.stringify(nuevo));
      return nuevo;
    });
  }
  function borrar(tipo,id){
    return serie(async()=>{
      const {bloqueado,indice}=await leerIndice(); if(bloqueado)throw new Error(bloqueado);
      if(!TIPOS.includes(tipo))throw new Error('tipo desconocido');
      indice[tipo]=indice[tipo].filter(x=>x!==id);                  // primero el índice, después el elemento
      await backend.set(CLAVE_INDICE,JSON.stringify(indice));
      await backend.remove(claveDe(tipo,id));
    });
  }
  /* Borra TODAS las claves del módulo. Con datos ilegibles o de otra versión no actúa: no se destruye lo que no se entiende. */
  function borrarTodo(){
    return serie(async()=>{
      const {bloqueado}=await leerIndice(); if(bloqueado)throw new Error(bloqueado);
      for(const k of await backend.claves())await backend.remove(k);
    });
  }
  /* PR-M4b. Importa registros ya validados por el llamador (F2_COPIA.analizar).
     modo «anadir»: añade lo recibido sin tocar lo existente; un id ya ocupado recibe un id nuevo (copia).
     modo «reemplazar»: lo guardado pasa a ser exactamente lo recibido. Si algo falla a mitad, se restaura lo que había. */
  function importar(sel,modo){
    return serie(async()=>{
      if(modo!=='anadir'&&modo!=='reemplazar')throw new Error('Modo de importación desconocido.');
      const {bloqueado,indice}=await leerIndice(); if(bloqueado)throw new Error(bloqueado);
      const recibido={cfg:(sel&&sel.cfgs)||[],esc:(sel&&sel.escs)||[]};
      for(const t of TIPOS)for(const r of recibido[t])if(validarRegistro(r,t))throw new Error('La copia contiene un elemento no válido.');
      const idx=modo==='reemplazar'?{esquema:ESQ.indice,version:1,cfg:[],esc:[]}:indice;
      const nuevos=[]; let copias=0;
      for(const t of TIPOS)for(const r0 of recibido[t]){
        let r=r0;
        if(idx[t].includes(r.id)){r=Object.assign({},r,{id:nuevoId()});while(idx[t].includes(r.id))r.id=nuevoId();copias++;}
        if(idx[t].length>=LIM[t])throw new Error(`Se superaría el máximo de ${LIM[t]} elementos de este tipo.`);
        idx[t].push(r.id); nuevos.push([claveDe(t,r.id),JSON.stringify(r)]);
      }
      const previas=await backend.claves(), snap=[];
      for(const k of previas)snap.push([k,await backend.get(k)]);
      try{
        for(const [k,v] of nuevos)await backend.set(k,v);
        await backend.set(CLAVE_INDICE,JSON.stringify(idx));
        if(modo==='reemplazar'){const conservar=new Set([CLAVE_INDICE,...nuevos.map(x=>x[0])]);for(const k of previas)if(!conservar.has(k))await backend.remove(k);}
      }catch(e){
        try{for(const k of await backend.claves())await backend.remove(k);for(const [k,v] of snap)if(v!==null&&v!==undefined)await backend.set(k,v);}
        catch(e2){throw new Error('La importación falló y no se pudo restaurar lo anterior: '+(e2&&e2.message?e2.message:'error del navegador'));}
        throw e;
      }
      return {recibidos:nuevos.length,copias};
    });
  }
  /* Volcado tal cual de todas las claves del módulo (también si están dañadas o son de otra versión), para conservarlas. */
  async function volcado(){
    const r={}; for(const k of (await backend.claves()).sort())r[k]=await backend.get(k); return r;
  }
  async function uso(){
    let caracteres=0; const claves=await backend.claves();
    for(const k of claves){const v=await backend.get(k);caracteres+=k.length+(v===null||v===undefined?0:String(v).length);}
    return {claves:claves.length,caracteres};
  }
  return Object.freeze({persistente:!!backend.persistente,cargar,guardar,actualizar,borrar,borrarTodo,importar,volcado,uso});
}
root.F2_ALMACEN=Object.freeze({PREFIJO,CLAVE_INDICE,ESQUEMAS:ESQ,LIMITES:LIM,validarRegistro,crear,memoria,localStorageBackend});
})(typeof window!=='undefined'?window:globalThis);
