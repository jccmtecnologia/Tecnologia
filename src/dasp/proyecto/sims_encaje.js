/* ===== Simulación 2 · Encaje e integración ===== */
(function(){
$('enBox').innerHTML=PTD.AREAS.map(([k,n])=>`<label for="en_${k}"><input type="checkbox" id="en_${k}"> <span>${n}</span></label>`).join('');
const EJ={enM:4,enE:2,enC:15,enX:2500,enG:10,enY:3},DE=['ofi','fab'];
const dig=()=>PTD.AREAS.map(a=>a[0]).filter(k=>$('en_'+k).checked),pon=l=>PTD.AREAS.forEach(([k])=>{$('en_'+k).checked=l.includes(k)});
const lee=()=>PTD.encaje({dig:dig(),tipo:$('enT').value,min:rv('enM'),err:rv('enE')/100,ce:rv('enC'),cx:rv('enX'),g:rv('enG')/100,Y:rv('enY')});
const ES={auto:'automático',isla:'isla',papel:'papel'};
function calc(){
 Object.keys(EJ).forEach(k=>{$(k+'V').textContent=nf(rv(k),1)});const d=dig(),t=$('enT').value,r=lee();
 kcards('enKp',[['Documentos automáticos',nf(r.au/r.t*100,2)+' %',nf(r.au,0)+' de '+nf(r.t,0)+' al mes'],['Tiempo copiando datos',nf(r.h,2)+' h/mes','a '+PTD.HORA+' €/h'],['Errores al copiar',nf(r.e,2)+' al mes','en pedidos, piezas u horas'],['Coste de no encajar',nf(r.m,2)+' €/mes','tiempo + errores'],['Ahorro',nf(r.ah,2)+' €/mes','respecto a todo en papel'],['Coste de la integración',nf(r.inv,0)+' €',r.mes==null?'—':'se recupera en '+nf(r.mes,1)+' meses'],['Una a una / plataforma',nf(r.cp,0)+' / '+nf(r.cl,0)+' €',nf(r.pares,0)+(r.pares===1?' conexión':' conexiones')+' entre '+nf(r.con,0)+' áreas'],['Tiempo dentro de '+nf(rv('enY'),0)+(rv('enY')===1?' año':' años'),nf(r.fut,2)+' h/mes','con ese crecimiento']]);
 $('enFig').innerHTML=FIG.red(r.es,d);
 $('enLis').innerHTML=PTD.FLU.map((f,i)=>`<li>${PTD.NOM[f[0]]} → ${PTD.NOM[f[1]]}: ${f[2]}, ${f[3]} al mes (${ES[r.es[i]]})</li>`).join('');
 const is=r.es.filter(x=>x==='isla').length;
 $('enTxt').innerHTML=!d.length?'<span class="pill ko">Todo en papel</span> Marca las áreas que digitalizarías.':!r.pares?'<span class="pill ko">Áreas sueltas</span> Has digitalizado áreas que no se pasan documentos entre sí. No encajan con nada.':is?`<span class="pill ko">Islas digitales</span> Hay ${is} ${is===1?'paso':'pasos'} entre programas que no se hablan: alguien copia de una pantalla a otra.`:(t==='pun'&&r.cl<r.cp)?'<span class="pill ko">Demasiados cables</span> Funciona, pero con tantas conexiones saldría más barata una plataforma común.':(t==='pla'&&r.cp<r.cl)?'<span class="pill ok">Preparada para crecer</span> Hoy saldría más barato conectar una a una; la plataforma compensa si vas a sumar áreas.':'<span class="pill ok">Bien encajadas</span> Los datos se escriben una sola vez y el tipo de conexión es el más barato para este tamaño.'}
MEM.enc=()=>{const r=lee(),d=dig();return {areas:d.map(k=>PTD.NOM[k]).join(', ')||'ninguna',tipo:$('enT').selectedOptions[0].textContent.toLowerCase(),au:nf(r.au/r.t*100,1),ah:nf(r.ah,0),inv:nf(r.inv,0),fut:nf(r.fut,1),Y:rv('enY')}};
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',calc));$('enT').addEventListener('change',calc);PTD.AREAS.forEach(([k])=>$('en_'+k).addEventListener('change',calc));
$('enRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});$('enT').value='no';pon(DE);calc()});
pon(DE);calc();
})();
