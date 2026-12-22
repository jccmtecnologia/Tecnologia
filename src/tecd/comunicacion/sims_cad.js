/* ===== Simulación 4 · Dibujar con CAD ===== */
(function(){
opta('cdM',CDI.MOD.map((m,i)=>[i,m[0]]));
function dib(){const m=rv('cdM'),o=CDI.dibujo($('cdT').value,m);$('cdE').textContent=CDI.MOD[m][1];$('cdFig').innerHTML=FIG.planoF(o);
 kcards('cdKp',[['Figuras',nf(o.f.length,0),o.s.length?'el modelo tiene '+o.s.length:'dibujo libre'],['Coinciden',o.s.length?nf(o.n,0)+' de '+o.s.length:'—','misma posición y medidas'],['Longitud de las líneas',nf(o.L,1)+' mm','suma de todos los contornos'],['Espacio que ocupa',o.c?nf(o.c[2]-o.c[0],1)+' × '+nf(o.c[3]-o.c[1],1)+' mm':'—','ancho × alto']]);
 $('cdTxt').innerHTML=o.er.length?`<span class="pill ko">No entiendo una orden</span> Línea ${o.er[0][0]}: ${o.er[0][1]}.`:!o.f.length?'Escribe la primera orden o usa los botones.':o.ok===null?'<span class="pill ok">Dibujo libre</span> Sin modelo que copiar.':o.ok?'<span class="pill ok">Plano terminado</span> Coincide con el modelo, medida a medida.':`<span class="pill ko">En marcha</span> ${[o.fa?(o.fa===1?'Falta 1 figura.':`Faltan ${o.fa} figuras.`):'',o.so?(o.so===1?'Hay 1 que no está en el modelo.':`Hay ${o.so} que no están en el modelo.`):''].filter(Boolean).join(' ')}`}
const mas=t=>{const e=$('cdT'),v=e.value.replace(/\s+$/,'');e.value=(v?v+'\n':'')+t;dib()};
[['cdR','rect 10 10 50 30'],['cdC','circ 40 40 10'],['cdL','linea 10 10 60 40'],['cdK','copia 20 0']].forEach(([b,t])=>$(b).addEventListener('click',()=>mas(t)));
$('cdT').addEventListener('input',dib);$('cdM').addEventListener('change',()=>{$('cdT').value='';dib()});$('cdRes').addEventListener('click',()=>{$('cdT').value='';dib()});
$('cdSol').addEventListener('click',()=>{const s=CDI.MOD[rv('cdM')][2];if(s){$('cdT').value=s;dib()}else $('cdTxt').textContent='En el dibujo libre no hay solución: manda tu idea.'});
$('cdT').value='rect 20 20 160 100';dib();
opta('soO',[['ext','Extruir'],['rev','Revolucionar']]);opta('soP',[['rect','Rectángulo'],['tri','Triángulo rectángulo']]);
const E={soO:'ext',soP:'rect',soA:20,soB:40,soL:60,soE:0};
function sol(){const q={op:$('soO').value,p:$('soP').value,a:rv('soA'),b:rv('soB'),l:rv('soL'),e:rv('soE')},o=CDI.solido(q),x=q.op==='ext';['soA','soB','soL','soE'].forEach(k=>{$(k+'V').textContent=nf(rv(k),0)});$('soL').disabled=!x;$('soE').disabled=x;$('soFig').innerHTML=FIG.solidoF({...q,o});
 kcards('soKp',[['Pieza',o.n,x?'perfil estirado':'perfil girado 360°'],['Área del perfil',nf(o.A,1)+' mm²',q.p==='rect'?'base · altura':'base · altura/2'],['Volumen',nf(o.V/1000,2)+' cm³',x?'área · longitud':'área · camino de su centro'],['Caja que ocupa',o.caja.map(v=>nf(v,0)).join(' × ')+' mm',x?'base × longitud × altura':'diámetro × diámetro × altura']]);
 $('soTxt').innerHTML=x?'Prueba a <b>revolucionar</b> el mismo perfil: cambia por completo la pieza.':q.e?'Al separar el perfil del eje, queda un <b>agujero</b> en el centro.':'El perfil toca el eje: la pieza sale <b>maciza</b>.'}
Object.keys(E).forEach(k=>$(k).addEventListener('input',sol));$('soRes').addEventListener('click',()=>{pon(E);sol()});pon(E);sol();
})();
