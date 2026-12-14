/* ===== Calculadora de ensayos: tracción, Brinell, Vickers, Rockwell y Charpy ===== */
(function(){
const num=id=>{const s=String($(id).value).trim().replace(',','.');return s===''?NaN:+s};
const bad=(out,msg)=>{$(out).innerHTML=`<p class="edko">${msg}</p>`};
const row=(a,b)=>`<p>${a} = <b>${b}</b></p>`;
function k1(){const F=num('k1F'),d=num('k1d'),L=num('k1L'),dL=num('k1dL'),se=num('k1se'),du=num('k1du');
 if(!(F>0&&d>0&&L>0))return bad('k1Out','Introduce F, d₀ y L₀ positivos.');
 const S=Math.PI*d*d/4,s=F/S;let h=`<div class="formula">S₀ = π·d₀²/4 · σ = F/S₀</div>`+row('S₀ = π·'+fmtA(d,3)+'²/4',fmtA(S,2)+' mm²')+row('σ = '+fmtA(F,0)+' N / '+fmtA(S,2)+' mm²',fmtA(s,1)+' MPa (N/mm²)');
 if(dL>=0&&isFinite(dL)){const e=dL/L;h+=`<div class="formula">ε = ΔL/L₀</div>`+row('ε = '+fmtA(dL,3)+'/'+fmtA(L,2),fmtA(e,4)+' (adimensional) = '+fmtA(e*100,2)+' %');
  if(se>0)h+=`<p>${s>se?`<span class="edko">σ = ${fmtA(s,1)} MPa &gt; σₑ = ${fmtA(se,1)} MPa</span>: se supera el límite elástico, así que <b>sí hay deformación permanente</b> (plástica).`:`<span class="edok">σ = ${fmtA(s,1)} MPa ≤ σₑ = ${fmtA(se,1)} MPa</span>: zona elástica, <b>no hay deformación permanente</b>: al retirar la carga recupera su longitud.`}</p>`;
  else if(e>0)h+=row('Módulo de elasticidad (si está en zona elástica) E = σ/ε',fmtA(s/e,0)+' MPa = '+fmtA(s/e/1000,2)+' GPa')}
 if(du>0&&du<d){const Su=Math.PI*du*du/4,Z=(S-Su)/S*100;h+=`<div class="formula">Z = (S₀ − Sᵤ)/S₀ · 100</div>`+row('Sᵤ = π·'+fmtA(du,3)+'²/4',fmtA(Su,2)+' mm²')+row('Estricción Z',fmtA(Z,1)+' %')}
 $('k1Out').innerHTML=h}
function k2(){const P=num('k2P'),D=num('k2D'),d=num('k2d'),t=num('k2t');
 if(!(P>0&&D>0&&d>0))return bad('k2Out','Introduce P, D y d positivos.');if(d>=D)return bad('k2Out','La huella no puede ser mayor que la bola.');
 const f=(D-Math.sqrt(D*D-d*d))/2,S=Math.PI*D*f,HB=P/S,K=P/(D*D);
 $('k2Out').innerHTML=`<div class="formula">HB = 2P / [π·D·(D − √(D² − d²))]</div>`+row('Profundidad del casquete f = (D − √(D² − d²))/2',fmtA(f,4)+' mm')+row('Superficie de la huella S = π·D·f',fmtA(S,3)+' mm²')+row('HB = P/S',fmtA(HB,1)+' kp/mm²')+row('Constante de ensayo K = P/D²',fmtA(K,2))+row('Expresión normalizada',`${Math.round(HB)} HB ${fmtA(D,2)} ${fmtA(P,0)} ${isFinite(t)?fmtA(t,0):15}`)+(d<.25*D||d>.6*D?`<p class="edko">⚠️ d debería estar entre 0,25·D = ${fmtA(.25*D,2)} mm y 0,6·D = ${fmtA(.6*D,2)} mm: el ensayo no sería válido.</p>`:'<p class="edok">✔ 0,25·D ≤ d ≤ 0,6·D: huella válida.</p>')}
function k3(){const P=num('k3P'),a=num('k3a'),b=num('k3b'),t=num('k3t');
 if(!(P>0&&a>0))return bad('k3Out','Introduce P y al menos d₁.');const d=b>0?(a+b)/2:a,HV=1.8544*P/(d*d);
 $('k3Out').innerHTML=`<div class="formula">HV = 1,8544·P/d²</div>`+row('d = (d₁ + d₂)/2',fmtA(d,4)+' mm')+row('HV = 1,8544·'+fmtA(P,1)+'/'+fmtA(d,4)+'²',fmtA(HV,1)+' kp/mm²')+row('Expresión normalizada',`${Math.round(HV)} HV ${fmtA(P,0)} ${isFinite(t)?fmtA(t,0):15}`)}
let sc='C';
function k4(){const e=num('k4e');if(!(e>=0))return bad('k4Out','Introduce la penetración e en mm.');const base=sc==='C'?100:130,H=base-e/.002;
 $('k4Out').innerHTML=`<div class="formula">HR${sc} = ${base} − e/0,002</div>`+row(`HR${sc} = ${base} − ${fmtA(e,4)}/0,002`,fmtA(H,1)+' HR'+sc)+`<p class="muted">${sc==='C'?'Cono de diamante de 120°, precarga 10 kp + carga 140 kp.':'Bola de acero de 1/16", precarga 10 kp + carga 90 kp.'} e es la penetración permanente, en mm.</p>`+(H<0||H>(sc==='C'?70:100)?'<p class="edko">⚠️ Valor fuera del rango útil de la escala.</p>':'')}
function k5(){const m=num('k5m'),L=num('k5L'),a=num('k5a'),b=num('k5b'),S=num('k5S');
 if(!(m>0&&L>0&&isFinite(a)&&isFinite(b)))return bad('k5Out','Introduce m, L, α y β.');const r=Math.PI/180,E0=m*MAT.G*L*(1-Math.cos(a*r)),E1=m*MAT.G*L*(1-Math.cos(b*r)),E=E0-E1;
 let h=`<div class="formula">E = m·g·L·(cos β − cos α)</div>`+row('Energía inicial m·g·L·(1 − cos α)',fmtA(E0,2)+' J')+row('Energía final m·g·L·(1 − cos β)',fmtA(E1,2)+' J')+row('Energía absorbida E',fmtA(E,2)+' J');
 if(S>0)h+=`<div class="formula">ρ = E/S</div>`+row('ρ = '+fmtA(E,2)+' J / '+fmtA(S,1)+' mm²',fmtA(E/S,4)+' J/mm² = '+fmtA(E/S*100,2)+' J/cm²');
 if(E<0)h+='<p class="edko">β no puede ser mayor que α.</p>';$('k5Out').innerHTML=h}
$('k4S').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('k4S').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));sc=b.dataset.v;k4()});
[['k1',k1,['F','d','L','dL','se','du']],['k2',k2,['P','D','d','t']],['k3',k3,['P','a','b','t']],['k4',k4,['e']],['k5',k5,['m','L','a','b','S']]].forEach(([p,f,ids])=>{ids.forEach(i=>$(p+i).addEventListener('input',f));f()});
window.__calc={k1,k2,k3,k4,k5};
})();
