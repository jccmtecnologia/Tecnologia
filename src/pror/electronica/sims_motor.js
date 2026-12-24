/* ===== Simulación 4 · Motor y transistor ===== */
(function(){
const EJ={trV:6,trI:300,trB:4700,trG:100,trP:5,trW:100};
const lee=()=>({V:rv('trV'),I:rv('trI')/1000,Rb:rv('trB'),g:rv('trG'),vp:rv('trP')});
function calc(){const o=lee(),r=ELR.trans(o),D=rv('trW')/100,di=$('trD').checked,ex=r.ib>ELR.PIN+1e-9;['trV','trI','trG','trW'].forEach(k=>{$(k+'V').textContent=nf(rv(k),1)});
 kcards('trKp',[['Corriente de base',nf(r.ib*1000,2)+' mA','la pone el pin'],['Corriente del motor',nf(r.ic*1000,1)+' mA','máxima posible: '+nf(r.is*1000,1)+' mA'],['Tensión del transistor',nf(r.vce,2)+' V',r.sat?'saturado: interruptor cerrado':'en zona activa'],['Tensión del motor',nf(r.vm,2)+' V','de '+nf(o.V,1)+' V'],['Media con PWM',nf(r.vm*D,2)+' V','al '+nf(D*100,0)+' %'],['Calor en el transistor',nf(r.P*1000,1)+' mW',r.P>.5?'necesita disipador':'mientras conduce'],['Base recomendada',FIG.ohm(r.rec),'con margen 3: '+nf(r.ibr*1000,2)+' mA']]);
 $('trFig').innerHTML=FIG.trCirc(o,r,di);$('trFig2').innerHTML=FIG.recta({g:o.g,is:r.is,ib:r.ib,ic:r.ic});
 $('trTxt').innerHTML=ex?'<span class="pill ko">Pin sobrecargado</span> La base pide más de 20 mA. '+(r.ibr>ELR.PIN+1e-9?'Ni con la resistencia recomendada vale: hace falta un transistor con más ganancia, un MOSFET o un controlador de motores.':'Sube la resistencia de base.'):!r.sat?'<span class="pill ko">A medio cerrar</span> El transistor no llega a saturarse: el motor va flojo y el transistor se calienta. Baja la resistencia de base.':!di?'<span class="pill ko">Falta el diodo</span> Funciona, pero al apagarse el motor crea un pico de tensión que puede destruir el transistor.':r.ib<ELR.MAR*r.is/o.g-1e-9?'<span class="pill ok">Funciona</span> Está saturado, aunque con poco margen: si la ganancia real es menor, dejará de estarlo.':'<span class="pill ok">Buen diseño</span> Saturado con margen, dentro del límite del pin y con el diodo puesto.'}
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',calc));$('trD').addEventListener('change',calc);
$('trBest').addEventListener('click',()=>{$('trB').value=Math.max(47,ELR.trans(lee()).rec);calc()});
$('trRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});$('trD').checked=false;calc()});
calc();
})();
