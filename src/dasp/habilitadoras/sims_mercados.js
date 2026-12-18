/* ===== Simulación 5 · Economía sostenible y nuevos mercados ===== */
(function(){
const E1={veP:15,ve1:10,ve2:14,veF:60,veN:300,veE:.15,veC:.15},E2={svC:18000,svP:26000,svQ:40000,svF:.025,svM:250,svT:72};
function aire(){
 const v={};Object.keys(E1).forEach(k=>{v[k]=rv(k)});if(v.ve1+v.ve2>24){v.ve2=24-v.ve1;$('ve2').value=v.ve2}
 Object.keys(E1).forEach(k=>{$(k+'V').textContent=nf(v[k],2)});
 const r=THD.ventila({P:v.veP,h1:v.ve1,h2:v.ve2,f:v.veF/100,dias:v.veN,eur:v.veE,fe:v.veC});
 kcards('veKp',[['Potencia con compuerta',nf(r.p0,3)+' kW','a caudal reducido'],['Potencia con variador',nf(r.p1,3)+' kW','a caudal reducido'],['Energía con compuerta',nf(r.E0,0)+' kWh/año','siempre a la misma velocidad'],['Energía con variador',nf(r.E1,0)+' kWh/año','velocidad según la necesidad'],['Ahorro',nf(r.ah,0)+' kWh/año',nf(r.pc*100,2)+' % de la energía'],['En dinero',nf(r.eur,2)+' €/año','energía · precio'],['Emisiones evitadas',nf(r.co2,3)+' t CO₂/año','energía · factor de emisión']]);
 $('veFig').innerHTML=FIG.potencias(v.veP,v.veF/100);
 $('veTxt').innerHTML=r.ah<=0?'<span class="pill ko">No ahorra</span> Con casi todas las horas a pleno caudal, o con una reducción muy pequeña, pesan más las pérdidas del variador.':`<span class="pill ok">Ahorra un ${nf(r.pc*100,1)} %</span> La potencia baja con el cubo de la velocidad: al ${nf(v.veF,0)} % de caudal hace falta el ${nf(r.p1/v.veP*100,1)} % de la potencia nominal.`}
function serv(){
 const v={};Object.keys(E2).forEach(k=>{v[k]=rv(k);$(k+'V').textContent=nf(v[k],3)});
 const p={CE:v.svC,PV:v.svP,q:v.svQ,f:v.svF,cm:v.svM,M:v.svT},r=THD.servicio(p);
 kcards('svKp',[['Beneficio al vender',nf(r.ven,2)+' €','precio − coste, una sola vez'],['Ingreso por servicio',nf(r.ing,2)+' €/mes','consumo · tarifa'],['Margen del servicio',nf(r.mn,2)+' €/mes','ingreso − mantenimiento'],['Recupera el equipo',r.rec===null?'Nunca':nf(r.rec,2)+' meses','coste / margen mensual'],['Iguala a la venta',r.eq===null?'Nunca':nf(r.eq,2)+' meses','precio de venta / margen mensual'],['Resultado del servicio',nf(r.ser,2)+' €','al final del contrato'],['Cliente: comprar',nf(r.cli0,2)+' €','equipo + mantenimiento'],['Cliente: servicio',nf(r.cli1,2)+' €','cuotas, sin inversión inicial']]);
 $('svFig').innerHTML=FIG.acumulado(r,p);
 $('svTxt').innerHTML=r.eq===null?'<span class="pill ko">No interesa</span> El mantenimiento cuesta más que la cuota.':r.ser>r.ven?`<span class="pill ok">Interesa el servicio</span> Desde el mes ${nf(r.eq,1)} gana más que vendiendo. A cambio, el fabricante adelanta el equipo y asume las averías.`:`<span class="pill ko">Interesa vender</span> El contrato termina antes de igualar el beneficio de la venta (mes ${nf(r.eq,1)}).`}
Object.keys(E1).forEach(k=>$(k).addEventListener('input',aire));Object.keys(E2).forEach(k=>$(k).addEventListener('input',serv));
$('veRes').addEventListener('click',()=>{Object.entries(E1).forEach(([k,x])=>{$(k).value=x});aire()});$('svRes').addEventListener('click',()=>{Object.entries(E2).forEach(([k,x])=>{$(k).value=x});serv()});
aire();serv();
})();
