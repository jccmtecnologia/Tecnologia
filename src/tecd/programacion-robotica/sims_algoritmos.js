/* ===== Simulación 1 · Algoritmos y diagramas ===== */
/* Clasificador con comprobación: filas = [texto, clave, explicación] */
function clasificador({caja,out,btn,res,filas,ops,pre}){
 $(caja).innerHTML=filas.map((c,i)=>`<div class="clrow"><label for="${pre}${i}">${c[0]}</label><select id="${pre}${i}"><option value="">Elige…</option>${ops.map(o=>`<option value="${o[0]}">${esc(o[1])}</option>`).join('')}</select><small id="${pre}${i}R" aria-live="polite"></small></div>`).join('');
 const nom=Object.fromEntries(ops),limpia=()=>{filas.forEach((_,i)=>{$(pre+i+'R').textContent=''});$(out).textContent=''};
 $(btn).addEventListener('click',()=>{const r=filas.map((_,i)=>$(pre+i).value),n=PRB.aciertos(filas,r);
  filas.forEach((c,i)=>{$(pre+i+'R').innerHTML=!r[i]?'Sin responder.':r[i]===c[1]?`<span class="edok">✔ Correcto.</span> ${esc(c[2])}`:`<span class="edko">✘ Es: ${esc(nom[c[1]])}.</span> ${esc(c[2])}`});
  $(out).innerHTML=`<span class="pill ${n===filas.length?'ok':'ko'}">${n} de ${filas.length}</span> ${n===filas.length?'Todas correctas.':'Lee las explicaciones y corrige las que faltan.'}`});
 $(res).addEventListener('click',()=>{filas.forEach((_,i)=>{$(pre+i).value=''});limpia()});
 filas.forEach((_,i)=>$(pre+i).addEventListener('change',limpia))}
/* código con líneas numeradas; on = número de línea resaltada (desde 1) */
const lineas=(l,on)=>l.map((s,i)=>`<span class="ln${on===i+1?' on':''}"><span class="no">${i+1}</span>${esc(s)||' '}</span>`).join('');
const mayus=s=>s[0].toUpperCase()+s.slice(1);
(function(){
let o;const A=()=>PRB.ORD[rv('orK')];
function pinta(mal,foco){const p=A().p;$('orBox').innerHTML=o.map((i,k)=>`<li${mal===k?' class="mal"':''}><span>${p[i][0]}</span><button class="btn" type="button" data-k="${k}" data-d="-1"${k?'':' disabled'} aria-label="Subir: ${p[i][0]}">▲</button><button class="btn" type="button" data-k="${k}" data-d="1"${k<o.length-1?'':' disabled'} aria-label="Bajar: ${p[i][0]}">▼</button></li>`).join('');
 if(foco){const b=$('orBox').querySelector(`[data-k="${foco[0]}"][data-d="${foco[1]}"]`),c=b&&b.disabled?$('orBox').querySelector(`[data-k="${foco[0]}"][data-d="${-foco[1]}"]`):b;if(c)c.focus({preventScroll:true})}}
function nuevo(){o=[...A().ini];$('orEn').textContent=A().t;$('orOut').textContent='';pinta()}
$('orBox').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=+b.dataset.k,d=+b.dataset.d,j=k+d;if(j<0||j>=o.length)return;[o[k],o[j]]=[o[j],o[k]];$('orOut').textContent='';pinta(null,[j,d])});
$('orChk').addEventListener('click',()=>{const r=PRB.ordena(rv('orK'),o);pinta(r.ok?null:r.i);$('orOut').innerHTML=r.ok?'<span class="pill ok">Funciona</span> '+(rv('orK')?'Hay otros órdenes que también valen: por ejemplo, apagar las luces antes o después de bajar las persianas.':'Aquí cada paso necesita el anterior: solo hay un orden posible.'):`<span class="pill ko">Se para en el paso ${r.i+1}</span> «${A().p[o[r.i]][0]}»: ${r.m}.`});
$('orRes').addEventListener('click',nuevo);$('orK').addEventListener('change',nuevo);nuevo();
/* ---------- diagramas con huecos ---------- */
const I=[0,1,2],D=()=>PRB.HUE[rv('huK')],g=()=>I.map(i=>rv('hu'+i));
function dibuja(){$('huFig').innerHTML=FIG.diagrama(rv('huK'),g());$('huOut').textContent='';$('huTab').innerHTML=''}
function pon(){const d=D();$('huEn').innerHTML=`<span class="niv n${d.niv}">${d.niv===1?'Base · 1.º':'Ampliación · 3.º'}</span> ${d.t}`;I.forEach(i=>{$('hu'+i).innerHTML=d.g[i].map((q,j)=>`<option value="${j}">${esc(q[0])}</option>`).join('');$('hu'+i).value=d.ini[i]});dibuja()}
$('huK').addEventListener('change',pon);$('huRes').addEventListener('click',pon);I.forEach(i=>$('hu'+i).addEventListener('change',dibuja));
$('huChk').addEventListener('click',()=>{const d=D(),l=PRB.prueba(rv('huK'),g()),n=l.filter(x=>x.ok).length;
 $('huTab').innerHTML=`<table><thead><tr>${d.cab.map(c=>`<th>${c}</th>`).join('')}<th>Debe quedar</th><th>Resultado</th></tr></thead><tbody>${l.map(x=>`<tr>${d.ver(x.c).map(c=>`<td>${c}</td>`).join('')}<td>${d.dice(x.b)}</td><td class="${x.ok?'ok':'ko'} t2">${x.ok?'✔':'✘'} ${d.dice(x.s)}</td></tr>`).join('')}</tbody></table>`;
 $('huOut').innerHTML=`<span class="pill ${n===l.length?'ok':'ko'}">${n} de ${l.length}</span> ${n===l.length?'El diagrama funciona en todos los casos.':n?'Funciona a veces, y eso no basta. Sigue con el dedo un caso con ✘.':'No acierta ningún caso. Empieza por el hueco A.'}`});
pon();
})();
