/* ===== Simulación 2 · Dibujar con bloques ===== */
(function(){
const PR=PRB.DIB.map(()=>[]);let P=PR[0],sel='m',r=null,k=0,reloj=null;const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
const M=()=>PRB.DIB[rv('toM')];
/* ruta de bloque «m.0.a.1» o de lista «m.0.a» → {l: lista, i: posición} (i = −1 si la ruta es una lista) */
function busca(p){const t=p.split('.');let l=P;for(let j=1;j<t.length;j+=2){const b=l[+t[j]];if(!b)return null;if(j===t.length-1)return {l,i:+t[j],b,pre:t.slice(0,j).join('.')};l=b[t[j+1]]}return {l,i:-1,pre:p}}
const dis=b=>b.d?b.d+' cm':'lado',txt=b=>({av:()=>'⬆ avanza '+dis(b),sa:()=>'⤴ salta '+dis(b),de:()=>`↻ gira ${b.g}° a la derecha`,iz:()=>`↺ gira ${b.g}° a la izquierda`,mas:()=>'➕ lado = lado + 10',re:()=>`🔁 repite ${b.n} veces`})[b.t]();
function lista(l,pre){const on=r&&r.tr[k].id;if(!l.length)return `<button type="button" class="b hu" data-p="${pre}" aria-pressed="${sel===pre}">＋ ${pre==='m'?'el programa está vacío: toca un bloque':'dentro: vacío'}</button>`;
 return l.map((b,i)=>{const p=pre+'.'+i;return `<button type="button" class="b${b.a?' ct':''}${on===p?' on':''}" data-p="${p}" aria-pressed="${sel===p}">${txt(b)}</button>`+(b.a?`<div class="hijos">${lista(b.a,p+'.a')}</div>`:'')}).join('')}
function dibuja(){const foco=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#toProg'),v=r||PRB.tortuga([]),n=PRB.cuenta(P),e=v.tr[r?k:0];
 $('toProg').innerHTML=lista(P,'m');if(foco){const s=$('toProg').querySelector('[aria-pressed=true]');if(s)s.focus({preventScroll:true})}
 $('toFig').innerHTML=FIG.lienzo(M().sol,v,r?k:0);const C=PRB.python(P),q=r&&e.id?C.findIndex(c=>c[1]===e.id):-1;$('toCod').innerHTML=lineas(C.map(c=>c[0]),q+1);
 kcards('toKp',[['Bloques usados',n+' de '+M().max,n>M().max?'te has pasado: ¿qué se repite?':'cada bloque cuenta una vez'],['Pasos dados',r?k:0,'órdenes que ha cumplido'],['Hacia dónde mira',nf(e.h,0)+'°','0° es a la derecha; crece al girar a la derecha'],['Variable lado',e.lado+' cm','empieza siempre en 10']]);
 $('toStep').disabled=!!(r&&k>=r.tr.length-1);['toUp','toDn','toDel'].forEach(b=>{const q=busca(sel);$(b).disabled=!q||q.i<0})}
function para(){if(reloj){clearInterval(reloj);reloj=null}}
function nuevo(){para();r=null;k=0;$('toTxt').textContent='';dibuja()}
const listo=()=>{if(!r){r=PRB.tortuga(P);k=0}};
function paso(){listo();if(k<r.tr.length-1)k++;dibuja();if(k>=r.tr.length-1){para();$('toTxt').textContent=r.largo?'Programa demasiado largo: se ha parado.':P.length?'Programa terminado. Pulsa «Comprobar».':'No hay bloques que ejecutar.'}else $('toTxt').textContent='Paso '+k+'.'}
function mete(t){const b={t};if(t==='av'||t==='sa')b.d=rv('toD');if(t==='de'||t==='iz')b.g=rv('toG');if(t==='re'){b.n=rv('toN');b.a=[]}
 const q=busca(sel)||busca('m');if(b.a&&(sel.match(/a/g)||[]).length>=3){$('toTxt').innerHTML='<span class="pill ko">Demasiados niveles</span> Con tres repeticiones, una dentro de otra, es suficiente.';return}
 const i=q.i<0?q.l.length:q.i+1;q.l.splice(i,0,b);sel=q.pre+'.'+i+(b.a?'.a':'');nuevo()}
$('toPal').addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(b)mete(b.dataset.b)});
$('toProg').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;sel=b.dataset.p;const q=busca(sel);if(q&&q.b){if(q.b.n)$('toN').value=q.b.n;if(q.b.g)$('toG').value=q.b.g;if(q.b.d!=null)$('toD').value=q.b.d}dibuja()});
[['toD','d'],['toG','g'],['toN','n']].forEach(([id,c])=>$(id).addEventListener('change',()=>{const q=busca(sel);if(q&&q.b&&q.b[c]!=null){q.b[c]=rv(id);nuevo()}}));
const mueve=s=>()=>{const q=busca(sel);if(!q||q.i<0||q.i+s<0||q.i+s>=q.l.length)return;[q.l[q.i],q.l[q.i+s]]=[q.l[q.i+s],q.l[q.i]];sel=q.pre+'.'+(q.i+s);nuevo()};
$('toUp').addEventListener('click',mueve(-1));$('toDn').addEventListener('click',mueve(1));
$('toDel').addEventListener('click',()=>{const q=busca(sel);if(!q||q.i<0)return;q.l.splice(q.i,1);sel=q.l.length?q.pre+'.'+Math.max(0,q.i-1):q.pre;nuevo()});
$('toCl').addEventListener('click',()=>{P.length=0;sel='m';nuevo()});
$('toM').innerHTML=PRB.DIB.map((d,i)=>`<option value="${i}">${i+1} · ${d.n}${d.niv===3?' (3.º)':''}</option>`).join('');
function mision(){P=PR[rv('toM')];sel=P.length?'m.'+(P.length-1):'m';$('toEn').innerHTML=`<span class="niv n${M().niv}">${M().niv===1?'Base · 1.º':'Ampliación · 3.º'}</span> ${M().t} Como máximo, <b>${M().max} bloques</b>.`;nuevo()}
$('toM').addEventListener('change',mision);
$('toStep').addEventListener('click',()=>{para();paso()});
$('toRun').addEventListener('click',()=>{para();r=null;listo();if(quieto){k=Math.max(0,r.tr.length-2);paso();return}paso();if(k<r.tr.length-1)reloj=setInterval(paso,Math.max(30,Math.min(280,6000/r.tr.length)))});
$('toRes').addEventListener('click',nuevo);$('toTip').addEventListener('click',()=>{$('toTxt').textContent='💡 '+M().pista});
$('toChk').addEventListener('click',()=>{para();const c=PRB.compara(P,rv('toM'));r=PRB.tortuga(P);k=r.tr.length-1;dibuja();
 $('toTxt').innerHTML=!c.n?'<span class="pill ko">Sin programa</span> Añade algún bloque.':c.largo?'<span class="pill ko">Demasiado largo</span> Son demasiadas repeticiones: el programa se ha parado.':c.ok?(c.n>M().max?`<span class="pill ko">Está bien, pero es largo</span> Usas ${c.n} bloques y el máximo es ${M().max}. ¿Qué se repite?`:'<span class="pill ok">Conseguido</span> El dibujo coincide y has usado los bloques justos.'):c.falta&&c.sobra?'<span class="pill ko">No coincide</span> Falta una parte del modelo y sobra algún trazo. Ejecuta paso a paso y busca el primer trazo que se separa.':c.falta?'<span class="pill ko">Incompleto</span> Lo que hay está bien, pero falta una parte.':'<span class="pill ko">Sobra algo</span> El modelo está completo, pero has dibujado de más.'});
mision();
})();
