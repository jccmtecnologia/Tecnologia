/* ===== Simulación 4 · Brazo y grados de libertad ===== */
(function(){
const EJ={brA:70,brB:-40,brP:12,brQ:10};let meta={x:14,y:8},n=0;const g=AUR.rnd(11);let nota='';
const lee=()=>({a:rv('brA'),b:rv('brB'),p:rv('brP'),q:rv('brQ')});
function calc(){const o=lee(),r=AUR.brazo(o),d=Math.hypot(r.x-meta.x,r.y-meta.y),D=Math.hypot(meta.x,meta.y),max=o.p+o.q,min=Math.abs(o.p-o.q),alc=D<=max+1e-9&&D>=min-1e-9,ll=d<=1;Object.keys(EJ).forEach(k=>{$(k+'V').textContent=nf(rv(k),1)});
 kcards('brKp',[['Posición de la pinza',nf(r.x,1)+'; '+nf(r.y,1),'x; y en cm'],['Caja',nf(meta.x,1)+'; '+nf(meta.y,1),'a '+nf(D,1)+' cm del hombro'],['Distancia a la caja',nf(d,1)+' cm','vale con 1 cm'],['Alcance',nf(min,0)+' a '+nf(max,0)+' cm','resta y suma de los tramos'],['Grados de libertad','2','uno por articulación']]);
 $('brFig').innerHTML=FIG.brazo(o,r,meta,ll);
 $('brTxt').innerHTML=nota||(ll?'<span class="pill ok">La tiene</span> La pinza está sobre la caja.':!alc?'<span class="pill ko">Fuera de alcance</span> '+(D>max?'Está más lejos de lo que mide el brazo estirado. Alarga un tramo o acerca el robot.':'Está demasiado cerca del hombro para este brazo.'):'<span class="pill ko">Aún no</span> Mueve primero el hombro para apuntar y después el codo para ajustar la distancia.')}
const cam=()=>{nota='';calc()};Object.keys(EJ).forEach(k=>$(k).addEventListener('input',cam));$('brRes').addEventListener('click',()=>{meta={x:14,y:8};nota='';ponEj(EJ,calc)()});
$('brNew').addEventListener('click',()=>{const a=(20+g()*140)*AUR.RAD,d=6+g()*20;meta={x:Math.round(d*Math.cos(a)),y:Math.max(2,Math.round(d*Math.sin(a)))};cam()});
const ik=s=>()=>{const o=lee(),r=AUR.angulos({...meta,p:o.p,q:o.q,s});if(!r){cam();return}const a=Math.round(r.a),b=Math.round(r.b);if(r.a<-.5||r.a>180.5||Math.abs(b)>160){nota='<span class="pill ko">Postura imposible</span> El cálculo pide un hombro a '+nf(r.a,0)+'° y un codo a '+nf(r.b,0)+'°, y las articulaciones no llegan. Prueba con la otra postura.';calc();return}
 $('brA').value=a;$('brB').value=b;nota='<span class="pill ok">Calculado</span> Hombro a '+nf(r.a,1)+'° y codo a '+nf(r.b,1)+'°. Se redondean a grados enteros, como en un servo.';calc()};
const alto=s=>()=>{const o=lee(),c=[1,-1].map(k=>AUR.angulos({...meta,p:o.p,q:o.q,s:k}));if(!c[0]){cam();return}const h=c.map(r=>o.p*Math.sin(r.a*AUR.RAD)),i=(h[0]>=h[1])===(s>0)?0:1;ik(i?-1:1)()};
$('brUp').addEventListener('click',alto(1));$('brDn').addEventListener('click',alto(-1));
clasificador({caja:'gdBox',out:'gdOut',btn:'gdChk',res:'gdRes',filas:AUR.GDL,ops:AUR.NGDL,pre:'gd'});
clasificador({caja:'poBox',out:'poOut',btn:'poChk',res:'poRes',filas:AUR.POSI,ops:AUR.NPOSI,pre:'po'});
calc();
})();
