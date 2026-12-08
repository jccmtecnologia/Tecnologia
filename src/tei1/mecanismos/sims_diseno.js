/* ===== Simulación 5 · Soportes y uniones, diseño y selección, ensayo simulado y proyecto ===== */
(function(){
/* ---- A · unión a cortadura y elección de la unión ---- */
function unir(){
 const F=rv('unF')*1000,n=+$('unN').value,d=rv('unD'),tadm=+$('unMat').value;
 $('unFV').textContent=nf(rv('unF'),1);$('unDV').textContent=nf(d,0);
 const x=MEC.union({F,n,d,tadm});$('unFig').innerHTML=FIG.union(n);
 kcards('unKp',[['Sección del pasador A',nf(x.A,1)+' mm²','A = π·d²/4'],['Tensión cortante τ',nf(x.tau,1)+' MPa','τ = F / (n·A)'],['Coeficiente de seguridad',nf(x.cs,2),'τadm / τ'],['Diámetro mínimo',nf(x.dmin,1)+' mm','√(4F / (n·π·τadm))']]);
 $('unTxt').innerHTML=x.ok?`La tensión (${nf(x.tau,1)} MPa) es menor que la admisible (${nf(tadm,0)} MPa): el pasador <b>resiste</b>, con un coeficiente de seguridad de ${nf(x.cs,2)}.`:`La tensión (${nf(x.tau,1)} MPa) supera la admisible (${nf(tadm,0)} MPa): el pasador <b>no resiste</b>. Hace falta un diámetro de al menos ${nf(x.dmin,1)} mm, más pasadores o una cortadura doble.`;
 const u=MEC.eligeUnion({des:$('ueDes').value==='1',carga:$('ueCar').value,mat:$('ueMat').value});
 $('ueOut').innerHTML=`Unión recomendada: <b>${u}</b>.`}
['unF','unN','unD','unMat','ueDes','ueCar','ueMat'].forEach(id=>$(id).addEventListener('input',unir));
/* ---- B · diseño y selección de la transmisión ---- */
const NOM={una:'una pareja de engranajes (o de poleas)',dos:'un tren de dos etapas',sinfin:'un tornillo sin fin con corona',fuera:'ninguna transmisión simple'};
function disenar(){
 const n1=rv('dsN1'),n2=rv('dsN2'),P=rv('dsP'),eta=rv('dsEta')/100;
 [['dsN1V',nf(n1,0)],['dsN2V',nf(n2,0)],['dsPV',nf(P,0)],['dsEtaV',nf(eta*100,0)]].forEach(a=>$(a[0]).textContent=a[1]);
 const d=MEC.diseno({n1,n2,eta});
 if(d.tipo==='fuera'){kcards('dsKp',[['Relación necesaria',nf(d.i,4),'i = n₂/n₁'],['Reducción o multiplicación',nf(d.R,1),'R = máx(i, 1/i)']]);
  $('dsTxt').innerHTML=`Con R = ${nf(d.R,1)} no hay una solución sencilla: hace falta combinar un sin fin con otra etapa, o cambiar la velocidad del motor.`;return}
 const M1=MEC.par(P,n1),M2=d.etaT*M1/d.ir;
 kcards('dsKp',[['Relación necesaria',nf(d.i,4),'i = n₂/n₁'],['Solución',d.tipo==='una'?'1 pareja':d.tipo==='dos'?'2 etapas':'Sin fin','R = '+nf(d.R,1)],['Dientes por etapa',d.tipo==='sinfin'?'z₁ = 1 · Z = '+d.z2:d.z1+' / '+d.z2,'motriz / conducida'],['Relación real',nf(d.ir,4),'con esos dientes'],['Velocidad real',nf(d.n2r,1)+' rpm','error '+nf(d.err,2)+' %'],['Par de salida',nf(M2,2)+' N·m','η total = '+nf(d.etaT*100,1)+' %'],['Potencia de salida',nf(d.etaT*P,0)+' W','P₂ = η·P₁']]);
 $('dsTxt').innerHTML=`Para pasar de ${nf(n1,0)} a ${nf(n2,0)} rpm se recomienda <b>${NOM[d.tipo]}</b>. ${d.tipo==='sinfin'?'El sin fin reduce mucho en una etapa, pero su rendimiento es bajo (se toma el 40 %, orientativo) y suele ser irreversible.':'Cada pareja de engranajes añade un rendimiento η.'}`}
['dsN1','dsN2','dsP','dsEta'].forEach(id=>$(id).addEventListener('input',disenar));
/* ---- C · ensayo simulado con toma de datos ---- */
let rows=[];
function ensayar(){
 const z1=rv('exZ1'),z2=rv('exZ2'),n1=rv('exN'),M1=rv('exM'),eta=rv('exEta')/100,i=z1/z2;
 [['exZ1V',z1],['exZ2V',z2],['exNV',nf(n1,0)],['exMV',nf(M1,1)],['exEtaV',nf(eta*100,0)]].forEach(a=>$(a[0]).textContent=a[1]);
 $('exTeo').innerHTML=`Valor teórico: i = ${z1}/${z2} = <b>${nf(i,4)}</b>`;
 pintaTabla(i)}
function pintaTabla(i){
 $('exTab').innerHTML=rows.length?`<table><thead><tr><th>Nº</th><th>n₁ (rpm)</th><th>M₁ (N·m)</th><th>n₂ medida (rpm)</th><th>M₂ medido (N·m)</th></tr></thead><tbody>${rows.map((r,j)=>`<tr><td>${j+1}</td><td>${nf(r.n1,0)}</td><td>${nf(r.M1,1)}</td><td>${nf(r.n2,2)}</td><td>${nf(r.M2,3)}</td></tr>`).join('')}</tbody></table>`:'<p class="muted">Aún no hay medidas. Pulsa «Medir».</p>';
 if(!rows.length){kcards('exKp',[['Medidas','0','Haz al menos 3 para concluir']]);$('exTxt').textContent='';return}
 const r=MEC.resumenEnsayo(rows,i);
 kcards('exKp',[['Medidas',String(rows.length),'filas de la tabla'],['i medida (media)',nf(r.im,4),'n₂ / n₁'],['Error respecto a i teórica',nf(r.err,2)+' %','(i medida − i teórica) / i teórica'],['Rendimiento medio',nf(r.eta*100,1)+' %','M₂·n₂ / (M₁·n₁)']]);
 $('exTxt').innerHTML=rows.length<3?'Toma al menos <b>3 medidas</b> para sacar una conclusión.':`<b>Conclusión.</b> Las ${rows.length} medidas dan una relación media de ${nf(r.im,4)}, un ${nf(Math.abs(r.err),2)} % ${r.err>=0?'por encima':'por debajo'} de la teórica (${nf(i,4)}); la diferencia se debe al error de medida. El rendimiento medio es del ${nf(r.eta*100,1)} %: ${r.eta<1?'es menor que 1, porque hay rozamientos y la potencia de salida es menor que la de entrada.':'revisa las medidas, porque no puede superar el 100 %.'}`}
$('exMide').addEventListener('click',()=>{
 const z1=rv('exZ1'),z2=rv('exZ2'),n1=rv('exN'),M1=rv('exM'),eta=rv('exEta')/100,k=rows.length+1;
 const e=MEC.ensayo({k,n1,M1,i:z1/z2,eta});rows.push({n1,M1,n2:e.n2,M2:e.M2});ensayar()});
$('exBorra').addEventListener('click',()=>{rows=[];ensayar()});
['exZ1','exZ2','exN','exM','exEta'].forEach(id=>$(id).addEventListener('input',()=>{rows=[];ensayar()}));
/* ---- D · proyecto: elevador de cargas con tambor ---- */
function proyectar(){
 const m=rv('pjM'),v=rv('pjV'),r=rv('pjR')/100,n1=rv('pjN'),eta=rv('pjEta')/100;
 [['pjMV',nf(m,0)],['pjVV',nf(v,2)],['pjRV',nf(r*100,0)],['pjNV',nf(n1,0)],['pjEtaV',nf(eta*100,0)]].forEach(a=>$(a[0]).textContent=a[1]);
 const e=MEC.elevador({m,v,r}),d=MEC.diseno({n1,n2:e.nt,eta});
 if(d.tipo==='fuera'){kcards('pjKp',[['n del tambor',nf(e.nt,1)+' rpm','60·v / (2π·r)'],['Par en el tambor',nf(e.Mt,1)+' N·m','m·g·r'],['Potencia útil',nf(e.Pu,0)+' W','m·g·v']]);
  $('pjTxt').innerHTML='Con estos datos la reducción es demasiado grande para una transmisión simple. Cambia el radio, la velocidad o el motor.';return}
 const Pm=e.Pu/d.etaT,vr=MEC.w(d.n2r)*r;
 kcards('pjKp',[['n del tambor',nf(e.nt,1)+' rpm','60·v / (2π·r)'],['Par en el tambor',nf(e.Mt,1)+' N·m','M = m·g·r'],['Potencia útil',nf(e.Pu,0)+' W','P = m·g·v'],['Transmisión',d.tipo==='una'?'1 pareja':d.tipo==='dos'?'2 etapas':'Sin fin','R = '+nf(d.R,1)],['Dientes',d.tipo==='sinfin'?'z₁ = 1 · Z = '+d.z2:d.z1+' / '+d.z2,'por etapa'],['Potencia del motor',nf(Pm,0)+' W','P útil / η total'],['Velocidad real de subida',nf(vr,3)+' m/s','con la relación real']]);
 $('pjTxt').innerHTML=`El tambor debe girar a ${nf(e.nt,1)} rpm y vencer un par de ${nf(e.Mt,1)} N·m. Se propone <b>${NOM[d.tipo]}</b>; el motor ha de dar al menos <b>${nf(Pm,0)} W</b> (${nf(d.etaT*100,1)} % de rendimiento total).`}
['pjM','pjV','pjR','pjN','pjEta'].forEach(id=>$(id).addEventListener('input',proyectar));
unir();disenar();ensayar();proyectar();window.__ds={unir,disenar,ensayar,proyectar};
})();
