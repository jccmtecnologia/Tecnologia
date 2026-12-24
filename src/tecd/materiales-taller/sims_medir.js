/* ===== Simulación 4 · Medir y despiezar ===== */
(function(){
const EJ={deW:600,deH:400,deA:150,deB:90,deS:2};
function des(){const q={W:rv('deW'),H:rv('deH'),a:rv('deA'),b:rv('deB'),s:rv('deS')},o=MTT.despiece(q);Object.keys(EJ).forEach(k=>{$(k+'V').textContent=nf(rv(k),0)});$('deFig').innerHTML=FIG.despieceF({...q,o});
 kcards('deKp',[['Piezas',nf(o.n,0),o.n?o.x+' columnas × '+o.y+' filas':'no cabe ninguna'],['Sin girar',nf(o.p,0),'el largo de la pieza, a lo largo del tablero'],['Girando 90°',nf(o.q,0),'el largo de la pieza, a lo ancho'],['Tablero aprovechado',nf(o.ap,1)+' %','superficie de las piezas entre la del tablero'],['Sobra o es serrín',nf(100-o.ap,1)+' %','guarda los retales grandes']]);
 $('deTxt').innerHTML=!o.n?'<span class="pill ko">No cabe</span> La pieza es mayor que el tablero.':o.ap>=80?'<span class="pill ok">Buen despiece</span> Se aprovecha casi todo el tablero.':'<span class="pill ko">Sobra mucho</span> Prueba otras medidas de pieza o un tablero más ajustado.'}
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',des));$('deRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});des()});des();
function cal(){const o=MTT.calibre(rv('caX')),v=$('caS').checked;$('caFig').innerHTML=FIG.calibreF(o,v);kcards('caKp',[['Milímetros enteros',v?nf(o.mm,0)+' mm':'?','a la izquierda del 0 del nonio'],['Raya que coincide',v?nf(o.d,0):'?','cada una vale 0,1 mm'],['Lectura',v?nf(o.x,1)+' mm':'?',v?nf(o.mm,0)+' + '+nf(o.d/10,1):'marca «Ver la solución»']])}
const lim=()=>{$('caTxt').textContent=''};
$('caX').addEventListener('input',()=>{lim();cal()});$('caS').addEventListener('change',cal);$('caR').addEventListener('input',lim);
$('caNew').addEventListener('click',()=>{$('caX').value=Math.round(20+Math.random()*580)/10;$('caS').checked=false;$('caR').value='';lim();cal()});
$('caChk').addEventListener('click',()=>{const s=$('caR').value.replace(/\s|mm/g,'').replace(',','.'),r=s===''?NaN:+s,o=MTT.calibre(rv('caX'));$('caTxt').innerHTML=!isFinite(r)?'Escribe un número, por ejemplo 12,3.':Math.abs(r-o.x)<1e-6?'<span class="pill ok">Correcto</span> Buena vista.':Math.floor(r+1e-9)===o.mm?'<span class="pill ko">Casi</span> Los milímetros están bien. Revisa las décimas: busca la raya que coincide.':'<span class="pill ko">Revisa</span> Empieza por los milímetros: mira qué raya queda justo a la izquierda del 0 del nonio.'});
cal();
})();
