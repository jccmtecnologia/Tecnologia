/* ===== Simulación 2 · Conectar ===== */
(function(){
clasificador({caja:'tcBox',out:'tcOut',btn:'tcChk',res:'tcRes',pre:'tc',ops:EDP.NTEC,filas:EDP.TEC});
opta('wfR',EDP.HAB.map((n,i)=>[i,n]));opta('wfK',[[2,'2,4 GHz'],[5,'5 GHz']]);opta('wfP',[[-1,'Sin repetidor'],...EDP.HAB.map((n,i)=>[i,n])]);const E1={wfR:0,wfK:5,wfP:-1};
function wf(){const q={r:rv('wfR'),k:rv('wfK'),p:rv('wfP')},o=EDP.wifi(q),m=o.l[o.peor];$('wfFig').innerHTML=FIG.wifiF({...q,o});
 kcards('wfKp',[['Habitaciones con buena señal',o.bu+' de 6','−70 dBm o más'],['La peor',EDP.HAB[o.peor],dBm(m.p)+' · '+EDP.NIV[m.n]],['Velocidad en la peor',nf(m.v,0)+' Mb/s',m.rep?'a través del repetidor':'orientativa'],['Velocidad junto al router',nf(o.l[q.r].v,0)+' Mb/s','banda de '+EDP.BAN[q.k].n]]);
 const re=q.p<0?'':q.p===q.r?' El repetidor está al lado del router: no sirve de nada.':o.va?'':' Al repetidor le llega poca señal, así que no puede repetirla: acércalo al router.';
 $('wfTxt').innerHTML={toda:'<span class="pill ok">Llega a toda la casa</span> Todas las habitaciones tienen buena señal.',casi:'<span class="pill ko">Llega a casi toda la casa</span> Prueba a mover el router, cambiar de banda o poner un repetidor.',mala:'<span class="pill ko">Mala cobertura</span> El router está mal situado para esta banda.'}[o.e]+re}
Object.keys(E1).forEach(k=>$(k).addEventListener('change',wf));$('wfRes').addEventListener('click',()=>{pon(E1);wf()});pon(E1);wf();
opta('pqQ',[[0,'Ninguno'],[20,'1 de cada 20'],[10,'1 de cada 10'],[5,'1 de cada 5']]);const E2={pqT:100,pqC:1400,pqQ:20,pqV:10};
function pq(){const q={T:rv('pqT'),C:rv('pqC'),q:rv('pqQ'),v:rv('pqV')},o=EDP.paquetes(q);['pqT','pqC','pqV'].forEach(k=>{$(k+'V').textContent=nf(rv(k),0)});$('pqFig').innerHTML=FIG.paqF({n:o.n,q:q.q});
 kcards('pqKp',[['Paquetes',nf(o.n,0),'para el archivo'],['Se repiten',nf(o.r,0),'los que se pierden'],['Datos enviados',nf(o.tot/1000,1)+' kB','con cabeceras y repeticiones'],['Aprovechamiento',nf(o.ef,1)+' %','archivo entre total'],['Tiempo',nf(o.ms,1)+' ms','sin contar esperas']]);
 $('pqTxt').innerHTML=o.ef>=90?'<span class="pill ok">Buen envío</span> Casi todo lo que viaja es tu archivo.':o.ef>=80?'<span class="pill ok">Envío aceptable</span> Parte del tráfico son cabeceras y repeticiones.':'<span class="pill ko">Se desperdicia mucho</span> Paquetes pequeños o muchas pérdidas: viaja mucho que no es tu archivo.'}
Object.keys(E2).forEach(k=>$(k).addEventListener('input',pq));$('pqRes').addEventListener('click',()=>{pon(E2);pq()});pon(E2);pq();
})();
