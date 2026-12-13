/* ===== Simulación 5 · Fabricación digital y seguridad ===== */
(function(){
const FIX={ancho:.4,rho:1.24,P:120,maq:1.5};
function fdm(){
 const forma=$('fdF').value,a=rv('fdA'),b=rv('fdB'),c=rv('fdC'),rell=rv('fdR')/100,capa=rv('fdH'),per=rv('fdP'),caudal=rv('fdQ'),precio=rv('fdPr');
 document.querySelector('.fdB').hidden=forma==='cilindro';
 $('fdAV').textContent=nf(a,0);$('fdBV').textContent=nf(b,0);$('fdCV').textContent=nf(c,0);$('fdRV').textContent=nf(rell*100,0);$('fdHV').textContent=nf(capa,2);$('fdPV').textContent=nf(per,0);$('fdQV').textContent=nf(caudal,0);$('fdPrV').textContent=nf(precio,0);
 const x=MAT.fdm(Object.assign({forma,a,b,c,rell,capa,per,caudal,precio},FIX));
 kcards('fdKp',[['Volumen de la pieza',nf(x.V/1000,2)+' cm³',forma==='cilindro'?'π·a²/4·c':'a·b·c'],['Volumen impreso',nf(x.Vf/1000,2)+' cm³','paredes + relleno · '+nf(x.Vf/x.V*100,1)+' %'],['Masa de plástico',nf(x.masa,2)+' g','ρ = 1,24 g/cm³'],['Longitud de filamento',nf(x.lon,2)+' m','Ø 1,75 mm'],['Tiempo de impresión',nf(x.t*60,1)+' min','volumen / caudal'],['Número de capas',nf(x.capas,0),'c / altura de capa'],['Energía',nf(x.E*1000,1)+' Wh','120 W · tiempo'],['Coste estimado',nf(x.coste,2)+' €','filamento + máquina']]);
 $('fdFig').innerHTML=FIG.capas(forma,a,b,c,capa);
 $('fdTxt').innerHTML=`Las paredes ocupan ${nf(x.Vp/1000,2)} cm³ y el relleno ${nf((x.Vf-x.Vp)/1000,2)} cm³. ${rell<.15?'Con tan poco relleno la pieza es ligera, pero débil frente a cargas.':rell>.6?'Con tanto relleno la pieza es resistente, pero tarda y gasta más.':'Un relleno medio equilibra resistencia, tiempo y material.'} Bajar la altura de capa mejora el acabado, pero multiplica el número de capas.`}
['fdA','fdB','fdC','fdR','fdH','fdP','fdQ','fdPr'].forEach(id=>$(id).addEventListener('input',fdm));$('fdF').addEventListener('change',fdm);
const opts=MAT.TEC.map(t=>`<option value="${t.id}">${t.n}</option>`).join('');$('tcA').innerHTML=opts;$('tcB').innerHTML=opts;$('tcA').value='fdm';$('tcB').value='iny';
function tec(){
 const t1=MAT.tec($('tcA').value),t2=MAT.tec($('tcB').value),N=rv('tcN'),e=MAT.equilibrio({Cf1:t1.Cf,cu1:t1.cu,Cf2:t2.Cf,cu2:t2.cu}).N,C1=MAT.total(t1,N),C2=MAT.total(t2,N),best=MAT.mejorTec(N);
 $('tcNV').textContent=nf(N,0);
 kcards('tcKp',[['Coste total 1',nf(C1,2)+' €',nf(t1.Cf,0)+' € + '+nf(t1.cu,2)+' €/pieza'],['Coste total 2',nf(C2,2)+' €',nf(t2.Cf,0)+' € + '+nf(t2.cu,2)+' €/pieza'],['Coste por pieza 1',nf(C1/N,2)+' €','total / N'],['Coste por pieza 2',nf(C2/N,2)+' €','total / N'],['Punto de equilibrio N*',e?nf(e,1)+' piezas':'No hay','N* = (Cf₂ − Cf₁)/(cu₁ − cu₂)'],['Más barata para una pieza 3D',best.n,'entre FDM, SLA, CNC e inyección · '+nf(N,0)+' piezas']]);
 $('tcFig').innerHTML=FIG.equilibrio(t1,t2,N);
 const gana=C1<=C2?t1:t2;
 $('tcTxt').innerHTML=t1.id===t2.id?'Elige dos técnicas distintas.':`Para ${nf(N,0)} piezas sale más barata <b>${gana.n}</b>. ${e?`Por debajo de ${nf(Math.ceil(e),0)} piezas compensa la de menor coste fijo; por encima, la de menor coste por pieza.`:'Una de las dos es más barata para cualquier número de piezas.'} <span class="muted">${gana.nota}</span>`}
['tcA','tcB'].forEach(id=>$(id).addEventListener('change',tec));$('tcN').addEventListener('input',tec);
$('sgP').innerHTML=Object.entries(MAT.SEG).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('');
function seg(){const s=MAT.SEG[$('sgP').value];$('sgOut').innerHTML=`<h3>${s.n}</h3><h4>⚠️ Riesgos</h4><ul class="segl">${s.r.map(x=>`<li>${x}</li>`).join('')}</ul><h4>🦺 Medidas y equipos de protección</h4><ul class="segl">${s.m.map(x=>`<li>${x}</li>`).join('')}</ul>`}
$('sgP').addEventListener('change',seg);
fdm();tec();seg();window.__fab={fdm,tec,seg};
})();
