/* ===== Simulación 3 · Consumo sostenible y ahorro ===== */
(function(){
function luz(){
 const o={a:$('lpA').value,b:$('lpB').value,n:rv('lpN'),h:rv('lpH'),pr:rv('lpPr'),f:rv('lpF')};
 [['lpNV',o.n,0],['lpHV',o.h,1],['lpPrV',o.pr,2],['lpFV',o.f,2]].forEach(([i,x,d])=>{$(i).textContent=nf(x,d)});
 const r=SOS.lamparas(o),A=SOS.LAMP[o.a],B=SOS.LAMP[o.b];
 kcards('lpKp',[['Consumo actual',nf(r.EA,2)+' kWh/año',nf(o.n,0)+' × '+nf(A.P,1)+' W · '+nf(o.h*365,1)+' h'],['Consumo con la nueva',nf(r.EB,2)+' kWh/año',nf(o.n,0)+' × '+nf(B.P,1)+' W'],
  ['Energía ahorrada',nf(r.dE,2)+' kWh/año','diferencia de consumos'],['Ahorro en la factura',nf(r.ah,2)+' €/año','energía · precio'],['Inversión inicial',nf(r.inv,2)+' €',nf(o.n,0)+' × '+nf(B.c,2)+' €'],
  ['Periodo de retorno',r.ret===null?'No se recupera':nf(r.ret,2)+' años','inversión / ahorro anual'],['Coste en 10 años (actual)',nf(r.cA,2)+' €','energía + reposiciones'],['Coste en 10 años (nueva)',nf(r.cB,2)+' €','energía + compras'],
  ['CO₂ evitado',nf(r.co2,2)+' kg/año','energía ahorrada · factor']]);
 $('lpFig').innerHTML=FIG.lamparas(o,r);
 $('lpTxt').innerHTML=r.dE<=0?`<span class="pill ko">Sin ahorro</span> La lámpara nueva consume igual o más que la actual: no es una mejora de eficiencia.`
  :`<span class="pill ok">${nf(r.ret*12,1)} meses</span> La inversión se recupera en ${nf(r.ret,2)} años. En 10 años, la opción nueva ahorra <b>${nf(r.cA-r.cB,2)} €</b> contando energía y reposiciones, y evita ${nf(r.co2*10,0)} kg de CO₂.`}
function espera(){
 const o={n:rv('eeN'),W:rv('eeW'),h:rv('eeH'),pr:rv('lpPr'),f:rv('lpF')};
 [['eeNV',o.n,0],['eeWV',o.W,1],['eeHV',o.h,0]].forEach(([i,x,d])=>{$(i).textContent=nf(x,d)});
 const r=SOS.espera(o);
 kcards('eeKp',[['Consumo en espera',nf(r.E,2)+' kWh/año','n · P · h · 365'],['Coste al año',nf(r.c,2)+' €','al precio de la parte A'],['Emisiones',nf(r.co2,2)+' kg CO₂/año','con el factor de la parte A'],['Parte de un hogar medio',nf(r.pct,2)+' %','de '+nf(SOS.HOGAR,0)+' kWh/año']]);
 $('eeTxt').innerHTML=`Una regleta con interruptor que apague los aparatos cuando no se usan ahorra esos <b>${nf(r.c,2)} € al año</b> con una inversión de unos pocos euros.`}
['lpN','lpH','lpPr','lpF'].forEach(id=>$(id).addEventListener('input',()=>{luz();espera()}));['lpA','lpB'].forEach(id=>$(id).addEventListener('change',luz));
['eeN','eeW','eeH'].forEach(id=>$(id).addEventListener('input',espera));
$('lpRes').addEventListener('click',()=>{$('lpA').value='halogena';$('lpB').value='led';[['lpN',12],['lpH',4],['lpPr',.15],['lpF',.15]].forEach(([k,x])=>{$(k).value=x});luz();espera()});
luz();espera();
})();
