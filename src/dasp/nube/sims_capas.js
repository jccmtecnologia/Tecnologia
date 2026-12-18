/* ===== Simulación 3 · Edge, fog y mist ===== */
(function(){
const EJ={zoD:200,zoO:500,zoP:100,zoV:20,zoL:40,zoT:100},PRE={vis:[200,500,100],vib:[2,5,20],mod:[5000,50000,60000],par:[.1,.1,5]};
function calc(){
 const v={};Object.keys(EJ).forEach(k=>{v[k]=rv(k);$(k+'V').textContent=nf(v[k],1)});
 const l=NUB.tiempos({D:v.zoD,op:v.zoO,vp:v.zoP,vi:v.zoV,lat:v.zoL,int:$('zoI').checked}),q=NUB.coloca(l,v.zoT),N=i=>i<0?'Ninguno':NUB.NIV[i][1].split(' · ')[0];
 kcards('zoKp',l.map((x,i)=>[N(i),x.disp?FIG.ms(x.t):'Sin conexión',x.disp?`latencia ${nf(x.lat,0)} + envío ${nf(x.tx,1)} + cálculo ${nf(x.tc,1)} ms`:'no se puede usar']).concat([['Más rápido',N(q.rap),'menor tiempo de respuesta'],['Dónde procesar',N(q.alto),'el nivel más alto que cumple el plazo']]));
 $('zoFig').innerHTML=FIG.niveles(l,v.zoT,q);
 $('zoTxt').innerHTML=q.alto<0?'<span class="pill ko">Ningún nivel llega a tiempo</span> Reduce los datos o el cálculo, o acerca más potencia a la máquina.':`<span class="pill ok">${NUB.NIV[q.alto][1]}</span> Es el nivel más alto que cumple el plazo: cuanto más arriba, más datos de otros equipos se pueden combinar.${q.alto===3?' Si la conexión se corta, deja de funcionar: prevé una alternativa local.':''}`}
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',calc));$('zoI').addEventListener('change',calc);
$('zoE').addEventListener('change',()=>{const p=PRE[$('zoE').value];$('zoD').value=p[0];$('zoO').value=p[1];$('zoT').value=p[2];calc()});
$('zoRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});$('zoI').checked=true;$('zoE').value='vis';calc()});
calc();
})();
