/* ===== Simulación 2 · LED y símbolos ===== */
(function(){
const EJ={ldV:5,ldC:'r',ldN:1,ldI:10,ldR:100,ldD:100};
const lee=()=>{const c=ELR.LEDS[$('ldC').value];return {V:rv('ldV'),vf:c[1],n:rv('ldN'),R:rv('ldR'),I:rv('ldI')/1000,D:rv('ldD')/100,c:c[2],nom:c[0]}};
function calc(){const o=lee(),r=ELR.led(o),e=ELR.luz(r.i);['ldV','ldN','ldI','ldD'].forEach(k=>{$(k+'V').textContent=nf(rv(k),1)});
 kcards('ldKp',[['Tensión en la resistencia',nf(r.vr,2)+' V',nf(o.V,1)+' − '+nf(o.n*o.vf,2)+' de los LED'],['Resistencia ideal',r.id==null?'—':nf(r.id,1)+' Ω','para '+nf(o.I*1000,0)+' mA'],['Valor comercial',r.rec==null?'—':FIG.ohm(r.rec),'el siguiente por arriba (E12)'],['Corriente real',nf(r.i*1000,2)+' mA','con '+FIG.ohm(o.R)],['Potencia en la resistencia',nf(r.pr*1000,1)+' mW',r.pr>.25?'¡más de 0,25 W!':'las de taller aguantan 250 mW'],['Corriente media',nf(r.im*1000,2)+' mA','con PWM al '+nf(o.D*100,0)+' %']]);
 $('ldFig').innerHTML=FIG.ledCirc({...o,i:r.i});$('ldFig2').innerHTML=FIG.resistor(o.R);$('ldFig3').innerHTML=FIG.pwm(o.D);
 $('ldTxt').innerHTML={no:r.vr?'<span class="pill ko">No se ve</span> Pasa muy poca corriente: la resistencia es demasiado grande.':'<span class="pill ko">No se ve</span> La fuente no llega a la tensión que piden los LED en serie. Quita alguno o sube la tensión.',deb:'<span class="pill ko">Luce poco</span> Sirve como testigo. Para más luz, baja la resistencia.',ok:'<span class="pill ok">Luce bien</span> La corriente está entre 5 y 20 mA: segura para el LED y para un pin.',pel:'<span class="pill ko">Se calienta</span> Más de 20 mA: durará poco y un pin de Arduino Uno no debería darlos.',que:'<span class="pill ko">LED quemado</span> Demasiada corriente. El PWM no lo salva: en cada pulso recibe la corriente completa.'}[e];
 $('ldBest').disabled=r.rec==null}
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',calc));
$('ldBest').addEventListener('click',()=>{const r=ELR.led(lee());if(r.rec!=null){$('ldR').value=Math.min(10000,Math.max(47,r.rec));calc()}});
$('ldRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});calc()});
calc();
clasificador({caja:'syBox',out:'syOut',btn:'syChk',res:'syRes',pre:'sy',ops:ELR.NSIM,filas:ELR.SIMB.map((s,i)=>[`<span class="simb">${FIG.simbolo({res:'re',led:'le',npn:'tr',ldr:'ld',pul:'pu',dio:'di',mot:'mo',con:'co'}[s[0]],i+1)}</span>Símbolo ${i+1}`,s[1],s[2]])});
})();
