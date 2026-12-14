/* ===== F2_MOTOR: motor de evaluación bidireccional (PR-M1) =====
   Especificación: docs/F2/MOTOR_BIDIRECCIONAL.md (§3-§5). Motor puro: sin DOM, sin almacenamiento, sin red, sin reloj
   ni azar, y sin estado entre llamadas. No lee archivos: recibe la lista de criterios del catálogo ya resuelta.
   Independiente del motor PAU (pau*.js) y de los laboratorios. Sus resultados son propuestas para el docente, no
   calificaciones oficiales.

   F2_MOTOR.calcular({metodo, criteriosCatalogo, valores, objetivo, modo}) → resultado (objeto congelado)

   metodo             configuración educapp.metodo.v1:
                        {esquema, catalogo:{id, version}, escala:{min, max}, objetivo:{modo, paso},
                         precision, criterios:[{id, peso}]}
                      escala por defecto [0, 10]; objetivo.modo por defecto «exacto»; paso por defecto 1;
                      precision por defecto 0.01. Peso: número ≥ 0 en cualquier unidad (el motor normaliza).
   criteriosCatalogo  array con los ids de criterio del catálogo de la materia y versión (strings).
   valores            {id: número} con los criterios ya fijados (dentro de la escala). Opcional.
   objetivo           nota objetivo: número (modos exacto, redondeo, truncamiento) o {min, max} (modo intervalo).
                      Opcional: sin objetivo solo se hace el cálculo directo.
   modo               opcional: sustituye a metodo.objetivo.modo en esta llamada (el docente elige al usarlo).

   Resultado (§5): esquema, motor, estado («compatible», «incompatible», «calculado» sin objetivo, o «error»),
   errores, avisos, entradas usadas (pesos normalizados en %), nota (si no hay pendientes), alcanzable,
   objetivo (intervalo), horquillas por pendiente, propuesta común y su rango. Los números no se redondean; los
   campos «…Mostrado» aplican §4.7 (mín hacia arriba, máx hacia abajo, a la precisión). */
(function(G){
'use strict';
const VERSION='1.0.0', ESQUEMA_METODO='educapp.metodo.v1', ESQUEMA_RESULTADO='educapp.motor.resultado.v1';
const MODOS=Object.freeze(['exacto','redondeo','truncamiento','intervalo']);
const EPS=1e-9;

const num=x=>typeof x==='number'&&Number.isFinite(x);
const esObj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
function congelar(x){
  if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.freeze(x);for(const k of Object.keys(x))congelar(x[k]);}
  return x;
}
/* Redondeo hacia arriba o hacia abajo a la precisión p, tolerando el ruido de coma flotante (p. ej. 6.999999999). */
function haciaArriba(v,p){const q=v/p,r=Math.round(q);return (Math.abs(q-r)<EPS?r:Math.ceil(q))*p;}
function haciaAbajo(v,p){const q=v/p,r=Math.round(q);return (Math.abs(q-r)<EPS?r:Math.floor(q))*p;}
/* Evita -0 y residuos como 2.0000000000000004 en los valores mostrados. */
const limpio=(v,p)=>{const d=Math.max(0,Math.ceil(-Math.log10(p)-EPS))+2,r=Number(v.toFixed(Math.min(d,12)));return Object.is(r,-0)?0:r;};

function error(codigo,mensaje,extra){return Object.assign({codigo,mensaje},extra||{});}

/* Valida la configuración y la normaliza. Devuelve {errores, avisos, cfg}. */
function validarMetodo(metodo,criteriosCatalogo){
  const errores=[],avisos=[];
  if(!esObj(metodo))return {errores:[error('metodo-invalido','La configuración del método no es un objeto.')],avisos,cfg:null};
  if(metodo.esquema!==ESQUEMA_METODO)errores.push(error('esquema-desconocido',`El esquema del método debe ser «${ESQUEMA_METODO}».`,{recibido:metodo.esquema===undefined?null:metodo.esquema}));
  if(!Array.isArray(criteriosCatalogo)||criteriosCatalogo.some(x=>typeof x!=='string'))
    errores.push(error('catalogo-invalido','La lista de criterios del catálogo debe ser un array de identificadores.'));
  const enCatalogo=new Set(Array.isArray(criteriosCatalogo)?criteriosCatalogo:[]);
  const esc=metodo.escala===undefined?{min:0,max:10}:metodo.escala;
  let a=0,b=10;
  if(!esObj(esc)||!num(esc.min)||!num(esc.max)||!(esc.min<esc.max))errores.push(error('escala-invalida','La escala necesita min y max numéricos, con min < max.'));
  else{a=esc.min;b=esc.max;}
  const precision=metodo.precision===undefined?0.01:metodo.precision;
  if(!num(precision)||!(precision>0))errores.push(error('precision-invalida','La precisión debe ser un número mayor que 0.'));
  const obj=metodo.objetivo===undefined?{}:metodo.objetivo;
  if(!esObj(obj))errores.push(error('objetivo-config-invalido','La configuración del objetivo no es un objeto.'));
  const criterios=[];
  if(!Array.isArray(metodo.criterios)||!metodo.criterios.length)errores.push(error('sin-criterios','El método no selecciona ningún criterio.'));
  else{
    const vistos=new Set();
    metodo.criterios.forEach((c,i)=>{
      if(!esObj(c)||typeof c.id!=='string'){errores.push(error('criterio-invalido',`El criterio n.º ${i+1} no tiene identificador.`));return;}
      if(vistos.has(c.id)){errores.push(error('criterio-duplicado',`El criterio ${c.id} aparece más de una vez.`,{id:c.id}));return;}
      vistos.add(c.id);
      if(!enCatalogo.has(c.id))errores.push(error('criterio-fuera-de-catalogo',`El criterio ${c.id} no existe en el catálogo indicado.`,{id:c.id}));
      if(!num(c.peso)||c.peso<0){errores.push(error('peso-invalido',`El peso de ${c.id} debe ser un número mayor o igual que 0.`,{id:c.id}));return;}
      criterios.push({id:c.id,peso:c.peso});
    });
    const cero=criterios.filter(c=>c.peso===0).map(c=>c.id);
    if(cero.length)avisos.push({codigo:'peso-cero',mensaje:'Hay criterios con peso 0: se muestran, pero no intervienen en el cálculo.',ids:cero});
    if(criterios.length&&!criterios.some(c=>c.peso>0)&&!errores.some(e=>e.codigo==='peso-invalido'))
      errores.push(error('suma-pesos-cero','La suma de los pesos es 0: no se puede calcular.'));
  }
  return {errores,avisos,cfg:{catalogo:esObj(metodo.catalogo)?{id:metodo.catalogo.id,version:metodo.catalogo.version}:null,
    a,b,precision,objetivo:esObj(obj)?obj:{},criterios}};
}

/* Convierte el objetivo en un intervalo [min, max] según el modo (§4.2). */
function intervaloObjetivo(objetivo,modo,paso){
  if(!MODOS.includes(modo))return {error:error('modo-desconocido',`Modo de objetivo desconocido: «${modo}». Use ${MODOS.join(', ')}.`)};
  if(modo==='intervalo'){
    if(!esObj(objetivo)||!num(objetivo.min)||!num(objetivo.max)||objetivo.min>objetivo.max)
      return {error:error('objetivo-invalido','En modo intervalo el objetivo es {min, max} numéricos, con min ≤ max.')};
    return {modo,nominal:(objetivo.min+objetivo.max)/2,min:objetivo.min,max:objetivo.max,minAbierto:false,maxAbierto:false};
  }
  if(!num(objetivo))return {error:error('objetivo-invalido','La nota objetivo debe ser un número.')};
  if(modo==='exacto')return {modo,nominal:objetivo,min:objetivo,max:objetivo,minAbierto:false,maxAbierto:false};
  if(!num(paso)||!(paso>0))return {error:error('paso-invalido','El paso del objetivo debe ser un número mayor que 0.')};
  if(modo==='redondeo')return {modo,paso,nominal:objetivo,min:objetivo-paso/2,max:objetivo+paso/2,minAbierto:false,maxAbierto:true};
  return {modo,paso,nominal:objetivo,min:objetivo,max:objetivo+paso,minAbierto:false,maxAbierto:true};
}

function calcular(entrada){
  const e=esObj(entrada)?entrada:{};
  const v=validarMetodo(e.metodo,e.criteriosCatalogo);
  const errores=v.errores.slice(),avisos=v.avisos.slice();
  const base={esquema:ESQUEMA_RESULTADO,motor:VERSION};
  if(!v.cfg||errores.length)return congelar(Object.assign(base,{estado:'error',errores,avisos}));
  const {a,b,precision,criterios}=v.cfg;
  const activos=criterios.filter(c=>c.peso>0);
  const W=activos.reduce((s,c)=>s+c.peso,0);

  /* valores fijados */
  const valores=e.valores===undefined?{}:e.valores;
  if(!esObj(valores))errores.push(error('valores-invalidos','Los valores fijados deben ser un objeto {id: número}.'));
  const porId=new Map(criterios.map(c=>[c.id,c]));
  const fijados={};
  if(esObj(valores))for(const id of Object.keys(valores)){
    const x=valores[id];
    if(!porId.has(id)){errores.push(error('valor-criterio-desconocido',`Hay un valor para ${id}, que no está en el método.`,{id}));continue;}
    if(x===null||x===undefined)continue;                       /* vacío = pendiente */
    if(!num(x)||x<a-EPS||x>b+EPS){errores.push(error('valor-fuera-de-escala',`El valor de ${id} debe ser un número entre ${a} y ${b}.`,{id}));continue;}
    if(porId.get(id).peso===0){avisos.push({codigo:'valor-peso-cero',mensaje:`El valor de ${id} no interviene porque su peso es 0.`,ids:[id]});continue;}
    fijados[id]=Math.min(b,Math.max(a,x));
  }

  /* objetivo */
  let obj=null;
  if(e.objetivo!==undefined&&e.objetivo!==null){
    const modo=e.modo!==undefined?e.modo:(v.cfg.objetivo.modo===undefined?'exacto':v.cfg.objetivo.modo);
    const paso=v.cfg.objetivo.paso===undefined?1:v.cfg.objetivo.paso;
    const r=intervaloObjetivo(e.objetivo,modo,paso);
    if(r.error)errores.push(r.error);else obj=r;
  }
  if(errores.length)return congelar(Object.assign(base,{estado:'error',errores,avisos}));

  const F=activos.filter(c=>c.id in fijados), P=activos.filter(c=>!(c.id in fijados));
  const SF=F.reduce((s,c)=>s+c.peso*fijados[c.id],0), WP=P.reduce((s,c)=>s+c.peso,0);
  const entradas={catalogo:v.cfg.catalogo,escala:{min:a,max:b},precision,
    pesos:criterios.map(c=>({id:c.id,peso:c.peso,porcentaje:W?100*c.peso/W:0})),
    fijados:F.map(c=>({id:c.id,valor:fijados[c.id]})),pendientes:P.map(c=>c.id),objetivo:obj};
  const alcanzable={min:(SF+a*WP)/W,max:(SF+b*WP)/W};
  const res=Object.assign(base,{entradas,errores:[],avisos,alcanzable,
    nota:P.length?null:SF/W,objetivo:obj,horquillas:{},propuesta:null});

  if(!obj){res.estado='calculado';return congelar(res);}

  const Rmin=obj.min*W-SF, Rmax=obj.max*W-SF;
  const Rlo=Math.max(Rmin,a*WP), Rhi=Math.min(Rmax,b*WP);
  if(Rlo>Rhi+EPS*Math.max(1,W)){
    res.estado='incompatible';
    res.motivo=alcanzable.max<obj.min
      ?`Con los valores fijados, la nota máxima alcanzable es ${limpio(alcanzable.max,precision)}, menor que el objetivo.`
      :`Con los valores fijados, la nota mínima alcanzable es ${limpio(alcanzable.min,precision)}, mayor que el objetivo.`;
    return congelar(res);
  }
  res.estado='compatible';
  if(!P.length){
    /* sin pendientes: el objetivo es compatible si la nota está en el intervalo */
    if(obj.maxAbierto&&Math.abs(res.nota-obj.max)<EPS)avisos.push({codigo:'extremo-abierto',mensaje:'La nota coincide con el extremo abierto del objetivo.'});
    return congelar(res);
  }
  const lo=Math.min(Rlo,Rhi), hi=Math.max(Rlo,Rhi);       /* tolera Rlo ≈ Rhi por coma flotante */
  for(const c of P){
    const otros=WP-c.peso;
    const mn=Math.max(a,(lo-b*otros)/c.peso), mx=Math.min(b,(hi-a*otros)/c.peso);
    const h={min:mn,max:Math.max(mn,mx)};
    let ms=limpio(haciaArriba(h.min,precision),precision), Ms=limpio(haciaAbajo(h.max,precision),precision);
    if(ms>Ms+EPS){
      h.vaciaAlRedondear=true; ms=limpio(h.min,precision); Ms=limpio(h.max,precision);
    }
    h.minMostrado=ms; h.maxMostrado=Ms;
    res.horquillas[c.id]=h;
  }
  const vacias=P.filter(c=>res.horquillas[c.id].vaciaAlRedondear).map(c=>c.id);
  if(vacias.length)avisos.push({codigo:'redondeo-vacia-horquilla',mensaje:'Al redondear, alguna horquilla quedaría vacía: se muestra sin redondear.',ids:vacias});
  /* aviso solo si el máximo de alguna horquilla viene del extremo abierto (no del tope de la escala): ese valor exacto ya no cumple */
  const abiertos=obj.maxAbierto&&Rmax<=b*WP+EPS?P.filter(c=>(hi-a*(WP-c.peso))/c.peso<=b+EPS).map(c=>c.id):[];
  if(abiertos.length)
    avisos.push({codigo:'extremo-abierto',mensaje:'El máximo de la horquilla corresponde al extremo abierto del objetivo: ese valor exacto ya no lo cumple.',ids:abiertos});

  /* propuesta común (§4.5): el valor más próximo al nominal dentro de [Rlo/WP, Rhi/WP] */
  const uMin=lo/WP, uMax=hi/WP, uNom=(obj.nominal*W-SF)/WP;
  const u=Math.min(uMax,Math.max(uMin,uNom));
  /* mostrado (§4.7): el múltiplo de la precisión más próximo a u dentro del rango compatible. Si ningún múltiplo
     cae dentro (p. ej. modo exacto, rango de un solo punto), el más próximo a u, con aviso de que es aproximado. */
  const pMin=haciaArriba(uMin,precision), pMax=haciaAbajo(uMax,precision);
  let mostrado,aproximada=false;
  if(pMin>pMax+EPS){
    mostrado=limpio(Math.min(b,Math.max(a,Math.round(u/precision)*precision)),precision);
    aproximada=true;
    avisos.push({codigo:'redondeo-propuesta',mensaje:`La propuesta común redondeada (${mostrado}) es aproximada: el valor exacto que cumple el objetivo es ${limpio(u,1e-4)}.`});
  }
  else mostrado=limpio(Math.min(pMax,Math.max(pMin,Math.round(u/precision)*precision)),precision);
  res.propuesta={valor:u,mostrado,aproximada,rango:{min:uMin,max:uMax}};
  return congelar(res);
}

G.F2_MOTOR=Object.freeze({calcular,validarMetodo,intervaloObjetivo,VERSION,ESQUEMA_METODO,ESQUEMA_RESULTADO,MODOS});
})(typeof window!=='undefined'?window:globalThis);
