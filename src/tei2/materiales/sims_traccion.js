/* ===== Simulación 2 · Ensayo de tracción ===== */
(function(){
$('trMat').innerHTML=MAT.L.map(m=>`<option value="${m.id}">${m.n}</option>`).join('');
let u=0,play=false,raf=null,last=0,unl=[];
const M=()=>MAT.byId($('trMat').value);
const geo=()=>{const d0=rv('trD0'),S0=Math.PI*d0*d0/4,L0=$('trProp').checked?Math.round(5.65*Math.sqrt(S0)*10)/10:rv('trL0');return {d0,S0,L0}};
function epsOf(m,u){const ey=m.se/(m.E*1000),e2=Math.min(2*ey,m.er);if(m.brittle)return m.er*u;return u<=.2?e2*u/.2:e2+(m.er-e2)*(u-.2)/.8}
function state(){const m=M(),g=geo(),e=epsOf(m,u),s=MAT.sigma(m,e),broken=u>=1;return {m,g,e,s,broken,F:s*g.S0,dL:e*g.L0}}
function machine(st){const {m,g,e,broken}=st;const W=420,H=420,cx=210,top=60,scale=2.2,L0p=Math.min(220,g.L0*scale*(140/Math.max(70,g.L0*scale))),Lp=L0p*(1+Math.min(e,.6)*1.2);
 const dpx=Math.max(14,g.d0*3.2),neckT=m.brittle?0:Math.max(0,(e-m.eu)/(m.er-m.eu)),dmin=dpx*Math.sqrt(1-m.Z/100*(broken?1:neckT)),duni=dpx/Math.sqrt(1+Math.min(e,m.eu));
 let s=`<rect x="${cx-90}" y="10" width="180" height="26" rx="4" fill="rgba(169,186,203,.25)" stroke="${KC.mu}"/>`+SV.TX(cx,28,'travesaño fijo · célula de carga',{s:11});
 s+=`<rect x="${cx-34}" y="36" width="68" height="${top-36+20}" rx="3" fill="rgba(169,186,203,.35)" stroke="${KC.mu}"/>`;
 const y1=top+20,y2=y1+Lp,neckY=(y1+y2)/2,col=m.c;
 /* cabezas de la probeta */
 s+=`<rect x="${cx-dpx*.9}" y="${y1-30}" width="${dpx*1.8}" height="30" rx="3" fill="${col}"/>`;
 const gap=broken?14:0;
 const half=(ya,yb,up)=>{const yn=up?yb:ya;let p=`M${cx-duni/2} ${ya} L${cx-duni/2} ${yb}`;return p};
 if(neckT>0||broken){const nh=Math.min(40,Lp*.25);
  s+=`<path d="M${cx-duni/2} ${y1} L${cx-duni/2} ${neckY-nh} Q${cx-dmin/2} ${neckY-nh/3} ${cx-dmin/2} ${neckY-gap/2} L${cx+dmin/2} ${neckY-gap/2} Q${cx+dmin/2} ${neckY-nh/3} ${cx+duni/2} ${neckY-nh} L${cx+duni/2} ${y1} Z" fill="${col}"/>`;
  s+=`<path d="M${cx-duni/2} ${y2+gap} L${cx-duni/2} ${neckY+nh+gap} Q${cx-dmin/2} ${neckY+nh/3+gap} ${cx-dmin/2} ${neckY+gap/2} L${cx+dmin/2} ${neckY+gap/2} Q${cx+dmin/2} ${neckY+nh/3+gap} ${cx+duni/2} ${neckY+nh+gap} L${cx+duni/2} ${y2+gap} Z" fill="${col}"/>`}
 else s+=`<rect x="${cx-duni/2}" y="${y1}" width="${duni}" height="${Lp}" fill="${col}"/>`;
 s+=`<rect x="${cx-dpx*.9}" y="${y2+gap}" width="${dpx*1.8}" height="30" rx="3" fill="${col}"/>`;
 /* marcas de L0 */
 s+=SV.L(cx+dpx+14,y1+4,cx+dpx+14,y2-4+gap,KC.acc,1.4)+SV.L(cx+dpx+8,y1+4,cx+dpx+20,y1+4,KC.acc,1.4)+SV.L(cx+dpx+8,y2-4+gap,cx+dpx+20,y2-4+gap,KC.acc,1.4)+SV.TX(cx+dpx+26,(y1+y2)/2,`L = ${fmtA(g.L0+st.dL,2)} mm`,{s:12,a:'start',c:KC.acc});
 s+=SV.TX(cx-dpx-16,y1+16,`d₀ = ${g.d0} mm`,{s:11.5,a:'end'});
 if(broken)s+=SV.TX(cx-dpx-16,neckY+4,`dᵤ = ${fmtA(g.d0*Math.sqrt(1-m.Z/100),2)} mm`,{s:11.5,a:'end',c:KC.r});
 s+=`<rect x="${cx-34}" y="${y2+gap+30}" width="68" height="40" rx="3" fill="rgba(169,186,203,.35)" stroke="${KC.mu}"/>`+SV.ARW(cx,y2+gap+74,cx,y2+gap+100,KC.r,3)+SV.TX(cx+10,y2+gap+96,`F = ${fmtA(st.F/1000,2)} kN`,{s:13,a:'start',b:1,c:'#fff'});
 if(broken)s+=SV.TX(cx,H-8,m.brittle?'rotura frágil, casi sin estricción':'rotura dúctil con estricción (cuello)',{s:12,c:KC.r});
 $('trMachine').innerHTML=SV.svg(W,H,s,'Máquina de tracción')}
function chart(st){const {m}=st;const c=MAT.curve(m,500),ey=m.se/(m.E*1000),zoom=$('trZoom').checked,xmax=zoom?Math.min(m.er,3.5*ey)*100:m.er*100;
 const n=c.e.findIndex(e=>e>st.e);const k=n<0?c.e.length:n;
 const series=[{x:c.e.map(e=>e*100),y:c.s,c:'rgba(169,186,203,.18)',w:1.5},{x:c.e.slice(0,k).map(e=>e*100).concat([st.e*100]),y:c.s.slice(0,k).concat([st.s]),c:KC.b,w:2.8,lbl:'σ – ε'}];
 unl.forEach((q,i)=>series.push({x:[q.e*100,q.ep*100],y:[q.s,0],c:KC.acc,dash:'5 4',w:1.8,lbl:i===0?'descarga':''}));
 const marks=[];if(!m.brittle&&st.e>=ey)marks.push({x:ey*100,t:'límite elástico',c:KC.g});const iu=c.s.indexOf(Math.max(...c.s));if(st.e>=c.e[iu]&&!m.brittle)marks.push({x:c.e[iu]*100,t:'carga máxima',c:KC.acc});
 $('trChart').innerHTML=plot(series,{W:900,H:290,x0:0,x1:xmax,y0:0,y1:m.sR*1.12,xl:'ε (%)',yl:'σ (MPa)',marks,lbl:'Curva tensión-deformación'})}
function results(st){const {m,g}=st;const Fmax=m.sR*g.S0,sf=MAT.sigma(m,m.er*.9999),Lu=g.L0*(1+m.er-sf/(m.E*1000)),A=(Lu-g.L0)/g.L0*100,du=g.d0*Math.sqrt(1-m.Z/100),Su=Math.PI*du*du/4,Z=(g.S0-Su)/g.S0*100;
 const ey=m.se/(m.E*1000);
 let h=`<div class="formula">S₀ = π·d₀²/4 = π·${g.d0}²/4 = ${fmtA(g.S0,2)} mm² · L₀ = ${fmtA(g.L0,1)} mm${$('trProp').checked?' (5,65·√S₀)':''}</div>`;
 h+=`<ul><li><b>Módulo elástico</b> (pendiente de la zona recta): E = σ/ε = ${m.se} MPa / ${fmtA(ey,5)} = <b>${fmtA(m.E,0)} GPa</b> = ${fmtA(m.E*1000,0)} MPa</li>`;
 h+=`<li><b>Límite elástico</b>: σₑ = ${m.se} MPa ⇒ fuerza F<sub>e</sub> = σₑ·S₀ = ${fmtA(m.se*g.S0,0)} N</li>`;
 if(st.broken||st.e>=m.eu)h+=`<li><b>Resistencia a la tracción</b>: σ<sub>R</sub> = F<sub>máx</sub>/S₀ = ${fmtA(Fmax,0)} N / ${fmtA(g.S0,2)} mm² = <b>${fmtA(m.sR,0)} MPa</b></li>`;
 if(st.broken){h+=`<li><b>Alargamiento de rotura</b>: A = (Lᵤ − L₀)/L₀·100 = (${fmtA(Lu,2)} − ${fmtA(g.L0,1)})/${fmtA(g.L0,1)}·100 = <b>${fmtA(A,1)} %</b></li>`;
  h+=`<li><b>Estricción de rotura</b>: Z = (S₀ − Sᵤ)/S₀·100 = (${fmtA(g.S0,2)} − ${fmtA(Su,2)})/${fmtA(g.S0,2)}·100 = <b>${fmtA(Z,1)} %</b> (dᵤ = ${fmtA(du,2)} mm)</li>`}
 h+='</ul>';if(!st.broken)h+='<p class="muted">Termina el ensayo para ver el alargamiento y la estricción de rotura.</p>';
 if(unl.length){const q=unl[unl.length-1];h+=`<p><b>Descarga</b> desde σ = ${fmtA(q.s,1)} MPa: se recupera la parte elástica σ/E = ${fmtA(q.s/(m.E*1000)*100,3)} % y queda una <b>deformación permanente</b> de ${fmtA(q.ep*100,3)} %.</p>`}
 $('trRes').innerHTML=h}
function draw(){const st=state();$('trEV').textContent=fmtA(u*100,1);$('trD0V').textContent=$('trD0').value;
 const g=st.g;$('trL0').disabled=$('trProp').checked;if($('trProp').checked)$('trL0V').textContent=fmtA(g.L0,1);else $('trL0V').textContent=$('trL0').value;
 machine(st);chart(st);results(st);
 kcards('trK',[['Fuerza F',fmtA(st.F,0)+' N',fmtA(st.F/9.81,0)+' kp'],['Alargamiento ΔL',fmtA(st.dL,3)+' mm','ΔL = ε·L₀'],['Tensión σ',fmtA(st.s,1)+' MPa','σ = F/S₀'],['Deformación ε',fmtA(st.e,5),'ε = ΔL/L₀ (sin unidades)']]);
 const ey=st.m.se/(st.m.E*1000);let msg='';
 if(st.broken)msg='La probeta se ha roto.';else if(st.m.brittle)msg='Material frágil: se romperá casi sin deformación plástica.';
 else if(st.e<=ey)msg='<b>Zona elástica</b>: σ y ε son proporcionales (ley de Hooke). Si descargas ahora, la probeta recupera su longitud.';
 else if(st.e<st.m.eu)msg='<b>Zona plástica</b>: la deformación ya es permanente. Prueba «Descargar aquí».';
 else msg='<b>Estricción</b>: la sección se reduce en una zona (cuello) y la fuerza baja hasta la rotura.';
 $('trMsg').innerHTML=msg;$('trE').value=u*100}
function loop(t){const dt=Math.min(.05,(t-(last||t))/1000);last=t;if(!play){raf=null;last=0;return}u=Math.min(1,u+dt/9);draw();if(u>=1){play=false;$('trPlay').textContent='▶ Ensayar'}raf=play?requestAnimationFrame(loop):null}
$('trPlay').addEventListener('click',()=>{if(u>=1){u=0;unl=[]}play=!play;$('trPlay').textContent=play?'⏸ Pausa':'▶ Ensayar';if(play&&!raf){last=0;raf=requestAnimationFrame(loop)}});
$('trE').addEventListener('input',()=>{u=rv('trE')/100;play=false;$('trPlay').textContent='▶ Ensayar';draw()});
$('trUnload').addEventListener('click',()=>{const st=state();if(st.broken||st.e<=0)return;const ep=Math.max(0,st.e-st.s/(st.m.E*1000));unl.push({e:st.e,s:st.s,ep});draw()});
$('trReset').addEventListener('click',()=>{u=0;unl=[];play=false;$('trPlay').textContent='▶ Ensayar';draw()});
['trMat','trProp','trZoom'].forEach(id=>$(id).addEventListener('change',()=>{if(id!=='trZoom'){u=0;unl=[]}draw()}));['trD0','trL0'].forEach(id=>$(id).addEventListener('input',draw));
draw();
window.__trac={state,setU:v=>{u=v;draw()},unload:()=>$('trUnload').click(),setMat:id=>{$('trMat').value=id;u=0;unl=[];draw()}};
})();
