/* ===== Simulación 4 · Circuitos en paralelo y mixtos ===== */
(function(){
const nf=CA.nf,COL=FIG.COL,SUB=['₁','₂','₃'],ts=(a,b)=>`${a}<tspan dy="3" font-size="9">${b}</tspan><tspan dy="-3"> </tspan>`;
let mode='par',n=2,met='cx';
function st(){const V=rv('paV'),f=rv('paF'),ramas=[],tipos=[];
 for(let k=1;k<=n;k++){const t=$('paT'+k).value;tipos.push(t);ramas.push({R:t.includes('R')?rv('paR'+k):0,L:t.includes('L')?rv('paL'+k)/1000:0,C:t.includes('C')?rv('paC'+k)*1e-6:0})}
 const tS=$('paST').value,ser=mode==='mix'?{R:tS.includes('R')?rv('paSR'):0,L:tS.includes('L')?rv('paSL')/1000:0,C:tS.includes('C')?rv('paSC')*1e-6:0}:null;
 const r=CA.red({V,f,ser,ramas});return Object.assign(r,{V,f,ramas,tipos,ser,tS,w:2*Math.PI*f})}
const els=(b,k)=>{const s=k==null?'ₛ':SUB[k],o=[];if(b.R)o.push({t:'R',l:`R${s} = ${nf(b.R,0)} Ω`,c:COL.R});if(b.L)o.push({t:'L',l:`L${s} = ${nf(b.L*1000,0)} mH`,c:COL.L});if(b.C)o.push({t:'C',l:`C${s} = ${nf(b.C*1e6,0)} µF`,c:COL.C});return o};
function circ(o){$('paCirc').innerHTML=FIG.circ({ser:o.ser?els(o.ser,null):[],par:o.ramas.map((b,k)=>els(b,k)),gen:[nf(o.V,0)+' V',nf(o.f,0)+' Hz'],Ib:o.ramas.map((_,k)=>'I'+SUB[k]),I:'I',lbl:mode==='mix'?'Circuito mixto':'Circuito en paralelo'})}
function fas(o){const vs=[{z:CA.C(o.V),c:COL.V,l:'V',g:'V',w:3}];
 if(o.ser){vs.push({z:o.Vs,c:KC.ln,l:ts('V','s'),g:'V',mid:1,side:1,dash:'6 4'});vs.push({z:o.Vp,o:o.Vs,c:'#f5d0a9',l:ts('V','p'),g:'V',mid:1,side:-1,dash:'6 4'})}
 const cols=['#f0abfc','#fde68a','#a7f3d0'];let acc=CA.C(0);
 o.Ir.forEach((i,k)=>{vs.push({z:i,c:cols[k],l:'I'+SUB[k],g:'I'});if(k>0)vs.push({z:i,o:acc,c:cols[k],g:'I',dash:'4 4',w:1.4});acc=CA.add(acc,i)});
 vs.push({z:o.I,c:COL.I,l:'I',g:'I',w:3.4,mid:1,side:-1});
 $('paFasD').innerHTML=FIG.fasores(vs,{W:420,H:280,arc:{a:CA.arg(o.I),b:0,l:'φ'},lbl:'Diagrama fasorial (V como referencia)'})}
function tab(o){let h='<table><thead><tr><th>Rama</th><th>Z̄ (Ω)</th><th>Z</th><th>I (A)</th><th>ángulo de Ī</th><th>P (W)</th><th>Q (var)</th></tr></thead><tbody>';
 o.Zr.forEach((z,k)=>{h+=`<tr><td>${k+1} · ${o.tipos[k]}</td><td>${CA.fb(z,2)}</td><td>${CA.fp(z,2)}</td><td>${nf(CA.abs(o.Ir[k]),3)}</td><td>${nf(CA.arg(o.Ir[k]),2)}°</td><td>${nf(o.Pr[k],1)}</td><td>${nf(o.Qr[k],1)}</td></tr>`});
 if(o.ser){const Ia=CA.abs(o.I);h+=`<tr><td>Serie · ${o.tS}</td><td>${CA.fb(o.Zs,2)}</td><td>${CA.fp(o.Zs,2)}</td><td>${nf(Ia,3)}</td><td>${nf(CA.arg(o.I),2)}°</td><td>${nf(Ia*Ia*o.Zs.re,1)}</td><td>${nf(Ia*Ia*o.Zs.im,1)}</td></tr>`}
 h+=`<tr><td><b>Total</b></td><td><b>${CA.fb(o.Zt,2)}</b></td><td><b>${CA.fp(o.Zt,2)}</b></td><td><b>${nf(CA.abs(o.I),3)}</b></td><td><b>${nf(CA.arg(o.I),2)}°</b></td><td><b>${nf(o.P,1)}</b></td><td><b>${nf(o.Q,1)}</b></td></tr></tbody></table>`;
 $('paTab').innerHTML=h+'<p class="muted">Ángulo de cada corriente medido desde la tensión del generador (positivo: adelantada). Q positiva: inductiva; negativa: capacitiva.</p>'}
function kp(o){const I=CA.abs(o.I),car=o.Q>1e-6?'inductivo':o.Q<-1e-6?'capacitivo':'resistivo';
 const L=[['Impedancia equivalente',nf(CA.abs(o.Zt),2)+' Ω',CA.fb(o.Zt,1,'Ω')],['Corriente total I',nf(I,3)+' A','V/Z'],['Desfase φ',nf(o.phi,2)+'°',car],['Factor de potencia',nf(o.cos,3),'cos φ'],
  ['Potencia activa P',nf(o.P,1)+' W','ΣP de las ramas'],['Potencia reactiva Q',nf(o.Q,1)+' var','ΣQ de las ramas'],['Potencia aparente S',nf(o.S,1)+' VA','√(P² + Q²) = V·I']];
 if(o.ser)L.push(['Tensión del paralelo',nf(CA.abs(o.Vp),1)+' V','V<sub>p</sub> = I·Z<sub>p</sub>']);else L.push(['Corrientes de rama',o.Ir.map(i=>nf(CA.abs(i),2)).join(' · ')+' A','V/Z<sub>k</sub>']);
 kcards('paK',L)}
function zline(b,k,o){const s=k==null?'ₛ':SUB[k],p=[];
 if(b.L)p.push(`X<sub>L${s}</sub> = ω·L = ${nf(o.w*b.L,2)} Ω`);if(b.C)p.push(`X<sub>C${s}</sub> = 1/(ω·C) = ${nf(1/(o.w*b.C),2)} Ω`);
 const z=CA.zRama(b,o.f);return `<li>${p.length?p.join(' · ')+' ⇒ ':''}Z̄${s} = <b>${CA.fb(z,2,'Ω')}</b> = ${CA.fp(z,2,'Ω')}</li>`}
function steps(o){const Ia=CA.abs(o.I);let h='';
 if(met==='pot'&&!o.ser){
  h=`<div class="formula">I<sub>k</sub> = V/Z<sub>k</sub> · P<sub>k</sub> = I<sub>k</sub>²·R<sub>k</sub> · Q<sub>k</sub> = I<sub>k</sub>²·X<sub>k</sub> · P = ΣP<sub>k</sub> · Q = ΣQ<sub>k</sub> · S = √(P² + Q²) · I = S/V</div><ol>`;
  o.Zr.forEach((z,k)=>{const Z=CA.abs(z),I=o.V/Z;h+=`<li>Rama ${k+1}: Z${SUB[k]} = √(${nf(z.re,2)}² + ${nf(z.im,2).replace('−','(−')+(z.im<0?')':'')}²) = ${nf(Z,2)} Ω · I${SUB[k]} = ${nf(o.V,0)}/${nf(Z,2)} = <b>${nf(I,3)} A</b> · P${SUB[k]} = <b>${nf(o.Pr[k],1)} W</b> · Q${SUB[k]} = <b>${nf(o.Qr[k],1)} var</b></li>`});
  h+=`<li>P = ${o.Pr.map(x=>nf(x,1)).join(' + ')} = <b>${nf(o.P,1)} W</b> · Q = ${o.Qr.map(x=>nf(x,1)).join(' + ').replace(/\+ −/g,'− ')} = <b>${nf(o.Q,1)} var</b></li>
  <li>S = √(P² + Q²) = <b>${nf(o.S,1)} VA</b> · I = S/V = <b>${nf(Ia,3)} A</b> · cos φ = P/S = <b>${nf(o.cos,4)}</b> · Z = V/I = <b>${nf(CA.abs(o.Zt),2)} Ω</b></li></ol>
  <p class="muted">Teorema de Boucherot: en cualquier circuito, las potencias activas se suman y las reactivas también (con su signo). Las aparentes y las corrientes no se pueden sumar sin tener en cuenta el desfase.</p>`}
 else{
  if(met==='pot')h+='<p class="muted">En un circuito mixto no conoces la tensión de cada parte hasta tener la impedancia total: se resuelve con números complejos.</p>';
  h+=`<p><b>1) Impedancias</b> (ω = 2π·${nf(o.f,0)} = ${nf(o.w,2)} rad/s)</p><ul>${o.ser?zline(o.ser,null,o):''}${o.ramas.map((b,k)=>zline(b,k,o)).join('')}</ul>`;
  if(o.ser){h+=`<p><b>2) Paralelo:</b> 1/Z̄<sub>p</sub> = ${o.ramas.map((_,k)=>'1/Z̄'+SUB[k]).join(' + ')} ⇒ Z̄<sub>p</sub> = <b>${CA.fb(o.Zp,2,'Ω')}</b>${o.ramas.length===2?' (o Z̄₁·Z̄₂/(Z̄₁ + Z̄₂))':''}</p>
   <p><b>3) Total:</b> Z̄ = Z̄ₛ + Z̄<sub>p</sub> = <b>${CA.fb(o.Zt,2,'Ω')}</b> = ${CA.fp(o.Zt,2,'Ω')} · Ī = V̄/Z̄ = ${nf(o.V,0)}∠0° / ${CA.fp(o.Zt,2)} = <b>${CA.fp(o.I,3,'A')}</b></p>
   <p><b>4) Tensiones:</b> V̄ₛ = Ī·Z̄ₛ = <b>${CA.fp(o.Vs,2,'V')}</b> · V̄<sub>p</sub> = Ī·Z̄<sub>p</sub> = <b>${CA.fp(o.Vp,2,'V')}</b></p>
   <p><b>5) Ramas:</b> ${o.Ir.map((i,k)=>`Ī${SUB[k]} = V̄<sub>p</sub>/Z̄${SUB[k]} = <b>${CA.fp(i,3,'A')}</b>`).join(' · ')}</p>`}
  else h+=`<p><b>2) Corrientes de rama</b> (V̄ = ${nf(o.V,0)}∠0° V, la misma en todas): ${o.Ir.map((i,k)=>`Ī${SUB[k]} = V̄/Z̄${SUB[k]} = <b>${CA.fp(i,3,'A')}</b> = ${CA.fb(i,3)}`).join(' · ')}</p>
   <p><b>3) Corriente total</b> (primera ley de Kirchhoff con fasores): Ī = ${o.Ir.map((_,k)=>'Ī'+SUB[k]).join(' + ')} = <b>${CA.fb(o.I,3,'A')}</b> = <b>${CA.fp(o.I,3,'A')}</b></p>
   <p><b>4) Impedancia equivalente:</b> Z̄ = V̄/Ī = <b>${CA.fp(o.Zt,2,'Ω')}</b> = ${CA.fb(o.Zt,2,'Ω')}</p>`;
  h+=`<p><b>${o.ser?6:5}) Potencias:</b> S̄ = V̄·Ī* = <b>${CA.fb(CA.C(o.P,o.Q),1)}</b> ⇒ P = <b>${nf(o.P,1)} W</b> · Q = <b>${nf(o.Q,1)} var</b> · S = <b>${nf(o.S,1)} VA</b> · cos φ = <b>${nf(o.cos,4)}</b></p>
  <p class="muted">La suma de los módulos de las corrientes de rama (${nf(o.Ir.reduce((a,i)=>a+CA.abs(i),0),2)} A) no es la corriente total (${nf(Ia,2)} A): están desfasadas.</p>`}
 $('paSteps').innerHTML=h}
function vis(){for(let k=1;k<=3;k++){$('paB'+k).hidden=k>n;const t=$('paT'+k).value;['R','L','C'].forEach(e=>$('pa'+e+k+'Box').hidden=!t.includes(e))}
 $('paSer').hidden=mode!=='mix';const t=$('paST').value;['R','L','C'].forEach(e=>$('paS'+e+'Box').hidden=!t.includes(e))}
function lbls(){['paV','paF'].forEach(id=>$(id+'V').textContent=nf(rv(id),0));
 for(let k=1;k<=3;k++)['R','L','C'].forEach(e=>$('pa'+e+k+'V').textContent=nf(rv('pa'+e+k),0));['R','L','C'].forEach(e=>$('paS'+e+'V').textContent=nf(rv('paS'+e),0))}
function draw(){vis();lbls();const o=st();circ(o);fas(o);tab(o);kp(o);steps(o)}
const seg=(id,fn)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$(id).querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));fn(b.dataset.v);draw()});
seg('paMode',v=>mode=v);seg('paN',v=>n=+v);seg('paMet',v=>met=v);
document.querySelectorAll('#paralelo input[type=range]').forEach(el=>el.addEventListener('input',draw));
document.querySelectorAll('#paralelo select').forEach(el=>el.addEventListener('change',draw));
draw();
const setSeg=(id,v)=>$(id).querySelectorAll('button').forEach(x=>x.classList.toggle('active',x.dataset.v===String(v)));
window.__par={st,draw,set:(o)=>{if(o.mode){mode=o.mode;setSeg('paMode',mode)}if(o.n){n=o.n;setSeg('paN',n)}if(o.met){met=o.met;setSeg('paMet',met)}for(const k in o)if($(k))$(k).value=o[k];draw()}};
})();
