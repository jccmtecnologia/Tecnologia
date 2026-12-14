/* ===== Simulacro PAU completo y modo profesorado =====
   Datos: window.PAU_DATA (bancos de problemas de los laboratorios, extraídos por tools/pau_data.js)
          window.PAU_CFG  (estructura del examen de la convocatoria predeterminada: ejercicios, opciones, criterios;
                           en asignatura.json → "pau" → convocatorias → config)
          window.PAU_CONVS (convocatorias: la predeterminada y las listas congeladas de cada hueco y de «Fuera del modelo»)
   Un examen es una lista de índices, uno por hueco (1a, 1b, 2a, 2b, 3a, 3b, 4), dentro de la lista de problemas de cada hueco.
   El código del examen (p. ej. K7P2-QX9A) guarda esos índices y una letra de control: el mismo código abre siempre el
   mismo examen, en el simulacro del alumnado y en el modo profesorado. Las listas de una convocatoria oficial están
   congeladas (src/<asignatura>/pau/<id>.json, D-19): los problemas nuevos de los bancos no las cambian, así que los
   códigos guardados siguen valiendo. */
(function(){
'use strict';
const D=window.PAU_DATA,C0=window.PAU_CFG;
let C=C0;   /* configuración de la convocatoria montada (PR-08): la predeterminada es PAU_CFG; las demás, PAU_CONVS */
const $=id=>document.getElementById(id);
const fmt=(n,d=2)=>Number(n).toLocaleString('es-ES',{maximumFractionDigits:d,minimumFractionDigits:0});
const pts=n=>fmt(n,2)+(Math.abs(n-1)<1e-9?' punto':' puntos');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

/* ---------- examen: lo genera PAU_CONV.convocatoria (pau_conv.js) y la pantalla lo recibe en mount(X) ---------- */

/* ---------- piezas de HTML ---------- */
const optName=k=>k?'Opción '+k:'Ejercicio competencial';
function enunHtml(p){return `<div class="pau-enun">${p.enun}</div>`}
/* etiqueta del ejercicio en el esquema v2 (tipo y competencial); v1 no la lleva */
const tagHtml=e=>e.tipo?` <span class="pau-tag${e.competencial?' comp':''}">${e.competencial?'Competencial':e.tipo==='optativo'?'Optativo · a o b':'Único'}</span>`:'';
function exHead(x,n){const e=x.e;return `<div class="pau-exh"><h3>Ejercicio ${n} · ${esc(e.name)}${tagHtml(e)}</h3><span class="pts">${pts(e.pts)}</span></div>`}
const labLink=(lab,txt)=>C.labBase?`<a class="btn" href="${C.labBase}${lab}/#pau">${txt}</a>`:'';

/* =====================================================================
   PANTALLA: todo lo que sigue recibe el examen X explícitamente (sin globales del examen)
   ===================================================================== */
function mount(X,M){
M=M||{};
const {EX,SLOTS,P,MAX,encode,decode,draw,exam,penalty,XL}=X,rnd=X.rng;
const unitsText=C.unitsText;
const store=window.PAU_STORE.forConv(C.subject,X.id);
const prefs=window.PAU_STORE.shared(C.subject);
/* PR-08: cada montaje registra sus manejadores con esta señal; al cambiar de convocatoria se desmonta entero */
const AC=new AbortController(),SIG={signal:AC.signal};
const ESQ=X.esquema,CID=X.id;   /* renderSim tiene su propia X (el examen en curso) */
/* PR-12: motor de unidades de la convocatoria (v2 solo si declara correccion.prefijos = "error-de-unidad") */
const AUO=ESQ===2&&X.conf&&X.conf.correccion&&X.conf.correccion.prefijos==='error-de-unidad'?{motor:'v2',equivalentes:X.conf.correccion.equivalentes}:undefined;
/* longitud del campo del código: con varias convocatorias, la del código más largo de todas, para poder pegar el de
   otra convocatoria y que se reconozca (buscar); con una sola, la de la suya (14 en v1, como siempre) */
const CMAX=Math.max(X.codigoMax||14,M.codigoMax||0);
/* avisos de la convocatoria (provisional, escenario) y etiqueta en la barra, solo si hay más de una convocatoria */
const aviso=M.aviso?`<p class="pau-aviso" role="note">⚠️ ${esc(M.aviso)}</p>`:'';
const cvBar=M.multi?`<span class="pau-cv">Convocatoria <b>${esc(CID)}</b>${M.provisional?' · provisional':''}</span>`:'';

/* =====================================================================
   SIMULACRO DEL ALUMNADO
   ===================================================================== */
let S=store.get('cur',null),tick=null,saveT=null;
const save=()=>store.set('cur',S);
const saveSoon=()=>{clearTimeout(saveT);saveT=setTimeout(save,300)};
const AU=window.PAU_AUTO;
const MODE_TXT={auto:'En pantalla',paper:'En papel'};
let mode=prefs.get('mode','auto');if(!AU)mode='paper';
function startExam(idx){S={code:encode(idx),idx,t0:Date.now(),ch:EX.map(e=>e.comp?'':'a'),phase:'run',marks:EX.map(()=>({})),units:0,mode:AU?mode:'paper',ans:{}};save();renderSim();scrollTo({top:0,behavior:'smooth'})}
const isAuto=()=>S&&S.mode==='auto'&&AU;
/* enunciado de la opción elegida y, en pantalla, sus campos de respuesta */
const optBody=(o,i)=>enunHtml(o.p)+(isAuto()?AU.formHtml(o.p,`${i}|${o.k}`,S.ans,S.code,AUO):'');
/* corrección automática al entregar: rellena la rúbrica y el contador de unidades (se pueden ajustar después) */
function autoGrade(){let u=0;exam(S.idx).forEach((x,i)=>{const o=x.opts.find(o=>o.k===S.ch[i])||x.opts[0];const r=AU.grade(o.p,`${i}|${o.k}`,S.ans,S.code,AUO);u+=r.units;
 Object.entries(r.parts).forEach(([l,v])=>{if(v.mark!=null)S.marks[i][l]=v.mark})});S.units=u;S.autoUnits=u}

function left(){return C.minutes*60-Math.floor((Date.now()-S.t0)/1000)}
function clock(){const el=$('pauClock');if(!el||!S||S.phase!=='run')return;const s=left(),a=Math.abs(s);
 el.textContent=(s<0?'+':'')+String(Math.floor(a/60)).padStart(2,'0')+':'+String(a%60).padStart(2,'0');
 el.parentElement.classList.toggle('warn',s<=600&&s>0);el.parentElement.classList.toggle('over',s<=0);
 el.parentElement.setAttribute('aria-label',s>0?'Quedan '+Math.ceil(s/60)+' minutos':'Tiempo agotado')}
function score(){let sum=0;const per=exam(S.idx).map((x,i)=>{const o=x.opts.find(o=>o.k===S.ch[i])||x.opts[0];let t=0;o.p.parts.forEach(pt=>{const m=S.marks[i][pt.l];if(m!=null)t+=pt.p*m});sum+=t;return t});
 const pen=penalty(S.units||0);return {per,pen,tot:Math.max(0,sum-pen),done:exam(S.idx).every((x,i)=>{const o=x.opts.find(o=>o.k===S.ch[i])||x.opts[0];return o.p.parts.every(pt=>S.marks[i][pt.l]!=null)})}}

function renderSim(){
 const app=$('simApp');if(!app)return;clearInterval(tick);
 if(!S){
  const hist=store.get('hist',[]);
  app.innerHTML=`<div class="card"><h3>Simulacro completo de la PAU</h3>${aviso}${C.intro}
   <ul class="pau-facts"><li><b>${EX.length} ejercicios</b> de ${pts(EX[0].pts)}; en ${EX.map((e,i)=>e.comp?0:i+1).filter(Boolean).join(', ').replace(/, (\d+)$/,' y $1')} eliges la opción a o la b.</li>${ESQ===2?factsV2():''}<li><b>${C.minutes} minutos</b> con cuenta atrás. Resuelve en papel, como en el examen.</li><li>Al entregar ves las soluciones y te corriges <b>por apartados</b> con los criterios de la UCLM, incluida la penalización por unidades.</li></ul>
   ${AU?`<fieldset class="pau-mode"><legend>¿Cómo vas a responder?</legend><label><input type="radio" name="pauMode" value="auto"${mode==='auto'?' checked':''}> <b>En pantalla</b>: escribes tus resultados (valor y unidad, expresiones, opciones) y se corrigen solos.</label><label><input type="radio" name="pauMode" value="paper"${mode==='paper'?' checked':''}> <b>En papel</b>: resuelves en tu hoja y te corriges con la rúbrica.</label><p class="muted">En los dos casos, al final puedes ajustar la nota de cada apartado con la rúbrica.</p></fieldset>`:''}
   <div class="pau-start"><button class="btn primary" id="pauGo">▶ Empezar un simulacro nuevo</button>
   <form id="pauCodeF" class="pau-code"><label for="pauCode">¿Te han dado un código de examen?</label><div><input id="pauCode" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${ESQ===2?'Código de la convocatoria '+esc(CID):'Ej.: K7P2-QX9A'}" maxlength="${CMAX}"><button class="btn" type="submit">Abrir</button></div><p class="muted" id="pauCodeMsg" role="status"></p></form></div></div>`+histHtml(hist);
  return}
 const X=exam(S.idx);
 if(S.phase==='run'){
  app.innerHTML=`<div class="pau-bar" role="timer"><span class="pau-time">⏱ <b id="pauClock">--:--</b></span><span class="muted">Código <b>${S.code}</b></span>${cvBar}<span class="pau-sp"></span><button class="btn" id="pauQuit" type="button">Abandonar</button><button class="btn primary" id="pauEnd" type="button">Entregar y corregir</button></div>
  ${aviso}<p class="muted pau-note">${isAuto()?'Resuelve en tu hoja y escribe los resultados en «Tus respuestas», con su unidad. Puedes rellenar las dos opciones, pero solo se corrige la que dejes marcada al entregar.':'Responde en papel. En los ejercicios con opciones, la que dejes marcada al entregar es la que se corrige.'} Si sales de la página, el simulacro sigue guardado en este dispositivo.</p>`+
  X.map((x,i)=>{const o=x.opts.find(o=>o.k===S.ch[i])||x.opts[0];
   return `<section class="card pau-ex" data-ex="${i}">${exHead(x,i+1)}`+(x.e.comp?`<p class="muted">${esc(x.e.note||'Ejercicio obligatorio, sin opciones.')}</p>`:
   `<div class="pau-opts" role="radiogroup" aria-label="Opción del ejercicio ${i+1}">${x.opts.map(q=>`<button type="button" role="radio" aria-checked="${q.k===o.k}" data-ch="${q.k}">${optName(q.k)}</button>`).join('')}</div>`)+
   `<div class="pau-obody">${optBody(o,i)}</div></section>`}).join('')+
  `<div class="pau-endrow"><button class="btn primary" id="pauEnd2" type="button">Entregar y corregir</button></div>`;
  clock();tick=setInterval(clock,1000);return}
 /* fase de corrección */
 const sc=score();
 app.innerHTML=`<div class="pau-bar"><span>Código <b>${S.code}</b></span>${cvBar}<span class="pau-sp"></span><span class="pau-total">Nota: <b id="pauTot">${fmt(sc.tot,3)}</b> / ${fmt(MAX)}</span></div>
 <div class="card"><h3>${isAuto()?'Corrección automática':'Corrígete con la rúbrica'}</h3>${isAuto()?'<p>Tus respuestas ya están corregidas y la rúbrica viene marcada. <b>Revísala</b>: si tu planteamiento era bueno y solo fallaste un cálculo, puedes subir un apartado a «a medias». Los resultados encadenados ya se dan por buenos.</p>':''}<p>${isAuto()?'Criterios de la rúbrica:':'Compara tu hoja con la solución y marca cada apartado.'} <b>Completo</b>: planteamiento, desarrollo y resultado correctos. <b>A medias</b>: buen planteamiento con errores de cálculo o razonamiento incompleto. Un resultado erróneo que solo arrastra un error de un apartado anterior cuenta como bueno si el planteamiento es correcto.</p></div>`+
 X.map((x,i)=>{const o=x.opts.find(o=>o.k===S.ch[i])||x.opts[0];const other=x.opts.find(q=>q!==o);
  return `<section class="card pau-ex" data-ex="${i}">${exHead(x,i+1)}<p class="pau-chosen">${x.e.comp?'':optName(o.k)+' · '}<b>${esc(o.p.t)}</b> <span class="muted">(${esc(D.labs[o.p.lab].short)} · problema ${o.p.id})</span></p>
  <details><summary>Ver el enunciado</summary>${enunHtml(o.p)}</details><h4>Solución</h4><div class="pau-sol">${o.p.sol}</div>
  <div class="pau-rub" role="group" aria-label="Rúbrica del ejercicio ${i+1}">${(()=>{const G=isAuto()?AU.grade(o.p,`${i}|${o.k}`,S.ans,S.code,AUO):null;return o.p.parts.map(pt=>{const m=S.marks[i][pt.l],g=G&&G.parts[pt.l];
   const fb=g&&g.fields.length?`<div class="pau-fb">${g.fields.map(f=>`<div class="pau-fbi ${f.frac>=0.999?'ok':'ko'}">${f.msg}</div>`).join('')}<div class="pau-auto">Corrección automática: <b>${g.mark===1?'completo':g.mark===0.5?'a medias':'mal'}</b></div></div>`:'';
   return `<div class="pau-row"><span class="pau-q"><b>${pt.l})</b> ${pt.q} <span class="pts">${fmt(pt.p)} p</span></span>${fb}<span class="pau-mk">${[[1,'✔ Completo'],[.5,'½ A medias'],[0,'✘ Mal o en blanco']].map(([v,t])=>`<button type="button" data-mk="${i}|${pt.l}|${v}" aria-pressed="${m===v}">${t}</button>`).join('')}</span></div>`}).join('')})()}
  <div class="pau-sub">Ejercicio ${i+1}: <b>${fmt(sc.per[i],3)}</b> / ${fmt(x.e.pts)}</div></div>
  <div class="pau-links">${other?`<details><summary>Ver también la ${optName(other.k).toLowerCase()}</summary><p><b>${esc(other.p.t)}</b></p>${enunHtml(other.p)}<h4>Solución</h4><div class="pau-sol">${other.p.sol}</div></details>`:''}${labLink(o.p.lab,'🎲 Practicar este ejercicio con datos aleatorios')}</div></section>`}).join('')+
 `<section class="card"><h3>Errores de unidades</h3><p>Es una penalización aparte, global en todo el examen: ${unitsText}. Cuenta los resultados escritos <b>con la unidad mal o sin unidad</b>, aunque el número esté bien. Los apartados que marcas «Mal o en blanco» <b>no</b> van aquí: esos ya restan sus puntos en la nota.</p>
  <p class="muted" id="pauUnote">${isAuto()?`Detectados automáticamente: <b>${S.autoUnits||0}</b>. Puedes corregir el contador si hace falta.`:'En papel la aplicación no ve tus unidades: cuéntalas tú en tu hoja.'} ${unitNote()}</p>
  <div class="pau-units"><button class="btn" type="button" data-u="-1" aria-label="Un error menos">−</button><output id="pauU" aria-live="polite">${S.units||0}</output><button class="btn" type="button" data-u="1" aria-label="Un error más">+</button><span>Penalización: <b id="pauPen">${sc.pen?'−'+fmt(sc.pen):'0'}</b></span></div></section>
 <div class="card pau-final"><div class="score" id="pauScore">${fmt(sc.tot,3)}<small> / ${fmt(MAX)}</small></div><p id="pauDone" class="muted">${sc.done?'Todos los apartados corregidos.':'Faltan apartados por marcar.'}</p>
  <button class="btn primary" id="pauSave" type="button"${sc.done?'':' disabled'}>💾 Guardar la nota y terminar</button> <button class="btn" id="pauNew" type="button">Empezar otro simulacro</button></div>`}

/* cuántos apartados están marcados mal (para no confundirlos con los errores de unidades) */
function unitNote(){let n=0;EX.forEach((_,i)=>Object.values(S.marks[i]||{}).forEach(v=>{if(v===0)n++}));return n?`Apartados marcados «Mal o en blanco»: ${n} (ya descontados en la nota).`:''}
function histHtml(h){if(!h.length)return '';const best=Math.max(...h.map(x=>x.n));
 return `<div class="card" style="margin-top:14px"><h3>Tus simulacros</h3><p class="muted">Mejor nota: <b>${fmt(best,3)}</b> / ${fmt(MAX)} · ${h.length} ${h.length===1?'simulacro':'simulacros'} en este dispositivo.</p>
 <table class="pau-hist"><thead><tr><th>Fecha</th><th>Código</th><th>Modo</th>${EX.map((_,i)=>`<th>Ej. ${i+1}</th>`).join('')}<th>Unidades</th><th>Nota</th></tr></thead><tbody>${h.slice().reverse().map(x=>`<tr><td>${new Date(x.d).toLocaleDateString('es-ES')}</td><td><button class="lnk" type="button" data-redo="${x.c}" title="Repetir este examen">${x.c}</button></td><td>${x.m==='a'?'Pantalla':x.m==='p'?'Papel':'—'}</td>${x.e.map(v=>`<td>${fmt(v,3)}</td>`).join('')}<td>${x.u?'−'+fmt(x.u):'0'}</td><td><b>${fmt(x.n,3)}</b></td></tr>`).join('')}</tbody></table></div>`}

function refreshScore(){const sc=score();$('pauTot').textContent=fmt(sc.tot,3);$('pauScore').firstChild.nodeValue=fmt(sc.tot,3);
 document.querySelectorAll('#simApp .pau-ex').forEach((el,i)=>{const s=el.querySelector('.pau-sub b');if(s)s.textContent=fmt(sc.per[i],3)});
 $('pauPen').textContent=sc.pen?'−'+fmt(sc.pen):'0';$('pauU').textContent=S.units||0;const un=$('pauUnote');if(un)un.innerHTML=(isAuto()?`Detectados automáticamente: <b>${S.autoUnits||0}</b>. Puedes corregir el contador si hace falta.`:'En papel la aplicación no ve tus unidades: cuéntalas tú en tu hoja.')+' '+unitNote();$('pauSave').disabled=!sc.done;$('pauDone').textContent=sc.done?'Todos los apartados corregidos.':'Faltan apartados por marcar.'}

document.addEventListener('click',e=>{
 const app=$('simApp');if(!app||!app.contains(e.target))return;const t=e.target;
 if(t.closest('#pauGo'))return startExam(draw());
 const ab=t.closest('[data-conv-abrir]');if(ab&&M.cambiar)return M.cambiar(ab.dataset.convAbrir,ab.dataset.code);
 const redo=t.closest('[data-redo]');if(redo){const idx=decode(redo.dataset.redo);if(idx)startExam(idx);return}
 const ch=t.closest('[data-ch]');if(ch&&S){const i=+ch.closest('[data-ex]').dataset.ex;S.ch[i]=ch.dataset.ch;save();
  const sec=ch.closest('.pau-ex');sec.querySelectorAll('[data-ch]').forEach(b=>b.setAttribute('aria-checked',b===ch));
  const o=exam(S.idx)[i].opts.find(o=>o.k===S.ch[i]);sec.querySelector('.pau-obody').innerHTML=optBody(o,i);return}
 if(t.closest('#pauEnd,#pauEnd2')){if(!confirm('¿Entregar el simulacro? Después verás las soluciones.'))return;S.phase='fix';S.t1=Date.now();if(isAuto())autoGrade();save();renderSim();scrollTo({top:0,behavior:'smooth'});return}
 if(t.closest('#pauQuit')){if(!confirm('¿Abandonar el simulacro? No se guardará ninguna nota.'))return;S=null;store.del('cur');return renderSim()}
 const mk=t.closest('[data-mk]');if(mk){const [i,l,v]=mk.dataset.mk.split('|');S.marks[+i][l]=+v;save();
  mk.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===mk));return refreshScore()}
 const u=t.closest('[data-u]');if(u){S.units=Math.max(0,Math.min(20,(S.units||0)+ +u.dataset.u));save();return refreshScore()}
 if(t.closest('#pauSave')){const sc=score();const h=store.get('hist',[]);h.push({d:new Date().toISOString(),c:S.code,m:S.mode==='auto'?'a':'p',e:sc.per.map(v=>Math.round(v*1000)/1000),u:sc.pen,n:Math.round(sc.tot*1000)/1000});
  store.set('hist',h.slice(-40));if(window.PLAT_LMS)PLAT_LMS.score(sc.tot/MAX*100);S=null;store.del('cur');renderSim();scrollTo({top:0,behavior:'smooth'});return}
 if(t.closest('#pauNew')){if(!confirm('¿Empezar otro simulacro? La corrección actual no se guardará.'))return;S=null;store.del('cur');return renderSim()}
},SIG);
/* respuestas en pantalla y modo elegido en la portada */
document.addEventListener('input',e=>{const t=e.target,app=$('simApp');if(!S||!app||!app.contains(t)||!t.dataset||t.dataset.a==null||t.type==='checkbox')return;S.ans[t.dataset.a]=t.value;saveSoon()},SIG);
document.addEventListener('change',e=>{const t=e.target,app=$('simApp');if(!app||!app.contains(t))return;
 if(t.name==='pauMode'){mode=t.value;prefs.set('mode',mode);return}
 if(!S||!t.dataset||t.dataset.a==null)return;const k=t.dataset.a;
 if(t.type==='checkbox'){const a=(S.ans[k]||[]).filter(v=>v!==+t.value);if(t.checked)a.push(+t.value);S.ans[k]=a}else S.ans[k]=t.value;saveSoon()},SIG);
document.addEventListener('submit',e=>{if(e.target.id!=='pauCodeF')return;e.preventDefault();const v=$('pauCode').value,idx=decode(v);
 if(!idx){const otra=M.buscar&&M.buscar(v),msg=$('pauCodeMsg');
  /* PR-08: un código de otra convocatoria se reconoce y se ofrece abrirlo en la suya */
  if(otra)msg.innerHTML=`Ese código es de la convocatoria <b>${esc(otra)}</b>. <button class="lnk" type="button" data-conv-abrir="${esc(otra)}" data-code="${esc(v)}">Abrirlo en ${esc(otra)}</button>`;
  else msg.textContent='Ese código no es válido. Revisa las letras y los números.';return}startExam(idx)},SIG);

/* =====================================================================
   MODO PROFESORADO: examen imprimible con solucionario y hojas de problemas
   ===================================================================== */
let T={idx:draw(),ver:1,sol:true,ink:true,centro:'',grupo:'',fecha:'',titulo:C.title};
/* PR-10: en una convocatoria v2 el docente elige el bloque de cada ejercicio (o los sortea) y después el problema de
   cada hueco; los huecos salen de X.slotsDe(bloques). Una combinación no válida (bloques repetidos o el competencial en
   un bloque sin problemas marcados) o dos huecos con el mismo problema no dan código ni se imprimen. */
const bloquesT=()=>X.bloquesDe(T.idx).slice();
let TB=ESQ===2?bloquesT():null,TERR='';
function slotSel(si){if(ESQ===2)return slotSelV2(si);const s=SLOTS[si],e=EX[s.ex];
 return `<label class="pau-slot"><span>Ejercicio ${s.ex+1}${s.k?' · opción '+s.k:''}</span><select data-slot="${si}">${s.pool.map((pid,i)=>{const p=P[pid];return `<option value="${i}"${i===T.idx[si]?' selected':''}>${p.id} · ${esc(p.t)} (${esc(p.gn.replace(/^Simulación \d+ · /,''))})</option>`}).join('')}</select></label>`}
function slotSelV2(si){const SL=X.bloquesValidos(TB)?X.slotsDe(TB):null;if(!SL)return '';const s=SL[si],v=T.idx[5+si];
 return `<label class="pau-slot"><span>Ejercicio ${s.ex+1}${s.k?' · opción '+s.k:''}</span><select data-slot="${si}">${s.pool.map((pid,i)=>{const p=P[pid];return `<option value="${i}"${i===v?' selected':''}>${esc(D.labs[p.lab].short)} · ${p.id} · ${esc(p.t)}</option>`}).join('')}</select></label>`}
function bloqueSel(i){const e=EX[i];
 return `<label class="pau-slot"><span>Ejercicio ${i+1} · bloque${e.competencial?' (competencial)':''}</span><select data-bloque="${i}">${X.candidatos(i).map(b=>`<option value="${esc(b)}"${b===TB[i]?' selected':''}>${esc(b)} · ${esc(X.nombreBloque(b))}</option>`).join('')}</select></label>`}
function slotsHtml(){if(ESQ!==2)return SLOTS.map((_,si)=>slotSel(si)).join('');
 const ok=X.bloquesValidos(TB),n=ok?X.slotsDe(TB).length:0;
 return `<div class="pau-bloques">${EX.map((_,i)=>bloqueSel(i)).join('')}</div>`+(ok?Array.from({length:n},(_,si)=>slotSel(si)).join(''):'')}
function renderProf(){
 const app=$('profApp');if(!app)return;
 app.innerHTML=`<div class="card"><h3>Examen tipo PAU</h3><p>Elige un problema para cada hueco o sortéalos. Se imprime con la portada de instrucciones y, si quieres, con el solucionario y la rúbrica por apartados.</p>
  <div class="pau-form"><label>Título<input id="tTit" value="${esc(T.titulo)}"></label><label>Centro<input id="tCen" value="${esc(T.centro)}" placeholder="IES …"></label><label>Grupo<input id="tGru" value="${esc(T.grupo)}" placeholder="2.º Bachillerato A"></label><label>Fecha<input id="tFec" type="date" value="${esc(T.fecha)}"></label></div>
  ${aviso}<div class="pau-slots">${slotsHtml()}</div>
  <div class="pau-tools"><button class="btn" type="button" id="tDraw">🎲 Sortear de nuevo</button>${ESQ===2?'<button class="btn" type="button" id="tDrawP">🎲 Sortear solo los problemas</button>':''}
   <label class="pau-inl">Versiones<select id="tVer">${[1,2,3,4].map(n=>`<option${n===T.ver?' selected':''}>${n}</option>`).join('')}</select></label>
   <label class="pau-chk"><input type="checkbox" id="tSol"${T.sol?' checked':''}> Solucionario con rúbrica</label>
   <label class="pau-chk"><input type="checkbox" id="tInk"${T.ink?' checked':''}> Figuras en blanco (ahorra tinta)</label></div>
  <p class="pau-codebox">Código de este examen: <b id="tCode">${codigoT()}</b><span class="pau-terr" id="tErr" role="status">${esc(TERR)}</span><br><span class="muted">El alumnado puede abrirlo en la pestaña Simulacro con este código y corregirse con la rúbrica. Con varias versiones, cada una lleva su propio código.</span></p>
  <button class="btn primary" type="button" id="tPrint"${TERR?' disabled':''}>🖨 Imprimir o guardar en PDF</button></div>
 <div class="card" style="margin-top:14px"><h3>Hoja de problemas</h3><p>Marca los problemas que quieras de cualquier laboratorio para una hoja de ejercicios, un repaso o un examen de tema.</p>
  <div class="pau-form"><label>Título<input id="hTit" value="Hoja de problemas · ${esc(C.subjectName)}"></label><label>Soluciones<select id="hSol"><option value="end">Al final de la hoja</option><option value="in">Debajo de cada problema</option><option value="no">Sin soluciones</option></select></label></div>
  ${Object.values(D.labs).map(l=>`<details class="pau-pick"><summary>${l.icon||''} ${esc(l.short)} <span class="muted" data-cnt="${l.id}"></span></summary><p><button class="lnk" type="button" data-all="${l.id}">Marcar todos</button> · <button class="lnk" type="button" data-none="${l.id}">Ninguno</button></p>${l.groups.map(g=>`<fieldset><legend>${esc(g.n)}</legend>${g.p.map(p=>`<label class="pau-chk"><input type="checkbox" data-hp="${l.id}:${p.id}"> ${p.id} · ${esc(p.t)}</label>`).join('')}</fieldset>`).join('')}</details>`).join('')}
  <p class="muted" id="hMsg" role="status">Ningún problema marcado.</p><button class="btn primary" type="button" id="hPrint" disabled>🖨 Imprimir la hoja</button></div>`}
/* código del examen del profesorado; en v2, vacío y con el motivo si la combinación no es válida */
function codigoT(){if(ESQ!==2){TERR='';return encode(T.idx)}
 if(!X.bloquesValidos(TB)){TERR=' Combinación de bloques no válida: los cuatro ejercicios tienen que ser de bloques distintos y el competencial, de un bloque con problemas competenciales.';return '—'}
 try{const c=encode(T.idx);TERR='';return c}catch(e){TERR=' Dos huecos tienen el mismo problema: elige otro.';return '—'}}
function syncCode(){$('tCode').textContent=codigoT();const er=$('tErr');if(er)er.textContent=TERR;const pb=$('tPrint');if(pb)pb.disabled=!!TERR}
function hCount(){const n=document.querySelectorAll('#profApp [data-hp]:checked').length;$('hMsg').textContent=n?n+(n===1?' problema marcado.':' problemas marcados.'):'Ningún problema marcado.';$('hPrint').disabled=!n;
 Object.keys(D.labs).forEach(id=>{const k=document.querySelectorAll(`#profApp [data-hp^="${id}:"]:checked`).length;const el=document.querySelector(`#profApp [data-cnt="${id}"]`);if(el)el.textContent=k?'· '+k+' marcados':''})}
document.addEventListener('change',e=>{const app=$('profApp');if(!app||!app.contains(e.target))return;const t=e.target;
 if(t.dataset.bloque!=null){TB[+t.dataset.bloque]=t.value;if(X.bloquesValidos(TB))T.idx=X.drawCon(TB);renderProf();return}
 if(t.dataset.slot!=null){T.idx[(ESQ===2?5:0)+(+t.dataset.slot)]=+t.value;return syncCode()}
 if(t.id==='tVer')T.ver=+t.value;if(t.id==='tSol')T.sol=t.checked;if(t.id==='tInk')T.ink=t.checked;
 if(t.dataset.hp!=null)hCount()},SIG);
document.addEventListener('input',e=>{const m={tTit:'titulo',tCen:'centro',tGru:'grupo',tFec:'fecha'}[e.target.id];if(m)T[m]=e.target.value},SIG);
document.addEventListener('click',e=>{const app=$('profApp');if(!app||!app.contains(e.target))return;const t=e.target;
 if(t.closest('#tDraw')){T.idx=draw();if(ESQ===2)TB=bloquesT();renderProf();return}
 if(t.closest('#tDrawP')&&ESQ===2&&X.bloquesValidos(TB)){T.idx=X.drawCon(TB);renderProf();return}
 const all=t.closest('[data-all]'),none=t.closest('[data-none]');if(all||none){const id=(all||none).dataset[all?'all':'none'];document.querySelectorAll(`#profApp [data-hp^="${id}:"]`).forEach(c=>c.checked=!!all);return hCount()}
 if(t.closest('#tPrint'))return printExam();
 if(t.closest('#hPrint'))return printSheet()},SIG);

/* ---------- impresión ---------- */
function printNow(html,ink){let r=$('prRoot');if(!r){r=document.createElement('div');r.id='prRoot';document.body.appendChild(r)}
 r.className=ink?'ink':'';r.innerHTML=html;document.body.classList.add('pr-printing');
 const done=()=>{document.body.classList.remove('pr-printing');removeEventListener('afterprint',done)};addEventListener('afterprint',done);
 setTimeout(()=>{window.print();if(!('onafterprint' in window))setTimeout(done,500)},60)}
const fecha=f=>f?new Date(f+'T12:00').toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'}):'';
/* PR-10: con varias convocatorias, la impresión dice cuál es (y, si es provisional, su aviso) en .pr-conv */
const convPrint=()=>M.convPrint?`<div class="pr-conv">${esc(M.convPrint)}</div>`:'';
function examPages(idx,v,nv){const X=exam(idx),code=encode(idx);
 const head=`<div class="pau-ph"><div class="pr-kicker">${esc(C.subjectName)} · ${esc(C.region)}</div>${convPrint()}<h1 class="pau-h1">${esc(T.titulo)}${nv>1?' · versión '+'ABCD'[v]:''}</h1>
  <table class="pau-hd"><tr><td>Nombre y apellidos</td><td colspan="3"></td></tr><tr><td>Centro</td><td>${esc(T.centro)}</td><td>Grupo</td><td>${esc(T.grupo)}</td></tr><tr><td>Fecha</td><td>${esc(fecha(T.fecha))}</td><td>Código</td><td><b>${code}</b></td></tr></table>
  <div class="pau-ins"><b>Instrucciones.</b> ${C.instructions} Unidades: ${unitsText}.</div></div>`;
 const body=X.map((x,i)=>`<div class="pau-pex"><h2>Ejercicio ${i+1} · ${esc(x.e.name)} <span class="pts">(${pts(x.e.pts)})</span></h2>${x.e.comp?'':`<p class="muted">Elige una opción, a o b.</p>`}${x.opts.map(o=>`<div class="pau-popt">${o.k?`<h3>${optName(o.k)}</h3>`:''}${o.p.enun}</div>`).join('')}</div>`).join('');
 const sol=!T.sol?'':`<div class="pau-solh"><div class="pr-kicker">Solucionario · uso del profesorado</div><h1 class="pau-h1">${esc(T.titulo)}${nv>1?' · versión '+'ABCD'[v]:''}</h1><p>Código <b>${code}</b>. Las soluciones son de elaboración propia a partir de los bancos de la plataforma. Rúbrica: cada apartado completo, a medias (mitad) o mal; los resultados encadenados se dan por buenos si el planteamiento es correcto. Unidades: ${unitsText}.</p></div>`+
  X.map((x,i)=>x.opts.map(o=>`<div class="pau-psol"><h2>Ejercicio ${i+1}${o.k?' · '+optName(o.k).toLowerCase():''} · ${esc(o.p.t)}</h2><p class="muted">${esc(D.labs[o.p.lab].short)} · problema ${o.p.id} · resultados clave: ${o.p.res}</p>${o.p.sol}
   <table class="pau-rubt"><thead><tr><th>Apartado</th><th>Puntos</th><th>Completo</th><th>A medias</th><th>Nota</th></tr></thead><tbody>${o.p.parts.map(pt=>`<tr><td>${pt.l}) ${pt.q}</td><td>${fmt(pt.p)}</td><td>${fmt(pt.p)}</td><td>${fmt(pt.p/2,3)}</td><td></td></tr>`).join('')}</tbody></table></div>`).join('')).join('');
 return `<section class="pau-print">${head}${body}</section>`+(sol?`<section class="pau-print">${sol}</section>`:'')}
function printExam(){if(TERR)return;const vers=[T.idx.slice()];
 if(ESQ===2){/* v2: las versiones mantienen los bloques y cambian los problemas siempre que se pueda */
  const ids=idx=>X.exam(idx).flatMap(x=>x.opts.map(o=>o.p.lab+':'+o.p.id)),used=new Set(ids(T.idx));
  for(let v=1;v<T.ver;v++){const idx=X.drawCon(TB,used);ids(idx).forEach(id=>used.add(id));vers.push(idx)}}
 else{const used=new Set(T.idx.map((v,i)=>SLOTS[i].pool[v]));
 for(let v=1;v<T.ver;v++){const idx=draw(used);idx.forEach((x,i)=>used.add(SLOTS[i].pool[x]));vers.push(idx)}}
 printNow(vers.map((idx,v)=>examPages(idx,v,vers.length)).join(''),T.ink)}
function printSheet(){const ids=[...document.querySelectorAll('#profApp [data-hp]:checked')].map(c=>c.dataset.hp),mode=$('hSol').value,tit=$('hTit').value;
 const items=ids.map((id,n)=>{const p=P[id];return `<div class="pau-pex pau-sheetp"><h2>${n+1}. ${esc(p.t)} <span class="pts">(${pts(2.5)})</span></h2><p class="muted">${esc(D.labs[p.lab].short)} · problema ${p.id}</p>${p.enun}${mode==='in'?`<h4>Solución</h4>${p.sol}`:''}</div>`}).join('');
 const sols=mode==='end'?`<section class="pau-print"><div class="pau-solh"><div class="pr-kicker">Soluciones</div><h1 class="pau-h1">${esc(tit)}</h1></div>${ids.map((id,n)=>{const p=P[id];return `<div class="pau-psol"><h2>${n+1}. ${esc(p.t)}</h2>${p.sol}</div>`}).join('')}</section>`:'';
 printNow(`<section class="pau-print"><div class="pau-ph"><div class="pr-kicker">${esc(C.subjectName)} · ${esc(C.region)}</div><h1 class="pau-h1">${esc(tit)}</h1><table class="pau-hd"><tr><td>Nombre y apellidos</td><td colspan="3"></td></tr></table></div>${items}</section>${sols}`,T.ink)}

/* ---------- criterios ---------- */
/* «a», «a o de b», «a, de b o de c» */
const orList=a=>a.length<2?a.join(''):a.slice(0,-1).join(', de ')+' o de '+a[a.length-1];
/* criterio como texto o, en v2, como {texto, ref} con su referencia al documento de la UCLM */
const critHtml=c=>typeof c==='string'?c:`${c.texto} <span class="muted">(${esc(c.ref)})</span>`;
/* PR-08: estructura de una convocatoria v2 (plantilla del escenario y bloques con su peso) */
function factsV2(){const comp=EX.map((e,i)=>e.competencial?i+1:0).filter(Boolean);
 return (comp.length?`<li>${comp.length>1?'Los ejercicios '+comp.join(' y ')+' son competenciales':'El ejercicio '+comp[0]+' es competencial'}, sin opciones.</li>`:'')+
  (X.ponderado?`<li>Cada simulacro <b>sortea cuatro bloques distintos</b>; los de más peso en el documento de la UCLM salen más a menudo.</li>`:'')}
function renderCritV2(el){
 el.innerHTML=`<div class="card"><h3>Estructura del examen</h3>${aviso}<table class="pau-hist"><thead><tr><th>Ejercicio</th><th>Tipo</th><th>Puntos</th><th>Opciones</th></tr></thead><tbody>${EX.map((e,i)=>`<tr><td>${i+1}</td><td>${e.competencial?'Único y competencial':e.tipo==='optativo'?'Optativo':'Único'}</td><td>${fmt(e.pts)}</td><td>${e.comp?'Sin opciones':'a o b, del mismo bloque'}</td></tr>`).join('')}</tbody></table>
  ${X.ponderado?'<p>Los bloques de cada simulacro se sortean según su peso orientativo; el ejercicio competencial sale de un bloque con problemas competenciales.</p>':''}</div>
 <div class="card" style="margin-top:14px"><h3>Bloques</h3><table class="pau-hist"><thead><tr><th>Bloque</th><th>Contenido</th><th>Peso</th><th>Problemas en el banco</th></tr></thead><tbody>${X.bloques.map(b=>`<tr><td>${esc(b.id)}</td><td>${esc(b.nombre)}</td><td>${fmt(b.peso)}</td><td>${b.problemas}${b.competenciales?` (${b.competenciales} competenciales)`:''}</td></tr>`).join('')}</tbody></table></div>
 <div class="card" style="margin-top:14px"><h3>Criterios de corrección</h3><ul>${C.criteria.map(c=>`<li>${critHtml(c)}</li>`).join('')}</ul>${C.source?`<p class="muted">${C.source}</p>`:''}${fuenteHtml()}</div>`}
/* PR-11: fuente visible de una convocatoria v2 (enlace al documento oficial y cómo se verificó) */
function fuenteHtml(){const f=C.fuente;if(!f||!/^https:\/\//.test(f.url||''))return '';
 return `<p class="pau-fuente">📄 <a href="${esc(f.url)}" target="_blank" rel="noopener">Documento oficial de la UCLM</a>${f.verificacion?` <span class="muted">· ${esc(f.verificacion)}</span>`:''}</p>`}
function renderCrit(){const el=$('critApp');if(!el)return;
 if(X.esquema===2)return renderCritV2(el);
 el.innerHTML=`<div class="card"><h3>Estructura del examen</h3><table class="pau-hist"><thead><tr><th>Ejercicio</th><th>Contenido</th><th>Puntos</th><th>Opciones</th><th>Problemas en el banco</th></tr></thead><tbody>${EX.map((e,i)=>`<tr><td>${i+1}</td><td>${esc(e.name)}</td><td>${fmt(e.pts)}</td><td>${e.comp?'Competencial, sin opciones':'a o b'}</td><td>${e.opts.map(o=>(o.k?o.k+': ':'')+o.pool.length).join(' · ')}</td></tr>`).join('')}</tbody></table></div>
 ${C.extra?`<div class="card" style="margin-top:14px"><h3>${esc(C.extra.name)}</h3><p>Fuera del modelo de examen. Un ejercicio suelto de ${orList(C.extra.labs.map(l=>esc(l.name).toLowerCase()))}, de ${pts(C.extra.pts)}, para practicar temas que pesan en el documento de la materia aunque el modelo no los traiga. Está en la pestaña «${esc(C.extra.tab||'Bloque D')}» y no cuenta para la nota del simulacro.</p></div>`:''}
 <div class="card" style="margin-top:14px"><h3>Criterios de corrección</h3><ul>${C.criteria.map(c=>`<li>${c}</li>`).join('')}</ul><p class="muted">${C.source}</p></div>`}

/* =====================================================================
   EJERCICIO EXTRA (estructuras y bloque D): un ejercicio suelto, fuera del modelo de examen
   ===================================================================== */
const XC=C.extra||null;
let XS=store.get('xcur',null);if(XS&&!P[XS.p])XS=null;
const xSave=()=>store.set('xcur',XS);
const xAuto=()=>XS&&XS.mode==='auto'&&AU;
const xLab=k=>XL.find(l=>l.lab===k)||{name:k,icon:''};
function xStart(li,pid){const L=li==null||li===''?XL[Math.floor(rnd()*XL.length)]:XL[+li];
 const recent=new Set(store.get('xhist',[]).slice(-6).map(h=>h.p)),free=L.pool.filter(k=>!recent.has(k)),pool=free.length?free:L.pool;
 XS={p:pid||pool[Math.floor(rnd()*pool.length)],lab:L.lab,phase:'run',marks:{},ans:{},units:0,mode:AU?mode:'paper',seed:'D'+Date.now().toString(36).toUpperCase()};
 xSave();renderExtra();scrollTo({top:0,behavior:'smooth'})}
function xScore(){const p=P[XS.p];let t=0,done=true;p.parts.forEach(pt=>{const m=XS.marks[pt.l];if(m==null)done=false;else t+=m*pt.p});return {t,done}}
function renderExtra(){const app=$('extraApp');if(!app||!XC)return;
 if(!XS){const h=store.get('xhist',[]);
  app.innerHTML=`<div class="card">${XC.intro}
   ${AU?`<fieldset class="pau-mode"><legend>¿Cómo vas a responder?</legend><label><input type="radio" name="pauModeX" value="auto"${mode==='auto'?' checked':''}> <span><b>En pantalla</b>, con corrección automática</span></label><label><input type="radio" name="pauModeX" value="paper"${mode==='paper'?' checked':''}> <span><b>En papel</b>, con la rúbrica</span></label></fieldset>`:''}
   <div class="playbar">${XL.map((l,i)=>`<button class="btn primary" type="button" data-xs="${i}">${l.icon||''} ${esc(l.name)}</button>`).join('')}<button class="btn" type="button" data-xs="">🎲 ${XL.length===2?'Cualquiera de los dos':'Al azar'}</button></div>
   <p class="muted">Sin reloj: en el examen, un ejercicio de 2,5 puntos son unos 20 minutos.</p></div>`+
   (h.length?`<div class="card" style="margin-top:14px"><h3>${esc(XC.hist||'Tus ejercicios extra')}</h3><table class="pau-hist"><thead><tr><th>Fecha</th><th>Tema</th><th>Problema</th><th>Modo</th><th>Nota</th></tr></thead><tbody>${h.slice().reverse().map(x=>{const q=P[x.p];
    return `<tr><td>${new Date(x.d).toLocaleDateString('es-ES')}</td><td>${esc(xLab(x.lab).name)}</td><td>${q?`<button class="lnk" type="button" data-xredo="${esc(x.p)}" title="Repetir este ejercicio">${esc(q.id)} · ${esc(q.t)}</button>`:'—'}</td><td>${x.m==='a'?'Pantalla':'Papel'}</td><td><b>${fmt(x.n,3)}</b> / ${fmt(XC.pts)}</td></tr>`}).join('')}</tbody></table></div>`:'');
  return}
 const p=P[XS.p],L=xLab(XS.lab),pre='D|x';
 const head=`<div class="pau-exh"><h3>${L.icon||''} ${esc(L.name)}</h3><span class="pts">${pts(XC.pts)}</span></div>`;
 if(XS.phase==='run'){
  app.innerHTML=`<section class="card pau-ex">${head}<p class="muted pau-note">${xAuto()?'Resuélvelo en tu hoja y escribe los resultados en «Tus respuestas», con su unidad cuando la tenga.':'Resuélvelo en papel y después corrígete con la rúbrica.'}</p>${enunHtml(p)}${xAuto()?AU.formHtml(p,pre,XS.ans,XS.seed):''}
   <div class="pau-endrow"><button class="btn" type="button" id="xQuit">Abandonar</button> <button class="btn primary" type="button" id="xEnd">Corregir</button></div></section>`;return}
 const G=xAuto()?AU.grade(p,pre,XS.ans,XS.seed):null,sc=xScore();
 app.innerHTML=`<section class="card pau-ex">${head}<p class="pau-chosen"><b>${esc(p.t)}</b> <span class="muted">(${esc(D.labs[XS.lab].short)} · problema ${esc(p.id)})</span></p>
  <details><summary>Ver el enunciado</summary>${enunHtml(p)}</details><h4>Solución</h4><div class="pau-sol">${p.sol}</div>
  <div class="pau-rub" role="group" aria-label="Rúbrica del ejercicio">${p.parts.map(pt=>{const m=XS.marks[pt.l],g=G&&G.parts[pt.l];
   const fb=g&&g.fields.length?`<div class="pau-fb">${g.fields.map(f=>`<div class="pau-fbi ${f.frac>=0.999?'ok':'ko'}">${f.msg}</div>`).join('')}<div class="pau-auto">Corrección automática: <b>${g.mark===1?'completo':g.mark===0.5?'a medias':'mal'}</b></div></div>`:'';
   return `<div class="pau-row"><span class="pau-q"><b>${pt.l})</b> ${pt.q} <span class="pts">${fmt(pt.p)} p</span></span>${fb}<span class="pau-mk">${[[1,'✔ Completo'],[.5,'½ A medias'],[0,'✘ Mal o en blanco']].map(([v,t])=>`<button type="button" data-xmk="${pt.l}|${v}" aria-pressed="${m===v}">${t}</button>`).join('')}</span></div>`}).join('')}
  <div class="pau-sub">Nota del ejercicio: <b id="xTot">${fmt(sc.t,3)}</b> / ${fmt(XC.pts)}</div></div>
  ${xAuto()?`<p class="muted">Errores de unidades detectados: <b>${XS.units}</b>. En el examen completo, la penalización por unidades es global: ${unitsText}.</p>`:''}
  <div class="pau-links">${labLink(XS.lab,'🎲 Practicar este tema con datos aleatorios')}</div>
  <div class="pau-endrow"><span class="muted" id="xDone">${sc.done?'Todos los apartados corregidos.':'Faltan apartados por marcar.'}</span> <button class="btn primary" type="button" id="xSaveB"${sc.done?'':' disabled'}>💾 Guardar la nota</button> <button class="btn" type="button" id="xOther">Otro ejercicio</button></div></section>`}
function xBind(){const app=$('extraApp');if(!app)return;
 app.addEventListener('click',e=>{const t=e.target;
  const st=t.closest('[data-xs]');if(st)return xStart(st.dataset.xs);
  const rd=t.closest('[data-xredo]');if(rd){const L=XL.findIndex(l=>l.pool.includes(rd.dataset.xredo));if(L>=0)xStart(L,rd.dataset.xredo);return}
  if(t.closest('#xEnd')){XS.phase='fix';if(xAuto()){const r=AU.grade(P[XS.p],'D|x',XS.ans,XS.seed);XS.units=r.units;Object.entries(r.parts).forEach(([l,v])=>{if(v.mark!=null)XS.marks[l]=v.mark})}xSave();renderExtra();scrollTo({top:0,behavior:'smooth'});return}
  if(t.closest('#xQuit')){if(!confirm('¿Abandonar este ejercicio?'))return;XS=null;store.del('xcur');return renderExtra()}
  const mk=t.closest('[data-xmk]');if(mk){const [l,v]=mk.dataset.xmk.split('|');XS.marks[l]=+v;xSave();mk.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===mk));
   const sc=xScore();$('xTot').textContent=fmt(sc.t,3);$('xSaveB').disabled=!sc.done;$('xDone').textContent=sc.done?'Todos los apartados corregidos.':'Faltan apartados por marcar.';return}
  if(t.closest('#xSaveB')){const h=store.get('xhist',[]);h.push({d:new Date().toISOString(),p:XS.p,lab:XS.lab,m:XS.mode==='auto'?'a':'p',n:Math.round(xScore().t*1000)/1000});store.set('xhist',h.slice(-40));XS=null;store.del('xcur');return renderExtra()}
  if(t.closest('#xOther')){if(!xScore().done&&!confirm('¿Pasar a otro ejercicio sin guardar la nota?'))return;XS=null;store.del('xcur');return renderExtra()}},SIG);
 app.addEventListener('input',e=>{const t=e.target;if(!XS||!t.dataset||t.dataset.a==null||t.type==='checkbox')return;XS.ans[t.dataset.a]=t.value;xSave()},SIG);
 app.addEventListener('change',e=>{const t=e.target;if(t.name==='pauModeX'){mode=t.value;prefs.set('mode',mode);return}
  if(!XS||!t.dataset||t.dataset.a==null)return;const k=t.dataset.a;
  if(t.type==='checkbox'){const a=(XS.ans[k]||[]).filter(v=>v!==+t.value);if(t.checked)a.push(+t.value);XS.ans[k]=a}else XS.ans[k]=t.value;xSave()},SIG)}

/* la barra del reloj se pega justo debajo de las pestañas cuando estas también son fijas (estilo Cristal) */
function stickTop(){const n=document.querySelector('nav#tabs');const st=n&&getComputedStyle(n).position==='sticky';document.documentElement.style.setProperty('--pau-top',st?(n.offsetHeight+(parseFloat(getComputedStyle(n).top)||0)+8)+'px':'0px')}
addEventListener('resize',stickTop,SIG);document.addEventListener('platskin',()=>setTimeout(stickTop,50),SIG);stickTop();
/* adaptador de compatibilidad: window.__pau conserva su API (pruebas y depuración) y añade el examen como «examen» */
window.__pau={EX,SLOTS,P,encode,decode,draw,exam,penalty,get S(){return S},get T(){return T},MAX,XL,xStart,get XS(){return XS},examen:X};
renderSim();renderProf();renderCrit();xBind();renderExtra();
/* desmontaje (PR-08): guarda lo pendiente, para el reloj y quita todos los manejadores de este montaje */
return {destroy(){if(saveT){clearTimeout(saveT);if(S)save()}clearInterval(tick);AC.abort()}};
}

/* =====================================================================
   CONVOCATORIAS (PR-08). PAU_CONVS trae todas: la predeterminada (D-02) usa PAU_CFG y sus listas congeladas (D-19);
   las demás traen su config. Con una sola convocatoria la página es la de siempre: sin selector ni avisos.
   Con varias, el simulacro del alumnado muestra un selector; la elección se guarda en <asignatura>.pau.conv y cada
   convocatoria tiene su examen en curso y su historial (PAU_STORE). La vista del profesorado usa la predeterminada si
   es del esquema 1 (o la primera del esquema 1): la preparación de exámenes v2 llega con PR-10.
   ===================================================================== */
const CV=window.PAU_CONVS,ALUMNADO=!!$('simApp');
const BASE={subject:C0.subject,subjectName:C0.subjectName,region:C0.region,labBase:C0.labBase};
const cfgDe=c=>c.id===CV.predeterminada?C0:Object.assign({},c.config,BASE);
/* convocatorias que se pueden montar (una v2 sin escenario autorizado no aparece) */
const RT=new Map();
CV.convocatorias.forEach(c=>{
 try{RT.set(c.id,PAU_CONV.convocatoria(c.esquema===2?Object.assign({},cfgDe(c),{id:c.id,esquema:2}):Object.assign({},cfgDe(c),{id:c.id,congelacion:c.congelacion}),D))}
 catch(e){console.warn('PAU: la convocatoria '+c.id+' no se puede montar: '+e.message)}});
const LISTA=CV.convocatorias.filter(c=>RT.has(c.id)),MULTI=LISTA.length>1;
const CMAXALL=Math.max(14,...LISTA.map(c=>RT.get(c.id).codigoMax||14));
const prefsC=window.PAU_STORE.shared(C0.subject);
const porId=id=>LISTA.find(c=>c.id===id);
const avisoDe=c=>{const X=RT.get(c.id);return X.aviso||(c.estado==='provisional'?'Convocatoria provisional: su modelo de examen todavía no es oficial.':'')};
const etiqueta=c=>c.id+(c.estado==='provisional'?' · provisional':' · oficial');
let actual=null;
function montar(c,abrir){
 if(actual)actual.destroy();
 C=cfgDe(c);
 /* la pestaña «Fuera del modelo» solo se ve si la convocatoria la tiene */
 const tb=document.querySelector('nav#tabs [data-tab="extra"]'),pn=$('extra');
 if(tb&&pn){tb.hidden=pn.hidden=!C.extra;if(!C.extra&&tb.classList.contains('active')){const s=document.querySelector('nav#tabs [data-tab="sim"]');if(s)s.click()}}
 actual=mount(RT.get(c.id),MULTI?{multi:true,provisional:c.estado==='provisional',aviso:avisoDe(c),codigoMax:CMAXALL,
  convPrint:'Convocatoria '+etiqueta(c)+(c.estado==='provisional'&&avisoDe(c)?'. '+avisoDe(c):''),
  buscar:code=>{const o=LISTA.find(x=>x.id!==c.id&&RT.get(x.id).decode(code));return o?o.id:null},
  cambiar:(id,code)=>{const n=porId(id);if(!n)return;if(ALUMNADO)prefsC.set('conv',id);const sel=$('pauConv');if(sel)sel.value=id;montar(n,code)}}:{});
 /* abrir el código que venía de otra convocatoria (si no hay otro simulacro en curso en esta) */
 if(abrir&&window.__pau&&!window.__pau.S){const idx=window.__pau.decode(abrir);if(idx){const f=$('pauCode');if(f){f.value=abrir;const b=document.querySelector('#pauCodeF button');if(b)b.click()}}}
}
/* convocatoria al abrir la página del alumnado (PR-09, D-02), por orden: ?conv=<id> en la dirección (enlaces; no se
   guarda), la elegida antes en el selector, 2025-26 si tiene un simulacro en curso sin elección guardada, la «inicial»
   de asignatura.json y la predeterminada. La vista del profesorado (PR-10) abre ?conv=<id> o la predeterminada, tiene
   también el selector y no guarda la elección (no escribe en el almacenamiento). */
const Q=(()=>{try{return new URLSearchParams(location.search).get('conv')}catch(_){return null}})();
const CO=ALUMNADO?(porId(Q)||porId(prefsC.get('conv',null))||(prefsC.get('cur',null)?porId(CV.predeterminada):null)
 ||porId(CV.inicial)||porId(CV.predeterminada)||LISTA[0]):(porId(Q)||porId(CV.predeterminada)||LISTA[0]);
if(MULTI){const nav=$('tabs');if(nav)nav.insertAdjacentHTML('beforebegin',`<div class="pau-convsel card"><label for="pauConv">Convocatoria</label><select id="pauConv">${LISTA.map(c=>`<option value="${esc(c.id)}"${c.id===CO.id?' selected':''}>${esc(etiqueta(c))}</option>`).join('')}</select><p class="muted">${ALUMNADO?'Cada convocatoria guarda su propio simulacro en curso y su historial.':'El examen, la impresión y el solucionario son de la convocatoria elegida; la hoja de problemas no depende de ella.'}</p></div>`);
 $('pauConv').addEventListener('change',e=>{const n=porId(e.target.value);if(!n)return;if(ALUMNADO)prefsC.set('conv',n.id);montar(n)})}
montar(CO);
})();
