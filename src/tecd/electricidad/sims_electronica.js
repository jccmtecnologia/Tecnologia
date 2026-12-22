/* ===== Simulación 5 · LED y luz nocturna ===== */
(function(){
const EJ={ldV:9,ldC:'r',ldR:820};
function led(){const c=ELD.LEDS[$('ldC').value],V=rv('ldV'),R=rv('ldR'),inv=$('ldI').checked,r=ELD.led({V,vf:c[1],R,inv}),q=ELD.luce(r.i);$('ldVV').textContent=nf(V,1);
 $('ldFig').innerHTML=FIG.ledC({V,R,c:c[2],inv,i:r.i});$('ldFig2').innerHTML=FIG.resistor(R);
 kcards('ldKp',[['Tensión que sobra',V>c[1]?nf(V-c[1],2)+' V':'—',nf(V,1)+' − '+nf(c[1],1)+' del LED'],['Resistencia para 10 mA',r.id==null?'—':nf(r.id,0)+' Ω','R = V/I'],['Valor comercial',r.rec==null?'—':FIG.ohm(r.rec),'el siguiente por arriba'],['Intensidad',nf(r.i*1000,2)+' mA','con '+FIG.ohm(R)],['Potencia en la resistencia',nf(r.P*1000,1)+' mW',r.P>.25?'¡más de 0,25 W!':'las de taller aguantan 250 mW']]);
 $('ldTxt').innerHTML=inv?'<span class="pill ko">Al revés</span> El LED solo deja pasar la corriente del ánodo (+) al cátodo (−). Gíralo.':V<=c[1]?'<span class="pill ko">Falta tensión</span> La pila no llega a lo que pide este color.':{no:'<span class="pill ko">No se ve</span> Pasa tan poca corriente que no se aprecia.',poco:'<span class="pill ko">Luce poco</span> Vale como testigo. Baja la resistencia para tener más luz.',bien:'<span class="pill ok">Luce bien</span> Entre 5 y 20 mA: correcto.',caliente:'<span class="pill ko">Se calienta</span> Más de 20 mA: durará poco.',quema:'<span class="pill ko">LED quemado</span> Demasiada corriente. Sube la resistencia.'}[q];$('ldBest').disabled=r.rec==null}
['ldV','ldC','ldR','ldI'].forEach(k=>$(k).addEventListener('input',led));
$('ldBest').addEventListener('click',()=>{const r=ELD.led({V:rv('ldV'),vf:ELD.LEDS[$('ldC').value][1],R:rv('ldR')});if(r.rec!=null){$('ldR').value=Math.max(47,r.rec);led()}});
$('ldRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});$('ldI').checked=false;led()});led();
const luz=()=>{const x=10**rv('noE');return x<100?Math.round(x*10)/10:Math.round(x)};
function noche(){const E=luz(),R=rv('noR'),r=ELD.noche({E,R}),on=r.i>.0005;$('noEV').textContent=nf(E,1);$('noFig').innerHTML=FIG.nocheC({E,R,r});
 kcards('noKp',[['Resistencia de la LDR',FIG.ohm(r.Rs),'baja cuando hay luz'],['Tensión en la base',nf(r.vb,2)+' V','hacen falta 0,7 V'],['Intensidad del LED',nf(r.i*1000,2)+' mA','18,2 mA como máximo'],['Empieza a encender',nf(r.E0,1)+' lux','por debajo de esa luz']]);
 $('noTxt').innerHTML=!on?'<span class="pill ok">Apagada</span> Hay luz: la LDR se lleva la corriente y la base no llega a 0,7 V.':r.i<.005?'<span class="pill ko">Luce poco</span> El transistor está a medio abrir.':'<span class="pill ok">Encendida</span> Está oscuro: la base recibe corriente y el transistor deja pasar la del LED.'}
['noE','noR'].forEach(k=>$(k).addEventListener('input',noche));$('noRes').addEventListener('click',()=>{$('noE').value=1;$('noR').value=22000;noche()});noche();
})();
