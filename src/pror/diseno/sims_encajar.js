/* ===== Simulación 5 · Ajustes y fallos ===== */
(function(){
const EJ={ajD:8,ajA:8,ajE:.2,ajU:'gira'},NU={gira:'girar con libertad',fijo:'entrar a mano',prensa:'entrar a presión'};
function calc(){const d=rv('ajD'),A=rv('ajA'),e=rv('ajE'),u=$('ajU').value,D=A-e,j=Math.round((D-d)*1000)/1000,[a,b,r]=D3R.AJU[u];['ajD','ajA','ajE'].forEach(i=>{$(i+'V').textContent=nf(rv(i),2)});
 kcards('ajK',[['Agujero impreso',nf(D,2)+' mm','dibujo menos lo que encoge'],['Holgura real',nf(j,2)+' mm','agujero impreso − eje'],['Holgura buscada',nf(a,2)+' a '+nf(b,2)+' mm','para '+NU[u]],['Dibujo recomendado',nf(d+r+e,2)+' mm','eje + holgura + lo que encoge']]);
 $('ajF').innerHTML=FIG.ajuste({d,D,j});$('ajT').innerHTML=j<a-1e-9?'<span class="pill ko">Demasiado justo</span> '+(j<0?'El agujero es más pequeño que el eje.':'Entraría, pero no como se busca.')+' Agranda el agujero del dibujo.':j>b+1e-9?'<span class="pill ko">Demasiado flojo</span> Bailará. Reduce el agujero del dibujo.':'<span class="pill ok">Ajuste correcto</span> Antes de imprimir la pieza entera, haz una prueba pequeña con el agujero.'}
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',calc));$('ajRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});calc()});
$('ajBest').addEventListener('click',()=>{$('ajA').value=rv('ajD')+D3R.AJU[$('ajU').value][2]+rv('ajE');calc()});
clasificador({caja:'faBox',out:'faOut',btn:'faChk',res:'faRes',filas:D3R.FAL,ops:D3R.NFAL,pre:'fa'});clasificador({caja:'teBox',out:'teOut',btn:'teChk',res:'teRes',filas:D3R.TCN,ops:D3R.NTCN,pre:'te'});calc();
})();
