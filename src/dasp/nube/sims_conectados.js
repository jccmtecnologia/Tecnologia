/* ===== Simulación 5 · Sistemas conectados ===== */
(function(){
const E1={inM:5,inK:4,inH:12,inQ:1440,inC:30},E2={diA:99,diB:0,diN:99.9,diL:99.95};
function enl(){
 const v={};Object.keys(E1).forEach(k=>{v[k]=rv(k);$(k+'V').textContent=nf(v[k],0)});
 const r=NUB.enlaces({m:v.inM,k:v.inK,h:v.inH,q:v.inQ,ch:v.inC});
 kcards('inKp',[['Conexiones directas',nf(r.d,0),'cada uno con cada uno'],['Con intermediario',nf(r.c,0),'cada uno con la nube'],['Trabajo directo',nf(r.hd,0)+' h','conexiones · horas'],['Trabajo con intermediario',nf(r.hc,0)+' h','conexiones · horas'],['Diferencia',nf(r.ah,0)+' €',r.ah>=0?'a favor del intermediario':'a favor de la conexión directa'],['Añadir un consumidor',nf(r.nd,0)+' frente a 1','conexiones nuevas'],['Mensajes entregados',nf(r.ent,0)+' al día','cada dato llega a todos']]);
 $('inFig').innerHTML=FIG.red(v.inM,v.inK,false)+FIG.red(v.inM,v.inK,true);
 $('inTxt').innerHTML=r.d>r.c?'<span class="pill ok">Conviene el intermediario</span> Cada sistema se conecta una vez y los nuevos se añaden sin tocar los demás.':'<span class="pill ko">No hace falta</span> Con tan pocos sistemas, una conexión directa es más sencilla.'}
function dis(){
 const v={};Object.keys(E2).forEach(k=>{v[k]=rv(k);$(k+'V').textContent=nf(v[k],2)});
 const r=NUB.conexion({a1:v.diA/100,a2:v.diB/100,an:v.diN/100,al:v.diL/100});
 kcards('diKp',[['Conexión a internet',nf(r.c*100,4)+' %',v.diB>0?'dos líneas en paralelo':'una sola línea'],['Servicio en la nube',nf(r.s*100,4)+' %','conexión · proveedor'],['Sin servicio en la nube',nf(r.h,2)+' h/año','8760 · (1 − disponibilidad)'],['Función local',nf(r.hl,2)+' h/año','sin servicio, en el borde']]);
 $('diTxt').innerHTML=r.h<=r.hl?'<span class="pill ok">La nube es más fiable</span> Con estas líneas, el servicio remoto falla menos que el equipo local.':`<span class="pill ko">Depende de internet</span> La función en la nube estaría parada ${nf(r.h,1)} h al año, y en el borde, ${nf(r.hl,1)} h. Lo que no puede parar, mejor junto a la máquina.`}
Object.keys(E1).forEach(k=>$(k).addEventListener('input',enl));Object.keys(E2).forEach(k=>$(k).addEventListener('input',dis));
$('inRes').addEventListener('click',()=>{Object.entries(E1).forEach(([k,x])=>{$(k).value=x});enl()});$('diRes').addEventListener('click',()=>{Object.entries(E2).forEach(([k,x])=>{$(k).value=x});dis()});
enl();dis();
})();
