/* ===== Simulación 2 · Informe ecosocial: ¿EIA o EAE? e informe guiado con impactos, medidas y ODS ===== */
(function(){
const nf=KIT.nf,esc=KIT.esc;let view='tipo';
/* ---------- tipo de evaluación ---------- */
const ea=KIT.sorter('eaSort',[['Plan de ordenación municipal de un pueblo',1],['Construcción de una autovía',0],['Plan hidrológico de una cuenca',1],['Planta solar fotovoltaica de 50 hectáreas',0],['Programa regional de desarrollo rural',1],['Ampliación de una mina a cielo abierto',0],['Plan de movilidad urbana sostenible de una ciudad',1],['Granja porcina intensiva',0],['Programa de gestión de residuos de una comunidad autónoma',1],['Presa para un embalse',0]],
 ['Evaluación de impacto ambiental (EIA): es un proyecto','Evaluación ambiental estratégica (EAE): es un plan o programa'],{seed:4});
function eaDraw(){$('eaFig').innerHTML=FIG.fasesEIA({W:KIT.fw('eaFig',640)})}
/* ---------- informe guiado ---------- */
const ALT=['Alternativa 0: no hacer el proyecto','Otra ubicación','Otra tecnología o diseño','Otro tamaño o capacidad'];
const SEG=['Programa de vigilancia ambiental con indicadores medibles','Revisión anual de los resultados','Publicar los datos para la ciudadanía'];
const TM={P:'preventiva',C:'correctora',X:'compensatoria'};
const RP={solar:{n:'Instalación fotovoltaica de 100 kW en la cubierta del polideportivo',d:'Paneles solares sobre una cubierta ya construida, para el autoconsumo del polideportivo y la piscina municipal.',
  amb:[['Reduce las emisiones de CO₂ de la electricidad',1],['Menor consumo de combustibles fósiles',1],['Ruido y polvo durante el montaje',-1],['Impacto visual sobre el paisaje urbano',-1],['Residuos de los paneles al final de su vida',-1]],
  soc:[['Ahorro en la factura municipal',1],['Empleo temporal en el montaje',1],['Ejemplo educativo para la ciudadanía',1],['Molestias a los usuarios durante las obras',-1]],
  med:[['Montar los paneles fuera del horario de uso','P'],['Exigir un plan de reciclaje de los paneles al fabricante','P'],['Limpiar y restaurar la zona de acopio al terminar','C'],['Crear una zona verde si se pierde superficie ajardinada','X']],ods:[7,11,13]},
 carril:{n:'Carril bici de 3 km entre el instituto y la estación de tren',d:'Carril bici separado del tráfico, con iluminación y aparcamientos para bicicletas en ambos extremos.',
  amb:[['Menos emisiones y ruido del tráfico',1],['Tala de algunos árboles del trazado',-1],['Ocupación e impermeabilización de suelo',-1],['Polvo y ruido durante las obras',-1]],
  soc:[['Movilidad segura y barata para el alumnado',1],['Más actividad física y mejor salud',1],['Acceso a la estación para quien no tiene coche',1],['Pérdida de plazas de aparcamiento',-1]],
  med:[['Ajustar el trazado para no talar los árboles grandes','P'],['Regar durante las obras para evitar el polvo','P'],['Reponer el pavimento dañado de las aceras','C'],['Plantar dos árboles por cada uno talado','X']],ods:[3,11,13]},
 compost:{n:'Planta de compostaje para los residuos orgánicos de la comarca',d:'Nave y era de compostaje junto al polígono industrial, con capacidad para la recogida orgánica de diez municipios.',
  amb:[['Menos residuos orgánicos en el vertedero',1],['Compost que sustituye abonos químicos',1],['Olores en el entorno',-1],['Riesgo de que los lixiviados lleguen al acuífero',-1]],
  soc:[['Empleo local estable',1],['Abono barato para la agricultura de la comarca',1],['Molestias vecinales por el tráfico de camiones',-1]],
  med:[['Impermeabilizar la solera y recoger los lixiviados','P'],['Programar los camiones fuera de las horas de descanso','P'],['Biofiltros para reducir los olores','C'],['Crear una zona verde que compense el suelo ocupado','X']],ods:[11,12,13]}};
$('rpPre').innerHTML=Object.entries(RP).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('');
let S={};
const chips=(sec,list,lab)=>`<h4 style="margin:12px 0 4px">${lab}</h4><div role="group" aria-label="${esc(lab)}">${list.map((t,i)=>`<button type="button" class="chip" data-rs="${sec}" data-ri="${i}" aria-pressed="${S[sec].has(i)}">${t}</button>`).join('')}</div>`;
function rpUI(){const P=RP[$('rpPre').value];S={alt:new Set(),amb:new Set(),soc:new Set(),med:new Set(),ods:new Set(),seg:new Set()};$('rpDesc').innerHTML=`<b>Descripción:</b> ${P.d}`;
 $('rpSecs').innerHTML=chips('alt',ALT,'1. Alternativas estudiadas')+chips('amb',P.amb.map(a=>(a[1]>0?'＋ ':'− ')+a[0]),'2. Impactos ambientales')+chips('soc',P.soc.map(a=>(a[1]>0?'＋ ':'− ')+a[0]),'3. Impactos sociales')+chips('med',P.med.map(m=>m[0]),'4. Medidas')+
  `<h4 style="margin:12px 0 4px">5. Objetivos de Desarrollo Sostenible a los que contribuye</h4><div class="ods" role="group" aria-label="Objetivos de Desarrollo Sostenible">${SO.ODS.map((o,i)=>`<button type="button" class="chip" data-rs="ods" data-ri="${i+1}" aria-pressed="false"><b>${i+1}</b> ${o}</button>`).join('')}</div>`+chips('seg',SEG,'6. Seguimiento');rpDraw()}
$('rpSecs').addEventListener('click',e=>{const b=e.target.closest('[data-rs]');if(!b)return;const s=S[b.dataset.rs],i=+b.dataset.ri;s.has(i)?s.delete(i):s.add(i);b.setAttribute('aria-pressed',s.has(i));rpDraw()});
$('rpPre').addEventListener('change',rpUI);
function check(){const P=RP[$('rpPre').value],medT=new Set([...S.med].map(i=>P.med[i][1])),neg=[...S.amb].filter(i=>P.amb[i][1]<0).length+[...S.soc].filter(i=>P.soc[i][1]<0).length,odsBad=[...S.ods].filter(i=>!P.ods.includes(i));
 return [[S.alt.has(0)&&S.alt.size>=2,'Estudia al menos dos alternativas, incluida la alternativa 0 (no hacer nada).'],[S.amb.size>=3,'Identifica al menos tres impactos ambientales.'],[S.soc.size>=2,'Identifica al menos dos impactos sociales.'],
  [neg>=2,'Reconoce también los impactos negativos (al menos dos).'],[medT.has('P')&&(medT.has('C')||medT.has('X')),'Propone medidas preventivas y correctoras o compensatorias.'],[S.ods.size>=2&&odsBad.length===0,odsBad.length?`Revisa los ODS: ${odsBad.join(', ')} tienen poca relación con este proyecto.`:'Relaciona el proyecto con al menos dos ODS.'],[S.seg.size>=1,'Prevé un seguimiento.']]}
function rpDraw(){const P=RP[$('rpPre').value],ck=check(),ok=ck.filter(c=>c[0]).length,li=(set,list,f)=>set.size?`<ul>${[...set].sort((a,b)=>a-b).map(i=>`<li>${f?f(list[i]):list[i]}</li>`).join('')}</ul>`:'<p class="muted">(sin completar)</p>';
 const pos=[...S.amb].filter(i=>P.amb[i][1]>0).length+[...S.soc].filter(i=>P.soc[i][1]>0).length,neg=S.amb.size+S.soc.size-pos;
 $('rpOut').innerHTML=`<div class="report"><p><b>${P.n}</b></p><p>${P.d}</p>
 <h4>Alternativas</h4>${li(S.alt,ALT)}<h4>Impactos ambientales</h4>${li(S.amb,P.amb,a=>`${a[1]>0?'<span class="tag ok">+</span>':'<span class="tag ko">−</span>'} ${a[0]}`)}
 <h4>Impactos sociales</h4>${li(S.soc,P.soc,a=>`${a[1]>0?'<span class="tag ok">+</span>':'<span class="tag ko">−</span>'} ${a[0]}`)}<h4>Medidas</h4>${li(S.med,P.med,m=>`${m[0]} <span class="muted">(${TM[m[1]]})</span>`)}
 <h4>Objetivos de Desarrollo Sostenible</h4>${S.ods.size?`<p>${[...S.ods].sort((a,b)=>a-b).map(i=>`ODS ${i} · ${SO.ODS[i-1]}`).join('; ')}.</p>`:'<p class="muted">(sin completar)</p>'}<h4>Seguimiento</h4>${li(S.seg,SEG)}
 <h4>Valoración</h4><p>${pos+neg?`Se han identificado ${pos} efecto${pos===1?'':'s'} positivo${pos===1?'':'s'} y ${neg} negativo${neg===1?'':'s'}. ${neg&&S.med.size?'Con las medidas propuestas, los efectos negativos se reducen o se compensan.':neg?'Faltan medidas para los efectos negativos.':'Un informe sin efectos negativos no es creíble: todo proyecto tiene alguno.'}`:'Selecciona impactos para valorar el proyecto.'}</p></div>
 <h3 style="margin-top:12px">Lista de comprobación · ${ok} de ${ck.length}</h3><ul class="checklist">${ck.map(c=>`<li class="${c[0]?'edok':'edko'}">${c[0]?'✔':'✘'} ${c[1]}</li>`).join('')}</ul>`;return ok}
window.__informe={ea,S:()=>S,rpUI,rpDraw,check,RP};
KIT.views('inView',{tipo:'inTipo',rep:'inRep'},v=>{view=v;if(v==='tipo')eaDraw()});
eaDraw();rpUI();KIT.watch('eaFig',()=>{if(view==='tipo')eaDraw()});
})();
