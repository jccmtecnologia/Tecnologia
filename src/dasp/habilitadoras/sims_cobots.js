/* ===== Simulación 4 · Robótica colaborativa ===== */
(function(){
const E1={coA:25,coB:30,coK:1.2,coC:4,coH:7.5,coE:90,coD:550},E2={seH:1600,seR:1000,seT:.1,seS:.3,seC:200,seD:1200};
function celula(){
 const v={};Object.keys(E1).forEach(k=>{v[k]=rv(k);$(k+'V').textContent=nf(v[k],1)});
 const p={A:v.coA,B:v.coB,k:v.coK,c:v.coC,H:v.coH,e:v.coE/100,D:v.coD},r=THD.celula(p);
 kcards('coKp',[['Ciclo persona sola',nf(r.solo,1)+' s','las dos tareas seguidas'],['Ciclo con cobot',nf(r.cob,1)+' s','la tarea más larga + entrega'],['Producción sola',nf(r.n0,0)+' piezas','por turno'],['Producción con cobot',nf(r.n1,0)+' piezas','por turno'],['Ritmo necesario (takt)',nf(r.takt,2)+' s','tiempo útil / demanda'],['Mejora',nf(r.mej*100,2)+' %','de piezas por hora'],['Marca el ritmo',r.esp<1e-9?'Equilibrado':r.lim==='persona'?'La persona':'El cobot','el otro espera '+nf(r.esp,1)+' s']]);
 $('coFig').innerHTML=FIG.crono(r,p);
 $('coTxt').innerHTML=r.cob>=r.solo?'<span class="pill ko">No mejora</span> Con este reparto, el cobot no acorta el ciclo.':r.cob<=r.takt?`<span class="pill ok">Cumple la demanda</span> ${r.solo<=r.takt?'La persona sola también llegaba.':'La persona sola no llegaba.'}`:'<span class="pill ko">No llega a la demanda</span> Mejora, pero el ciclo sigue por encima del ritmo necesario.'}
function dist(){
 const v={};Object.keys(E2).forEach(k=>{v[k]=rv(k);$(k+'V').textContent=nf(v[k],2)});
 const r=THD.separa({vh:v.seH,vr:v.seR,Tr:v.seT,Ts:v.seS,C:v.seC,d:v.seD});
 kcards('seKp',[['Avance de la persona',nf(r.a,1)+' mm','durante reacción y frenado'],['Robot al reaccionar',nf(r.b,1)+' mm','antes de empezar a frenar'],['Robot al frenar',nf(r.f,1)+' mm','velocidad media · tiempo'],['Separación necesaria',nf(r.S,1)+' mm','suma + margen C'],['Velocidad máxima',nf(r.vm,1)+' mm/s','con la distancia disponible']]);
 $('seFig').innerHTML=FIG.separacion(r,v.seD,v.seC);
 $('seTxt').innerHTML=r.ok?'<span class="pill ok">Distancia suficiente</span> El robot se detiene antes del contacto, según el modelo.':r.vm>0?`<span class="pill ko">Reducir velocidad</span> Con ${nf(v.seD,0)} mm, el robot no debe pasar de ${nf(r.vm,0)} mm/s.`:'<span class="pill ko">Parar</span> A esta distancia no hay velocidad segura: el robot debe estar detenido.'}
Object.keys(E1).forEach(k=>$(k).addEventListener('input',celula));Object.keys(E2).forEach(k=>$(k).addEventListener('input',dist));
$('coRes').addEventListener('click',()=>{Object.entries(E1).forEach(([k,x])=>{$(k).value=x});celula()});$('seRes').addEventListener('click',()=>{Object.entries(E2).forEach(([k,x])=>{$(k).value=x});dist()});
celula();dist();
})();
