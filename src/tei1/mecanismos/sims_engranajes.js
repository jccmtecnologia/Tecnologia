/* ===== Simulación 2 · Engranajes ===== */
(function(){
let ph=0,modo='simple';
function fig(){const z1=rv('enZ1'),z2=rv('enZ2');$('enFig').innerHTML=modo==='simple'?FIG.engr(z1,z2,ph,rv('enM')*(z1+z2)/2):FIG.tren([z1,z2,rv('enZ3'),rv('enZ4')],ph)}
function pinta(){
 const t=$('enTipo').value,m=rv('enM'),z1=rv('enZ1'),z2=rv('enZ2'),z3=rv('enZ3'),z4=rv('enZ4'),n1=rv('enN'),M1=rv('enMo'),eta=rv('enEta')/100;
 [['enMV',nf(m,1)],['enZ1V',z1],['enZ2V',z2],['enZ3V',z3],['enZ4V',z4],['enNV',nf(n1,0)],['enMoV',nf(M1,1)],['enEtaV',nf(eta*100,0)]].forEach(a=>$(a[0]).textContent=a[1]);
 document.querySelectorAll('.enC').forEach(e=>e.hidden=t==='simple');
 if(t==='simple'){
  const x=MEC.engr({m,z1,z2,n1,M1,eta});
  modo='simple';fig();
  kcards('enKp',[['Relación i = n₂/n₁',nf(x.i,3),'i = z₁ / z₂'],['Velocidad de salida n₂',nf(x.n2,0)+' rpm','n₂ = n₁ · z₁/z₂'],['Par de salida M₂',nf(x.M2,2)+' N·m','M₂ = η · M₁ / i'],['Distancia entre ejes a',nf(x.a,1)+' mm','a = m · (z₁ + z₂) / 2'],['Diámetro primitivo d₁',nf(x.d1,1)+' mm','d = m · z'],['Diámetro primitivo d₂',nf(x.d2,1)+' mm','d = m · z']]);
  $('enTxt').innerHTML=`Dos ruedas que engranan <b>invierten el sentido de giro</b>. Con ${z1} y ${z2} dientes la rueda conducida gira a ${nf(x.n2,0)} rpm. Para engranar deben tener el <b>mismo módulo</b>.`}
 else{
  const x=MEC.tren([z1,z2,z3,z4],n1,M1,eta);
  modo='tren';fig();
  kcards('enKp',[['Relación total i',nf(x.i,3),'i = (z₁/z₂) · (z₃/z₄)'],['Velocidad de salida n₂',nf(x.n2,0)+' rpm','n₂ = n₁ · i'],['Par de salida M₂',nf(x.M2,2)+' N·m','M₂ = η² · M₁ / i'],['Primera etapa i₁',nf(z1/z2,3),'z₁ / z₂'],['Segunda etapa i₂',nf(z3/z4,3),'z₃ / z₄'],['Rendimiento total',nf(x.eta*100,1)+' %','η² (dos engranes)']]);
  $('enTxt').innerHTML=`En un tren compuesto las relaciones <b>se multiplican</b>: ${nf(z1/z2,3)} × ${nf(z3/z4,3)} = ${nf(x.i,3)}. Con dos engranes seguidos el sentido de giro de salida es <b>el mismo</b> que el de entrada. La rueda 2 y la 3 comparten eje.`}}
['enTipo','enM','enZ1','enZ2','enZ3','enZ4','enN','enMo','enEta'].forEach(id=>$(id).addEventListener('input',pinta));
$('enRes').addEventListener('click',()=>{$('enTipo').value='simple';$('enM').value=2;$('enZ1').value=20;$('enZ2').value=60;$('enZ3').value=15;$('enZ4').value=45;$('enN').value=1500;$('enMo').value=2;$('enEta').value=95;pinta()});
const an=ANIM.bind('enAn','enVel',dt=>{ph+=1.6*dt;fig()});
pinta();window.__en={pinta,an,ph:()=>ph};
})();
