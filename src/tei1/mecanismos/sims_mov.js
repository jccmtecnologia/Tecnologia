/* ===== Simulación 4 · Transformación del movimiento ===== */
(function(){
let ph=0,thA=null;
const th0=()=>thA==null?rv('mvT'):thA;
function pinta(){
 const t=$('mvTipo').value,m=rv('mvM'),z=rv('mvZ'),p=rv('mvP'),e=rv('mvE'),n=rv('mvN'),r=rv('mvR'),Lb=rv('mvL'),th=th0();
 [['mvMV',nf(m,1)],['mvZV',z],['mvPV',nf(p,1)],['mvEV',e],['mvNV',nf(n,0)],['mvRV',nf(r,0)],['mvLV',nf(Lb,0)],['mvTV',nf(th,0)]].forEach(a=>$(a[0]).textContent=a[1]);
 document.querySelectorAll('.mvK').forEach(x=>x.hidden=t!=='cremallera');
 document.querySelectorAll('.mvS').forEach(x=>x.hidden=t!=='tornillo');
 document.querySelectorAll('.mvB').forEach(x=>x.hidden=t!=='biela');
 document.querySelectorAll('.mvV').forEach(x=>x.hidden=t==='biela');
 if(t==='cremallera'){
  const x=MEC.cremallera({m,z,n});$('mvFig').innerHTML=FIG.cremallera(z,ph);
  kcards('mvKp',[['Avance por vuelta',nf(x.av,1)+' mm','π · m · z'],['Velocidad lineal',nf(x.v,1)+' mm/s','v = π·m·z·n / 60'],['Velocidad lineal',nf(x.v*.06,2)+' m/min','1 mm/s = 0,06 m/min'],['Diámetro primitivo',nf(x.d,1)+' mm','d = m · z']]);
  $('mvTxt').innerHTML=`El giro del piñón se convierte en un <b>movimiento rectilíneo</b> de la cremallera, que avanza ${nf(x.av,1)} mm por cada vuelta. Es <b>reversible</b>: la cremallera también puede hacer girar al piñón (dirección de un coche, taladro de columna).`}
 else if(t==='tornillo'){
  const x=MEC.tornillo({p,e,n});$('mvFig').innerHTML=FIG.tornillo(p,e,ph);
  kcards('mvKp',[['Avance por vuelta',nf(x.av,1)+' mm','paso × entradas'],['Velocidad lineal',nf(x.v,2)+' mm/s','v = p·e·n / 60'],['Velocidad lineal',nf(x.v*.06,3)+' m/min','1 mm/s = 0,06 m/min'],['Tiempo para 100 mm',nf(100/x.v,1)+' s','t = 100 / v']]);
  $('mvTxt').innerHTML=`El giro del tornillo se convierte en un <b>desplazamiento rectilíneo</b> de la tuerca: avanza ${nf(x.av,1)} mm por vuelta. Con un paso pequeño se obtiene mucha fuerza y poca velocidad (gatos, prensas, husillos de impresoras 3D). Suele ser <b>irreversible</b>.`}
 else{
  const x=MEC.biela({r,L:Lb,th});$('mvFig').innerHTML=FIG.biela(r,Lb,th);
  kcards('mvKp',[['Posición x del émbolo',nf(x.x,1)+' mm','x = r·cos θ + √(L² − r²·sen² θ)'],['Carrera',nf(x.carrera,1)+' mm','c = 2 · r'],['x máxima',nf(x.xmax,1)+' mm','L + r (punto muerto superior)'],['x mínima',nf(x.xmin,1)+' mm','L − r (punto muerto inferior)']]);
  $('mvTxt').innerHTML=`La <b>manivela</b> gira y el émbolo se mueve en línea recta con una carrera de ${nf(x.carrera,1)} mm. En los puntos muertos (θ = 0º y 180º) el émbolo cambia de sentido y la biela no puede hacer girar a la manivela.`}}
$('mvT').addEventListener('input',()=>{thA=null});
['mvTipo','mvM','mvZ','mvP','mvE','mvN','mvR','mvL','mvT'].forEach(id=>$(id).addEventListener('input',pinta));
$('mvRes').addEventListener('click',()=>{$('mvTipo').value='cremallera';$('mvM').value=2;$('mvZ').value=20;$('mvP').value=2;$('mvE').value=1;$('mvN').value=120;$('mvR').value=30;$('mvL').value=100;$('mvT').value=50;pinta()});
const an=ANIM.bind('mvAn','mvVel',dt=>{if($('mvTipo').value==='biela'){thA=(th0()+80*dt)%360;$('mvT').value=Math.round(thA/5)*5;pinta()}else{ph+=(($('mvTipo').value==='tornillo')?4:1.6)*dt;pinta()}});
pinta();window.__mv={pinta,an,ph:()=>ph,th:()=>th0()};
})();
