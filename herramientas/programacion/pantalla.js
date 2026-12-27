/* Página del banco de programación: no guarda ni envía nada. */
(()=>{
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},PR=BP_PROGRAMAS;
let P=PR[0],A={},R=null,k=-1,reloj=0;const vis=new Set(matchMedia('(min-width:900px)').matches?BP.LENG.map(x=>x[0]):['bloques','python']);
const GR={semaforo:'Semáforo',robot:'Robot',termostato:'Termostato'};
for(const [e,n] of Object.entries(GR)){const g=el('optgroup');g.label=n;PR.filter(p=>p.e===e).forEach(p=>{const o=el('option','',p.t);o.value=p.id;g.append(o)});$('bpProg').append(g)}

/* ---- escribir el programa ---- */
const CL={cmd:'ord',set:'dat',say:'dat',rep:'ctl',while:'ctl',if:'dec'};
function bloques(){const T=new Map(BP.lineas(P,'bloques',A).filter(l=>l.id).map(l=>[l.id,l.t.trim()])),caja=el('div','bp-blo');
 const pon=(b,d)=>b.forEach(s=>{const x=el('div','bp-b '+CL[s.k]),h=el('div','bp-h',T.get(s.id));h.dataset.id=s.id;x.append(h);
  if(s.b){const y=el('div','bp-in');pon(s.b,y);x.append(y)}if(s.z){x.append(el('div','bp-h','si no'));const y=el('div','bp-in');pon(s.z,y);x.append(y)}d.append(x)});
 pon(BP.prog(P),caja);return caja}
function texto(L){const c=el('ol','bp-cod');BP.lineas(P,L,A).forEach(l=>{const i=el('li','',l.t||' ');if(l.id)i.dataset.id=l.id;c.append(i)});return c}
function escribe(){$('bpCods').replaceChildren(...BP.LENG.filter(([L])=>vis.has(L)).map(([L,n])=>{const a=el('article','bp-l');a.dataset.l=L;a.append(el('h3','',n),L==='bloques'?bloques():texto(L));
  if(L!=='bloques'){const d=el('details'),pre=el('pre','',BP.apoyo(P,L,A).join('\n'));pre.tabIndex=0;d.append(el('summary','','Ver las órdenes de apoyo'),pre);const b=el('button','btn','Copiar el programa completo');b.type='button';b.addEventListener('click',()=>copia(L,n));a.append(d,b)}return a}));marca()}
async function copia(L,n){const t=BP.completo(P,L,A);let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch{const x=el('textarea');x.value=t;document.body.append(x);x.select();try{ok=document.execCommand('copy')}catch{}x.remove()}
 $('bpCopia').textContent=ok?`Programa en ${n} copiado, con sus órdenes de apoyo.`:'No se ha podido copiar. Abre las órdenes de apoyo y selecciona el texto.'}
function tabla(){const t=$('bpTabla'),h=el('thead'),r=el('tr'),b=el('tbody');['Para…',...BP.LENG.map(x=>x[1])].forEach(x=>{const c=el('th','',x);c.scope='col';r.append(c)});h.append(r);
 BP.compara(P,A).forEach(f=>{const r=el('tr'),c=el('th','',f.t);c.scope='row';r.append(c,...f.c.map(x=>{const d=el('td');d.append(el('code','',x));return d}));b.append(r)});t.replaceChildren(h,b)}

/* ---- ejecutar ---- */
const ini=()=>({id:null,s:{luz:null,seg:0,x:0,y:0,r:0,choca:false,cal:false,temp:A.inicio??0},v:{}});
function marca(){const id=k<0?null:R.pasos[k].id;document.querySelectorAll('#bpCods [data-id]').forEach(e=>{const y=e.dataset.id===id;e.classList.toggle('on',y);if(y)e.setAttribute('aria-current','step');else e.removeAttribute('aria-current')})}
function dibuja(){const q=k<0?ini():R.pasos[k],n=R.pasos.length,fin=k===n-1,e=BP_ESCENAS[P.e](q.s,k<0?[q]:R.pasos,Math.max(k,0),A);
 $('bpScene').innerHTML=e.g;const g=$('bpScene').firstElementChild;g.setAttribute('role','img');g.setAttribute('aria-label',e.t);
 $('bpN').textContent=k<0?`${n} pasos`:`Paso ${k+1} de ${n}`;$('bpSay').textContent=k<0?'Pulsa «Paso siguiente» para empezar.':q.di+(fin?'. Fin del programa.':'');
 $('bpVars').replaceChildren(...Object.entries(q.v).map(([a,b])=>el('span','pt-chip',`${a} = ${b}`)));$('bpPrev').disabled=k<0;$('bpNext').disabled=$('bpNext2').disabled=fin;$('bpMini').textContent=k<0?'Sin empezar':`${k+1}/${n} · ${q.di}`;$('bpRun').textContent=reloj?'❚❚ Pausa':fin?'▶ Repetir':'▶ Ejecutar';marca()}
function para(){clearInterval(reloj);reloj=0;$('bpSay').setAttribute('aria-live','polite')}
function sigue(){if(k<R.pasos.length-1)k++;if(k===R.pasos.length-1)para();dibuja()}
function corre(){para();$('bpSay').setAttribute('aria-live','off');reloj=setInterval(sigue,+$('bpVel').value)}
$('bpVal').open=matchMedia('(min-width:701px)').matches;['bpNext','bpNext2'].forEach(i=>$(i).addEventListener('click',()=>{para();sigue()}));$('bpPrev').addEventListener('click',()=>{para();if(k>=0)k--;dibuja()});$('bpReset').addEventListener('click',()=>{para();k=-1;dibuja()});
$('bpRun').addEventListener('click',()=>{if(reloj){para();dibuja();return}if(k===R.pasos.length-1)k=-1;corre();sigue()});$('bpVel').addEventListener('change',()=>{if(reloj)corre()});

/* ---- elegir ---- */
function rehaz(){para();R=BP.ejecuta(P,A);A=R.ajustes;k=-1;$('bpCopia').textContent='';escribe();tabla();dibuja()}
function elige(id){P=PR.find(p=>p.id===id)||PR[0];$('bpProg').value=P.id;A=BP.ajustes(P);const d=$('bpDesc');d.replaceChildren(P.d+' ',el('b','','Se practica: '),P.i.toLowerCase()+'.');
 $('bpAj').replaceChildren(...P.p.map(([n,t,mi,ma,,u])=>{const w=el('div'),l=el('label','',t+': '),o=el('output','',A[n]+u),r=el('input');r.type='range';r.id='bpA-'+n;r.min=mi;r.max=ma;r.step=1;r.value=A[n];l.htmlFor=r.id;o.htmlFor=r.id;l.append(o);
  r.addEventListener('input',()=>{A={...A,[n]:+r.value};o.textContent=r.value+u;r.setAttribute('aria-valuetext',r.value+u);rehaz()});r.setAttribute('aria-valuetext',A[n]+u);w.append(l,r);return w}));rehaz()}
$('bpProg').addEventListener('change',()=>{elige($('bpProg').value);const u=new URL(location.href);u.searchParams.set('programa',P.id);try{history.replaceState(null,'',u)}catch{}});
$('bpLeng').replaceChildren(...BP.LENG.map(([L,n])=>{const b=el('button','btn',n);b.type='button';b.setAttribute('aria-pressed',vis.has(L));b.addEventListener('click',()=>{if(vis.has(L)){if(vis.size===1)return;vis.delete(L)}else vis.add(L);b.setAttribute('aria-pressed',vis.has(L));escribe()});return b}));
elige(new URLSearchParams(location.search).get('programa'));
})();
