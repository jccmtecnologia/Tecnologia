/* ===== Simulación 3 · Ensayos de dureza Brinell, Vickers y Rockwell ===== */
(function(){
$('duMat').innerHTML=MAT.L.map(m=>`<option value="${m.id}">${m.n}</option>`).join('');
let test='hb',scale='C',p=0,raf=null,last=0,seed=Math.random();
const M=()=>MAT.byId($('duMat').value);
function calc(){const m=M(),t=rv('duT');
 if(test==='hb'){const D=+$('duD').value,K=+$('duK').value,P=K*D*D,d=MAT.brinellD(m.HB,P,D)*(1+(seed-.5)*.01),HB=MAT.HBof(P,D,d),f=(D-Math.sqrt(D*D-d*d))/2,ok=d>=.25*D&&d<=.6*D;
  return {kind:'hb',m,D,K,P,d,f,H:HB,t,ok,expr:`${Math.round(HB)} HB ${D} ${P} ${t}`}}
 if(test==='hv'){const P=+$('duP').value,d=MAT.vickersD(m.HV,P),d1=d*(1+(seed-.5)*.02),d2=d*(1-(seed-.5)*.02),dm=(d1+d2)/2,HV=MAT.HVof(P,dm);return {kind:'hv',m,P,d1,d2,d:dm,H:HV,t,ok:true,expr:`${Math.round(HV)} HV ${P} ${t}`}}
 const val=scale==='C'?m.HRC:m.HRB,ok=val!=null&&(scale==='C'?val>=20:val>=0&&val<=100),base=scale==='C'?100:130,e=ok?(base-val)*.002:null;
 return {kind:'hr',m,scale,val,ok,e,base,P0:10,P1:scale==='C'?140:90,H:val,t,expr:ok?`${val} HR${scale}`:''}}
function side(c){const W=480,H=240,x0=240,surf=150;let s=`<rect x="30" y="${surf}" width="420" height="72" fill="${c.m.c}" opacity=".75"/>`+SV.TX(40,surf+62,c.m.n,{s:11,a:'start',c:'#0a1524',b:1});
 const pr=Math.min(1,p);let depth=0,body='';
 if(c.kind==='hb'){const R=52,dpx=c.ok?Math.min(R*1.9,c.d/c.D*2*R):R;const f=R-Math.sqrt(Math.max(0,R*R-(dpx/2)**2));depth=f*Math.min(1,pr*1.3);
  const cy=surf-R+depth;body=`<circle cx="${x0}" cy="${cy}" r="${R}" fill="#e8eef5" stroke="${KC.mu}" stroke-width="1.5"/>`+SV.L(x0,cy-R,x0,8,KC.mu,10)+SV.TX(x0+R+12,cy-6,'bola de acero',{s:11,a:'start'})+SV.TX(x0+R+12,cy+10,`D = ${c.D} mm`,{s:12,a:'start',b:1,c:KC.ln});
  if(pr>=1)body+=SV.L(x0-dpx/2,surf+3,x0+dpx/2,surf+3,KC.r,2.5)+SV.TX(x0,surf+20,`d = ${fmtA(c.d,3)} mm`,{s:12,b:1,c:KC.r})}
 else if(c.kind==='hv'){const half=46;depth=half*.7*Math.min(1,pr*1.3);const ty=surf+depth;body=`<path d="M${x0-half} ${ty-half*1.4} L${x0+half} ${ty-half*1.4} L${x0} ${ty} Z" fill="#cfe9ff" stroke="${KC.mu}" stroke-width="1.5"/>`+SV.L(x0,ty-half*1.4,x0,8,KC.mu,10)+SV.TX(x0+half+10,ty-half,'pirámide de diamante · 136°',{s:11,a:'start'})}
 else{const stage=pr<.33?0:pr<.66?1:pr<1?2:3,e0=8,ePl=c.ok?Math.min(40,c.e*250):10,eTot=ePl+8;depth=[e0,e0+eTot,e0+ePl,e0+ePl][stage]*Math.min(1,pr*3);
  const ty=surf+depth;body=`<path d="M${x0-22} ${ty-46} L${x0+22} ${ty-46} L${x0+6} ${ty-4} Q${x0} ${ty+2} ${x0-6} ${ty-4} Z" fill="${scale==='C'?'#cfe9ff':'#e8eef5'}" stroke="${KC.mu}" stroke-width="1.5"/>`+SV.L(x0,ty-46,x0,8,KC.mu,10);
  const txt=['1 · precarga de 10 kp: el reloj se pone a cero',`2 · carga total ${c.P0+c.P1} kp (10 + ${c.P1})`,`3 · se retira la carga adicional: queda la precarga`,c.ok?`e = ${fmtA(c.e,3)} mm de penetración permanente`:`escala HR${c.scale} no adecuada para este material`][stage];
  body+=SV.TX(x0,H-4,txt,{s:12,c:KC.acc,b:1});
  if(stage===3)body+=SV.L(x0+30,surf+e0,x0+30,surf+e0+ePl,KC.r,2.5)+SV.TX(x0+36,surf+e0+ePl/2+4,'e',{s:13,b:1,a:'start',c:KC.r})}
 s+=body+SV.ARW(x0-90,30,x0-90,80,KC.r,3)+SV.TX(x0-98,58,c.kind==='hr'?'carga':`P = ${c.P} kp`,{s:12,a:'end',b:1,c:'#fff'});
 $('duSide').innerHTML=SV.svg(W,H,s,'Penetrador sobre la pieza')}
function top(c){const W=480,H=230,cx=240,cy=110;let s=`<circle cx="${cx}" cy="${cy}" r="100" fill="${c.m.c}" opacity=".5" stroke="${KC.mu}"/>`+SV.TX(cx,H-4,'vista de la huella con el microscopio (ampliada)',{s:11});
 if(p<1){$('duTop').innerHTML=SV.svg(W,H,s+SV.TX(cx,cy,'aplica la carga…',{s:13}),'Huella');return}
 const show=$('duShow').checked;
 if(c.kind==='hb'){const r=Math.min(88,25+c.d/c.D*105);s+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="rgba(10,21,36,.55)" stroke="#fff" stroke-width="1.5"/>`;
  if(show)s+=SV.L(cx-r,cy,cx+r,cy,KC.r,2)+SV.TX(cx,cy-8,`d = ${fmtA(c.d,3)} mm`,{s:13,b:1,c:KC.r})}
 else if(c.kind==='hv'){const r=Math.min(80,c.d*120);s+=`<path d="M${cx} ${cy-r} L${cx+r*1.0} ${cy} L${cx} ${cy+r} L${cx-r} ${cy} Z" fill="rgba(10,21,36,.55)" stroke="#fff" stroke-width="1.5"/>`;
  if(show)s+=SV.L(cx-r,cy,cx+r,cy,KC.r,2)+SV.L(cx,cy-r,cx,cy+r,KC.acc,2)+SV.TX(cx+r+8,cy+4,`d₁ = ${fmtA(c.d1,4)} mm`,{s:12,a:'start',c:KC.r})+SV.TX(cx+6,cy-r-6,`d₂ = ${fmtA(c.d2,4)} mm`,{s:12,a:'start',c:KC.acc})}
 else{s+=`<circle cx="${cx}" cy="${cy}" r="12" fill="rgba(10,21,36,.55)" stroke="#fff"/>`+SV.TX(cx,cy+40,'en Rockwell no se mide la huella: se lee la profundidad',{s:12,c:KC.acc})}
 $('duTop').innerHTML=SV.svg(W,H,s,'Huella')}
function steps(c){let h='';
 if(c.kind==='hb')h=`<div class="formula">HB = P/S = 2P / [π·D·(D − √(D² − d²))] (kp/mm²)</div><p>P = K·D² = ${c.K}·${c.D}² = <b>${c.P} kp</b> (${fmtA(c.P*9.81,0)} N)</p><p>Casquete: f = (D − √(D² − d²))/2 = ${fmtA(c.f,4)} mm · S = π·D·f = ${fmtA(Math.PI*c.D*c.f,3)} mm²</p><p>HB = ${c.P}/${fmtA(Math.PI*c.D*c.f,3)} = <b>${fmtA(c.H,1)} kp/mm²</b></p><p>Expresión normalizada: <b>${c.expr}</b> (dureza HB, diámetro de la bola en mm / carga en kp / tiempo en s)</p>${c.ok?'':`<p class="edko">⚠️ La huella debe medir entre 0,25·D y 0,6·D (entre ${fmtA(.25*c.D,2)} y ${fmtA(.6*c.D,2)} mm): cambia la constante K o la bola.</p>`}`;
 else if(c.kind==='hv')h=`<div class="formula">HV = 1,8544·P/d² (kp/mm²) · d = (d₁ + d₂)/2</div><p>d = (${fmtA(c.d1,4)} + ${fmtA(c.d2,4)})/2 = ${fmtA(c.d,4)} mm</p><p>HV = 1,8544·${c.P}/${fmtA(c.d,4)}² = <b>${fmtA(c.H,1)} kp/mm²</b></p><p>Expresión normalizada: <b>${c.expr}</b> (dureza HV, carga en kp / tiempo en s)</p><p class="muted">El penetrador es siempre el mismo (pirámide de diamante), así que sirve para materiales blandos y muy duros.</p>`;
 else h=c.ok?`<div class="formula">HR${c.scale} = ${c.base} − e/0,002 (e en mm)</div><p>Penetración permanente medida: e = ${fmtA(c.e,3)} mm</p><p>HR${c.scale} = ${c.base} − ${fmtA(c.e,3)}/0,002 = <b>${c.val} HR${c.scale}</b></p><p class="muted">${c.scale==='C'?'HRC: cono de diamante de 120°, carga total 150 kp. Para materiales duros (aceros templados).':'HRB: bola de acero de 1/16", carga total 100 kp. Para materiales más blandos.'} Cada unidad Rockwell son 0,002 mm de penetración.</p>`:`<p class="edko">La escala HR${c.scale} no es adecuada para este material: ${c.scale==='C'?'es demasiado blando (usa HRB)':'es demasiado duro o demasiado blando para HRB'}.</p>`;
 $('duSteps').innerHTML=h;
 kcards('duK2',[['Carga',c.kind==='hr'?`${c.P0+c.P1} kp`:`${c.P} kp`,c.kind==='hr'?`precarga ${c.P0} kp`:`${fmtA((c.P)*9.81,0)} N`],['Huella',c.kind==='hr'?(c.ok?fmtA(c.e,3)+' mm':'—'):fmtA(c.d,3)+' mm',c.kind==='hb'?'diámetro d':c.kind==='hv'?'diagonal media':'profundidad e'],['Dureza',c.H!=null&&c.ok?fmtA(c.H,c.kind==='hr'?0:1)+(c.kind==='hr'?'':' kp/mm²'):'—',c.kind.toUpperCase()],['Expresión',c.expr||'—','normalizada']])}
function autoScale(){const m=M();let w=scale;if(scale==='C'&&m.HRC==null&&m.HRB!=null)w='B';else if(scale==='B'&&m.HRB==null&&m.HRC!=null)w='C';if(w!==scale){scale=w;$('duScale').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x.dataset.v===w))}}
function draw(){$('duHB').hidden=test!=='hb';$('duHV').hidden=test!=='hv';$('duHR').hidden=test!=='hr';$('duTV').textContent=$('duT').value;
 const c=calc();side(c);top(c);if(p>=1)steps(c);else{$('duSteps').innerHTML='<p class="muted">Aplica la carga para obtener la huella.</p>';kcards('duK2',[])}
 $('duMsg').innerHTML=test==='hb'?'Brinell: bola de diámetro D con una carga P = K·D². Se mide el diámetro d de la huella.':test==='hv'?'Vickers: pirámide de diamante. Se miden las dos diagonales.':'Rockwell: se mide la profundidad de la huella con un reloj, en tres pasos.'}
function go(){p=0;last=0;if(raf)cancelAnimationFrame(raf);const step=t=>{const dt=Math.min(.05,(t-(last||t))/1000);last=t;p=Math.min(1,p+dt/(test==='hr'?2.4:1.2));draw();raf=p<1?requestAnimationFrame(step):null};raf=requestAnimationFrame(step)}
$('duGo').addEventListener('click',go);
$('duRe').addEventListener('click',()=>{seed=Math.random();p=0;draw()});
$('duTest').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('duTest').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));test=b.dataset.v;if(test==='hr')autoScale();p=0;draw()});
$('duScale').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('duScale').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));scale=b.dataset.v;p=0;draw()});
$('duMat').addEventListener('change',()=>{const m=M();$('duK').value=String(m.K);autoScale();p=0;draw()});
['duD','duK','duP','duShow'].forEach(id=>$(id).addEventListener('change',()=>{if(id!=='duShow')p=0;draw()}));$('duT').addEventListener('input',draw);
$('duChk').addEventListener('click',()=>{const c=calc(),v=+String($('duUser').value).replace(',','.');if(p<1){$('duUserMsg').innerHTML='Aplica antes la carga.';return}
 if(!c.ok||c.H==null){$('duUserMsg').innerHTML='Este ensayo no es válido para el material elegido.';return}
 $('duUserMsg').innerHTML=Math.abs(v-c.H)<=Math.max(.02*c.H,1)?'<span class="edok">✔ ¡Correcto!</span>':`<span class="edko">✘ No coincide.</span> <span class="muted">Revisa la fórmula y las unidades (P en kp, d en mm).</span>`});
$('duK').value=String(M().K);draw();
window.__dur={calc,setTest:t=>{test=t;p=1;draw()},finish:()=>{p=1;draw()}};
})();
