/* F2 · Calculadora de FP (EV-D2): interfaz de F2_FP (src/f2/motor/fp.js). Solo la llevan las asignaturas con resultados de aprendizaje;
   las demás usan calculadora.js, que no cambia. Datos: bloque <script type="application/json" id="f2-calc"> generado por build.py.
   No guarda nada: el estado vive en memoria y el escenario pasa a «Mis evaluaciones» por el fragmento de la URL. El texto de los datos se
   pinta con textContent. Los resultados son propuestas para el docente, no calificaciones oficiales. */
(function(){
'use strict';
const D=JSON.parse(document.getElementById('f2-calc').textContent);
const F=window.F2_FP, T=window.F2_CASO_FP, C=T.crear(D,F,window.F2_CASO), CRIT=C.CRIT, CAT={id:D.catalogo.id,version:D.catalogo.version};
const RAS=D.competencias.filter(r=>D.criterios.some(c=>c.padre===r.id)), DE=new Map(RAS.map(r=>[r.id,D.criterios.filter(c=>c.padre===r.id)]));
/* previo: el caso anterior a la prueba completa, solo en memoria, para poder deshacerla. mal: campos con un texto que no es un número. */
const st={caso:F.nuevo(CRIT,CAT),prueba:false,previo:null,confirmando:false,mal:new Set(),aviso:'',abiertos:new Set([RAS[0].id])};
function h(tag,attrs,...kids){
  const e=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs||{})){
    if(v===null||v===undefined||v===false)continue;
    if(k==='text')e.textContent=v; else if(k.startsWith('on'))e.addEventListener(k.slice(2),v); else e.setAttribute(k,v===true?'':v);
  }
  for(const k of kids.flat())if(k!==null&&k!==undefined)e.append(k.nodeType?k:document.createTextNode(String(k)));
  return e;
}
const $=id=>document.getElementById(id), fmt=C.fmt;
const num=s=>{const t=String(s).trim().replace(',','.');return t===''?null:Number(t);};
const superado=ra=>!!st.caso.marcas[ra]&&st.caso.marcas[ra].estado==='superado';

/* ---------- cambios de estado ---------- */
/* Escribe un número del formulario en el caso. Vacío: borra la nota (pendiente) o deja el peso sin valor (error visible). */
function escribir(input,mapa,id,opcional){
  const malEscrito=!!(input.validity&&input.validity.badInput), v=malEscrito?NaN:num(input.value), clave=input.id;
  st.mal.delete(clave);
  if(v===null&&opcional)delete st.caso[mapa][id];
  else if(v===null||!Number.isFinite(v))st.mal.add(clave);
  else st.caso[mapa][id]=v;
  calcular();
}
function aplicar(r,foco){
  if(!r.ok){avisar(r.error);return;}
  st.caso=r.caso; avisar(''); pintarRA(); calcular(); if(foco&&$(foco))$(foco).focus();
}
function avisar(t){st.aviso=t;const e=$('accion-aviso');e.textContent=t;e.hidden=!t;}
function marcarSuperado(ra){
  const campo=$('nr-'+ra);
  if(campo.validity&&campo.validity.badInput){avisar(`RA ${C.codRA(ra)}: la nota no es un número.`);campo.focus();return;}
  const n=num(campo.value), r=F.superar(st.caso,CRIT,ra,n===null?undefined:n);
  if(!r.ok)r.error=`RA ${C.codRA(ra)}: ${r.error}`;
  aplicar(r,'q-'+ra);
}
function pruebaCompleta(){
  st.previo=st.caso; st.caso=F.reiniciar(st.caso); st.prueba=true; st.confirmando=false; st.mal.clear();
  avisar(''); pintarConfig(); pintarRA(); calcular(); $('b-deshacer').focus();
}
function deshacerPrueba(){
  st.caso=st.previo; st.previo=null; st.prueba=false; st.mal.clear(); avisar('Se ha recuperado lo que había antes de la prueba completa.'); pintarConfig(); pintarRA(); calcular(); $('b-prueba').focus();
}

/* ---------- configuración ---------- */
function pintarConfig(){
  $('config').replaceChildren(
    h('div',{class:'grid'},h('label',{for:'c-redondeo'},'Cómo pasar de la media a la nota entera',
      h('select',{id:'c-redondeo','aria-describedby':'redondeo-ayuda',onchange:e=>{st.caso.redondeo=e.target.value;calcular();}},
        [['cercano','Entero más próximo (6,5 → 7)'],['truncar','Truncar: sin decimales (6,9 → 6)']].map(([v,t])=>h('option',{value:v,selected:v===st.caso.redondeo},t))))),
    h('div',{class:'warn',id:'redondeo-ayuda'},h('p',{},h('strong',{text:'El redondeo lo decides tú. '}),
      'La nota del módulo va de 1 a 10 sin decimales, pero en la normativa consultada (Orden 201/2024 y Orden 55/2026) no hemos encontrado cómo redondear. Elige lo que diga tu programación.')),
    h('div',{class:'prueba',id:'w-prueba'},
      st.prueba?[h('div',{class:'note',id:'prueba-activa',role:'status'},h('p',{},h('strong',{text:'Prueba completa por pérdida de la evaluación continua. '}),
          'Entran todos los RA, también los que estaban superados, y no se usa ninguna nota anterior. Este dato no se guarda en el escenario.')),
        h('button',{class:'btn',type:'button',id:'b-deshacer',onclick:deshacerPrueba},'Deshacer y recuperar las notas anteriores')]
      :st.confirmando?h('div',{class:'warn',role:'group','aria-label':'Confirmar la prueba completa'},h('p',{text:'Se vaciarán todas las notas y las marcas de RA superados. Los pesos se conservan. Podrás deshacerlo mientras no cierres la página.'}),
          h('div',{class:'actions'},h('button',{class:'btn',type:'button',id:'b-prueba-si',onclick:pruebaCompleta},'Vaciar y evaluar todos los RA'),
            h('button',{class:'btn',type:'button',id:'b-prueba-no',onclick:()=>{st.confirmando=false;pintarConfig();$('b-prueba').focus();}},'Cancelar')))
      :h('button',{class:'btn',type:'button',id:'b-prueba',onclick:()=>{st.confirmando=true;pintarConfig();$('b-prueba-si').focus();}},'Pérdida de la evaluación continua…')),
    h('div',{class:'actions no-print'},
      h('button',{class:'btn',type:'button',id:'b-iguales',onclick:()=>{const n=F.nuevo(CRIT,CAT);st.caso.pesosRA=n.pesosRA;st.caso.pesosCriterios=n.pesosCriterios;st.mal.clear();pintarRA();calcular();}},'Pesos iguales'),
      h('button',{class:'btn',type:'button',id:'b-imprimir',onclick:()=>window.print()},'Imprimir')));
}

/* ---------- un bloque plegable por RA ---------- */
function filaCriterio(c,bloq){
  const cod=C.COD.get(c.id), v=st.caso.valores[c.id], p=st.caso.pesosCriterios[c.id];
  return h('tr',{'data-id':c.id},h('th',{scope:'row'},h('span',{class:'cod',text:cod}),h('span',{text:c.texto})),
    h('td',{class:'num','data-col':'Peso en su RA'},h('input',{type:'number',min:'0',max:String(F.PESO_MAX),step:'any',inputmode:'decimal',id:'pc-'+c.id,value:String(p),disabled:bloq,'aria-label':`Peso del criterio ${cod} en su RA`,oninput:e=>escribir(e.target,'pesosCriterios',c.id)})),
    h('td',{class:'num','data-col':'Nota (vacía: pendiente)'},h('input',{type:'number',min:'0',max:'10',step:'any',inputmode:'decimal',id:'vc-'+c.id,value:v===undefined?'':String(v),placeholder:'pendiente',disabled:bloq,'aria-label':`Nota del criterio ${cod}`,oninput:e=>escribir(e.target,'valores',c.id,true)})));
}
function bloqueRA(ra){
  const bloq=superado(ra.id), m=st.caso.marcas[ra.id], id=ra.id;
  const det=h('details',{class:'ra'+(bloq?' superado':''),'data-ra':id,open:st.abiertos.has(id)},
    h('summary',{},h('span',{class:'ra-tit',text:`RA ${ra.codigo}`}),h('span',{class:'ra-est','data-est':id}),h('span',{class:'ra-nota','data-nota':id})),
    h('p',{class:'ra-texto',text:ra.texto}),
    h('div',{class:'grid'},
      h('label',{for:'pr-'+id},'Peso del RA en el módulo',h('input',{type:'number',min:'0',max:String(F.PESO_MAX),step:'any',inputmode:'decimal',id:'pr-'+id,value:String(st.caso.pesosRA[id]),oninput:e=>escribir(e.target,'pesosRA',id)}),h('span',{class:'pct','data-pct':id})),
      h('label',{class:'fila',for:'em-'+id},h('input',{type:'checkbox',id:'em-'+id,checked:st.caso.empresa.includes(id),onchange:e=>{st.caso.empresa=RAS.map(r=>r.id).filter(r=>r===id?e.target.checked:st.caso.empresa.includes(r));calcular();}}),'Se exige para la formación en empresa')),
    h('p',{class:'muted','data-info':id}),
    bloq?h('div',{class:'note'},h('p',{text:`Superado con ${fmt(m.nota)}. No se vuelve a evaluar: su nota y sus criterios están bloqueados.`}),h('button',{class:'btn',type:'button',id:'q-'+id,onclick:()=>aplicar(F.desmarcar(st.caso,CRIT,id),'s-'+id)},'Quitar la marca (corregir un error)'))
    :h('div',{class:'marcar'},h('label',{for:'nr-'+id},'Nota del RA (vacía: la de sus criterios)',h('input',{type:'number',min:'0',max:'10',step:'any',inputmode:'decimal',id:'nr-'+id})),
      h('button',{class:'btn',type:'button',id:'s-'+id,onclick:()=>marcarSuperado(id)},'Marcar como superado'),
      h('button',{class:'btn',type:'button',id:'r-'+id,'aria-pressed':m?'true':'false',onclick:()=>aplicar(m?F.desmarcar(st.caso,CRIT,id):F.recuperar(st.caso,CRIT,id),'r-'+id)},m?'Quitar de recuperación':'Pendiente de recuperación')),
    h('table',{class:'tabla'},h('caption',{text:`Criterios del RA ${ra.codigo}: peso dentro del RA y nota de 0 a 10.`}),
      h('thead',{},h('tr',{},h('th',{scope:'col',text:'Criterio'}),h('th',{scope:'col',text:'Peso en su RA'}),h('th',{scope:'col',text:'Nota'}))),
      h('tbody',{},DE.get(id).map(c=>filaCriterio(c,bloq)))));
  det.addEventListener('toggle',()=>{if(det.open)st.abiertos.add(id);else st.abiertos.delete(id);});
  return det;
}
/* Al repintar, los campos vuelven a mostrar el caso: un texto mal escrito deja de estar en pantalla y deja de contar. */
function pintarRA(){st.mal.clear();$('lista-ra').replaceChildren(...RAS.map(bloqueRA));}

/* ---------- resultado ---------- */
function calcular(){
  const r=st.mal.size?{ok:false,errores:['Hay un campo sin un número válido. Corrígelo o escribe 0 si un peso no debe contar.']}:C.calcular(st.caso,{pruebaCompleta:st.prueba});
  const est=$('r-estado'), cif=[]; let avisos;
  if(!r.ok){
    est.className='estado error'; est.textContent='Revisa los datos.'; avisos=r.errores;
    RAS.forEach(ra=>{for(const k of ['est','nota','info','pct'])document.querySelector(`[data-${k}="${ra.id}"]`).textContent='';});
  }else{
    const m=r.modulo, n=r.ras.length;
    est.className='estado '+(m.superado?'compatible':m.estado==='sin-datos'?'calculado':'incompatible');
    est.textContent=m.superado?'Módulo superado: todos los RA están superados.':m.estado==='sin-datos'?'Escribe notas en los criterios o marca los RA que ya estén superados.'
      :`Módulo no superado${m.provisional?' por ahora':''}. ${m.faltan.length===1?'Falta':'Faltan'} ${C.lista(m.faltan)}.`;
    if(m.nota!==null){
      cif.push(['Nota del módulo'+(m.provisional?' (provisional)':''),String(m.nota),m.superado?`Redondeo: ${T.REDONDEO[m.redondeo]}.`:'Mientras falte algún RA, el máximo es 4 (Orden 201/2024, art. 25.5).']);
      cif.push(['Media calculada',fmt(m.media),m.provisional?'Solo con lo evaluado: lo pendiente no cuenta como 0. Es informativa.':'Media ponderada de los RA. Es informativa.']);
    }
    cif.push(['RA superados',`${n-m.faltan.length} de ${n}`,`Evaluado: ${fmt(m.cobertura,1)} % del módulo.`]);
    if(r.empresa.requisitos.length)cif.push(['Formación en empresa',r.empresa.cumple?'Cumple':'Faltan RA',r.empresa.cumple?'Todos los RA exigidos están superados.':'Faltan: '+C.lista(r.empresa.faltan)+'.']);
    avisos=r.avisos.filter(a=>a.codigo!=='prueba-completa').map(C.avisoTexto);
    for(const x of r.ras){
      const q=k=>document.querySelector(`[data-${k}="${x.id}"]`);
      q('est').textContent=T.ESTADO_RA[x.estado]; q('est').dataset.estado=x.estado; q('nota').textContent=x.nota===null?'—':fmt(x.nota); q('pct').textContent=`= ${fmt(x.peso,1)} % del módulo`;
      q('info').textContent=x.bloqueado?'':x.pendientes.length
        ?`Evaluado el ${fmt(x.cobertura,1)} % del RA. Pendientes: ${x.pendientes.map(id=>C.COD.get(id)).join(', ')}. `+(x.evaluados.length?(x.necesaria===null?'Con lo ya evaluado no puede llegar a 5.':x.necesaria===0?'Ya llega a 5 aunque los pendientes tengan un 0.':`Para llegar a 5 hace falta un ${fmt(Math.ceil(x.necesaria*100-1e-9)/100)} de media en los pendientes.`):'')
        :'Todos los criterios con peso están evaluados.';
    }
  }
  $('r-cifras').replaceChildren(...cif.map(([t,v,d])=>h('div',{class:'cifra'},h('span',{text:t}),h('b',{text:v}),h('span',{text:d}))));
  $('r-avisos').replaceChildren(...avisos.map(t=>h('li',{text:t}))); $('r-avisos-w').hidden=!avisos.length;
  $('estado-sr').textContent=est.textContent+(r.ok&&r.modulo.nota!==null?` Nota ${r.modulo.nota}.`:'');
  const a=$('b-guardar'), v=st.mal.size?{ok:false}:C.validar(st.caso,null,CAT);
  if(v.ok){a.setAttribute('href','../evaluaciones/'+C.hashDe(v.caso));for(const k of ['aria-disabled','title','role'])a.removeAttribute(k);}
  else{a.removeAttribute('href');a.setAttribute('role','link');a.setAttribute('aria-disabled','true');a.setAttribute('title','Corrige los datos para poder guardar');}
}
function cargarDesdeUrl(){
  const t=C.desdeHash(location.hash); if(t===null)return;
  const d=C.decodificar(t), v=d.ok?C.validar(d.caso,null,CAT):null, bien=!!v&&v.ok;
  if(bien)st.caso=v.caso;
  try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}
  const w=$('caso-aviso'); w.textContent=(bien?'Caso cargado desde «Mis evaluaciones». '+v.avisos.join(' '):d.ok?'No se pudo cargar el caso del enlace: '+v.errores[0]:d.error).trim();
  w.classList.add(bien?'note':'warn'); w.hidden=false;
}
cargarDesdeUrl(); pintarConfig(); pintarRA(); calcular();
window.F2CALCFP=Object.freeze({calcular,caso:()=>JSON.parse(JSON.stringify(st.caso))});
})();
