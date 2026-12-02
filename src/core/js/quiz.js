/* ===== Retos y test: motor común (tests, retos de cálculo, simulacro y prueba general) ===== */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const fmt=(n,d=2)=>Number(n).toLocaleString('es-ES',{maximumFractionDigits:d});
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const BANK=LAB.quizBank;
const {LABS,NAME,GENERAL_PLAN,CH,first,evauIntro,evauHint,tolNote,evauTag}=LAB.quiz({fmt,pick});

/* ---------- Estado ---------- */
let sel=first,run=null,solved={};
let best=PLAT.store.get('best',{});
const saveBest=()=>PLAT.store.set('best',best);

function buildRun(k){
 let src;
 if(k==='general'){src=[];Object.keys(GENERAL_PLAN).forEach(l=>src.push(...shuffle(BANK[l]).slice(0,GENERAL_PLAN[l]).map(q=>Object.assign({lab:l},q))))}
 else src=BANK[k].map(q=>Object.assign({lab:k},q));
 return {k,qs:shuffle(src).map(q=>({q:q.q,e:q.e,lab:q.lab,o:shuffle(q.a.map((t,i)=>({t,ok:i===q.c})))})),i:0,score:0,fails:[],done:false,t0:Date.now()}
}

/* ---------- Render ---------- */
function root(){return $('retosApp')}
function render(){
 const app=root();if(!app)return;
 const sels=LABS.map(l=>{const b=best[l.k];return `<button data-lab="${l.k}" class="${l.k===sel?'active':''}">${l.ic} ${l.n}<span class="bs">${b!=null?'Mejor: '+fmt(b,1)+'/10':(BANK[l.k]||l.k==='general'?'sin hacer':(evauTag||'2 opciones'))}</span></button>`}).join('');
 let body='';
 const n=sel==='general'?Object.values(GENERAL_PLAN).reduce((a,b)=>a+b,0):(BANK[sel]?BANK[sel].length:0);
 if(run&&run.k===sel)body=renderRun();
 else if(sel==='evau')body=`<div class="card"><h3>${NAME[sel]}</h3>${evauIntro}</div>`;
 else body=`<div class="card"><h3>${NAME[sel]}</h3>
  <p>${sel==='general'?'Prueba final que mezcla preguntas de todos los laboratorios y de teoría. Cada intento es distinto.':'Test de autoevaluación del laboratorio. El orden de las preguntas y de las respuestas cambia en cada intento.'}</p>
  <p class="muted"><b>${n}</b> preguntas · recibes la explicación tras cada respuesta${best[sel]!=null?' · mejor nota: <b>'+fmt(best[sel],1)+' / 10</b>':''}</p>
  <button class="btn primary" id="startQ">▶ Empezar el test</button></div>`;
 /* gancho opcional del laboratorio (p. ej. la opción a del simulacro de neumática) */
 const extra=sel==='evau'&&LAB.quizExtra&&!(run&&run.k===sel);
 if(extra)body+='<div id="quizExtra"></div>';
 if(sel!=='general'&&CH[sel])body+=renderChallenges();
 const tests=LABS.filter(l=>BANK[l.k]||l.k==='general'),ch={series:['Mejor nota (sobre 10)'],max:10,rows:tests.map(l=>({label:l.n,values:[best[l.k]!=null?best[l.k]:null],text:[best[l.k]!=null?fmt(best[l.k],1):'']}))};
 const chart=`<div class="rough-only rchart" data-chart="${JSON.stringify(ch).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}"><h3>✏️ Tus mejores notas</h3></div>`;
 app.innerHTML=`<div class="labsel" id="labSel">${sels}</div>${chart}${body}`;
 if(extra)LAB.quizExtra.mount(document.getElementById('quizExtra'));
}
function renderRun(){
 const r=run;
 if(r.done){
  const nota=r.score/r.qs.length*10;const msg=nota>=9?'🏅 ¡Excelente!':nota>=7?'👏 ¡Muy bien!':nota>=5?'👍 Aprobado. Repasa los fallos.':'📖 Necesitas repasar. Usa la ayuda (?) de cada simulación.';
  const mins=Math.max(1,Math.round((Date.now()-r.t0)/60000));
  return `<div class="card" style="text-align:center"><h3>Resultado · ${NAME[r.k]}</h3><div class="score">${fmt(nota,1)}<small style="font-size:20px"> / 10</small></div>
  <p>${r.score} aciertos de ${r.qs.length} · ${mins} min</p><p>${msg}</p>
  <button class="btn primary" id="startQ">↻ Repetir con otro orden</button></div>`+
  (r.fails.length?`<div class="card" style="margin-top:12px"><h3>Para repasar (${r.fails.length})</h3>${r.fails.map(f=>`<div class="rev"><b>${f.q}</b>✔ Correcta: ${f.ok}<br><span class="muted">${f.e}</span>${r.k==='general'?`<br><span class="trophy">Laboratorio: ${NAME[f.lab]}</span>`:''}</div>`).join('')}</div>`:'<div class="card good" style="margin-top:12px">¡Sin ningún fallo!</div>');
 }
 const q=r.qs[r.i];
 return `<div class="card"><div class="qhead"><span>${NAME[r.k]}</span><span>Pregunta ${r.i+1} de ${r.qs.length}</span></div><div class="qbar"><i style="width:${r.i/r.qs.length*100}%"></i></div>
 <div class="qq">${q.q}</div><div id="opts">${q.o.map((o,j)=>`<button class="qopt" data-o="${j}">${o.t}</button>`).join('')}</div><div id="qfb"></div></div>`;
}
function renderChallenges(){
 const list=CH[sel];if(!list)return '';
 const items=list.map((g,i)=>{const key=sel+i;if(!solved[key]||!solved[key].c)solved[key]=Object.assign(solved[key]||{},{c:g()});const c=solved[key].c;
  return `<div class="chal ${solved[key].ok?'done':''}" data-i="${i}"><div class="ch"><b>${c.title||('Reto '+(i+1))}</b><button class="btn" data-new="${i}" style="padding:5px 10px">🎲 Nuevo</button></div>
  <p style="margin:6px 0">${c.t}</p><div class="fields">${c.f.map((f,j)=>`<div><label style="margin:0 0 3px" for="ch-${sel}-${i}-${j}">${f.l}${f.u?' ('+f.u+')':''}${f.p?' · '+fmt(f.p)+' p':''}</label><input type="text" inputmode="decimal" id="ch-${sel}-${i}-${j}" data-f="${j}" placeholder="Tu resultado" autocomplete="off"></div>`).join('')}</div>
  <button class="btn primary" data-chk="${i}">Comprobar</button><div class="sol" id="sol${i}"></div></div>`}).join('');
 const nOk=list.filter((_,i)=>solved[sel+i]&&solved[sel+i].ok).length;
 return `<div class="card" style="margin-top:14px"><h3>${sel==='evau'?'Ejercicios':'Retos de cálculo · '+NAME[sel]}</h3><p class="muted">${sel==='evau'?evauHint:list.length+' retos con datos aleatorios. '}${tolNote}${sel==='evau'?'':'Superados: <b id="nOk">'+nOk+'</b> / '+list.length}</p>${items}</div>`;
}
const num=s=>parseFloat(String(s).replace(/\s/g,'').replace(',','.'));
function checkChallenge(i){
 const key=sel+i,c=solved[key].c,box=document.querySelector('.chal[data-i="'+i+'"]');
 const ins=[...box.querySelectorAll('input')],vals=ins.map(x=>num(x.value));let all=true,pts=0,chained=false;
 const hit=(v,a,tl,ex)=>isFinite(v)&&Math.abs(v-a)<=(ex?1e-9:Math.max(Math.abs(a)*.01,.011,tl||0));
 const res=c.f.map((f,j)=>{let ok=hit(vals[j],f.a,f.tol,f.ex);if(!ok&&f.alt&&hit(vals[j],f.alt(vals),f.tol,f.ex)){ok=true;chained=true}if(!ok)all=false;else pts+=f.p||0;ins[j].style.borderColor=ok?'var(--green)':'var(--red)';return ok});
 solved[key].ok=all;box.classList.toggle('done',all);
 const score=c.pts?` <b>Puntuación: ${fmt(pts)} / ${fmt(c.f.reduce((a,f)=>a+(f.p||0),0))}</b>${chained?' (con resultado encadenado)':''}.`:'';
 $('sol'+i).innerHTML=(all?'<span class="good">✔ ¡Correcto!</span>':'<span class="bad">✘ Revisa: '+res.map((o,j)=>o?'':c.f[j].l).filter(Boolean).join(', ')+'</span>')+score+'<br><span class="muted">Solución:</span><br>'+c.s+(all?'':'<br><span class="muted">Resultados: '+c.f.map(f=>fmt(f.a)+(f.u?' '+f.u:'')).join(' · ')+'</span>');
 const n=CH[sel].filter((_,k)=>solved[sel+k]&&solved[sel+k].ok).length;const el=$('nOk');if(el)el.textContent=n;
}

/* ---------- Eventos ---------- */
document.addEventListener('click',e=>{
 const app=root();if(!app||!app.contains(e.target))return;
 const lb=e.target.closest('[data-lab]');if(lb){sel=lb.dataset.lab;run=null;return render()}
 if(e.target.closest('#startQ')){run=buildRun(sel);return render()}
 const o=e.target.closest('.qopt');
 if(o&&run&&!run.done){const q=run.qs[run.i],j=+o.dataset.o,okIdx=q.o.findIndex(x=>x.ok);
  document.querySelectorAll('.qopt').forEach((b,k)=>{b.disabled=true;if(k===okIdx)b.classList.add('correct')});
  if(j===okIdx)run.score++;else{o.classList.add('wrong');run.fails.push({q:q.q,ok:q.o[okIdx].t,e:q.e,lab:q.lab})}
  const last=run.i===run.qs.length-1;
  $('qfb').innerHTML=`<div class="qfb"><b class="${j===okIdx?'good':'bad'}">${j===okIdx?'¡Correcto!':'No exactamente.'}</b> ${q.e}</div><button class="btn primary" id="nextQ">${last?'Ver resultado':'Siguiente →'}</button>`;
  $('nextQ').focus();return}
 if(e.target.closest('#nextQ')){if(run.i===run.qs.length-1){run.done=true;const nota=run.score/run.qs.length*10;if(best[run.k]==null||nota>best[run.k]){best[run.k]=nota;saveBest()}if(run.k==='general'&&window.PLAT_LMS)PLAT_LMS.score(nota*10)}else run.i++;return render()}
 const nw=e.target.closest('[data-new]');if(nw){const i=+nw.dataset.new;solved[sel+i]={c:CH[sel][i]()};return render()}
 const ck=e.target.closest('[data-chk]');if(ck)return checkChallenge(+ck.dataset.chk)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches&&e.target.matches('.chal input')){const b=e.target.closest('.chal').querySelector('[data-chk]');b&&b.click()}});

window.__goQuiz=k=>{if(k&&(BANK[k]||k==='general'||k==='evau'))sel=k;run=null;render();const b=document.querySelector('nav button[data-tab="retos"]');if(b)b.click();scrollTo({top:0,behavior:'smooth'})};
window.__quiz={BANK,CH,buildRun,GENERAL_PLAN,get solved(){return solved}};
render();
})();
