/* ===== Simulación 3 · Fabricar con menos ===== */
(function(){
const EJ={crP:'m',crA:230,crB:150,crM:10,crR:0,crN:100},lee=()=>({p:$('crP').value,a:rv('crA'),b:rv('crB'),m:rv('crM'),r:$('crR').checked,n:rv('crN')});
function calc(){rot(['crA','crB','crM','crN'],0);const o=lee(),r=SOR.corte(o);$('crFg').innerHTML=FIG.corte(r);
 kcards('crKp',[['Piezas por plancha',nf(r.n,0),r.n>r.recto?'sin girar cabrían '+nf(r.recto,0):'en filas y columnas'],['Aprovechamiento',nf(r.ap,1)+' %','el resto es retal'],['Planchas',r.n?nf(r.pl,0):'—','para '+nf(o.n,0)+' piezas'],['Madera sobrante',r.n?nf(r.ret,2)+' m²':'—','en todas las planchas'],['Huella de la madera',r.n?nf(r.co2,1)+' kg':'—','de CO₂, orientativa']]);
 $('crTx').innerHTML=!r.n?si(false,'No cabe','La pieza es más grande que la plancha.'):si(r.ap>=75,r.ap>=75?'Buen aprovechamiento':'Mucho retal',o.r?'El programa ha probado a girar una parte de las piezas.':'Todas las piezas están en la misma posición. Prueba a girarlas, a juntarlas más o a cambiar un poco la medida.')}
oye(EJ,calc);$('crRes').addEventListener('click',ponEj(EJ,calc));$('crBest').addEventListener('click',ponEj({crM:3,crR:1},calc));
const LI={liN:300,liR:2,liP:2,liM:.1,liS:0};
function lin(){rot(['liN','liR','liP','liM']);const o={n:rv('liN'),r:rv('liR'),P:rv('liP'),m:rv('liM'),s:$('liS').checked},r=SOR.linea(o),a=r.man,b=r.rob;$('liFg').innerHTML=FIG.linea(r);
 const F=[['Piezas fabricadas',x=>nf(x.he,0)],['Material tirado (kg)',x=>nf(x.des,2)],['Horas de trabajo',x=>nf(x.h,1)],['Turnos de 8 h',x=>nf(x.tu,0)],['Electricidad (kWh)',x=>nf(x.E,1)],['Por pieza (Wh)',x=>nf(x.ep,1)],['CO₂ de la serie (kg)',x=>nf(x.co2,2)],['Por pieza (g de CO₂)',x=>nf(x.cp,1)]];$('liTb').innerHTML=`<table><thead><tr><th></th><th>A mano</th><th>Robot</th></tr></thead><tbody>${F.map(([t,f])=>`<tr><td>${t}</td><td>${f(a)}</td><td>${f(b)}</td></tr>`).join('')}</tbody></table>`;
 const d=a.co2-b.co2,p=Math.abs(d)/a.co2*100;$('liTx').innerHTML=p<.5?si(true,'Prácticamente igual','La diferencia no llega al 0,5 %: decide con otros criterios.'):si(d>0,d>0?'El robot contamina menos':'El robot contamina más',`Un ${nf(p,1)} % ${d>0?'menos':'más'}. ${b.E>a.E?'Gasta más electricidad':'Gasta menos electricidad'} y ${b.des<a.des?'tira menos material':b.des>a.des?'tira más material':'tira el mismo material'}.${d<0&&!o.s?' Prueba a apagarlo entre series.':''}`)}
oye(LI,lin);$('liRes').addEventListener('click',ponEj(LI,lin));
clasificador({caja:'ahBox',out:'ahOut',btn:'ahChk',res:'ahRes',filas:SOR.AH,ops:SOR.NAH,pre:'ah'});calc();lin();
})();
