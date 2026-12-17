/* ===== Simulación 2 · Coste y elasticidad ===== */
(function(){
const EJ={cnB:2,cnP:10,cnH:10,cnR:20,cnI:1500,cnM:15,cnU:.12,cnT:48};
function calc(){
 const v={};Object.keys(EJ).forEach(k=>{v[k]=rv(k)});if(v.cnP<v.cnB){v.cnP=v.cnB;$('cnP').value=v.cnP}
 Object.keys(EJ).forEach(k=>{$(k+'V').textContent=nf(v[k],3)});
 const p={b:v.cnB,p:v.cnP,hp:v.cnH,res:v.cnR/100,ci:v.cnI,cm:v.cnM,cu:v.cnU,M:v.cnT},r=NUB.costes(p);
 kcards('cnKp',[['Servidores propios',nf(r.n,0),'pico + reserva, hacia arriba'],['Uso medio',nf(r.uso*100,2)+' %','de lo que has comprado'],['Consumo diario',nf(r.uh,0)+' unidades·h','área de la gráfica'],['Nube elástica',nf(r.ela,2)+' €/mes','solo lo que se usa'],['Nube fija al pico',nf(r.fija,2)+' €/mes','contratada las 24 h'],['Ahorro por elasticidad',nf(r.ah*100,2)+' %','elástica frente a fija'],['Total propio',nf(r.tp,2)+' €','compra + mantenimiento'],['Total nube elástica',nf(r.te,2)+' €','en el mismo periodo'],['Se igualan',r.eq===null?'Nunca':nf(r.eq,2)+' meses','compra / diferencia mensual']]);
 $('cnFig').innerHTML=FIG.demanda(r,p);$('cnFig2').innerHTML=FIG.acum(r,p.M);
 $('cnTxt').innerHTML=r.te<r.tp?`<span class="pill ok">Más barata la nube</span> En ${nf(p.M,0)} meses ahorra ${nf(r.tp-r.te,0)} €: el servidor propio pasa mucho tiempo parado.`:`<span class="pill ko">Más barato el propio</span> En ${nf(p.M,0)} meses ahorra ${nf(r.te-r.tp,0)} €. Con una demanda alta y constante, alquilar sale caro.`}
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',calc));
$('cnRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});calc()});
calc();
})();
