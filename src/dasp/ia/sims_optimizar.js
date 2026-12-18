/* ===== Simulación 3 · Optimizar un mecanizado ===== */
(function(){
const EJ={opV:80,opN:8,opC:250,opE:.25,opM:.8,opT:3,opH:4,opQ:60000};
function calc(){
 const v={};Object.keys(EJ).forEach(k=>{v[k]=rv(k);$(k+'V').textContent=nf(v[k],2)});
 const o={C:v.opC,n:v.opE,cm:v.opM,tc:v.opT,ch:v.opH},p=IAL.pieza(v.opV,o),b=IAL.busca(v.opN,o),q=IAL.pieza(b.mej.v,o),d=p.c-q.c;
 kcards('opKp',[['Corte por pieza',nf(p.t,3)+' min','a '+nf(v.opV,0)+' m/min'],['Vida del filo',nf(p.T,2)+' min',nf(1/p.u,1)+' piezas por filo'],['Tu coste',nf(p.c,4)+' €/pieza',nf(p.h,1)+' piezas/h'],['Mejor velocidad hallada',nf(b.mej.v,1)+' m/min','en '+nf(v.opN,0)+' ensayos'],['Su coste',nf(q.c,4)+' €/pieza',nf(q.h,1)+' piezas/h'],['Intervalo que queda',nf(b.a,0)+' – '+nf(b.b,0),'m/min por explorar'],['Diferencia',nf(d*v.opQ,0)+' €/año','para '+nf(v.opQ,0)+' piezas']]);
 $('opFig').innerHTML=FIG.corteC(o,v.opV,b);$('opLis').innerHTML=b.l.map((z,i)=>`<li>Ensayo ${i+1}: ${nf(z.v,2)} m/min → ${nf(z.c,5)} €</li>`).join('');
 $('opTxt').innerHTML=d<-5e-5?'<span class="pill ok">Ganas tú</span> Tu velocidad es mejor que la hallada con tan pocos ensayos. Dale más.':d/q.c<.01?'<span class="pill ok">Casi óptima</span> Estás a menos de un 1 % del mejor coste hallado.':v.opV<b.mej.v?'<span class="pill ko">Vas lento</span> El filo dura mucho, pero pagas tiempo de máquina.':'<span class="pill ko">Vas deprisa</span> Cortas rápido, pero gastas filos y tiempo en cambiarlos.'}
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',calc));
$('opRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});calc()});
calc();
})();
