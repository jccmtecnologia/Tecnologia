/* ===== Simulación 2 · Nodos IIoT ===== */
(function(){
const EJ={ioR:40,ioD:20,ioT:10,ioQ:2400,ioU:80,ioI:10};
function calc(){
 const v={};Object.keys(EJ).forEach(k=>{v[k]=rv(k);$(k+'V').textContent=nf(v[k],1)});
 const r=THD.elige({R:v.ioR,D:v.ioD,T:v.ioT,Q:v.ioQ,u:v.ioU/100,Is:v.ioI,cable:$('ioC').checked}),x=r.l.find(q=>q.id===$('ioS').value);
 kcards('ioKp',[['Tiempo en el aire',nf(x.aire*1000,3)+' ms','bits del mensaje / caudal'],['Encendido por envío',nf(x.ton,3)+' s','conexión + tiempo en el aire'],['Mensajes al día',nf(1440/v.ioT,1),'1440 min / periodo'],['Corriente media',x.im===null?'—':nf(x.im*1000,2)+' µA','reposo y transmisión'],['Autonomía',x.h===null?'Sin batería':FIG.dur(x.h),'carga útil / corriente media'],['¿Sirve?',x.ok?'Sí':'No',x.ok?'cumple las condiciones':'falla: '+x.falla.join(', ')]]);
 $('ioFig').innerHTML=FIG.autonomias(r.l,r.mejor);
 $('ioTab').innerHTML=`<table><thead><tr><th>Comunicación</th><th>Alcance</th><th>Autonomía</th><th>Resultado</th></tr></thead><tbody>${r.l.map(q=>`<tr${r.mejor&&q.id===r.mejor.id?' class="best"':''}><td>${THD.COM[q.id].n}</td><td>${nf(THD.COM[q.id].al,0)} m</td><td>${q.h===null?'sin batería':FIG.dur(q.h)}</td><td>${q.ok?(r.mejor.id===q.id?'recomendada':'sirve'):'no: '+q.falla.join(', ')}</td></tr>`).join('')}</tbody></table>`;
 $('ioTxt').innerHTML=r.mejor?`<span class="pill ok">${THD.COM[r.mejor.id].n}</span> ${r.mejor.id==='cab'?'Si hay toma y cable, es lo más fiable: no depende de una batería.':r.mejor.a>10?'Es la de mayor autonomía. En la práctica, a partir de unos 10 años manda el envejecimiento de la batería.':'Es la de mayor autonomía entre las que cumplen.'}`:'<span class="pill ko">Ninguna sirve</span> Reduce la distancia o el mensaje, alarga el periodo o añade una pasarela intermedia.'}
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',calc));['ioC','ioS'].forEach(k=>$(k).addEventListener('change',calc));
$('ioRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});$('ioC').checked=false;$('ioS').value='ble';calc()});
calc();
})();
