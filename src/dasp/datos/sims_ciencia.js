/* ===== Simulación 3 · Ciencia de datos ===== */
(function(){
const P=[3,0,6,2,5,1,4];
$('etBox').innerHTML=P.map((e,i)=>`<div class="clrow"><label for="et${i}">${DAT.ETAPAS[e]}</label><select id="et${i}"><option value="">Elige…</option>${[1,2,3,4,5,6,7].map(n=>`<option value="${n}">${n}.ª etapa</option>`).join('')}</select><small id="et${i}R" aria-live="polite"></small></div>`).join('');
const lim=()=>{P.forEach((_,i)=>{$('et'+i+'R').textContent=''});$('etOut').textContent=''};
P.forEach((_,i)=>$('et'+i).addEventListener('change',lim));
$('etChk').addEventListener('click',()=>{let n=0;P.forEach((e,i)=>{const v=$('et'+i).value,ok=+v===e+1;n+=ok;$('et'+i+'R').innerHTML=!v?'Sin responder.':ok?'<span class="edok">✔ Correcto.</span>':`<span class="edko">✘ Es la ${e+1}.ª.</span>`});$('etOut').innerHTML=`<span class="pill ${n===7?'ok':'ko'}">${n} de 7</span> ${n===7?'Ese es el orden habitual, aunque en la práctica se vuelve atrás a menudo.':'Piensa qué necesita cada etapa de la anterior.'}`});
$('etRes').addEventListener('click',()=>{P.forEach((_,i)=>{$('et'+i).value=''});lim()});
const EJ={dsB:300,dsE:.5,dsR:15,dsF:90,dsK:3,dsP:.15};let seed=1;
function calc(){
 const v={};Object.keys(EJ).forEach(k=>{v[k]=rv(k);$(k+'V').textContent=nf(v[k],2)});const sin=$('dsS').checked;
 const l=DAT.dias({base:v.dsB,e:v.dsE,ru:v.dsR,fuga:v.dsF,seed}),r=DAT.vigila(l,{sin,k:v.dsK,eur:v.dsP});
 kcards('dsKp',[['Días de aprendizaje',nf(r.n,0),'entre el 1 y el 30'],['Consumo fijo',nf(r.o,2)+' kWh','aunque no se fabrique'],['Por pieza',nf(r.m,4)+' kWh','pendiente de la recta'],['Ajuste R²',nf(r.r2,4),'1 sería perfecto'],['Error típico',nf(r.s,2)+' kWh','separación habitual'],['Límite de aviso',nf(v.dsK*r.s,2)+' kWh','por encima de lo esperado'],['Días con aviso',nf(r.al.length,0)+' de '+r.nu.length,'entre el 31 y el 40'],['Energía de más',nf(r.ex,1)+' kWh',nf(r.eur,2)+' € en esos días']]);
 $('dsFig').innerHTML=FIG.nube(l,r,v.dsK,sin);$('dsLis').textContent=l.map(q=>`${q.d}: ${q.p} piezas, ${nf(q.k,1)} kWh${q.par?' (parada)':''}`).join('; ');
 $('dsTxt').innerHTML=r.al.length>=3?`<span class="pill ok">Algo ha cambiado</span> En ${r.al.length} días se gasta más de lo que explica la producción. El modelo no dice la causa: hay que ir a buscarla. ${v.dsF>0?'Aquí era una <b>fuga de aire comprimido</b>.'+(sin?'':' Quita los días de parada: se verá en más días.'):''}`:`<span class="pill ko">Sin aviso claro</span> ${v.dsF>0?'Hay una fuga, pero el modelo no la ve. '+(sin?'Baja el límite o mira si hay mucho ruido.':'Los días de parada estropean el ajuste: prueba a quitarlos.'):'Y es correcto: no hay ninguna fuga.'}`}
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',calc));$('dsS').addEventListener('change',calc);
$('dsNew').addEventListener('click',()=>{seed++;calc()});
$('dsRes').addEventListener('click',()=>{seed=1;Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});$('dsS').checked=false;calc()});
calc();
})();
