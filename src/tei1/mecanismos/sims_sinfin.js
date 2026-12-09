/* ===== Simulación 3 · Tornillo sin fin y corona ===== */
(function(){
let ph=0;
function fig(){$('sfFig').innerHTML=FIG.sinfin(rv('sfE'),rv('sfZ'),ph)}
function pinta(){
 const e=rv('sfE'),Z=rv('sfZ'),n=rv('sfN'),M1=rv('sfM'),eta=rv('sfEta')/100;
 [['sfEV',e],['sfZV',Z],['sfNV',nf(n,0)],['sfMV',nf(M1,1)],['sfEtaV',nf(eta*100,0)]].forEach(a=>$(a[0]).textContent=a[1]);
 const x=MEC.sinfin({n,e,Z,M1,eta});
 fig();
 kcards('sfKp',[['Relación i = n₂/n₁',nf(x.i,4),'i = z₁ / Z'],['Reducción 1 : '+nf(x.red,1),nf(x.red,2),'Z / z₁ vueltas del tornillo por vuelta de la corona'],['Velocidad de la corona n₂',nf(x.n2,1)+' rpm','n₂ = n · z₁/Z'],['Par de la corona M₂',nf(x.M2,2)+' N·m','M₂ = η · M₁ / i'],['Potencia de salida P₂',eng(eta*MEC.pot(M1,n),'W'),'P₂ = η · M₁ · ω'],['¿Irreversible?',x.irrev?'Sí':'No','Autoblocante si η < 50 % (orientativo)']]);
 $('sfTxt').innerHTML=`Cada vuelta de la corona necesita ${nf(x.red,1)} vueltas del tornillo: es una <b>reducción muy grande en una sola etapa</b>. ${x.irrev?'Con este rendimiento la corona no puede mover al tornillo: el mecanismo es <b>irreversible</b> (autoblocante), útil en cabrestantes y elevadores.':'Con este rendimiento el mecanismo podría ser <b>reversible</b>: la corona podría arrastrar al tornillo.'} Los ejes se cruzan a 90º.`}
['sfE','sfZ','sfN','sfM','sfEta'].forEach(id=>$(id).addEventListener('input',pinta));
$('sfRes').addEventListener('click',()=>{$('sfE').value=1;$('sfZ').value=40;$('sfN').value=1500;$('sfM').value=1;$('sfEta').value=40;pinta()});
const an=ANIM.bind('sfAn','sfVel',dt=>{ph+=4*dt;fig()});
pinta();window.__sf={pinta,an,ph:()=>ph};
})();
