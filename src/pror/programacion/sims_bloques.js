/* ===== Simulación 1 · Bloques ===== */
/* Clasificador con comprobación: filas = [texto, clave, explicación] */
function clasificador({caja,out,btn,res,filas,ops,pre}){
 $(caja).innerHTML=filas.map((c,i)=>`<div class="clrow"><label for="${pre}${i}">${c[0]}</label><select id="${pre}${i}"><option value="">Elige…</option>${ops.map(o=>`<option value="${o[0]}">${esc(o[1])}</option>`).join('')}</select><small id="${pre}${i}R" aria-live="polite"></small></div>`).join('');
 const nom=Object.fromEntries(ops),limpia=()=>{filas.forEach((_,i)=>{$(pre+i+'R').textContent=''});$(out).textContent=''};
 $(btn).addEventListener('click',()=>{const r=filas.map((_,i)=>$(pre+i).value),n=PRR.aciertos(filas,r);
  filas.forEach((c,i)=>{$(pre+i+'R').innerHTML=!r[i]?'Sin responder.':r[i]===c[1]?`<span class="edok">✔ Correcto.</span> ${esc(c[2])}`:`<span class="edko">✘ Es: ${esc(nom[c[1]])}.</span> ${esc(c[2])}`});
  $(out).innerHTML=`<span class="pill ${n===filas.length?'ok':'ko'}">${n} de ${filas.length}</span> ${n===filas.length?'Todas correctas.':'Lee las explicaciones y corrige las que faltan.'}`});
 $(res).addEventListener('click',()=>{filas.forEach((_,i)=>{$(pre+i).value=''});limpia()});
 filas.forEach((_,i)=>$(pre+i).addEventListener('change',limpia))}
/* código con líneas numeradas; on = número de línea resaltada (desde 1) */
const lineas=(l,on)=>l.map((s,i)=>`<span class="ln${on===i+1?' on':''}"><span class="no">${i+1}</span>${esc(s)||' '}</span>`).join('');
(function(){
const vacio=()=>({main:[],fn:[]}),PR=[0,1,2,3].map(vacio);let P=PR[0],sel='m',r=null,k=0,reloj=null,hechos=null;
const mis=()=>PRR.MISB[rv('blM')],mapa=()=>mis().mapas[rv('blW')]||mis().mapas[0],quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ruta de bloque «m.0.a.1» o de lista «m.0.a» → {l: lista, i: posición} (i = −1 si la ruta es una lista) */
function busca(p){const t=p.split('.');let l=t[0]==='f'?P.fn:P.main;for(let j=1;j<t.length;j+=2){const b=l[+t[j]];if(!b)return null;if(j===t.length-1)return {l,i:+t[j],b,pre:t.slice(0,j).join('.')};l=b[t[j+1]]}return {l,i:-1,pre:p}}
const hondo=p=>(p.match(/[ab]/g)||[]).length;
const txt=b=>b.t==='re'?`🔁 repite ${b.n} veces`:b.t==='mi'?'⏳ mientras '+PRR.CONB.find(c=>c[0]===b.c)[1]:b.t==='si'?'❓ si '+PRR.CONB.find(c=>c[0]===b.c)[1]:{av:'⬆ ',iz:'↺ ',de:'↻ ',fn:'🧩 '}[b.t]+PRR.ETB[b.t];
function lista(l,pre){const on=r&&r.tr[k].id,mal=r&&r.tr[k].k==='choque';
 if(!l.length)return `<button type="button" class="b hu" data-p="${pre}" aria-pressed="${sel===pre}">＋ ${pre==='m'?'el programa está vacío: toca un bloque':pre==='f'?'función vacía: señala aquí para llenarla':'dentro: vacío'}</button>`;
 return l.map((b,i)=>{const p=pre+'.'+i,ct='a' in b;return `<button type="button" class="b${ct?' ct':''}${on===p?(mal?' mal':' on'):''}" data-p="${p}" aria-pressed="${sel===p}">${txt(b)}</button>`+(ct?`<div class="hijos">${lista(b.a,p+'.a')}</div>`:'')+(b.t==='si'?`<small>si no:</small><div class="hijos no">${lista(b.b,p+'.b')}</div>`:'')}).join('')}
function dibuja(){const M=mis(),fn=rv('blM')===2,e=r?r.tr[k]:{...(q=>({x:q.s[0],y:q.s[1],d:q.d}))(PRR.leeMapa(mapa()))},foco=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#blProg');
 $('blEn').innerHTML=`<b>${M.n}.</b> ${M.t} Como máximo, <b>${M.max} bloques</b>.`;$('blPal').querySelector('[data-b=fn]').hidden=!fn;
 $('blProg').innerHTML='<h4>Programa principal</h4>'+lista(P.main,'m')+(fn?'<h4>Función escalon( )</h4>'+lista(P.fn,'f'):'');
 if(foco){const s=$('blProg').querySelector('[aria-pressed=true]');if(s)s.focus({preventScroll:true})}
 $('blFig').innerHTML=FIG.rejilla(mapa(),e,r?r.tr.slice(0,k+1):null);
 const C=PRR.codigo(P),i=r&&e.id?C.findIndex(c=>c[1]===e.id):-1;$('blCod').innerHTML=lineas(C.map(c=>c[0]),i+1);
 const n=PRR.total(P);kcards('blKp',[['Bloques usados',n+' de '+M.max,n>M.max?'te has pasado: busca repeticiones':'también cuentan los de la función'],['Acciones hechas',r?r.tr.slice(0,k+1).filter(t=>['av','iz','de'].includes(t.k)).length:0,'avances y giros'],['Mapas superados',hechos==null?'—':hechos+' de '+M.mapas.length,'pulsa «Comprobar la misión»']]);
 $('blStep').disabled=!!(r&&k>=r.tr.length-1);['blUp','blDn','blDel'].forEach(b=>{const q=busca(sel);$(b).disabled=!q||q.i<0})}
const FIN={ok:'<span class="pill ok">Ha llegado</span> El programa funciona en este mapa.',choque:'<span class="pill ko">Choque</span> Rocinante ha intentado avanzar contra una pared. Mira el bloque señalado.',lejos:'<span class="pill ko">No ha terminado</span> El programa se ha acabado sin cumplir la misión.',bucle:'<span class="pill ko">Bucle sin fin</span> El robot repite y repite sin llegar. Revisa la condición.'};
function para(){if(reloj){clearInterval(reloj);reloj=null}}
function nuevo(){para();r=null;k=0;hechos=null;$('blTxt').textContent='';dibuja()}
const listo=()=>{if(!r){r=PRR.corre(P,mapa());k=0}};
const fin=()=>{if(k>=r.tr.length-1){para();$('blTxt').innerHTML=FIN[r.est]}else $('blTxt').textContent='Paso '+k+'.'};
function paso(){listo();if(k<r.tr.length-1)k++;dibuja();fin()}
function mete(t){const b={t};if(t==='re'){b.n=rv('blN');b.a=[]}if(t==='mi'||t==='si'){b.c=$('blC').value;b.a=[]}if(t==='si')b.b=[];
 const q=busca(sel)||busca('m');if(t==='fn'&&sel[0]==='f'){$('blTxt').innerHTML='<span class="pill ko">No aquí</span> Una función que se llama a sí misma no terminaría nunca.';return}
 if(b.a&&hondo(sel)>=4){$('blTxt').innerHTML='<span class="pill ko">Demasiados niveles</span> Con cuatro niveles de cajas es difícil de leer. Busca otra forma.';return}
 const i=q.i<0?q.l.length:q.i+1;q.l.splice(i,0,b);sel=q.pre+'.'+i+(b.a?'.a':'');nuevo()}
$('blPal').addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(b)mete(b.dataset.b)});
$('blProg').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;sel=b.dataset.p;const q=busca(sel);if(q&&q.b){if(q.b.n)$('blN').value=q.b.n;if(q.b.c)$('blC').value=q.b.c}dibuja()});
$('blN').addEventListener('change',()=>{const q=busca(sel);if(q&&q.b&&q.b.t==='re'){q.b.n=rv('blN');nuevo()}});
$('blC').addEventListener('change',()=>{const q=busca(sel);if(q&&q.b&&q.b.c){q.b.c=$('blC').value;nuevo()}});
const mueve=s=>()=>{const q=busca(sel);if(!q||q.i<0||q.i+s<0||q.i+s>=q.l.length)return;[q.l[q.i],q.l[q.i+s]]=[q.l[q.i+s],q.l[q.i]];sel=q.pre+'.'+(q.i+s);nuevo()};
$('blUp').addEventListener('click',mueve(-1));$('blDn').addEventListener('click',mueve(1));
$('blDel').addEventListener('click',()=>{const q=busca(sel);if(!q||q.i<0)return;q.l.splice(q.i,1);sel=q.l.length?q.pre+'.'+Math.max(0,q.i-1):q.pre;nuevo()});
$('blCl').addEventListener('click',()=>{P.main.length=0;P.fn.length=0;sel='m';nuevo()});
$('blM').addEventListener('change',()=>{P=PR[rv('blM')];sel=P.main.length?'m.'+(P.main.length-1):'m';$('blW').innerHTML=mis().mapas.map((_,i)=>`<option value="${i}">mapa ${i+1}</option>`).join('');nuevo()});
$('blW').addEventListener('change',()=>{const h=hechos;nuevo();hechos=h;dibuja()});
$('blStep').addEventListener('click',()=>{para();paso()});
$('blRun').addEventListener('click',()=>{para();if(r&&k>=r.tr.length-1){r=null}listo();if(quieto){k=r.tr.length-1;dibuja();fin();return}paso();if(k<r.tr.length-1)reloj=setInterval(paso,r.tr.length>60?90:320)});
$('blRes').addEventListener('click',()=>{para();r=null;k=0;$('blTxt').textContent='';dibuja()});
$('blTip').addEventListener('click',()=>{$('blTxt').innerHTML='💡 '+mis().pista});
$('blChk').addEventListener('click',()=>{para();const M=mis(),l=M.mapas.map(m=>PRR.corre(P,m).est),n=PRR.total(P),mal=l.findIndex(e=>e!=='ok');hechos=l.filter(e=>e==='ok').length;
 if(mal>=0&&M.mapas.length>1)$('blW').value=mal;r=PRR.corre(P,mapa());k=r.tr.length-1;dibuja();
 $('blTxt').innerHTML=!n?'<span class="pill ko">Sin programa</span> Añade algún bloque.':mal>=0?FIN[l[mal]]+(M.mapas.length>1?` Falla en el mapa ${mal+1}.`:''):n>M.max?`<span class="pill ko">Funciona, pero es largo</span> Usa ${n} bloques y el máximo es ${M.max}. ¿Qué se repite?`:'<span class="pill ok">Misión cumplida</span> '+(M.mapas.length>1?'El mismo programa sirve para los tres almacenes: eso es un algoritmo.':'Correcto y con los bloques justos.')});
nuevo();
})();
