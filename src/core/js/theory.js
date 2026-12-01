/* ===== Motor del recorrido teórico (común a todos los laboratorios) ===== */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const eq=s=>`<div class="eqb">${s}</div>`,tip=s=>`<div class="tip">💡 ${s}</div>`,warn=s=>`<div class="warn">⚠ ${s}</div>`,ev=s=>`<div class="evaubox">📝 <b>Ojo en la EvAU:</b> ${s}</div>`;
const tbl=(h,rows)=>`<table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const fig=(svg,cap)=>`<figure>${svg}<figcaption>${cap}</figcaption></figure>`;
const det=(t,b)=>`<details><summary>${t}</summary>${b}</details>`;
const {GRP,SABERES,SEC}=LAB.theory({eq,tip,warn,ev,tbl,fig,det});
let cur='inicio',done={},sab={};
done=PLAT.store.get('theory',{});sab=PLAT.store.get('saberes',{});
const save=()=>{PLAT.store.set('theory',done);PLAT.store.set('saberes',sab)};
const idxOf=id=>SEC.findIndex(s=>s.id===id);
function mapa(){
 const rows=SABERES.map((s,i)=>`<tr><td>${s[4]==='t'?'📘 Teoría':'🧮 Práctica'}</td><td>${s[0]}</td><td><button class="btn" data-sec="${s[1]}">Estudiar</button><button class="btn" data-lab="${s[2]}">Laboratorio</button><button class="btn" data-quiz="${s[3]}">Test</button></td><td><input type="checkbox" data-sab="${i}" ${sab[i]?'checked':''} aria-label="Dominado"></td></tr>`).join('');
 const n=SABERES.filter((_,i)=>sab[i]).length;
 return `<table class="sab"><thead><tr><th>Tipo</th><th>Saber básico</th><th>Ir a…</th><th>Lo domino</th></tr></thead><tbody>${rows}</tbody></table><p class="muted" id="sabN">Dominados: <b>${n}</b> de ${SABERES.length}</p>`;
}
function render(){
 const app=$('teoriaApp');if(!app)return;
 const i=idxOf(cur),s=SEC[i];
 let idx='',lastG=-1;
 SEC.forEach((x,k)=>{if(x.g!==lastG){idx+=`<div class="tg">${GRP[x.g]}</div>`;lastG=x.g}idx+=`<button data-go="${x.id}" class="${x.id===cur?'active':''} ${done[x.id]?'done':''}"><span class="n">${done[x.id]?'✓':k}</span>${x.t}</button>`});
 const nd=SEC.filter(x=>done[x.id]).length;
 const badges=(s.k?`<span class="badge saber">Saber ${LAB.meta.block} · ${s.k}</span>`:'')+(s.ext?'<span class="badge ext">Ampliación</span>':'');
 let body=s.html().replace('<!--MAPA-->',mapa());
 const act=s.go?`<div class="tr-actions"><button class="btn primary" data-lab="${s.go.tab}">🎮 ${s.go.l}</button>${s.go.quiz?`<button class="btn" data-quiz="${s.go.quiz}">📝 ${s.go.quiz==='evau'?'Simulacro EvAU':'Test de este tema'}</button>`:''}</div>`:'';
 app.innerHTML=`<div class="tr"><nav class="tr-idx" aria-label="Índice del recorrido"><div class="tr-prog"><i style="width:${nd/SEC.length*100}%"></i></div><div class="tr-prog-l">${nd} de ${SEC.length} apartados estudiados</div>${idx}</nav>
 <div class="tr-main card"><div class="tr-head"><h3>${i?i+'. ':''}${s.t}</h3></div><div>${badges}</div><div class="tr-body">${body}</div>${act}
 <div class="tr-foot"><button class="btn" data-go="${i>0?SEC[i-1].id:''}" ${i===0?'disabled':''}>← Anterior</button><label class="chk"><input type="checkbox" data-done="${s.id}" ${done[s.id]?'checked':''}> Marcar como estudiado</label><button class="btn primary" data-go="${i<SEC.length-1?SEC[i+1].id:''}" ${i===SEC.length-1?'disabled':''}>Siguiente →</button></div></div></div>`;
}
function show(id,noScroll){if(idxOf(id)<0)return;cur=id;render();if(!noScroll){const p=$('teoria');if(p){const r=p.getBoundingClientRect();scrollTo({top:Math.max(0,scrollY+r.top-70),behavior:'smooth'})}}}
document.addEventListener('click',e=>{
 const app=$('teoriaApp');if(!app||!app.contains(e.target))return;
 const g=e.target.closest('[data-go]');if(g&&g.dataset.go)return show(g.dataset.go);
 const sc=e.target.closest('[data-sec]');if(sc)return show(sc.dataset.sec);
 const lb=e.target.closest('[data-lab]');if(lb){const b=document.querySelector('nav button[data-tab="'+lb.dataset.lab+'"]');if(b){b.click();scrollTo({top:0,behavior:'smooth'})}return}
 const q=e.target.closest('[data-quiz]');if(q)return window.__goQuiz&&window.__goQuiz(q.dataset.quiz)});
document.addEventListener('change',e=>{
 const app=$('teoriaApp');if(!app||!app.contains(e.target))return;
 const d=e.target.closest('[data-done]');if(d){done[d.dataset.done]=d.checked;save();const keep=scrollY;render();scrollTo(0,keep);return}
 const s=e.target.closest('[data-sab]');if(s){sab[s.dataset.sab]=s.checked;save();const n=SABERES.filter((_,i)=>sab[i]).length;$('sabN').innerHTML='Dominados: <b>'+n+'</b> de '+SABERES.length}});
window.__goTheory=id=>{show(id||'inicio',true);const b=document.querySelector('nav button[data-tab="teoria"]');if(b)b.click();scrollTo({top:0,behavior:'smooth'})};
window.__theory={SEC,SABERES,GRP};
render();
})();
