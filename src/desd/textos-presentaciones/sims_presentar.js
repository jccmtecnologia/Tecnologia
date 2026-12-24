/* ===== Simulación 3 · Presentar ===== */
(function(){
const mm=s=>{const r=Math.round(s);return ((r/60)|0)+' min '+(r%60)+' s'};
opta('diB',TXP.BOR.map((b,i)=>[i,b[0]]));opta('diC',TXP.TEM.map((t,i)=>[i,t[0]]));opta('diI',TXP.IMA.map((t,i)=>[i,t]));const D={diB:0,diP:24,diC:1,diI:0};
function di(){const q={t:$('diT').value,p:rv('diP'),c:rv('diC'),i:rv('diI')},o=TXP.diapo(q);$('diPV').textContent=q.p;$('diFig').innerHTML=FIG.diapoF(q);
 kcards('diKp',[['Palabras',o.n,'mejor, 40 como mucho'],['Ideas',o.id,'una por línea escrita'],['Ocupa',o.lin.length+' de '+o.cap,'líneas que caben'],['Contraste',nf(o.k,1),'hace falta 4,5 o más']]);
 $('diTxt').innerHTML={vacia:'<span class="pill ko">Falta el texto</span> Escribe al menos una idea.',nocabe:'<span class="pill ko">Se sale</span> El texto no cabe. Antes de encoger la letra, quita palabras.',texto:'<span class="pill ko">Demasiado texto</span> Mientras lo leen, no te escuchan. Deja las ideas y cuenta tú el resto.',letra:'<span class="pill ko">Letra pequeña</span> Desde el fondo no se leerá. Sube a 24 puntos o más.',color:'<span class="pill ko">Falta contraste</span> El texto se confunde con el fondo.',adorno:'<span class="pill ko">La imagen distrae</span> Si no ayuda a entender, sobra.',bien:'<span class="pill ok">Diapositiva clara</span> '+(q.i?'Texto breve y una imagen que lo explica.':'Se entiende de un vistazo. ¿Le vendría bien una imagen que lo explique?')}[o.e]}
const texto=()=>{$('diT').value=TXP.BOR[rv('diB')][1];di()};$('diB').addEventListener('change',texto);['diT','diP','diC','diI'].forEach(k=>$(k).addEventListener('input',di));$('diRes').addEventListener('click',()=>{pon(D);texto()});pon(D);texto();
const A={laP:18,laH:1.5,laD:8};
function la(){const q={p:rv('laP'),h:rv('laH'),d:rv('laD')},o=TXP.lectura(q);$('laPV').textContent=q.p;$('laHV').textContent=nf(q.h,1);$('laDV').textContent=nf(q.d,1);$('laFig').innerHTML=FIG.aulaF(q);
 kcards('laKp',[['Una mayúscula mide',nf(o.cm,1)+' cm','en la pantalla'],['Tamaño mínimo',o.min+' pt','para leer desde el fondo'],['Tamaño cómodo',o.com+' pt','sin esfuerzo']]);
 $('laTxt').innerHTML={no:`<span class="pill ko">No se lee</span> Sube al menos a ${o.min} puntos o acerca la última fila.`,justo:`<span class="pill ok">Se lee, con esfuerzo</span> Con ${o.com} puntos sería cómodo.`,bien:'<span class="pill ok">Se lee con comodidad</span> También desde la última fila.'}[o.e]}
Object.keys(A).forEach(k=>$(k).addEventListener('input',la));$('laRes').addEventListener('click',()=>{pon(A);la()});pon(A);la();
const H={chW:900,chV:130,chS:12,chT:5};
function ch(){const q={w:rv('chW'),v:rv('chV'),s:rv('chS'),t:rv('chT')},o=TXP.charla(q);Object.keys(H).forEach(k=>{$(k+'V').textContent=rv(k)});$('chFig').innerHTML=FIG.charlaF(q);
 kcards('chKp',[['La charla dura',mm(o.d),'con pausas'],[o.sob<0?'Te pasas':'Te sobran',mm(Math.abs(o.sob)),'del tiempo que tenéis'],['Por diapositiva',nf(o.por,0)+' s','de media'],['Guion que cabe',Math.max(0,o.w80)+' palabras','a ese ritmo']]);
 $('chTxt').innerHTML={larga:'<span class="pill ko">No da tiempo</span> Recorta el guion. Hablar más deprisa no es la solución.',deprisa:'<span class="pill ko">Vas corriendo</span> Da tiempo, pero cuesta seguirte. Baja de 150 palabras por minuto.',muchas:'<span class="pill ko">Demasiadas diapositivas</span> Menos de 20 segundos cada una: no da tiempo a mirarlas.',corta:'<span class="pill ko">Se queda corta</span> Puedes añadir un ejemplo o dejar tiempo para preguntas.',bien:'<span class="pill ok">Tiempo justo</span> Ahora, a ensayar en voz alta.'}[o.e]}
Object.keys(H).forEach(k=>$(k).addEventListener('input',ch));$('chRes').addEventListener('click',()=>{pon(H);ch()});pon(H);ch();
})();
