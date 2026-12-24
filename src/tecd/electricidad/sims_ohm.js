/* ===== Simulación 2 · Ley de Ohm y consumo ===== */
(function(){
function ohm(){const V=rv('ohV'),R=rv('ohR'),r=ELD.ohm({V,R});$('ohVV').textContent=nf(V,1);$('ohRV').textContent=nf(R,0);
 $('ohFig').innerHTML=FIG.rectas([R],V,r.I);
 kcards('ohKp',[['Intensidad',nf(r.I*1000,2)+' mA','I = V/R'],['Con el doble de tensión',nf(2*r.I*1000,2)+' mA','el doble de intensidad'],['Con el doble de resistencia',nf(r.I*500,2)+' mA','la mitad de intensidad'],['Potencia',nf(r.P,3)+' W','P = V · I'],['Energía en una hora',nf(r.P,3)+' Wh','E = P · t']]);
 $('ohTxt').innerHTML=r.I<=.05+1e-12?'<span class="pill ok">Corriente pequeña</span> Una pila puede darla durante muchas horas.':r.I<=.5+1e-12?'<span class="pill ok">Corriente normal</span> Como la de una lámpara de linterna o un motor pequeño.':'<span class="pill ko">Corriente grande</span> Más de 500 mA: una pila pequeña se agota enseguida y las piezas se calientan.'}
['ohV','ohR'].forEach(k=>$(k).addEventListener('input',ohm));$('ohRes').addEventListener('click',()=>{$('ohV').value=6;$('ohR').value=30;ohm()});ohm();
$('reBox').innerHTML=ELD.APA.map((a,i)=>`<label for="re${i}"><input type="checkbox" id="re${i}"${a[2]?' checked':''}> <span>${a[0]} · ${nf(a[1],0)} W</span></label>`).join('');
function reg(){const h=rv('reH'),p=rv('reP'),r=ELD.regleta({on:ELD.APA.map((_,i)=>$('re'+i).checked),h,p});$('reHV').textContent=nf(h,1);$('rePV').textContent=nf(p,2);
 $('reFig').innerHTML=FIG.carga(r.P);
 kcards('reKp',[['Potencia total',nf(r.P,0)+' W','se suman todas'],['Intensidad',nf(r.I,2)+' A','I = P/230 V'],['Energía en 30 días',nf(r.E,2)+' kWh','con '+nf(h,1)+' horas al día'],['Coste en 30 días',nf(r.c,2)+' €','a '+nf(p,2)+' €/kWh']]);
 $('reTxt').innerHTML=r.P===0?'No hay nada conectado.':r.u>1?'<span class="pill ko">Sobrecarga</span> Se supera el máximo de la regleta: los cables se calientan y puede haber un incendio. Hay que desenchufar.':r.u>.8?'<span class="pill ko">Cerca del límite</span> Todavía cabe, pero no conectes nada más.':'<span class="pill ok">Dentro del límite</span> La regleta trabaja con margen.'}
ELD.APA.forEach((_,i)=>$('re'+i).addEventListener('change',reg));['reH','reP'].forEach(k=>$(k).addEventListener('input',reg));
$('reRes').addEventListener('click',()=>{ELD.APA.forEach((a,i)=>{$('re'+i).checked=!!a[2]});$('reH').value=4;$('reP').value=.2;reg()});reg();
})();
