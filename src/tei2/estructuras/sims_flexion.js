/* ===== Simulación 6 · Flexión de vigas y pandeo de Euler (ampliación) ===== */
(function(){
const nf=ES.nf,M=ES.MAT;let view='flex';
['flMat','flPMat'].forEach(id=>{$(id).innerHTML=Object.entries(M).filter(([k])=>k!=='horm'||id==='flPMat').map(([k,m])=>`<option value="${k}">${m.n}</option>`).join('')});
const SF=VB.sec('flSecBox','fl',{n:'200',b:60,h:160},()=>draw()),SP=VB.sec('flPSecBox','flp',{n:'160',d:40,D:80,e:4,b:60,h:80},()=>draw());
function setView(v){view=v;$('flView').querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.v===v));$('flFlex').hidden=v!=='flex';$('flPand').hidden=v!=='pandeo';draw()}
function fst(){const caso=$('flCaso').value,L=rv('flL'),P=rv('flP'),m=M[$('flMat').value],sp=ES.section(SF.get()),E=m.E*1000;
 const B=caso==='central'?{L,sup:'apoyada',a:0,b:L,loads:[{t:'P',x:L/2,F:P}]}:caso==='repartida'?{L,sup:'apoyada',a:0,b:L,loads:[{t:'q',a:0,b:L,q:P}]}:{L,sup:'voladizo',emp:'izq',loads:[{t:'P',x:L,F:P}]};
 const Mmax=caso==='central'?P*L/4:caso==='repartida'?P*L*L/8:P*L,Lmm=L*1000,Pn=P*1000,I=sp.I;
 const f=caso==='central'?Pn*Math.pow(Lmm,3)/(48*E*I):caso==='repartida'?5*(P)*Math.pow(Lmm,4)/(384*E*I):Pn*Math.pow(Lmm,3)/(3*E*I);
 const sig=Mmax*1e6/sp.W,n=m.se/sig,flim=caso==='voladizo'?Lmm/150:Lmm/300;return {caso,L,P,m,sp,B,Mmax,sig,n,f,flim,E}}
function pst(){const bk=$('flPb').value,L=rv('flPL'),F=rv('flPF'),m=M[$('flPMat').value],sp=ES.section(SP.get()),E=m.E*1000,beta=ES.BETA[bk].b,Lk=beta*L*1000;
 const Fcr=ES.euler(E,sp.Imin,Lk)/1000,i=Math.sqrt(sp.Imin/sp.A),lam=Lk/i,scr=Fcr*1000/sp.A,Fpl=m.se*sp.A/1000,n=Fcr/F,lamL=Math.PI*Math.sqrt(E/m.se);
 return {bk,L,F,m,sp,E,beta,Lk,Fcr,i,lam,scr,Fpl,n,lamL,euler:scr<m.se}}
function drawFlex(){const o=fst();$('flLV').textContent=nf(o.L,2);$('flPV').textContent=nf(o.P,2);$('flPLbl').textContent=o.caso==='repartida'?'Carga repartida q':'Carga P';$('flPU').textContent=o.caso==='repartida'?'kN/m':'kN';
 const r=ES.beam(o.B);const W=VB.fw('flFig');$('flFig').innerHTML=FIG.beam(o.B,{W,reac:r});$('flMFig').innerHTML=FIG.diag(r,'M',{W,H:170});$('flSecFig').innerHTML=FIG.seccion(SF.get(),{W:300,H:220});
 $('flMsg').innerHTML=o.n<1?'<span class="edko">✘ La tensión de flexión supera el límite elástico: la viga no resiste.</span>':o.n<1.5?'<span class="edko">Resiste, pero con un coeficiente de seguridad menor que 1,5.</span>':'<span class="edok">✔ Resiste con margen.</span>';
 if(o.f>o.flim)$('flMsg').innerHTML+=` <span class="edko">La flecha (${nf(o.f,1)} mm) supera el límite habitual L/${o.caso==='voladizo'?150:300} = ${nf(o.flim,1)} mm.</span>`;
 kcards('flK',[['Flector máximo',nf(o.Mmax,3)+' kN·m',o.caso==='central'?'P·L/4':o.caso==='repartida'?'q·L²/8':'P·L'],['Módulo resistente W',nf(o.sp.W/1000,2)+' cm³','I/y<sub>máx</sub> · I = '+nf(o.sp.I/1e4,1)+' cm⁴'],['Tensión máxima σ',nf(o.sig,2)+' MPa','M/W · n = '+nf(o.n,2)],['Flecha máxima',nf(o.f,2)+' mm','límite L/'+(o.caso==='voladizo'?150:300)+' = '+nf(o.flim,1)+' mm']]);
 const s=SF.get(),cmp=s.t==='rect'?(()=>{const b=s.b,h=s.h;return `<p class="muted">La misma pieza ${$('flSec').value==='rect'?'tumbada':'de canto'} tendría W = ${nf((h*b*b/6)/1000,2)} cm³ frente a ${nf((b*h*h/6)/1000,2)} cm³: colocar la sección de canto (con la dimensión mayor en vertical) la hace mucho más resistente a flexión con la misma cantidad de material.</p>`})():'';
 $('flSteps').innerHTML=`<div class="formula">M<sub>máx</sub> = ${o.caso==='central'?`P·L/4 = ${nf(o.P,2)}·${nf(o.L,2)}/4`:o.caso==='repartida'?`q·L²/8 = ${nf(o.P,2)}·${nf(o.L,2)}²/8`:`P·L = ${nf(o.P,2)}·${nf(o.L,2)}`} = <b>${nf(o.Mmax,3)} kN·m</b> = ${nf(o.Mmax*1e6,0)} N·mm</div>
 <div class="formula">σ<sub>máx</sub> = M<sub>máx</sub>/W = ${nf(o.Mmax*1e6,0)} / ${nf(o.sp.W,0)} = <b>${nf(o.sig,3)} MPa</b> · n = σe/σ = ${nf(o.m.se,0)}/${nf(o.sig,3)} = <b>${nf(o.n,3)}</b></div>
 <div class="formula">Flecha: f = ${o.caso==='central'?'P·L³/(48·E·I)':o.caso==='repartida'?'5·q·L⁴/(384·E·I)':'P·L³/(3·E·I)'} = <b>${nf(o.f,3)} mm</b></div>
 <p>La tensión de flexión es máxima en las fibras más alejadas del eje neutro (arriba compresión, abajo tracción en una viga apoyada) y nula en el eje neutro. Por eso los perfiles IPE concentran el material en las alas: mucha inercia con poco peso.</p>${cmp}`}
function drawPand(){const o=pst();$('flPLV').textContent=nf(o.L,2);$('flPFV').textContent=nf(o.F,0);
 $('flPFig').innerHTML=FIG.columna(o.bk,Math.min(1,o.F/o.Fcr),{W:220,H:300});$('flPSecFig').innerHTML=FIG.seccion(SP.get(),{W:260,H:240});
 $('flPMsg').innerHTML=!o.euler?`<span class="muted">Pieza poco esbelta (λ = ${nf(o.lam,0)} &lt; ${nf(o.lamL,0)}): σ<sub>cr</sub> de Euler supera el límite elástico, así que fallaría antes por aplastamiento (F = σe·A = ${nf(o.Fpl,1)} kN). La fórmula de Euler no vale aquí.</span>`:o.n<1?'<span class="edko">✘ La carga supera la carga crítica: la pieza pandea.</span>':o.n<2.5?'<span class="edko">No pandea, pero el coeficiente de seguridad a pandeo es bajo.</span>':'<span class="edok">✔ No pandea, con margen.</span>';
 kcards('flK',[['Inercia mínima I<sub>mín</sub>',nf(o.sp.Imin/1e4,2)+' cm⁴','la del eje «débil»'],['Longitud de pandeo L<sub>k</sub>',nf(o.Lk/1000,3)+' m','β·L con β = '+nf(o.beta,1)],['Carga crítica F<sub>cr</sub>',nf(o.Fcr,2)+' kN','n = F<sub>cr</sub>/F = '+nf(o.n,2)],['Esbeltez λ',nf(o.lam,1),'L<sub>k</sub>/i · i = '+nf(o.i,2)+' mm']]);
 $('flSteps').innerHTML=`<div class="formula">L<sub>k</sub> = β·L = ${nf(o.beta,1)}·${nf(o.L*1000,0)} = <b>${nf(o.Lk,0)} mm</b></div>
 <div class="formula">F<sub>cr</sub> = π²·E·I<sub>mín</sub>/L<sub>k</sub>² = π²·${nf(o.E,0)}·${nf(o.sp.Imin,0)}/${nf(o.Lk,0)}² = <b>${nf(o.Fcr*1000,0)} N = ${nf(o.Fcr,3)} kN</b></div>
 <div class="formula">i = √(I<sub>mín</sub>/A) = ${nf(o.i,3)} mm · λ = L<sub>k</sub>/i = <b>${nf(o.lam,1)}</b> · σ<sub>cr</sub> = F<sub>cr</sub>/A = ${nf(o.scr,2)} MPa</div>
 <p>Se usa la inercia <b>mínima</b>: la pieza pandea hacia el lado en el que es más flexible. Al duplicar la longitud, la carga crítica se divide entre cuatro; empotrar los extremos la aumenta (β menor).</p>`}
function draw(){if(view==='flex')drawFlex();else drawPand()}
$('flView').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setView(b.dataset.v)});
['flL','flP','flPL','flPF'].forEach(id=>$(id).addEventListener('input',draw));['flCaso','flMat','flPb','flPMat'].forEach(id=>$(id).addEventListener('change',draw));
$('flSec').addEventListener('change',()=>{SF.render($('flSec').value);draw()});$('flPSec').addEventListener('change',()=>{SP.render($('flPSec').value);draw()});
SF.render('ipe');SP.render('ipe');draw();VB.watch('flFig',draw);
window.__fle={setView,fst,pst,draw,SF,SP,set:o=>{Object.entries(o).forEach(([k,v])=>{const el=$(k);if(el)el.value=v});if(o.flSec)SF.render(o.flSec);if(o.flPSec)SP.render(o.flPSec);draw()}};
})();
