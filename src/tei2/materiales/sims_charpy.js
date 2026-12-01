/* ===== Simulación 4 · Péndulo de Charpy (resiliencia) ===== */
(function(){
$('chMat').innerHTML=MAT.L.map(m=>`<option value="${m.id}">${m.n}</option>`).join('');
let notch='V',th=null,phase=0,raf=null,last=0,res=null;
const D2R=Math.PI/180;
function calc(){const m=MAT.byId($('chMat').value),T=rv('chT'),mm=rv('chM'),L=rv('chL'),a=rv('chA'),S=notch==='V'?80:50;
 const Ep=mm*MAT.G*L*(1-Math.cos(a*D2R));let E=MAT.charpyE(m,T)*(notch==='U'?1.15:1);const broke=E<Ep*.98;if(!broke)E=Ep;
 const cb=Math.cos(a*D2R)+E/(mm*MAT.G*L),b=broke?Math.acos(Math.max(-1,Math.min(1,cb)))/D2R:0;
 return {m,T,mm,L,a,S,Ep,E,broke,b,rho:E/S,rhoCm:E/(S/100)}}
function scene(c){const W=520,H=330,px=260,py=160,R=125;const ang=(th==null?c.a:th)*D2R;
 const bx=px+R*Math.sin(ang),by=py+R*Math.cos(ang);
 let s=`<rect x="${px-120}" y="${py+R+18}" width="240" height="20" fill="#2b3a4f"/><rect x="${px-16}" y="${py-22}" width="32" height="22" fill="#2b3a4f"/>`;
 s+=`<path d="M${px-R} ${py} A${R} ${R} 0 0 0 ${px+R} ${py}" fill="none" stroke="rgba(169,186,203,.2)" stroke-dasharray="4 5"/>`;
 [[c.a,KC.acc,'α'],...(phase>=2&&c.broke?[[-c.b,KC.g,'β']]:[])].forEach(([A,col,l])=>{const x=px+58*Math.sin(A*D2R/2),y=py+58*Math.cos(A*D2R/2)+4,r0=40,ex=px+r0*Math.sin(A*D2R),ey=py+r0*Math.cos(A*D2R);s+=`<path d="M${px} ${py+r0} A${r0} ${r0} 0 ${Math.abs(A)>180?1:0} ${A>0?0:1} ${f1(ex)} ${f1(ey)}" fill="none" stroke="${col}" stroke-width="1.5"/>`;s+=SV.L(px,py,px+R*Math.sin(A*D2R),py+R*Math.cos(A*D2R),col,1,'stroke-dasharray="3 4"')+SV.TX(x,y,`${l} = ${fmtA(Math.abs(A),1)}°`,{s:12,b:1,c:col,a:A>0?'start':'end'})});
 s+=SV.L(px,py,px,py+R+20,'rgba(169,186,203,.35)',1,'stroke-dasharray="2 5"');
 const broken=phase>=1&&c.broke,pw=10;
 if(!broken)s+=`<rect x="${px-pw/2}" y="${py+R+2}" width="${pw}" height="16" fill="${c.m.c}"/><rect x="${px-pw/2-60}" y="${py+R+2}" width="60" height="16" fill="${c.m.c}" opacity=".8"/><rect x="${px+pw/2}" y="${py+R+2}" width="60" height="16" fill="${c.m.c}" opacity=".8"/><path d="M${px-4} ${py+R+18} L${px} ${py+R+10} L${px+4} ${py+R+18}Z" fill="#0a1524"/>`;
 else s+=`<g transform="rotate(-24 ${px-6} ${py+R+18})"><rect x="${px-66}" y="${py+R-6}" width="60" height="16" fill="${c.m.c}" opacity=".8"/></g><g transform="rotate(24 ${px+6} ${py+R+18})"><rect x="${px+6}" y="${py+R-6}" width="60" height="16" fill="${c.m.c}" opacity=".8"/></g>`;
 s+=SV.L(px,py,bx,by,KC.ln,4)+`<circle cx="${px}" cy="${py}" r="6" fill="${KC.ln}"/><g transform="rotate(${-ang/D2R} ${bx} ${by})"><rect x="${bx-26}" y="${by-14}" width="52" height="28" rx="4" fill="#7c8fa6" stroke="${KC.ln}"/><path d="M${bx-6} ${by+14} L${bx} ${by+22} L${bx+6} ${by+14}Z" fill="${KC.ln}"/></g>`;
 s+=SV.TX(14,24,`m = ${fmtA(c.mm,1)} kg · L = ${fmtA(c.L,2)} m`,{s:12,a:'start'})+SV.TX(14,42,`Eₚ inicial = ${fmtA(c.Ep,1)} J`,{s:12,a:'start',c:KC.acc});
 if(phase>=2)s+=SV.TX(14,64,c.broke?`energía absorbida ${fmtA(c.E,1)} J`:'¡la probeta no rompe!',{s:13,a:'start',b:1,c:c.broke?KC.g:KC.r});
 $('chScene').innerHTML=SV.svg(W,H,s,'Péndulo de Charpy')}
function curve(c){const T=[],E=[];for(let t=-100;t<=80;t+=2){T.push(t);E.push(MAT.charpyE(c.m,t)*(notch==='U'?1.15:1))}
 $('chCurve').innerHTML=plot([{x:T,y:E,c:c.m.c,lbl:c.m.n}],{W:460,H:240,x0:-100,x1:80,y0:0,xl:'T (°C)',yl:'E (J)',marks:[{x:c.T,t:`${c.T} °C`}],lbl:'Energía absorbida frente a la temperatura'})}
function steps(c){if(phase<2){$('chSteps').innerHTML='<p class="muted">Suelta el péndulo para medir el ángulo final β.</p>';kcards('chK',[]);return}
 $('chSteps').innerHTML=c.broke?`<div class="formula">E = m·g·L·(cos β − cos α)</div><p>E = ${fmtA(c.mm,1)}·9,81·${fmtA(c.L,2)}·(cos ${fmtA(c.b,1)}° − cos ${fmtA(c.a,1)}°) = <b>${fmtA(c.E,1)} J</b></p><div class="formula">ρ = E/S</div><p>ρ = ${fmtA(c.E,1)} J / ${c.S} mm² = <b>${fmtA(c.rho,3)} J/mm²</b> = <b>${fmtA(c.rhoCm,1)} J/cm²</b></p><p class="muted">Los ángulos se miden desde la vertical de reposo. Si se miden desde la horizontal, hay que restar 90° o usar senos.</p>${c.m.red==='BCC'?'<p class="muted">Material BCC: su tenacidad cae bruscamente por debajo de la temperatura de transición dúctil-frágil.</p>':c.m.red==='FCC'?'<p class="muted">Material FCC: no presenta transición dúctil-frágil; sigue siendo tenaz a baja temperatura.</p>':''}`:`<p class="edko">La energía del péndulo (${fmtA(c.Ep,1)} J) no basta para romper la probeta: sube la masa, el brazo o el ángulo inicial.</p>`;
 kcards('chK',[['Eₚ inicial',fmtA(c.Ep,1)+' J','m·g·L·(1 − cos α)'],['Ángulo final β',c.broke?fmtA(c.b,1)+'°':'—','desde la vertical'],['Energía absorbida',c.broke?fmtA(c.E,1)+' J':'—','en la rotura'],['Resiliencia ρ',c.broke?fmtA(c.rhoCm,1)+' J/cm²':'—',`S = ${c.S} mm²`]])}
function draw(){['chT','chM','chL','chA'].forEach(id=>$(id+'V').textContent=fmtA($(id).value,2));res=calc();scene(res);curve(res);steps(res);
 $('chMsg').innerHTML=phase===0?'El péndulo parte del reposo con el ángulo α. Al romper la probeta pierde energía y sube hasta un ángulo β menor.':''}
function go(){if(raf)cancelAnimationFrame(raf);res=calc();phase=0;th=res.a;let w=0,t0=null;
 const st=t=>{if(t0==null)t0=t;const k=Math.min(1,(t-t0)/900);
  if(phase===0){th=res.a*(1-k*k);if(k>=1){phase=1;t0=t}}
  else if(phase===1){const end=res.broke?-res.b:-res.a*.0;th=end*Math.sin(k*Math.PI/2);if(!res.broke)th=0;if(k>=1){phase=2;t0=t}}
  else{phase=2}
  scene(res);if(phase<2)raf=requestAnimationFrame(st);else{raf=null;steps(res)}};raf=requestAnimationFrame(st)}
$('chGo').addEventListener('click',go);
$('chRe').addEventListener('click',()=>{if(raf)cancelAnimationFrame(raf);phase=0;th=null;draw()});
$('chN').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('chN').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));notch=b.dataset.v;phase=0;th=null;draw()});
['chMat','chT','chM','chL','chA'].forEach(id=>$(id).addEventListener('input',()=>{phase=0;th=null;draw()}));
draw();
window.__charpy={calc,finish:()=>{res=calc();phase=2;th=res.broke?-res.b:0;scene(res);steps(res)},setMat:id=>{$('chMat').value=id;phase=0;draw()}};
})();
