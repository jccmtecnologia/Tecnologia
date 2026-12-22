/* ===== Simulación 3 · Residuos y huella ===== */
(function(){
clasificador({caja:'reBox',out:'reOut',btn:'reChk',res:'reRes',pre:'re',ops:MTT.NRES,filas:MTT.RES});
$('huK').innerHTML=MTT.HUE.map(k=>`<option value="${k}">${MTT.MAT[k][0]}</option>`).join('');const EJ={huK:'pmma',huM:200,huR:0,huU:1,huD:500};
function hue(){const q={k:$('huK').value,m:rv('huM'),r:rv('huR'),u:rv('huU'),km:rv('huD')},o=MTT.huella(q);['huM','huR','huU','huD'].forEach(k=>{$(k+'V').textContent=nf(rv(k),0)});$('huFig').innerHTML=FIG.huellaF(q);
 const G=x=>nf(x*1000,1)+' g',a=100*(1-o.uso/o.base);
 kcards('huKp',[['Fabricar el material',G(o.mat),nf(o.f,2)+' kg de CO₂e por kilo'],['Viaje en camión',G(o.tr),nf(q.km,0)+' km'],['Total',G(o.T),'de CO₂ equivalente'],['Por cada curso de uso',G(o.uso),'total entre '+nf(q.u,0)],['Como un coche en',nf(o.coche*1000,0)+' m','a 120 g por km']]);
 $('huTxt').innerHTML=a>.5?`<span class="pill ok">${nf(a,0)} % menos</span> que con material nuevo y un solo uso.`:'Todavía no has mejorado nada: material nuevo y un solo uso.'}
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',hue));const ej=()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});hue()};$('huRes').addEventListener('click',ej);ej();
})();
