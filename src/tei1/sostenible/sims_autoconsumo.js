/* ===== Simulación 5 · Autoconsumo fotovoltaico ===== */
(function(){
function pinta(){
 const o={kw:rv('auKw'),he:rv('auHe'),C:rv('auC'),s:rv('auS')/100,pc:rv('auPc'),pe:rv('auPe'),ci:rv('auCi')};
 [['auKwV',o.kw,1],['auHeV',o.he,0],['auCV',o.C,0],['auSV',o.s*100,0],['auPcV',o.pc,2],['auPeV',o.pe,3],['auCiV',o.ci,0]].forEach(([i,x,d])=>{$(i).textContent=nf(x,d)});
 const r=SOS.autoconsumo(o);
 kcards('auKp',[['Producción anual',nf(r.prod,0)+' kWh','potencia · producción específica'],['Energía autoconsumida',nf(r.auto,0)+' kWh','mín(producción · %, consumo)'],['Excedentes',nf(r.exc,0)+' kWh','vertidos a la red'],
  ['Energía comprada',nf(r.red,0)+' kWh','consumo − autoconsumo'],['Cobertura del consumo',nf(r.cob*100,2)+' %','autoconsumo / consumo'],['Ahorro anual',nf(r.ah,2)+' €','autoconsumo · precio + compensación'],
  ['Inversión',nf(r.inv,0)+' €','kWp · coste'],['Periodo de retorno',r.ret===null?'No se recupera':nf(r.ret,2)+' años','inversión / ahorro anual'],['Balance en 25 años',nf(r.ben,0)+' €','ahorro · 25 − inversión'],['CO₂ evitado',nf(r.co2,0)+' kg/año','producción · '+nf(SOS.FE_RED,2)+' kg/kWh']]);
 $('auFig').innerHTML=FIG.meses(r,o.C);
 const lim=r.comp<r.exc*o.pe-1e-9;
 $('auTxt').innerHTML=`La instalación cubre el <b>${nf(r.cob*100,1)} %</b> del consumo. `+(lim?`<span class="pill ko">Compensación limitada</span> Hay tantos excedentes que su compensación (${nf(r.exc*o.pe,2)} €) supera el coste de la energía comprada: solo se descuentan ${nf(r.comp,2)} €. Una instalación más pequeña o más autoconsumo (baterías, programar la lavadora al mediodía) la aprovecharían mejor. `:'')+`La energía autoconsumida vale ${nf(o.pc,2)} €/kWh y la excedentaria solo ${nf(o.pe,3)} €/kWh: por eso conviene <b>consumir cuando hay sol</b>.`}
['auKw','auHe','auC','auS','auPc','auPe','auCi'].forEach(id=>$(id).addEventListener('input',pinta));
$('auRes').addEventListener('click',()=>{[['auKw',3],['auHe',1500],['auC',3500],['auS',45],['auPc',.15],['auPe',.05],['auCi',1200]].forEach(([k,x])=>{$(k).value=x});pinta()});
pinta();
})();
