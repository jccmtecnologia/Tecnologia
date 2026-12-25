/* F2 · Escenario de FP (EV-D2): lo que la calculadora de FP y «Mis evaluaciones» necesitan de educapp.caso-fp.v1 además del cálculo:
   intercambio por la URL, textos de resumen y filas CSV. Funciones puras: sin DOM, almacenamiento, red, reloj ni azar. El cálculo y la
   validación son de F2_FP (fp.js); la lectura del enlace, de F2_CASO (caso.js), que no cambia.
   F2_CASO_FP.crear(D, F2_FP, F2_CASO) → objeto ligado al catálogo D de la página, con la misma interfaz que F2_CASO en lo que usan
   evaluaciones.js y copia.js: validar(caso, ids, catalogo), soloConfiguracion, hashDe, decodificar, desdeHash. */
(function(root){
'use strict';
const ESTADO_RA=Object.freeze({'no-iniciado':'Sin evaluar','en-proceso':'En proceso','evaluado-no-superado':'Evaluado, no superado','por-confirmar':'Llega a 5: falta que lo marques',
  recuperacion:'Pendiente de recuperación',superado:'Superado'});
const ESTADO_MODULO=Object.freeze({'sin-datos':'Sin evaluar','no-superado':'No superado',superado:'Superado'});
const REDONDEO=Object.freeze({cercano:'entero más próximo',truncar:'sin decimales (truncar)'});
const CAMPOS=['esquema','catalogo','pesosRA','pesosCriterios','valores','marcas','empresa','redondeo'], CLAVE='caso=', MAX=60000;
function aBase64Url(texto){
  const b=new TextEncoder().encode(texto); let s=''; for(let i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);
  return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function crear(D,F,C1){
  const CRIT=D.criterios.map(c=>({id:c.id,grupo:c.padre})), RA=new Map(D.competencias.map(r=>[r.id,r]));
  const codRA=id=>RA.has(id)?RA.get(id).codigo:id, COD=new Map(D.criterios.map(c=>[c.id,`${codRA(c.padre)}.${c.codigo}`]));
  const fmt=(v,d)=>v===null||v===undefined||!Number.isFinite(v)?'—':v.toLocaleString('es-ES',{minimumFractionDigits:0,maximumFractionDigits:d===undefined?2:d});
  const lista=ids=>ids.map(id=>'RA '+codRA(id)).join(', ');
  const validar=(caso,ids,catalogo)=>F.validar(caso,CRIT,catalogo);
  const hashDe=caso=>{const t=aBase64Url(JSON.stringify(CAMPOS.reduce((o,k)=>(o[k]=caso[k],o),{})));if(t.length>MAX)throw new Error('caso demasiado grande');return '#'+CLAVE+t;};
  const calcular=(caso,op)=>F.calcular(caso,CRIT,op);
  /* Línea de resumen de una tarjeta: {ok, texto, avisos, caso, estado} */
  function resumen(caso){
    const v=validar(caso,null,D.catalogo);
    if(!v.ok)return {ok:false,texto:'No se puede recalcular: '+v.errores[0],avisos:[]};
    const r=calcular(v.caso), m=r.modulo, n=r.ras.length, partes=[`Módulo: ${ESTADO_MODULO[m.estado].toLowerCase()}`];
    if(m.nota!==null)partes.push(`nota ${m.nota}${m.provisional?' (provisional)':''}${m.topeAplicado?', con el máximo de 4':''}`,`media calculada ${fmt(m.media)}`);
    partes.push(`${n-m.faltan.length} de ${n} RA superados`);
    if(m.nota!==null)partes.push('redondeo: '+REDONDEO[m.redondeo]);
    return {ok:true,texto:partes.join(' · '),avisos:[...v.avisos,...r.avisos.filter(a=>a.codigo==='redondeo-decide').map(avisoTexto)],caso:v.caso,estado:m.estado};
  }
  function avisoTexto(a){
    if(a.ra)return `RA ${codRA(a.ra)}: `+({'por-confirmar':'llega a 5. Márcalo como superado si lo consideras alcanzado.','superado-bajo-5':'está marcado como superado con una nota menor que 5. Revísalo.',
      'nota-conservada':'conserva la nota con que se superó, aunque sus criterios den otra.'}[a.codigo]||a.mensaje);
    return a.mensaje+(a.codigo==='redondeo-decide'?` Entero más próximo: ${a.cercano}; truncar: ${a.truncar}.`:'');
  }
  /* Párrafos de detalle de una tarjeta de Mis evaluaciones. tipo: esc | cfg */
  function detalle(caso,tipo){
    const r=calcular(caso), out=[];
    if(tipo==='esc')out.push(r.ras.map(x=>`RA ${codRA(x.id)}: ${x.nota===null?'sin nota':fmt(x.nota)} (${ESTADO_RA[x.estado].toLowerCase()})`).join(' · '));
    out.push('Pesos: '+r.ras.map(x=>`RA ${codRA(x.id)}: ${fmt(x.peso,1)} %`).join(' · '));
    if(caso.empresa.length)out.push('Exigidos para la formación en empresa: '+lista(caso.empresa)+(tipo==='esc'?(r.empresa.cumple?'. Todos superados.':'. Faltan: '+lista(r.empresa.faltan)+'.'):'.'));
    return out;
  }
  /* ---------- CSV: K = F2_COPIA (celda y aCSV comunes, con protección frente a fórmulas) ---------- */
  const n2=v=>v===null||v===undefined?'':String(Number(v.toFixed(2))).replace('.',',');
  function csvResumen(escs,K){
    const cab=['Nombre','Nota','Modificado','Catálogo','Versión del catálogo del escenario','Estado del módulo','Nota del módulo','Provisional','Media calculada','Redondeo','RA superados','RA que faltan','RA que faltan para la empresa'];
    return K.aCSV(cab,escs.map(reg=>{
      const c=reg.caso||{}, v=validar(reg.caso,null,D.catalogo), base=[reg.nombre,reg.nota,reg.modificada,c.catalogo&&c.catalogo.id,c.catalogo&&c.catalogo.version];
      if(!v.ok)return [...base,'No recalculable','','','','','','',''];
      const r=calcular(v.caso), m=r.modulo;
      return [...base,ESTADO_MODULO[m.estado],m.nota,m.nota===null?'':m.provisional?'sí':'no',n2(m.media),REDONDEO[m.redondeo],r.ras.length-m.faltan.length,lista(m.faltan),lista(r.empresa.faltan)];
    }));
  }
  function csvDetalle(escs,K){
    const cab=['Escenario','RA','Estado del RA','Nota del RA','Peso del RA (%)','Criterio','Texto del criterio','Peso del criterio en su RA','Nota del criterio'], filas=[];
    for(const reg of escs){
      const v=validar(reg.caso,null,D.catalogo);
      if(!v.ok){filas.push([reg.nombre,'','No recalculable','','','','','','']);continue;}
      const r=new Map(calcular(v.caso).ras.map(x=>[x.id,x]));
      for(const c of D.criterios){const x=r.get(c.padre);filas.push([reg.nombre,codRA(c.padre),ESTADO_RA[x.estado],n2(x.nota),n2(x.peso),COD.get(c.id),c.texto,n2(v.caso.pesosCriterios[c.id]),c.id in v.caso.valores?n2(v.caso.valores[c.id]):'']);}
    }
    return K.aCSV(cab,filas);
  }
  return Object.freeze({CRIT,COD,codRA,fmt,lista,validar,calcular,hashDe,resumen,avisoTexto,detalle,csvResumen,csvDetalle,
    soloConfiguracion:F.soloConfiguracion,decodificar:C1.decodificar,desdeHash:C1.desdeHash});
}
root.F2_CASO_FP=Object.freeze({ESTADO_RA,ESTADO_MODULO,REDONDEO,crear});
})(typeof window!=='undefined'?window:globalThis);
