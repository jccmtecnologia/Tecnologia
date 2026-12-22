/* ===== Simulación 4 · Transmitir el giro ===== */
(function(){
$('giK').innerHTML=ESM.TRA.map(t=>`<option value="${t[0]}">${t[1]}</option>`).join('');const EJ={giK:'correa',gi1:20,gi2:40,giN:100,giA:0},vz=()=>['engranajes','cadena'].includes($('giK').value);
function giro(){const q={k:$('giK').value,a:rv('gi1'),b:rv('gi2'),n:rv('giN')},o=ESM.giro(q),ang=rv('giA'),u=vz()?' dientes':' mm';['gi1','gi2','giN','giA'].forEach(k=>{$(k+'V').textContent=nf(rv(k),0)});document.querySelectorAll('.giU').forEach(e=>{e.textContent=u});$('giFig').innerHTML=FIG.giroF({...q,ang,o});
 kcards('giKp',[['Relación de transmisión',nf(o.i,3),'i = n₂/n₁ = '+nf(q.a,0)+'/'+nf(q.b,0)],['Velocidad de salida',nf(o.n2,1)+' rpm','n₂ = n₁ · i'],['Fuerza de giro','× '+nf(1/o.i,2),'el par, sin contar rozamientos'],['Sentido',o.s>0?'el mismo':'contrario','de la rueda conducida'],['La conducida ha girado',nf(ang*o.i,1)+'°','cuando la motriz gira '+nf(ang,0)+'°']]);
 $('giTxt').innerHTML=o.i<1?'<span class="pill ok">Reductor</span> Sale más despacio y con más fuerza de giro.':o.i>1?'<span class="pill ok">Multiplicador</span> Sale más deprisa y con menos fuerza de giro.':'<span class="pill ok">Misma velocidad</span> Solo lleva el giro a otro sitio.'}
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',giro));$('giRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});giro()});giro();
const E2={tn1:10,tn2:40,tn3:12,tn4:36,tnN:1200};
function tren(){const z=[1,2,3,4].map(i=>rv('tn'+i)),n=rv('tnN'),o=ESM.tren({z,n});Object.keys(E2).forEach(k=>{$(k+'V').textContent=nf(rv(k),0)});$('tnFig').innerHTML=FIG.trenF({z});
 kcards('tnKp',[['Primera pareja',nf(o.i1,3),'Z₁/Z₂'],['Segunda pareja',nf(o.i2,3),'Z₃/Z₄'],['Relación total',nf(o.i,4),'se multiplican'],['Eje intermedio',nf(o.n2,1)+' rpm','Z₂ y Z₃ giran juntas'],['Salida',nf(o.n4,1)+' rpm','en el mismo sentido que la entrada']]);
 $('tnTxt').innerHTML=o.i<1-1e-9?`<span class="pill ok">Reductor</span> La salida da una vuelta por cada ${nf(1/o.i,1)} de la entrada.`:o.i>1+1e-9?`<span class="pill ok">Multiplicador</span> La salida da ${nf(o.i,1)} vueltas por cada una de la entrada.`:'<span class="pill ok">Misma velocidad</span> Las dos parejas se compensan.'}
Object.keys(E2).forEach(k=>$(k).addEventListener('input',tren));$('tnRes').addEventListener('click',()=>{Object.entries(E2).forEach(([k,x])=>{$(k).value=x});tren()});tren();
})();
