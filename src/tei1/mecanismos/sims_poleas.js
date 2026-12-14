/* ===== Simulación 1 · Poleas y correa ===== */
(function(){
let ph=0,xn2=0;
function fig(){$('plFig').innerHTML=FIG.poleas(rv('plD1'),rv('plD2'),rv('plN'),xn2,rv('plC'),ph)}
function pinta(){
 const n1=rv('plN'),d1=rv('plD1'),d2=rv('plD2'),M1=rv('plM'),eta=rv('plEta')/100,C=rv('plC');
 $('plNV').textContent=nf(n1,0);$('plD1V').textContent=nf(d1,0);$('plD2V').textContent=nf(d2,0);$('plMV').textContent=nf(M1,1);$('plEtaV').textContent=nf(eta*100,0);$('plCV').textContent=nf(C,0);
 const x=MEC.polea({n1,d1,d2,M1,eta,C});
 xn2=x.n2;fig();
 kcards('plKp',[['Relación i = n₂/n₁',nf(x.i,3),'i = D₁ / D₂'],['Velocidad de salida n₂',nf(x.n2,0)+' rpm','n₂ = n₁ · D₁/D₂'],['Par de salida M₂',nf(x.M2,2)+' N·m','M₂ = η · M₁ / i'],['Potencia de salida P₂',eng(x.P2,'W'),'P₂ = η · P₁ · P₁ = '+eng(x.P1,'W')],['Velocidad de la correa',nf(x.v,2)+' m/s','v = π · D₁ · n₁'],['Longitud de la correa',nf(x.L,0)+' mm','≈ 2C + π(D₁+D₂)/2 + (D₂−D₁)²/4C']]);
 $('plTxt').innerHTML=x.i<1?`La polea conducida es mayor que la motriz: la transmisión es un <b>reductor</b>. La velocidad baja a ${nf(x.n2,0)} rpm y el par se multiplica por ${nf(x.M2/M1,2)}.`:x.i>1?`La polea conducida es menor que la motriz: la transmisión es un <b>multiplicador</b>. La velocidad sube a ${nf(x.n2,0)} rpm y el par baja a ${nf(x.M2,2)} N·m.`:`Las dos poleas son iguales: la velocidad no cambia (el par sólo baja por el rendimiento).`}
['plN','plD1','plD2','plM','plEta','plC'].forEach(id=>$(id).addEventListener('input',pinta));
$('plRes').addEventListener('click',()=>{$('plN').value=1500;$('plD1').value=60;$('plD2').value=120;$('plM').value=2;$('plEta').value=95;$('plC').value=400;pinta()});
const an=ANIM.bind('plAn','plVel',dt=>{ph+=1.6*dt;fig()});
pinta();window.__pl={pinta,an,ph:()=>ph};
})();
