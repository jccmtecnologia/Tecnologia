/* ===== Simulación 4 · Filtrar en el borde ===== */
(function(){
const EJ={boN:60,boB:8,boF:10,boT:1,boE:1,boV:500,boP:.1,boH:4,boM:64};
function calc(){
 const v={};Object.keys(EJ).forEach(k=>{v[k]=rv(k);$(k+'V').textContent=nf(v[k],2)});
 const p={N:v.boN,B:v.boB,f:v.boF,Te:v.boT,pe:v.boE/100,V:v.boV,eur:v.boP,hc:v.boH,mem:v.boM},r=NUB.borde(p);
 kcards('boKp',[['Todo a la nube',nf(r.gb0,2)+' GB/mes',r.cabe0?'cabe en la conexión':'no cabe en la conexión'],['Con filtro en el borde',nf(r.gb1,3)+' GB/mes',r.cabe1?'cabe en la conexión':'no cabe en la conexión'],['Reducción',nf(r.red*100,2)+' %','datos que no se envían'],['Coste sin filtro',nf(r.c0,2)+' €/mes','GB · precio'],['Coste con filtro',nf(r.c1,3)+' €/mes','GB · precio'],['Cola tras el corte',nf(r.cola,2)+' MB','datos filtrados acumulados'],['La memoria aguanta',nf(r.aguanta,2)+' h','memoria / caudal filtrado'],['Datos perdidos',nf(r.pierde,2)+' MB','lo que no cabe en la memoria'],['Se pone al día en',r.rec===null?'Nunca':nf(r.rec,2)+' min','cola / caudal sobrante']]);
 $('boFig').innerHTML=FIG.filtro(r,p);$('boFig2').innerHTML=FIG.cola(r,p);
 $('boTxt').innerHTML=!r.cabe1?'<span class="pill ko">No cabe</span> Ni filtrando basta la conexión: alarga el resumen o envía menos excepciones.':r.pierde>0?`<span class="pill ko">Se pierden datos</span> El corte dura más de las ${nf(r.aguanta,1)} h que aguanta la memoria.`:`<span class="pill ok">Sin pérdidas</span> El borde guarda los datos durante el corte y los envía al volver la conexión.${r.cabe0?'':' Sin filtro, la conexión no podría con todo.'}`}
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',calc));
$('boRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});calc()});
calc();
})();
