/* ===== Simulación 4 · Instalaciones de la vivienda ===== */
(function(){
function circ(){
 const o={c:$('ieC').value,P:rv('ieP'),L:rv('ieL'),S:+$('ieS').value,fp:rv('ieFp')};
 [['iePV',o.P,0],['ieLV',o.L,0],['ieFpV',o.fp,2]].forEach(([i,x,d])=>{$(i).textContent=nf(x,d)});
 const r=SOS.circuito(o),mot=[];if(!r.okI)mot.push('la intensidad supera el PIA');if(!r.okS)mot.push('la sección es menor que la mínima');if(!r.okU)mot.push('la caída de tensión pasa del 3 %');
 kcards('ieKp',[['Intensidad',nf(r.I,2)+' A','P / (230 · cos φ)'],['Calibre del PIA',nf(r.pia,0)+' A',SOS.CIRC[o.c].n],['Sección mínima',nf(r.smin,1)+' mm²','del circuito'],['Caída de tensión',nf(r.dU,2)+' V','2·L·I·cos φ/(γ·S)'],
  ['Caída de tensión relativa',nf(r.pct,2)+' %','máximo orientativo: 3 %'],['Pérdidas en el cable',nf(r.perd,2)+' W','R · I²'],['Potencia máxima del circuito',nf(r.Pmax,0)+' W','PIA · 230 · cos φ'],['Resultado',r.ok?'Cumple':'No cumple',r.ok?'intensidad, sección y caída correctas':mot.join('; ')]]);
 $('ieFig').innerHTML=FIG.circuito(r);
 $('ieTxt').innerHTML=r.ok?`<span class="pill ok">Cumple</span> El receptor cabe en el circuito y el cable pierde ${nf(r.perd,2)} W (el ${nf(r.perd/o.P*100,2)} % de la potencia).`
  :`<span class="pill ko">No cumple</span> ${mot[0][0].toUpperCase()+mot.join('; ').slice(1)}. `+(!r.okI?`Si el receptor necesita más potencia, debe ir en otro circuito: el PIA saltaría.`:!r.okU?`Aumenta la sección o acorta el circuito: con más sección baja la resistencia del cable.`:`Usa al menos ${nf(r.smin,1)} mm².`)}
['ieP','ieL','ieFp'].forEach(id=>$(id).addEventListener('input',circ));['ieC','ieS'].forEach(id=>$(id).addEventListener('change',circ));
$('ieRes').addEventListener('click',()=>{$('ieC').value='C2';$('ieS').value='2.5';[['ieP',2300],['ieL',15],['ieFp',1]].forEach(([k,x])=>{$(k).value=x});circ()});
circ();
function clima(){
 const o={sis:$('clSis').value,U:rv('clU'),A:rv('clA'),GD:rv('clGD'),L:rv('clL'),fs:rv('clFs')/100};
 [['clUV',o.U,1],['clAV',o.A,0],['clGDV',o.GD,0],['clLV',o.L,0],['clFsV',o.fs*100,0]].forEach(([i,x,d])=>{$(i).textContent=nf(x,d)});
 const r=SOS.clima(o),S=SOS.SIST[o.sis];
 kcards('clKp',[['Demanda de calefacción',nf(r.Qc,0)+' kWh/año','U · A · GD · 24 / 1000'],['Demanda de ACS',nf(r.Qa,0)+' kWh/año','L · 4,18 · 45 · 365 / 3600'],['Aporte solar',nf(r.sol,0)+' kWh/año','fracción solar · ACS'],
  ['Energía final',nf(r.Ef,0)+' kWh/año',(o.sis==='bomba'?'demanda / COP':'demanda / η')+' = … / '+nf(S.r,2)],['Coste anual',nf(r.coste,2)+' €',nf(S.p,2)+' €/kWh'],['Emisiones',nf(r.co2,0)+' kg CO₂/año',nf(S.f,3)+' kg/kWh']]);
 const todos=Object.keys(SOS.SIST).map(k=>({k,n:SOS.SIST[k].n,...SOS.clima({...o,sis:k})}));
 $('clFig').innerHTML=FIG.clima(todos,o.sis);
 const bar=[...todos].sort((a,b)=>a.coste-b.coste)[0],lim=[...todos].sort((a,b)=>a.co2-b.co2)[0];
 $('clTxt').innerHTML=`Con estos datos, el sistema más barato es <b>${bar.n.toLowerCase()}</b> y el de menos emisiones, <b>${lim.n.toLowerCase()}</b>. `+(o.U>1?`La envolvente pierde mucho calor: aislar (bajar U) reduce la demanda de todos los sistemas a la vez.`:`Con una envolvente bien aislada, el agua caliente pesa más en el total.`)}
['clU','clA','clGD','clL','clFs'].forEach(id=>$(id).addEventListener('input',clima));$('clSis').addEventListener('change',clima);
$('clRes').addEventListener('click',()=>{$('clSis').value='gas';[['clU',1.2],['clA',250],['clGD',2000],['clL',140],['clFs',0]].forEach(([k,x])=>{$(k).value=x});clima()});
clima();
})();
