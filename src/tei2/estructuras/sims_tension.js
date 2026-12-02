/* ===== Simulación 5 · Tensión, deformación y coeficiente de seguridad de una barra ===== */
(function(){
const nf=ES.nf,M=ES.MAT;
$('teMat').innerHTML=Object.entries(M).map(([k,m])=>`<option value="${k}">${m.n}</option>`).join('');
const S=VB.sec('teSecBox','te',{d:20},()=>draw());
function st(){const m=M[$('teMat').value],sp=ES.section(S.get()),F=rv('teF'),L0=rv('teL'),nreq=rv('teN'),comp=$('teTipo').value==='c';
 const A=sp.A,sig=F*1000/A,eps=sig/(m.E*1000),dL=eps*L0*1000,n=m.se/sig,i=Math.sqrt(sp.Imin/A),lam=L0*1000/i,Amin=F*1000*nreq/m.se,dmin=Math.sqrt(4*Amin/Math.PI);
 return {m,sp,F,L0,nreq,comp,A,sig,eps,dL,n,i,lam,Amin,dmin,ok:n>=nreq-1e-9,horm:$('teMat').value==='horm'&&!comp}}
function curve(o){const ey=o.m.se/(o.m.E*1000)*1000,emax=ey*3,x=[0,ey,emax],y=[0,o.m.se,o.m.se],ep=Math.min(o.eps*1000,emax),sp=Math.min(o.sig,o.m.se);
 return plot([{x,y,c:KC.b,lbl:'σ–ε (idealizado)'},{x:[ep,ep],y:[0,sp],c:o.n>=1?KC.g:KC.r,dash:'4 3',w:1.6}],{W:300,H:230,x0:0,x1:emax,y0:0,y1:o.m.se*1.2,xl:'ε (‰)',yl:'σ (MPa)',marks:[{x:ep,t:nf(o.sig,1)+' MPa',c:o.n>=1?KC.g:KC.r}],lbl:'Diagrama tensión-deformación con el punto de trabajo'})}
function draw(){const o=st();$('teFV').textContent=nf(o.F,1);$('teLV').textContent=nf(o.L0,2);$('teNV').textContent=nf(o.nreq,1);
 $('teFig').innerHTML=FIG.barra({k:Math.min(1,o.sig/o.m.se),sec:'A = '+nf(o.A,1)+' mm²',lbl:'Barra de '+o.m.n.toLowerCase()}).replace(/<text([^>]*)>F<\/text>/,`<text$1>F = ${nf(o.F,1)} kN</text>`);
 if(o.comp)$('teFig').innerHTML=$('teFig').innerHTML.replace('Barra sometida a tracción','Barra sometida a compresión');
 $('teCurve').innerHTML=curve(o);$('teSecFig').innerHTML=FIG.seccion(S.get(),{W:300,H:230});
 $('teMsg').innerHTML=o.horm?'<span class="edko">El hormigón casi no resiste tracción (unos 2–3 MPa): por eso se arma con barras de acero en la zona traccionada.</span>':o.n<1?'<span class="edko">✘ La tensión supera el límite elástico: la barra queda deformada para siempre (o rompe).</span>':!o.ok?'<span class="edko">Resiste, pero no con el coeficiente de seguridad exigido.</span>':'<span class="edok">✔ Resiste con el coeficiente de seguridad exigido.</span>';
 if(o.comp&&o.lam>100)$('teMsg').innerHTML+=` <span class="edko">Ojo: con esta esbeltez (λ = ${nf(o.lam,0)}) la barra comprimida fallaría antes por <b>pandeo</b> (simulación 6).</span>`;
 kcards('teK',[['Área de la sección',nf(o.A,1)+' mm²',o.sp.h?'perfil normalizado':'A'],['Tensión σ',nf(o.sig,2)+' MPa',(o.comp?'compresión':'tracción')+' · F/A'],['Alargamiento ΔL',(o.comp?'−':'')+nf(o.dL,3)+' mm','ε·L₀ · ε = '+nf(o.eps*1000,4)+' ‰'],['Coeficiente de seguridad',nf(o.n,2),'σe/σ · exigido '+nf(o.nreq,1)]]);
 $('teSteps').innerHTML=`<div class="formula">σ = F/A = ${nf(o.F*1000,0)} N / ${nf(o.A,2)} mm² = <b>${nf(o.sig,3)} MPa</b> (1 MPa = 1 N/mm²)</div>
 <div class="formula">ε = σ/E = ${nf(o.sig,3)} / ${nf(o.m.E*1000,0)} = <b>${nf(o.eps,7)}</b> (sin unidades) · ΔL = ε·L₀ = ${nf(o.eps,7)}·${nf(o.L0*1000,0)} mm = <b>${nf(o.dL,3)} mm</b></div>
 <div class="formula">n = σe/σ = ${nf(o.m.se,0)}/${nf(o.sig,3)} = <b>${nf(o.n,3)}</b></div>
 <p><b>Dimensionado.</b> Con n = ${nf(o.nreq,1)}, la tensión admisible es σ<sub>adm</sub> = σe/n = ${nf(o.m.se/o.nreq,2)} MPa ⇒ A<sub>mín</sub> = F/σ<sub>adm</sub> = <b>${nf(o.Amin,2)} mm²</b>; en una barra circular, d<sub>mín</sub> = √(4·A/π) = <b>${nf(o.dmin,2)} mm</b>.</p>
 <p class="muted">Datos del material (orientativos): E = ${nf(o.m.E,0)} GPa, σe = ${nf(o.m.se,0)} MPa${o.m.sr?`, σr = ${nf(o.m.sr,0)} MPa`:''}. Mientras σ &lt; σe la deformación es elástica: al descargar, la barra recupera su longitud.</p>`}
['teF','teL','teN'].forEach(id=>$(id).addEventListener('input',draw));['teMat','teTipo'].forEach(id=>$(id).addEventListener('change',draw));
$('teSec').addEventListener('change',()=>{S.render($('teSec').value);draw()});
S.render('circ');draw();
window.__ten={st,draw,S,set:o=>{Object.entries(o).forEach(([k,v])=>{const el=$(k);if(el)el.value=v});if(o.teSec)S.render(o.teSec);draw()}};
})();
