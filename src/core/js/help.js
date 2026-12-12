/* ===== Ayuda didáctica: motor común (introducción · variables · explicación técnica) ===== */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const COLS={e:'#ffc27a',t:'#5eead4',p:'#6cc4ff',q:'#ff9090',w:'#7ee8b4',n:'#d0b8ff'};
const {V,KPI,THEO,H}=LAB.help;
const modal=document.createElement('div');modal.className='hmodal';modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-labelledby','hTitle');
modal.innerHTML=`<div class="hbox"><div class="hhead"><span class="hic" id="hIcon"></span><h2 id="hTitle"></h2><button class="hclose" aria-label="Cerrar ayuda">✕</button></div>
<div class="htabs" role="tablist"><button role="tab" data-t="intro">🧭 Introducción</button><button role="tab" data-t="vars">🎚️ Variables</button><button role="tab" data-t="tech">🔬 Explicación técnica</button></div><div class="hbody" id="hBody" tabindex="0"></div></div>`;
document.body.appendChild(modal);
let curKey=null,curTab='intro',lastFocus=null;

function rangeOf(id){const el=$(id);if(!el||el.tagName!=='INPUT'||!el.min)return '';const f=n=>Number(n).toLocaleString('es-ES');return 'Rango: '+f(el.min)+' – '+f(el.max)+(V[id].u&&V[id].u!=='—'?' '+V[id].u:'')}
function varCard(id){const v=V[id];if(!v)return '';const col=COLS[v.c]||COLS.n;
 return `<div class="vcard"><div class="vt"><span class="vs" style="background:${col}">${v.s}</span><b>${v.n}</b></div><p>${v.t}</p><div class="vr">${v.out?'Resultado · ':''}${(v.u&&v.u!=='—')?('Unidad: '+v.u+' · '):''}${rangeOf(id)}</div></div>`}
function render(){
 const h=H[curKey];$('hIcon').textContent=h.icon;$('hTitle').textContent=h.title;
 modal.querySelectorAll('.htabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===curTab));
 let html='';
 if(curTab==='intro')html=h.intro+(QUIZLINK(curKey));
 else if(curTab==='vars')html=h.vars.length?`<p>Toca el icono <span class="vi" style="margin:0">i</span> junto a cada control para ver esta ficha sin salir de la simulación.</p><div class="vlist">${h.vars.map(varCard).join('')}</div>`:'<p>Esta sección no tiene controles propios.</p>';
 else html=h.tech;
 $('hBody').innerHTML=html;$('hBody').scrollTop=0;
}
function QUIZLINK(k){return (k==='retos'||k==='teoria')?'':`<div class="gotest"><button class="btn primary" data-gotest="${k}">📝 Hacer el test de este laboratorio</button> <button class="btn" data-gotheory="${THEO[k]}">📖 Ver la teoría de este tema</button></div>`}
function open(key,tab){lastFocus=document.activeElement;curKey=key;curTab=tab||'intro';render();modal.classList.add('open');document.body.classList.add('hopen');modal.querySelector('.hclose').focus()}
function close(){modal.classList.remove('open');document.body.classList.remove('hopen');if(lastFocus&&lastFocus.focus)lastFocus.focus()}
modal.addEventListener('click',e=>{
 if(e.target===modal||e.target.closest('.hclose'))return close();
 const t=e.target.closest('.htabs button');if(t){curTab=t.dataset.t;return render()}
 const g=e.target.closest('[data-gotest]');if(g){close();window.__goQuiz&&window.__goQuiz(g.dataset.gotest)}
 const gt=e.target.closest('[data-gotheory]');if(gt){close();window.__goTheory&&window.__goTheory(gt.dataset.gotheory)}});

/* botón ? en cada panel */
Object.keys(H).forEach(k=>{const p=$(k);if(!p)return;const h2=p.querySelector('h2');if(!h2)return;
 const b=document.createElement('button');b.className='helpbtn';b.type='button';b.textContent='?';b.title='Ayuda: introducción, variables y explicación técnica';b.setAttribute('aria-label','Abrir ayuda de '+h2.textContent);
 b.addEventListener('click',()=>open(k));h2.appendChild(b);
 if(k!=='retos'&&k!=='teoria'){const bt=document.createElement('div');bt.className='gotest tr-actions';bt.innerHTML='<button class="btn" type="button" data-q>📝 Test y retos de este laboratorio →</button><button class="btn" type="button" data-t>📖 Teoría de este tema →</button>'+(LAB.banco&&LAB.banco.groups.some(g=>g.k===k)?'<button class="btn" type="button" data-b>📋 '+(PLAT.cfg.pau?'Problemas tipo PAU':'Problemas resueltos')+' →</button>':'');bt.querySelector('[data-q]').addEventListener('click',()=>window.__goQuiz&&window.__goQuiz(k));bt.querySelector('[data-t]').addEventListener('click',()=>window.__goTheory&&window.__goTheory(THEO[k]));const bb=bt.querySelector('[data-b]');if(bb)bb.addEventListener('click',()=>window.__goBanco&&window.__goBanco(k));p.appendChild(bt)}});

/* iconos ⓘ junto a las etiquetas */
let pop=null,popBtn=null;
function closePop(){if(pop){pop.remove();pop=null}if(popBtn){popBtn.setAttribute('aria-expanded','false');popBtn=null}}
function showPop(btn,v){closePop();pop=document.createElement('div');pop.className='pop';pop.setAttribute('role','tooltip');
 const col=COLS[v.c]||COLS.e;
 pop.innerHTML=`<b class="pt"><span class="sym" style="color:${col}">${v.s||''}</span>${v.n}</b>${v.t}${(v.u||v.range)?`<div class="pm">${(v.u&&v.u!=='—')?'Unidad: '+v.u:''}${v.range?((v.u&&v.u!=='—')?' · ':'')+v.range:''}</div>`:''}`;
 document.body.appendChild(pop);const r=btn.getBoundingClientRect(),pw=pop.offsetWidth;
 let x=r.left+scrollX-8;x=Math.max(8,Math.min(x,scrollX+document.documentElement.clientWidth-pw-8));pop.style.left=x+'px';pop.style.top=(r.bottom+scrollY+8)+'px';
 popBtn=btn;btn.setAttribute('aria-expanded','true')}
function addInfo(id){const el=$(id);if(!el)return;let lab=document.querySelector('label[for="'+id+'"]');
 if(!lab&&el.previousElementSibling&&el.previousElementSibling.tagName==='LABEL')lab=el.previousElementSibling;
 if(!lab)lab=el.closest('label');
 const b=document.createElement('button');b.type='button';b.className='vi';b.textContent='i';b.setAttribute('aria-label','¿Qué es '+V[id].n+'?');b.setAttribute('aria-expanded','false');b.dataset.vid=id;
 if(lab)lab.appendChild(b);else el.insertAdjacentElement('afterend',b)}
Object.keys(V).forEach(addInfo);
document.addEventListener('click',e=>{const b=e.target.closest('.vi[data-vid]');
 if(b){e.preventDefault();e.stopPropagation();if(popBtn===b)return closePop();const id=b.dataset.vid;showPop(b,Object.assign({range:rangeOf(id).replace(/^Rango: /,'Rango: ')},V[id]));return}
 const kc=e.target.closest('.kcard.has-help');if(kc){const l=kc.querySelector('.kh span').textContent;const key=Object.keys(KPI).find(k=>l.indexOf(k)===0);if(key){const r=kc.getBoundingClientRect();const fake=kc.querySelector('.kh span');showPop(fake,KPI[key]);return}}
 if(pop&&!e.target.closest('.pop'))closePop()},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(pop)closePop();else if(modal.classList.contains('open'))close()}});
/* tarjetas KPI (se rellenan dinámicamente) */
const kg=$('kgrid');if(kg){kg.addEventListener('mouseover',()=>{});const mark=()=>kg.querySelectorAll('.kcard').forEach(c=>c.classList.add('has-help'));mark();new MutationObserver(mark).observe(kg,{childList:true})}
window.__help={open,V,H};
})();
