/* ===== Simulación 2 · Mercado eléctrico y factura ===== */
(function(){
function casa(){
 const o={D:rv('mkD'),viento:rv('mkW')/100,sol:rv('mkS')/100,gas:rv('mkG'),co2:rv('mkC')};
 [['mkDV',o.D,0],['mkWV',o.viento*100,0],['mkSV',o.sol*100,0],['mkGV',o.gas,0],['mkCV',o.co2,0]].forEach(([i,x,d])=>{$(i).textContent=nf(x,d)});
 const r=SOS.casacion(o);
 kcards('mkKp',[['Precio marginal',nf(r.precio,2)+' €/MWh','lo cobran todas las ofertas casadas'],['Tecnología marginal',r.marg,'la última oferta que hace falta'],
  ['Energía renovable',nf(r.ren*100,2)+' %','eólica + solar + hidráulica'],['Emisiones de la hora',nf(r.em,0)+' t CO₂','Σ energía · factor'],
  ['Intensidad de emisión',nf(r.int,0)+' kg CO₂/MWh','emisiones / demanda'],['Coste de la hora',nf(r.coste/1e6,3)+' M€','precio · demanda'],
  ['Ingresos de las renovables',nf(r.ingRen/1e6,3)+' M€','al precio marginal']]);
 $('mkFig').innerHTML=FIG.oferta(r,o.D);
 $('mkTab').innerHTML='<table><thead><tr><th>Tecnología</th><th>Oferta (MW)</th><th>Precio (€/MWh)</th><th>Casada (MW)</th></tr></thead><tbody>'+r.of.map(x=>`<tr${x.n===r.marg?' class="best"':''}><td>${x.n}</td><td>${nf(x.q,0)}</td><td>${nf(x.p,2)}</td><td>${nf(x.cas,0)}</td></tr>`).join('')+'</tbody></table>';
 $('mkTxt').innerHTML=r.precio===0?`<span class="pill ok">Precio cero</span> El viento y el sol cubren la demanda: el precio de la hora es 0 €/MWh y apenas hay emisiones.`
  :r.marg==='Ciclo combinado'||r.marg==='Carbón'?`<span class="pill ko">Marca el precio el ${r.marg.toLowerCase()}</span> La hora necesita centrales que queman combustible: su oferta, que depende del precio del gas y del CO₂, fija el precio de <b>toda</b> la energía. Sube el viento o el sol y observa cómo baja.`
  :`<span class="pill ok">${r.marg}</span> marca el precio de la hora (${nf(r.precio,2)} €/MWh). Las centrales más baratas cobran ese mismo precio: es un <b>mercado marginalista</b>.`}
['mkD','mkW','mkS','mkG','mkC'].forEach(id=>$(id).addEventListener('input',casa));
$('mkRes').addEventListener('click',()=>{[['mkD',44000],['mkW',35],['mkS',40],['mkG',35],['mkC',70]].forEach(([k,x])=>{$(k).value=x});casa()});
casa();
function fact(){
 const o={Pc:rv('faPc'),E:rv('faE'),pu:rv('faPu')/100,va:rv('faVa')/100,d:rv('faD')/100};
 const r=SOS.factura(o),ah=SOS.ahorroFactura(o);
 [['faPcV',o.Pc,1],['faEV',o.E,0],['faPuV',o.pu*100,0],['faVaV',r.va*100,0],['faDV',o.d*100,0]].forEach(([i,x,d])=>{$(i).textContent=nf(x,d)});
 kcards('faKp',[['Término de potencia',nf(r.tp,2)+' €',nf(o.Pc,1)+' kW · 0,08 €/kW·día · 30 días'],['Término de energía',nf(r.te,2)+' €',`punta ${nf(r.Ep,1)} · llano ${nf(r.El,1)} · valle ${nf(r.Ev,1)} kWh`],
  ['Impuesto eléctrico',nf(r.iee,2)+' €','5,1127 % de potencia + energía'],['Alquiler del contador',nf(r.alq,2)+' €','0,027 €/día'],['IVA',nf(r.iva,2)+' €','21 % de la base'],
  ['Total de la factura',nf(r.total,2)+' €','base + IVA'],['Precio medio',nf(r.medio,4)+' €/kWh','total / consumo'],['Ahorro por desplazar',nf(ah,2)+' €','frente a no desplazar nada']]);
 $('faFig').innerHTML=FIG.factura(r);
 $('faTxt').innerHTML=(o.va>1-o.pu?`El consumo en valle se ha limitado al ${nf(r.va*100,0)} % para que punta + valle no pase del 100 %. `:'')+`La parte fija (potencia y contador) supone el <b>${nf((r.tp+r.alq)/r.base*100,1)} %</b> de la base: aunque no se consuma nada, se paga. `+(ah>0?`Llevar el ${nf(o.d*100,0)} % del consumo de punta al valle ahorra <b>${nf(ah,2)} € al mes</b>.`:`Desplaza consumo de la punta al valle para ver el ahorro.`)}
['faPc','faE','faPu','faVa','faD'].forEach(id=>$(id).addEventListener('input',fact));
$('faRes').addEventListener('click',()=>{[['faPc',4.6],['faE',270],['faPu',30],['faVa',40],['faD',0]].forEach(([k,x])=>{$(k).value=x});fact()});
fact();
})();
