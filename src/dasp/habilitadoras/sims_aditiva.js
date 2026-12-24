/* ===== Simulación 3 · Fabricación aditiva ===== */
(function(){
const EJ={adV:40,adP:60,adQ:20,adH:6,adU:4000,adC:1.5,adN:200,adW:60},ER={reR:120,reV:45,reH:20,reD:30};
function calc(){
 const v={};[...Object.keys(EJ),...Object.keys(ER)].forEach(k=>{v[k]=rv(k);$(k+'V').textContent=nf(v[k],1)});
 const p={V:v.adV,mat:$('adM').value,p:v.adP,q:v.adQ,ch:v.adH,U:v.adU,cu:v.adC,n:v.adN,w:v.adW/100},r=THD.aditiva(p);
 kcards('adKp',[['Masa de la pieza',nf(r.m*1000,2)+' g','volumen · densidad'],['Tiempo por pieza',nf(r.t,2)+' h','volumen / velocidad de deposición'],['Coste aditiva',nf(r.ca,2)+' €/pieza','material + máquina'],['Coste con utillaje',nf(r.cc,2)+' €/pieza','utillaje / lote + coste unitario'],['Lote de equilibrio',r.eq===null?'Siempre aditiva':nf(r.eq,1)+' piezas','utillaje / diferencia de costes'],['Coste del lote',nf(Math.min(r.ta,r.tc),2)+' €',r.gana==='a'?'con aditiva':'con utillaje'],['Residuo aditiva',nf(r.ra,3)+' kg','5 % de soportes y purgas'],['Residuo con utillaje',nf(r.rc,3)+' kg','material sobrante del lote']]);
 $('adFig').innerHTML=FIG.lotes(r,p);
 $('adTxt').innerHTML=r.gana==='a'?`<span class="pill ok">Aditiva</span> Para ${nf(p.n,0)} piezas sale más barata: ahorra ${nf(r.tc-r.ta,2)} €.`:`<span class="pill ko">Con utillaje</span> El lote supera el equilibrio: la aditiva costaría ${nf(r.ta-r.tc,2)} € más.`;
 const q=THD.repuestos({R:v.reR,v:v.reV,h:v.reH/100,d:v.reD,ca:r.ca});
 kcards('reKp',[['Dinero inmovilizado',nf(q.inm,2)+' €','referencias · valor'],['Coste de almacenar',nf(q.alm,2)+' €/año','espacio, seguros y obsolescencia'],['Fabricar bajo demanda',nf(q.dig,2)+' €/año','unidades · coste aditiva'],['Diferencia',nf(q.ah,2)+' €/año',q.ah>=0?'a favor del repuesto digital':'a favor del almacén']])}
[...Object.keys(EJ),...Object.keys(ER)].forEach(k=>$(k).addEventListener('input',calc));$('adM').addEventListener('change',calc);
$('adRes').addEventListener('click',()=>{Object.entries({...EJ,...ER}).forEach(([k,x])=>{$(k).value=x});$('adM').value='pa';calc()});
calc();
})();
