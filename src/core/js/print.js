/* ===== Exportar / imprimir la teoría (versión extendida y resumida) · motor común ===== */
(function(){
'use strict';
const T=window.__theory;if(!T)return;
const SEC=T.SEC,SABERES=T.SABERES,GRP=T.GRP;
const eq=s=>`<div class="eqb">${s}</div>`,tip=s=>`<div class="tip">💡 ${s}</div>`,warn=s=>`<div class="warn">⚠ ${s}</div>`,ev=s=>`<div class="evaubox">📝 <b>Ojo en la PAU:</b> ${s}</div>`;
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));

/* Resúmenes (versión resumida): lo imprescindible de cada apartado */
let PR;
function tbl2(h,rows){return `<table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`}
function FIGS(k){const cap=PR.figCaps[k];return `<figure>${FIG[k]()}<figcaption>${cap}</figcaption></figure>`}

PR=LAB.print({eq,tip,warn,ev,tbl2,FIGS});const RES=PR.RES;
let sab=PLAT.store.get('saberes',{});
const staticMap=()=>`<table class="sab"><thead><tr><th>Tipo</th><th>${PR.mapHead}</th><th>Estudiado</th></tr></thead><tbody>${SABERES.map((s,i)=>`<tr><td>${s[4]==='t'?'Teoría':'Práctica'}</td><td>${s[0]}</td><td>${sab[i]?'☑':'☐'}</td></tr>`).join('')}</tbody></table>`;

/* Ids de SVG únicos para que los marcadores no dependan de la copia oculta de la pantalla */
function uniq(html,suf){const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);let o=html;new Set(ids).forEach(id=>{o=o.split(`id="${id}"`).join(`id="${id}${suf}"`).split(`url(#${id})`).join(`url(#${id}${suf})`).split(`href="#${id}"`).join(`href="#${id}${suf}"`)});return o}
const body=s=>s.html().replace('<!--MAPA-->',staticMap()).replace(/<details(?![^>]*\bopen)/g,'<details open');
const badges=s=>(s.k?`<span class="badge">Saber ${LAB.meta.block} · ${s.k}</span>`:'')+(s.ext?'<span class="badge ext">Ampliación</span>':'');

const cover=mode=>PR.cover(mode);

function toc(){let h='<h3>Índice</h3><ul class="pr-toc" style="padding:0">',g=-1;SEC.forEach((s,i)=>{if(s.g!==g){h+=`<li class="g">${GRP[s.g]}</li>`;g=s.g}h+=`<li><span class="n">${i}</span><span>${s.t}${s.ext?' <span class="badge ext">Ampliación</span>':''}</span></li>`});return h+'</ul>'}

function build(mode){
 let h=cover(mode);
 if(mode==='ext'){
  h+=`<div class="pr-toc"><h2>Cómo usar estos apuntes</h2><p>Cada apartado explica las fórmulas generales antes de sus simplificaciones, indica las unidades y marca los errores típicos${PLAT.cfg.pau?' de la PAU':''}. Los problemas resueltos están desplegados: intenta resolverlos antes de leer la solución.</p>${tip('Método para cualquier problema: <b>esquema → datos con unidades → fórmula → despeje → sustitución → resultado con unidad → comprobación</b>.')}${toc()}</div>`;
  SEC.forEach((s,i)=>{h+=`<section class="pr-sec"><h2>${i?i+'. ':''}${s.t}</h2><div class="pr-badges">${badges(s)}</div>${body(s)}</section>`});
 }else{
  const ini=SEC[0].html().replace('<!--MAPA-->','');
  const m=ini.match(/<div class="evaubox">[\s\S]*?<\/div>/);
  h+=`<section class="pr-sec nb" style="break-before:auto;margin-top:0">${PR.resIntro}${m?m[0]:''}<h3>Mapa de saberes básicos</h3>${staticMap()}</section>`;
  SEC.forEach((s,i)=>{
   if(PR.resSkip.includes(s.id)||!RES[s.id])return;
   h+=`<section class="pr-sec nb keep"><h3>${i}. ${s.t}</h3><div class="pr-badges">${badges(s)}</div>${RES[s.id]()}</section>`;
  });
  const f=SEC.find(s=>s.id===PR.formulario);
  if(f)h+=`<section class="pr-sec"><h2>${PR.formularioTitle}</h2>${f.html()}</section>`;
 }
 h+=`<div class="pr-end">${PR.end}</div>`;
 return uniq(h,'-pr');
}

let root=null,cab=null;
/* La hoja común dice «Castilla-La Mancha»: «· PAU» se añade solo si la asignatura tiene PAU */
function cabecera(){if(!PLAT.cfg.pau)return;cab=document.createElement('style');cab.textContent='@page{@top-right{content:"Castilla-La Mancha · PAU"}}@page :first{@top-right{content:none}}';document.head.appendChild(cab)}
/* El PDF tiene su propio diseño: mientras se imprime se usa el tema base (Cristal, paleta actual) y luego se recupera el elegido. */
let skin=null;const K=window.PLATSKIN;
function prepare(mode){clean();if(K){skin=[K.style,K.palette];K.apply('glass','actual')}root=document.createElement('div');root.id='prRoot';root.innerHTML=build(mode);cabecera();document.body.appendChild(root);document.body.classList.add('pr-printing')}
function clean(){if(root){root.remove();root=null}if(cab){cab.remove();cab=null}document.body.classList.remove('pr-printing');if(K&&skin){K.apply(skin[0],skin[1]);skin=null}}
window.__printTheory=function(mode){prepare(mode||'ext');return new Promise(r=>setTimeout(()=>{window.print();r()},200))};
window.__printBuild=build;window.__printPrepare=prepare;window.__printClean=clean;
window.addEventListener('afterprint',clean);
window.addEventListener('beforeprint',()=>{if(root||document.getElementById('prRoot'))return;const p=document.getElementById('teoria');if(p&&p.classList.contains('active')){const s=document.getElementById('prMode');prepare(s?s.value:'ext')}});

const app=document.getElementById('teoriaApp');
if(app&&!document.getElementById('prBar')){
 const bar=document.createElement('div');bar.className='pr-bar';bar.id='prBar';
 bar.innerHTML='<b>🖨️ Imprimir / PDF</b><select id="prMode" aria-label="Versión"><option value="ext">Versión extendida (apuntes completos)</option><option value="res">Versión resumida (hoja de repaso)</option></select><button class="btn primary" id="prBtn">Imprimir / Guardar PDF</button><span class="muted">En el diálogo de impresión elige «Guardar como PDF» y tamaño A4.</span>';
 app.parentNode.insertBefore(bar,app);
 document.getElementById('prBtn').addEventListener('click',()=>window.__printTheory(document.getElementById('prMode').value));
}
})();
