/* ===== Simulación 5 · Robótica: brazo 2R, motores paso a paso y robot móvil diferencial ===== */
(function(){
function brazo(){
 const modo=$('rbModo').value,L1=rv('rbL1'),L2=rv('rbL2');$('rbL1V').textContent=nf(L1,0);$('rbL2V').textContent=nf(L2,0);
 document.querySelector('.rbDir').hidden=modo!=='directa';document.querySelector('.rbInv').hidden=modo!=='inversa';
 if(modo==='directa'){
  const t1=rv('rbT1'),t2=rv('rbT2'),d=AUT.directa({L1,L2,t1,t2});$('rbT1V').textContent=nf(t1,0);$('rbT2V').textContent=nf(t2,0);
  kcards('rbKp',[['Posición x',nf(d.x,2)+' cm','L₁cos θ₁ + L₂cos(θ₁+θ₂)'],['Posición y',nf(d.y,2)+' cm','L₁sen θ₁ + L₂sen(θ₁+θ₂)'],['Codo (x₁; y₁)',nf(d.x1,2)+'; '+nf(d.y1,2)+' cm','extremo del eslabón 1'],['Distancia a la base',nf(d.r,2)+' cm','√(x² + y²)'],['Alcance máximo',nf(d.rmax,0)+' cm','L₁ + L₂'],['Alcance mínimo',nf(d.rmin,0)+' cm','|L₁ − L₂|']]);
  $('rbFig').innerHTML=FIG.brazo(L1,L2,t1,t2);
  $('rbTxt').innerHTML=`Con θ₁ = ${nf(t1,0)}° y θ₂ = ${nf(t2,0)}° la pinza queda en <b>(${nf(d.x,2)}; ${nf(d.y,2)}) cm</b>. La cinemática directa siempre tiene una única solución.${d.y<0?' <b>¡Cuidado!</b> La pinza queda por debajo de la mesa (y &lt; 0).':''}`}
 else{
  const x=rv('rbX'),y=rv('rbY'),codo=$('rbCodo').value,s=AUT.inversa({L1,L2,x,y,codo});$('rbXV').textContent=nf(x,1);$('rbYV').textContent=nf(y,1);
  if(!s.ok){kcards('rbKp',[['Destino',`(${nf(x,1)}; ${nf(y,1)}) cm`,'distancia '+nf(s.r,2)+' cm'],['Alcanzable','No',s.r>s.rmax?'más lejos que L₁ + L₂':'más cerca que |L₁ − L₂|'],['Alcance máximo',nf(s.rmax,0)+' cm','L₁ + L₂'],['Alcance mínimo',nf(s.rmin,0)+' cm','|L₁ − L₂|']]);
   $('rbFig').innerHTML=FIG.brazo(L1,L2,Math.atan2(y,x)*180/Math.PI,0,[x,y]);$('rbTxt').innerHTML=`<span class="pill ko">Fuera del espacio de trabajo</span> El punto está a ${nf(s.r,2)} cm de la base; el brazo solo llega entre ${nf(s.rmin,0)} y ${nf(s.rmax,0)} cm.`;return}
  const c=AUT.directa({L1,L2,t1:s.t1,t2:s.t2});
  kcards('rbKp',[['Destino',`(${nf(x,1)}; ${nf(y,1)}) cm`,'distancia '+nf(s.r,2)+' cm'],['Alcanzable','Sí','entre |L₁ − L₂| y L₁ + L₂'],['Ángulo del hombro θ₁',nf(s.t1,2)+'°','atan2(y, x) − atan2(L₂sen θ₂, L₁ + L₂cos θ₂)'],['Ángulo del codo θ₂',nf(s.t2,2)+'°','±acos[(x² + y² − L₁² − L₂²)/(2L₁L₂)]'],['Comprobación x',nf(c.x,2)+' cm','cinemática directa'],['Comprobación y',nf(c.y,2)+' cm','cinemática directa']]);
  $('rbFig').innerHTML=FIG.brazo(L1,L2,s.t1,s.t2,[x,y]);
  $('rbTxt').innerHTML=`<span class="pill ok">Alcanzable</span> Hay dos soluciones (codo arriba y codo abajo) salvo en el borde del espacio de trabajo. ${c.y1<0?'En esta configuración <b>el codo queda bajo la mesa</b>: prueba la otra.':''}`}}
['rbL1','rbL2','rbT1','rbT2','rbX','rbY'].forEach(id=>$(id).addEventListener('input',brazo));['rbModo','rbCodo'].forEach(id=>$(id).addEventListener('change',brazo));
$('rbRes').addEventListener('click',()=>{$('rbModo').value='directa';$('rbCodo').value='abajo';[['rbL1',20],['rbL2',15],['rbT1',45],['rbT2',60],['rbX',20],['rbY',15]].forEach(([k,v])=>{$(k).value=v});brazo()});
function motor(){
 const alfa=+$('ppA').value,micro=+$('ppM').value,i=rv('ppI'),dth=rv('ppD'),f=rv('ppF');$('ppIV').textContent=nf(i,0);$('ppDV').textContent=nf(dth,1);$('ppFV').textContent=nf(f,0);
 const p=AUT.pasos({alfa,micro,i,dth,f});
 kcards('ppKp',[['Resolución en la articulación',nf(p.res,4)+'°','α / (micropasos · i)'],['Pasos por vuelta de la articulación',nf(p.vuelta,0),'360° / resolución'],['Pasos que hay que enviar',nf(p.N,0),'Δθ / resolución, redondeado'],['Error de posicionamiento',nf(p.err,4)+'°','|N · resolución − Δθ|'],['Tiempo del movimiento',nf(p.t,3)+' s','N / f'],['Velocidad de la articulación',nf(p.w,2)+' °/s','f · resolución']]);
 $('ppTxt').innerHTML=p.err>1e-9?`El giro pedido no es un número entero de pasos: el robot se queda a ${nf(p.err,4)}° del objetivo. Más micropasos o más reducción afinan la posición, pero hacen el movimiento más lento.`:`El giro es un número exacto de pasos: no hay error de posicionamiento.`}
['ppI','ppD','ppF'].forEach(id=>$(id).addEventListener('input',motor));['ppA','ppM'].forEach(id=>$(id).addEventListener('change',motor));
function movil(){
 const r=rv('dfR'),b=rv('dfB'),nI=rv('dfI'),nD=rv('dfD'),t=rv('dfT');[['dfRV',r,1],['dfBV',b,1],['dfIV',nI,0],['dfDV',nD,0],['dfTV',t,1]].forEach(([i,v,d])=>{$(i).textContent=nf(v,d)});
 const m=AUT.diferencial({r,b,nI,nD,t});
 kcards('dfKp',[['Velocidad rueda izquierda',nf(m.vI,2)+' cm/s','r · ω<sub>I</sub>'],['Velocidad rueda derecha',nf(m.vD,2)+' cm/s','r · ω<sub>D</sub>'],['Velocidad del robot v',nf(m.v,2)+' cm/s','(v<sub>D</sub> + v<sub>I</sub>) / 2'],['Velocidad de giro ω',nf(m.wd,2)+' °/s','(v<sub>D</sub> − v<sub>I</sub>) / b'],['Radio de giro R',m.R===null?'Recto':nf(m.R,2)+' cm','v / ω'],['Ángulo girado',nf(m.th,2)+'°','ω · t'],['Posición final x',nf(m.x,2)+' cm','R · sen θ'],['Posición final y',nf(m.y,2)+' cm','R · (1 − cos θ)'],['Distancia recorrida',nf(m.d,2)+' cm','|v| · t']]);
 $('dfFig').innerHTML=FIG.trayectoria(m);
 $('dfTxt').innerHTML=m.R===null&&Math.abs(m.v)<1e-9?'Las dos ruedas están paradas: el robot no se mueve.':m.R===null?'Las dos ruedas giran igual: el robot avanza en <b>línea recta</b>.':Math.abs(m.v)<1e-9?'Las ruedas giran igual en sentidos contrarios: el robot <b>gira sobre sí mismo</b>.':`El robot describe un arco de radio <b>${nf(Math.abs(m.R),2)} cm</b> hacia la ${m.w>0?'izquierda':'derecha'}.`}
['dfR','dfB','dfI','dfD','dfT'].forEach(id=>$(id).addEventListener('input',movil));
$('dfRes').addEventListener('click',()=>{[['dfR',3.3],['dfB',14],['dfI',40],['dfD',60],['dfT',5]].forEach(([k,v])=>{$(k).value=v});movil()});
brazo();motor();movil();window.__rb={brazo,motor,movil};
})();
