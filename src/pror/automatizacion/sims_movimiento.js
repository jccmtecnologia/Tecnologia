/* ===== Simulación 3 · Robot de dos ruedas ===== */
(function(){
const EJ={moI:20,moD:16,moL:12,moT:3},PIS=['Para ir recto, las dos ruedas a la misma velocidad. Distancia = velocidad · tiempo.','La curva es un cuarto de vuelta de 60 cm de radio. La rueda de fuera es la izquierda y tiene que ir algo más deprisa.','Un cuarto de vuelta de 40 cm de radio hacia la izquierda: ¿qué rueda queda por fuera?','Media vuelta de 25 cm de radio: termina al lado de donde empezó, mirando hacia atrás.'];
function calc(){const o={vi:rv('moI'),vd:rv('moD'),L:rv('moL'),t:rv('moT')},r=AUR.ruedas(o),m=AUR.METAS[rv('moM')],d=Math.hypot(r.f[0]-m.x,r.f[1]-m.y),g=r.g/AUR.RAD,rec=!isFinite(r.R);Object.keys(EJ).forEach(k=>{$(k+'V').textContent=nf(rv(k),1)});
 kcards('moKp',[['Velocidad del robot',nf(r.v,1)+' cm/s','media de las dos ruedas'],['Giro',nf(Math.abs(r.w)/AUR.RAD,1)+' °/s',rec?'no gira':r.w<0?'a la derecha':'a la izquierda'],['Radio de la curva',rec?'recta':nf(Math.abs(r.R),1)+' cm',rec?'las dos ruedas van igual':'desde el centro del robot'],['Ángulo girado',nf(Math.abs(g),1)+'°','en '+nf(o.t,1)+' s'],['Posición final',nf(r.f[0],1)+'; '+nf(r.f[1],1),'x; y en cm'],['Distancia a la meta',nf(d,1)+' cm','meta en '+m.x+'; '+m.y]]);
 $('moFig').innerHTML=FIG.tray(o,r,m);
 $('moTxt').innerHTML=d<=AUR.TOL?'<span class="pill ok">Ha llegado</span> Error de '+nf(d,1)+' cm.':o.t===0||(!o.vi&&!o.vd)?'<span class="pill ko">Parado</span> Da velocidad a las ruedas y algo de tiempo.':Math.abs(r.v)<1e-9?'<span class="pill ko">Gira en el sitio</span> Las ruedas van igual de rápido en sentidos contrarios: gira sin avanzar.':'<span class="pill ko">Aún no</span> '+(rec?'Va en línea recta.':'Gira a la '+(r.w<0?'derecha':'izquierda')+'. La rueda '+(Math.abs(o.vi)>Math.abs(o.vd)?'izquierda':'derecha')+' es la que más corre.')}
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',calc));$('moM').addEventListener('change',calc);$('moRes').addEventListener('click',ponEj(EJ,calc));
/* 90° en el sitio: de las velocidades de 5 a 30 cm/s, la que mejor encaja con un tiempo en décimas de segundo */
$('moSpin').addEventListener('click',()=>{const L=rv('moL');let m=[9];for(let v=5;v<=30;v++){const e=Math.PI*L/4/v,t=Math.round(e*10)/10,d=Math.abs(t/e-1);if(d<m[0]-1e-9)m=[d,v,t]}$('moI').value=m[1];$('moD').value=-m[1];$('moT').value=m[2];calc()});
$('moTip').addEventListener('click',()=>{$('moTxt').textContent='💡 '+PIS[rv('moM')]});
calc();
})();
