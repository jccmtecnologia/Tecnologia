/* ===== Calculadora de alterna: onda, RLC serie, paralelo y mixto, potencias, complejos y reactancias ===== */
(function(){
const nf=CA.nf;
const num=id=>{const s=String($(id).value).trim().replace(/\s/g,'').replace(',','.').replace('−','-');return s===''?NaN:+s};
const bad=(out,msg)=>{$(out).innerHTML=`<p class="edko">${msg}</p>`};
const row=(a,b)=>`<p>${a} = <b>${b}</b></p>`;
function k1(){const m=$('k1m').value,v=num('k1v'),f=num('k1f'),t=num('k1t');
 if(!(v>0&&f>0))return bad('k1Out','Introduce un valor y una frecuencia positivos.');
 const Vmax=m==='max'?v:m==='ef'?v*Math.SQRT2:m==='pp'?v/2:v*Math.PI/2,o=CA.onda({Vmax,f,phi:0});
 let h=`<div class="formula">V<sub>máx</sub> = √2·V<sub>ef</sub> = V<sub>pp</sub>/2 = π·V<sub>med</sub>/2</div>`+row('Valor máximo V<sub>máx</sub>',nf(Vmax,2)+' V')+row('Valor eficaz V<sub>ef</sub> = V<sub>máx</sub>/√2',nf(o.Vef,2)+' V')+row('Valor medio (semiperiodo) V<sub>med</sub> = 2·V<sub>máx</sub>/π',nf(o.Vmed,2)+' V')+row('Pico a pico V<sub>pp</sub> = 2·V<sub>máx</sub>',nf(o.Vpp,2)+' V')
  +row('Periodo T = 1/f',nf(o.T*1000,3)+' ms ('+nf(o.T,5)+' s)')+row('Pulsación ω = 2π·f',nf(o.w,2)+' rad/s')+`<p>v(t) = <b>${nf(Vmax,2)}·sen(${nf(o.w,2)}·t)</b> V</p>`;
 if(isFinite(t)){const a=o.w*t/1000;h+=row(`v(${nf(t,3)} ms) = ${nf(Vmax,2)}·sen(${nf(a,4)} rad = ${nf(a*CA.R2D,2)}°)`,nf(o.v(t/1000),2)+' V')}
 $('k1Out').innerHTML=h+'<p class="muted">Factor de forma 1,11 y factor de pico √2 = 1,414 (solo para ondas senoidales).</p>'}
function k2(){const V=num('k2V'),f=num('k2f'),R=num('k2R'),L=num('k2L'),Cu=num('k2C');
 if(!(V>0&&f>0&&R>=0))return bad('k2Out','Introduce V, f y R (R puede ser 0).');
 const o=CA.serie({V,f,R,L:L>0?L/1000:0,C:Cu>0?Cu*1e-6:0});if(!(o.Zm>0))return bad('k2Out','La impedancia es nula: añade R, L o C.');
 let h='';if(L>0)h+=row(`X<sub>L</sub> = 2π·f·L = 2π·${nf(f,2)}·${nf(L/1000,4)}`,nf(o.xl,3)+' Ω');if(Cu>0)h+=row(`X<sub>C</sub> = 1/(2π·f·C) = 1/(2π·${nf(f,2)}·${nf(Cu,2)}·10⁻⁶)`,nf(o.xc,3)+' Ω');
 h+=`<div class="formula">Z = √(R² + (X<sub>L</sub> − X<sub>C</sub>)²) · I = V/Z · cos φ = R/Z</div>`+row('Impedancia Z',nf(o.Zm,3)+' Ω = '+CA.fb(o.Z,3,'Ω')+' = '+CA.fp(o.Z,2,'Ω'))+row('Corriente I',nf(o.I,4)+' A')
  +row('Factor de potencia cos φ',nf(o.cos,4)+` (φ = ${nf(o.phi,2)}°, ${o.car})`)+row('V<sub>R</sub> = I·R',nf(o.VR,2)+' V')+(L>0?row('V<sub>L</sub> = I·X<sub>L</sub>',nf(o.VL,2)+' V'):'')+(Cu>0?row('V<sub>C</sub> = I·X<sub>C</sub>',nf(o.VC,2)+' V'):'')
  +row('P = V·I·cos φ = I²·R',nf(o.P,2)+' W')+row('Q = V·I·sen φ',nf(o.Q,2)+' var')+row('S = V·I',nf(o.S,2)+' VA');
 if(o.f0)h+=row('Frecuencia de resonancia f₀ = 1/(2π·√(L·C))',nf(o.f0,2)+' Hz');
 $('k2Out').innerHTML=h}
function k3(){const V=num('k3V');if(!(V>0))return bad('k3Out','Introduce la tensión.');
 const br=[];for(let k=1;k<=3;k++){const R=num('k3R'+k),X=num('k3X'+k);if(isNaN(R)&&isNaN(X))continue;br.push(CA.C(isNaN(R)?0:R,isNaN(X)?0:X))}
 if(!br.length)return bad('k3Out','Introduce al menos una rama.');if(br.some(z=>CA.abs(z)===0))return bad('k3Out','Una rama con R = 0 y X = 0 es un cortocircuito.');
 const Rs=num('k3Rs'),Xs=num('k3Xs'),Zs=CA.C(isNaN(Rs)?0:Rs,isNaN(Xs)?0:Xs),mix=CA.abs(Zs)>0;
 const Zp=CA.par(br),Zt=CA.add(Zs,Zp),I=CA.div(CA.C(V),Zt),Vp=CA.mul(I,Zp),Ik=br.map(z=>CA.div(Vp,z)),S=CA.mul(CA.C(V),CA.conj(I));
 const SUB=['₁','₂','₃'];let h=br.map((z,k)=>`<p>Z̄${SUB[k]} = ${CA.fb(z,3,'Ω')} = <b>${CA.fp(z,3,'Ω')}</b></p>`).join('');
 h+=row('Paralelo Z̄<sub>p</sub> = 1/(Σ 1/Z̄<sub>k</sub>)',CA.fb(Zp,3,'Ω')+' = '+CA.fp(Zp,3,'Ω'));
 if(mix)h+=row('Total Z̄ = Z̄ₛ + Z̄<sub>p</sub> = '+CA.fb(Zs,3)+' + '+CA.fb(Zp,3),CA.fb(Zt,3,'Ω')+' = '+CA.fp(Zt,3,'Ω'));
 h+=row('Corriente total Ī = V̄/Z̄',CA.fp(I,4,'A')+' = '+CA.fb(I,4,'A'));if(mix)h+=row('Tensión del paralelo V̄<sub>p</sub> = Ī·Z̄<sub>p</sub>',CA.fp(Vp,3,'V'));
 h+=Ik.map((i,k)=>row(`Ī${SUB[k]} = V̄${mix?'<sub>p</sub>':''}/Z̄${SUB[k]}`,CA.fp(i,4,'A'))).join('');
 h+=row('P = Re(V̄·Ī*)',nf(S.re,2)+' W')+row('Q = Im(V̄·Ī*)',nf(S.im,2)+' var')+row('S = V·I',nf(CA.abs(S),2)+' VA')+row('cos φ',nf(Math.cos(CA.arg(Zt)*CA.D2R),4)+(S.im>1e-9?' (inductivo)':S.im<-1e-9?' (capacitivo)':''));
 $('k3Out').innerHTML=h}
function k4(){const P=num('k4P'),c=num('k4c'),V=num('k4V'),f=num('k4f'),c2=num('k4c2');
 if(!(P>0&&c>0&&c<=1&&V>0&&f>0))return bad('k4Out','Introduce P, V y f positivos y 0 &lt; cos φ ≤ 1.');
 const phi=Math.acos(c),Q=P*Math.tan(phi),S=P/c;let h=`<div class="formula">S = P/cos φ · Q = P·tg φ = √(S² − P²) · I = S/V</div>`+row('φ = arccos '+nf(c,4),nf(phi*CA.R2D,3)+'°')+row('Potencia aparente S',nf(S,2)+' VA')+row('Potencia reactiva Q',nf(Q,2)+' var')+row('Corriente I = S/V',nf(S/V,3)+' A');
 if(c2>c&&c2<=1){const r=CA.correccion({P,cos1:c,cos2:c2,V,f});h+=`<div class="formula">Q<sub>C</sub> = P·(tg φ₁ − tg φ₂) · C = Q<sub>C</sub>/(ω·V²)</div>`+row('φ₂ = arccos '+nf(c2,4),nf(r.phi2,3)+'°')+row('Reactiva de la batería Q<sub>C</sub>',nf(r.Qc,2)+' var')+row('Capacidad C',nf(r.C*1e6,2)+' µF')+row('Corriente después I₂ = P/(V·cos φ₂)',nf(r.I2,3)+' A')+`<p class="muted">La corriente baja un ${nf(r.red*100,1)} % y las pérdidas en la línea, un ${nf(r.perd*100,1)} %.</p>`}
 else if(!isNaN(c2))h+='<p class="muted">El cos φ deseado tiene que ser mayor que el actual y no superar 1.</p>';
 $('k4Out').innerHTML=h}
function k5(){const a=CA.parse($('k5a').value),b=CA.parse($('k5b').value),op=$('k5o').value;
 if(!a||!b)return bad('k5Out','Escribe los números como 3+4j, 3-j4 o 5∠53,13.');
 let r;if(op==='+')r=CA.add(a,b);else if(op==='-')r=CA.sub(a,b);else if(op==='*')r=CA.mul(a,b);else{if(CA.abs(op==='/'?b:CA.add(a,b))===0)return bad('k5Out','División entre cero.');r=op==='/'?CA.div(a,b):CA.div(CA.mul(a,b),CA.add(a,b))}
 const s={'+':'a + b','-':'a − b','*':'a · b','/':'a / b',par:'a·b/(a + b)'}[op];
 $('k5Out').innerHTML=row('a',CA.fb(a,4)+' = '+CA.fp(a,4))+row('b',CA.fb(b,4)+' = '+CA.fp(b,4))+row(s,CA.fb(r,4)+' = '+CA.fp(r,4))+
  `<p class="muted">${op==='+'||op==='-'?'Para sumar y restar, usa la forma binómica: se suman las partes reales y las imaginarias.':op==='*'||op==='/'?'Para multiplicar y dividir, usa la forma polar: los módulos se multiplican (o dividen) y los ángulos se suman (o restan).':'El paralelo de dos impedancias es su producto entre su suma.'} Paso de binómica a polar: r = √(a² + b²), φ = arctg(b/a) (cuidado con el cuadrante).</p>`}
function k6(){const f=num('k6f'),L=num('k6L'),Cu=num('k6C');if(!(f>0))return bad('k6Out','Introduce la frecuencia.');let h=row('ω = 2π·f',nf(2*Math.PI*f,3)+' rad/s');
 if(L>0)h+=row(`X<sub>L</sub> = ω·L = ${nf(2*Math.PI*f,3)}·${nf(L/1000,4)}`,nf(CA.XL(L/1000,f),3)+' Ω');if(Cu>0)h+=row(`X<sub>C</sub> = 1/(ω·C) = 1/(${nf(2*Math.PI*f,3)}·${nf(Cu,3)}·10⁻⁶)`,nf(CA.XC(Cu*1e-6,f),3)+' Ω');
 if(L>0&&Cu>0)h+=row('Resonancia (X<sub>L</sub> = X<sub>C</sub>): f₀ = 1/(2π·√(L·C))',nf(1/(2*Math.PI*Math.sqrt(L/1000*Cu*1e-6)),2)+' Hz');
 $('k6Out').innerHTML=h+'<p class="muted">Pasa siempre los mH a H (÷1000) y los µF a F (×10⁻⁶) antes de operar.</p>'}
[['k1m',k1],['k1v',k1],['k1f',k1],['k1t',k1],['k2V',k2],['k2f',k2],['k2R',k2],['k2L',k2],['k2C',k2],['k3V',k3],['k3R1',k3],['k3X1',k3],['k3R2',k3],['k3X2',k3],['k3R3',k3],['k3X3',k3],['k3Rs',k3],['k3Xs',k3],
 ['k4P',k4],['k4c',k4],['k4V',k4],['k4f',k4],['k4c2',k4],['k5a',k5],['k5b',k5],['k5o',k5],['k6f',k6],['k6L',k6],['k6C',k6]].forEach(([id,f])=>$(id).addEventListener($(id).tagName==='SELECT'?'change':'input',f));
k1();k2();k3();k4();k5();k6();
window.__calc={k1,k2,k3,k4,k5,k6};
})();
