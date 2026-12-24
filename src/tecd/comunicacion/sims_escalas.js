/* ===== Simulación 3 · Escala y cotas ===== */
(function(){
const m=x=>x>=1000?nf(x/1000,2)+' m':nf(x,1)+' mm',tx=e=>e[0]+' : '+e[1];
opta('esK',CDI.OBS.map((o,i)=>[i,`${o[0]} (${m(o[1])} × ${m(o[2])})`]));opta('esE',CDI.ESC.map((e,i)=>[i,tx(e)]));opta('esP',[['A4','A4 (297 × 210 mm)'],['A3','A3 (420 × 297 mm)']]);
pon({esK:1,esE:8,esP:'A4'});
function esc(){const q={i:rv('esK'),k:rv('esE'),p:$('esP').value},o=CDI.escala(q),[a,b]=CDI.ESC[q.k],O=CDI.OBS[q.i];$('esFig').innerHTML=FIG.hojaF({...q,o});
 kcards('esKp',[['En el papel',nf(o.x,1)+' × '+nf(o.y,1)+' mm',a>=b?`medida real × ${a}`:`medida real / ${b}`],['Sitio en la hoja',nf(o.u[0],0)+' × '+nf(o.u[1],0)+' mm','quitando los márgenes'],['Tipo de escala',o.t,o.t==='natural'?'el dibujo mide lo mismo que el objeto':o.t==='ampliación'?'el dibujo es mayor':'el dibujo es menor'],['1 cm del papel son',m(10*b/a),'en la realidad']]);
 $('esTxt').innerHTML=o.e==='no'?'<span class="pill ko">No cabe</span> Reduce más o usa una hoja mayor.':o.e==='mejor'?'<span class="pill ok">Buena elección</span> Es la escala más grande de la lista que cabe.':'<span class="pill ko">Cabe, pero queda pequeño</span> Prueba una escala que dé un dibujo mayor.'}
['esK','esE','esP'].forEach(k=>$(k).addEventListener('change',esc));esc();
const A=CDI.COT.map((_,i)=>'ac'+i),on=()=>A.map(k=>$(k).checked);
function pinta(o){$('acFig').innerHTML=FIG.placaF(on());kcards('acKp',[['Cotas puestas',nf(on().filter(Boolean).length,0),'de 10 posibles'],['Faltan',o?nf(o.fa,0):'?','medidas que no se pueden saber'],['Sobran',o?nf(o.so,0):'?','se calculan con las demás']]);if(!o)$('acTxt').textContent=''}
A.forEach(k=>$(k).addEventListener('change',()=>pinta()));$('acRes').addEventListener('click',()=>{A.forEach(k=>{$(k).checked=false});pinta()});
$('acChk').addEventListener('click',()=>{const o=CDI.acotar(on());pinta(o);const F=o.fa===1?'Falta 1 cota.':`Faltan ${o.fa} cotas.`,S=(o.so===1?'Sobra 1 cota':`Sobran ${o.so} cotas`)+': dan una medida que ya se puede calcular.';
 $('acTxt').innerHTML={ambas:`<span class="pill ko">Faltan y sobran</span> ${F} ${S}`,faltan:`<span class="pill ko">Incompleta</span> ${F} Con lo que hay, no se puede fabricar.`,sobran:`<span class="pill ko">Repetida</span> ${S}`,total:'<span class="pill ko">Se puede fabricar, pero…</span> Falta alguna medida total: para cortar el trozo de material habría que sumar.',bien:'<span class="pill ok">Bien acotada</span> Está todo, una sola vez, y con las medidas totales.'}[o.e]});
pinta();
})();
