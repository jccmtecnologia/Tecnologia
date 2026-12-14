/* ===== Utilidades comunes del laboratorio digital: simbología, interruptores y tablas de verdad ===== */
const DL=(function(){
const VS=['A','B','C','D'],subs=[];
let sty='asa';try{sty=PLAT.store.get('sym','asa')}catch(e){}
FIG.setStyle(sty);
function paint(){document.querySelectorAll('.symseg').forEach(g=>g.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.v===sty)))}
function setStyle(s){sty=s==='din'?'din':'asa';FIG.setStyle(sty);try{PLAT.store.set('sym',sty)}catch(e){}paint();subs.forEach(f=>f())}
document.querySelectorAll('.symseg').forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('button');if(b)setStyle(b.dataset.v)}));paint();
/* interruptores de entrada: names, valores (objeto), al cambiar → fn */
function bits(el,names,vals,fn){el.innerHTML=names.map(n=>`<button type="button" class="bitbtn${vals[n]?' on':''}" data-b="${n}" aria-pressed="${!!vals[n]}">${n}<b>${vals[n]?1:0}</b></button>`).join('');
 el.onclick=e=>{const b=e.target.closest('[data-b]');if(!b)return;vals[b.dataset.b]=vals[b.dataset.b]?0:1;fn&&fn()}}
/* tabla de verdad: vs, columnas [{n, v:[...], cls}], o: {hl: fila resaltada, click: nombre de la columna editable, bad: Set de filas mal} */
function tt(vs,cols,o={}){const N=1<<vs.length,show=v=>v==='x'||v===2?'X':v===''||v==null?'·':String(v);
 let h=`<table class="ttab"><thead><tr><th class="m">m</th>${vs.map(v=>`<th>${v}</th>`).join('')}${cols.map(c=>`<th class="out">${c.n}</th>`).join('')}</tr></thead><tbody>`;
 for(let k=0;k<N;k++){const env=LG.envOf(vs,k);h+=`<tr class="${o.hl===k?'hl':''}${o.bad&&o.bad.has(k)?' bad':''}"><td class="m">${k}</td>${vs.map(v=>`<td>${env[v]}</td>`).join('')}${cols.map(c=>{const v=c.v[k];return `<td class="out${c.n===o.click?' ed':''}${v===1?' one':''}"${c.n===o.click?` data-r="${k}" tabindex="0" role="button" aria-label="Fila ${k}: ${show(v)}"`:''}>${show(v)}</td>`}).join('')}</tr>`}
 return h+'</tbody></table>'}
const ints=s=>{const a=String(s||'').replace(/[Σm()d]/gi,' ').split(/[\s,;]+/).filter(Boolean);if(a.some(x=>!/^\d+$/.test(x)))return null;return [...new Set(a.map(Number))].sort((x,y)=>x-y)};
const html=n=>LG.fmt(n,true);
return {VS,bits,tt,ints,html,onStyle:f=>subs.push(f),setStyle,style:()=>sty};
})();
