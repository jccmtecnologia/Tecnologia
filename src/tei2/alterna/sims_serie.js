/* ===== Simulación 3 · Circuito RLC en serie: impedancia, fasores, triángulos y resonancia ===== */
(function(){
const nf=CA.nf,COL=FIG.COL,ts=(a,b)=>`${a}<tspan dy="3" font-size="9">${b}</tspan><tspan dy="-3"> </tspan>`;
function st(){const V=rv('seV'),f=rv('seF'),R=rv('seR'),hasL=$('seHasL').checked,hasC=$('seHasC').checked,L=hasL?rv('seL')/1000:0,Cf=hasC?rv('seC')*1e-6:0;
 return Object.assign(CA.serie({V,f,R,L,C:Cf}),{V,f,R,L,Cf,hasL,hasC})}
const fmtL=L=>L>=1?nf(L,3)+' H':nf(L*1000,0)+' mH',fmtC=C=>nf(C*1e6,0)+' µF';
function circ(o){const els=[{t:'R',l:`R = ${nf(o.R,0)} Ω`,c:COL.R,v:ts('V','R')+'= '+nf(o.VR,1)+' V'}];
 if(o.hasL)els.push({t:'L',l:`L = ${fmtL(o.L)}`,c:COL.L,v:ts('V','L')+'= '+nf(o.VL,1)+' V'});
 if(o.hasC)els.push({t:'C',l:`C = ${fmtC(o.Cf)}`,c:COL.C,v:ts('V','C')+'= '+nf(o.VC,1)+' V'});
 $('seCirc').innerHTML=FIG.circ({ser:els,gen:[nf(o.V,0)+' V',nf(o.f,1)+' Hz'],I:'I = '+nf(o.I,2)+' A',Ir:1,W:Math.max(420,140+els.length*80),lbl:'Circuito en serie'})}
function fas(o){const VR=CA.C(o.VR),VL=CA.C(0,o.VL),VC=CA.C(0,-o.VC),V=CA.C(o.VR,o.VL-o.VC),vs=[{z:CA.C(o.I),c:COL.I,l:'I',g:'I'},{z:VR,c:COL.R,l:ts('V','R'),mid:1,side:1}];
 if(o.hasL)vs.push({z:VL,o:VR,c:COL.L,l:ts('V','L'),mid:1,side:1});
 if(o.hasC)vs.push({z:VC,o:o.hasL?CA.add(VR,VL):VR,c:COL.C,l:ts('V','C'),mid:1,side:-1,off:o.hasL?-9:0});
 vs.push({z:V,c:COL.V,l:'V',w:3,mid:1,side:o.X>=0?-1:1});
 $('seFasD').innerHTML=FIG.fasores(vs,{W:300,H:260,arc:{a:0,b:o.phi,l:'φ'},lbl:'Diagrama fasorial (I como referencia)'})}
function tri(o){$('seTri').innerHTML=FIG.tri({b:o.R,h:o.X,lb:`R = ${nf(o.R,0)} Ω`,lh:`X = ${nf(o.X,1)} Ω`,ls:`Z = ${nf(o.Zm,1)} Ω`,cb:COL.R,ch:o.X>=0?COL.L:COL.C,cs:KC.ln,W:300,H:260,lbl:'Triángulo de impedancias'})}
function res(o){const fs=[],is=[];for(let f=10;f<=200;f+=1){fs.push(f);is.push(o.V/CA.serie({V:o.V,f,R:o.R,L:o.L,C:o.Cf}).Zm)}
 const marks=[{x:o.f,t:nf(o.f,1)+' Hz',c:KC.acc}];if(o.f0&&o.f0>=10&&o.f0<=200&&Math.abs(o.f0-o.f)>4)marks.push({x:o.f0,t:'f₀',c:KC.g});
 $('seRes').innerHTML=plot([{x:fs,y:is,c:COL.I,lbl:'I (A)'}],{W:460,H:260,x0:10,x1:200,y0:0,xl:'f (Hz)',yl:'I (A)',marks,lbl:o.hasL&&o.hasC?'Curva de resonancia':'Corriente frente a la frecuencia'})}
function kp(o){const car=o.car==='inductivo'?'inductivo: I se retrasa':o.car==='capacitivo'?'capacitivo: I se adelanta':'resistivo: en fase';
 kcards('seK',[['Reactancia X<sub>L</sub>',o.hasL?nf(o.xl,2)+' Ω':'—','ω·L'],['Reactancia X<sub>C</sub>',o.hasC?nf(o.xc,2)+' Ω':'—','1/(ω·C)'],['Impedancia Z',nf(o.Zm,2)+' Ω','√(R² + X²)'],['Corriente I',nf(o.I,3)+' A','V/Z'],
  ['Desfase φ',nf(o.phi,2)+'°',car],['Factor de potencia',nf(o.cos,3),'cos φ = R/Z'],['Tensión V<sub>R</sub>',nf(o.VR,1)+' V','I·R'],['Tensión V<sub>L</sub>',o.hasL?nf(o.VL,1)+' V':'—','I·X<sub>L</sub>'],
  ['Tensión V<sub>C</sub>',o.hasC?nf(o.VC,1)+' V':'—','I·X<sub>C</sub>'],['Potencia activa P',nf(o.P,1)+' W','V·I·cos φ'],['Potencia reactiva Q',nf(o.Q,1)+' var','V·I·sen φ'],['Potencia aparente S',nf(o.S,1)+' VA','V·I']])}
function steps(o){const w=`2π·${nf(o.f,1)}`;let h='';
 const xl=o.hasL?`X<sub>L</sub> = ω·L = ${w}·${nf(o.L,3)} = <b>${nf(o.xl,2)} Ω</b>`:'',xc=o.hasC?`X<sub>C</sub> = 1/(ω·C) = 1/(${w}·${nf(o.Cf*1e6,0)}·10⁻⁶) = <b>${nf(o.xc,2)} Ω</b>`:'';
 const Xs=o.hasL&&o.hasC?`(${nf(o.xl,2)} − ${nf(o.xc,2)})`:o.hasL?nf(o.xl,2):o.hasC?`(−${nf(o.xc,2)})`:'0';
 if($('seCplx').checked){const Z=o.Z,I=CA.div(CA.C(o.V),Z),VRc=CA.sc(I,o.R),VLc=CA.mul(I,CA.C(0,o.xl)),VCc=CA.mul(I,CA.C(0,-o.xc));
  h=`<p>1) ${[xl,xc].filter(Boolean).join(' · ')||'Sin reactancias: solo R.'}</p>
  <div class="formula">Z̄ = R + j(X<sub>L</sub> − X<sub>C</sub>) · Ī = V̄/Z̄ · S̄ = V̄·Ī* = P + jQ</div>
  <p>2) Z̄ = ${nf(o.R,0)} + j${Xs} = <b>${CA.fb(Z,2,'Ω')}</b> = <b>${CA.fp(Z,2,'Ω')}</b></p>
  <p>3) Tomando V̄ = ${nf(o.V,0)}∠0° V: Ī = ${nf(o.V,0)}∠0° / ${CA.fp(Z,2)} = <b>${CA.fp(I,3,'A')}</b> = ${CA.fb(I,3,'A')}</p>
  <p>4) V̄<sub>R</sub> = Ī·R = <b>${CA.fp(VRc,1,'V')}</b>${o.hasL?` · V̄<sub>L</sub> = Ī·jX<sub>L</sub> = <b>${CA.fp(VLc,1,'V')}</b>`:''}${o.hasC?` · V̄<sub>C</sub> = Ī·(−jX<sub>C</sub>) = <b>${CA.fp(VCc,1,'V')}</b>`:''}</p>
  <p>5) S̄ = V̄·Ī* = ${nf(o.V,0)}·${CA.fp(CA.conj(I),3)} = <b>${CA.fb(CA.C(o.P,o.Q),1)}</b> ⇒ P = <b>${nf(o.P,1)} W</b>, Q = <b>${nf(o.Q,1)} var</b>, S = |S̄| = <b>${nf(o.S,1)} VA</b></p>
  <p class="muted">El ángulo de Z̄ es φ: la corriente queda ${o.phi>0?'retrasada':o.phi<0?'adelantada':'en fase'} ${nf(Math.abs(o.phi),2)}° respecto a la tensión.</p>`}
 else h=`<p>1) ${[xl,xc].filter(Boolean).join(' · ')||'Sin reactancias: solo R.'}</p>
  <div class="formula">Z = √(R² + (X<sub>L</sub> − X<sub>C</sub>)²) · I = V/Z · cos φ = R/Z · tg φ = (X<sub>L</sub> − X<sub>C</sub>)/R</div>
  <p>2) Z = √(${nf(o.R,0)}² + ${Xs}²) = <b>${nf(o.Zm,2)} Ω</b></p>
  <p>3) I = V/Z = ${nf(o.V,0)}/${nf(o.Zm,2)} = <b>${nf(o.I,3)} A</b></p>
  <p>4) cos φ = R/Z = ${nf(o.R,0)}/${nf(o.Zm,2)} = <b>${nf(o.cos,4)}</b> ⇒ φ = <b>${nf(o.phi,2)}°</b>, ${o.car==='inductivo'?'carácter <b>inductivo</b>: la corriente se retrasa':o.car==='capacitivo'?'carácter <b>capacitivo</b>: la corriente se adelanta':'circuito <b>resistivo</b>: tensión y corriente en fase'}.</p>
  <p>5) V<sub>R</sub> = I·R = <b>${nf(o.VR,1)} V</b>${o.hasL?` · V<sub>L</sub> = I·X<sub>L</sub> = <b>${nf(o.VL,1)} V</b>`:''}${o.hasC?` · V<sub>C</sub> = I·X<sub>C</sub> = <b>${nf(o.VC,1)} V</b>`:''}</p>
  <p>Comprobación: V = √(V<sub>R</sub>² + (V<sub>L</sub> − V<sub>C</sub>)²) = √(${nf(o.VR,1)}² + ${nf(o.VL-o.VC,1).replace('−','(−')+(o.VL-o.VC<0?')':'')}²) = ${nf(Math.hypot(o.VR,o.VL-o.VC),1)} V ✓ (la suma de los módulos sería ${nf(o.VR+o.VL+o.VC,1)} V: no se suman aritméticamente).</p>
  <p>6) P = V·I·cos φ = I²·R = <b>${nf(o.P,1)} W</b> · Q = V·I·sen φ = I²·X = <b>${nf(o.Q,1)} var</b> · S = V·I = <b>${nf(o.S,1)} VA</b></p>`;
 $('seSteps').innerHTML=h}
function draw(){const o=st();$('seVV').textContent=nf(o.V,0);$('seFV').textContent=nf(o.f,1);$('seRV').textContent=nf(o.R,0);$('seLV').textContent=nf(rv('seL'),0);$('seCV').textContent=nf(rv('seC'),0);
 $('seL').disabled=!o.hasL;$('seC').disabled=!o.hasC;$('seF0').disabled=!(o.hasL&&o.hasC);
 let m='';if(o.hasL&&o.hasC&&Math.abs(o.X)<.02*o.R)m='<span class="edok">🎯 Resonancia: X<sub>L</sub> = X<sub>C</sub>, Z = R y la corriente es máxima.</span> ';
 if(o.VL>o.V*1.001||o.VC>o.V*1.001)m+=`¡Ojo! V<sub>${o.VL>o.VC?'L':'C'}</sub> = ${nf(Math.max(o.VL,o.VC),1)} V es mayor que la tensión del generador: las tensiones están desfasadas y se compensan.`;
 $('seMsg').innerHTML=m||(o.f0?`Frecuencia de resonancia: f₀ = 1/(2π·√(L·C)) = ${nf(o.f0,2)} Hz.`:'');
 circ(o);fas(o);tri(o);res(o);kp(o);steps(o)}
['seV','seF','seR','seL','seC'].forEach(id=>$(id).addEventListener('input',draw));['seHasL','seHasC','seCplx'].forEach(id=>$(id).addEventListener('change',draw));
$('seF0').addEventListener('click',()=>{const o=st();if(!o.f0)return;if(o.f0<10||o.f0>200){$('seMsg').innerHTML=`<span class="edko">f₀ = ${nf(o.f0,1)} Hz queda fuera del rango del generador (10–200 Hz): cambia L o C.</span>`;return}$('seF').value=o.f0;draw()});
draw();
window.__serie={st,draw,set:(o)=>{for(const k in o){const el=$(k);if(el.type==='checkbox')el.checked=!!o[k];else el.value=o[k]}draw()}};
})();
