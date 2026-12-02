/* ===== Simulacro PAU · ejercicio de corriente alterna (opción a o b de los ejercicios 1 a 3), con unidades ===== */
LAB.quizExtra=(function(){
const pick=a=>a[Math.floor(Math.random()*a.length)],rnd=(a,b,s=1)=>Math.round((a+Math.random()*(b-a))/s)*s;
const nf=(x,d=3)=>CA.nf(x,d),PI=Math.PI,D=180/PI,tg=c=>Math.sqrt(1-c*c)/c;
/* unidades: [texto, factor a la unidad base] · factor null = magnitud equivocada */
const U={
 imp:{base:'Ω',o:[['Ω',1],['kΩ',1000],['mΩ',.001],['A',null],['V',null],['H',null]]},
 cor:{base:'A',o:[['A',1],['mA',.001],['V',null],['Ω',null],['W',null]]},
 vol:{base:'V',o:[['V',1],['kV',1000],['mV',.001],['A',null],['W',null]]},
 pot:{base:'W',o:[['W',1],['kW',1000],['VA',null],['var',null],['kWh',null]]},
 rea:{base:'var',o:[['var',1],['kvar',1000],['W',null],['VA',null]]},
 apa:{base:'VA',o:[['VA',1],['kVA',1000],['W',null],['var',null]]},
 adim:{base:'sin unidad',o:[['sin unidad',1],['%',.01],['°',null],['W',null]]},
 tiem:{base:'ms',o:[['ms',1],['s',1000],['µs',.001],['Hz',null]]},
 puls:{base:'rad/s',o:[['rad/s',1],['rpm',2*PI/60],['Hz',null],['m/s',null]]},
 capu:{base:'µF',o:[['µF',1],['nF',.001],['mF',1000],['F',1e6],['H',null],['Ω',null]]}};
const CAR=[['inductivo','inductivo (la corriente se retrasa)'],['capacitivo','capacitivo (la corriente se adelanta)'],['resistivo','resistivo (en fase)']];
/* ---------- generadores ---------- */
function genSerie(){const V=230,f=50,R=rnd(20,60,5),L=pick([.1,.15,.2,.25,.3]),C=pick([40,50,60,80,100,150]),w=2*PI*f,XL=w*L,XC=1/(w*C*1e-6),X=XL-XC,Z=Math.hypot(R,X),I=V/Z,cf=R/Z,car=X>0?'inductivo':'capacitivo';
 const ctx=pick(['Para estudiar el filtro de una fuente de alimentación','En el banco de pruebas de un taller de electrónica','Para modelar el circuito de arranque de un pequeño motor']);
 return {k:'serie',tit:'Circuito RLC en serie',ctx:`${ctx} se monta un circuito serie con una resistencia de <b>${R} Ω</b>, una bobina de <b>${nf(L,2)} H</b> y un condensador de <b>${C} µF</b>, alimentado a <b>${V} V</b> y <b>${f} Hz</b>.`,
  it:[{q:'a) La impedancia del circuito',pt:.75,u:'imp',a:Z},{q:'b) La intensidad que circula',pt:.5,u:'cor',a:I},{q:'c) El factor de potencia',pt:.25,u:'adim',a:cf},{q:'c) ¿El circuito es…?',pt:.25,sel:CAR.slice(0,2),a:car},{q:'d) La potencia activa',pt:.75,u:'pot',a:I*I*R}],
  sol:`a) X<sub>L</sub> = 2π·${f}·${nf(L,2)} = ${nf(XL,2)} Ω · X<sub>C</sub> = 1/(2π·${f}·${C}·10⁻⁶) = ${nf(XC,2)} Ω ⇒ Z = √(${R}² + (${nf(XL,2)} − ${nf(XC,2)})²) = <b>${nf(Z,2)} Ω</b><br>b) I = V/Z = ${V}/${nf(Z,2)} = <b>${nf(I,3)} A</b><br>c) cos φ = R/Z = <b>${nf(cf,4)}</b> (sin unidades) · X<sub>L</sub> ${X>0?'&gt;':'&lt;'} X<sub>C</sub> ⇒ <b>${car}</b><br>d) P = I²·R = ${nf(I,3)}²·${R} = <b>${nf(I*I*R,1)} W</b> (= V·I·cos φ)`}}
function genParalelo(){const V=230,R1=pick([40,46,50,60,80,100]),R2=pick([6,8,10,12,15]),X2=pick([8,10,12,16,20]),Z2=Math.hypot(R2,X2),I1=V/R1,I2=V/Z2,c2=R2/Z2,s2=X2/Z2;
 const Ia=I1+I2*c2,Ir=I2*s2,I=Math.hypot(Ia,Ir),P=V*Ia,cf=Ia/I;
 return {k:'paralelo',tit:'Receptores en paralelo',ctx:`En un obrador, un horno eléctrico (resistencia de <b>${R1} Ω</b>) y una amasadora cuyo motor equivale a una resistencia de <b>${R2} Ω</b> en serie con una reactancia inductiva de <b>${X2} Ω</b> están conectados en paralelo a <b>${V} V</b>.`,
  it:[{q:'a) La corriente del horno',pt:.5,u:'cor',a:I1},{q:'b) La corriente de la amasadora',pt:.5,u:'cor',a:I2},{q:'c) La corriente total de la línea',pt:.75,u:'cor',a:I},{q:'d) El factor de potencia de la instalación',pt:.5,u:'adim',a:cf},{q:'e) La potencia activa total',pt:.25,u:'pot',a:P}],
  sol:`a) I₁ = V/R₁ = ${V}/${R1} = <b>${nf(I1,3)} A</b> (en fase con V)<br>b) Z₂ = √(${R2}² + ${X2}²) = ${nf(Z2,3)} Ω ⇒ I₂ = ${V}/${nf(Z2,3)} = <b>${nf(I2,3)} A</b>, retrasada φ₂ = ${nf(Math.atan2(X2,R2)*D,2)}° (cos φ₂ = ${nf(c2,4)})<br>c) Componente activa: I₁ + I₂·cos φ₂ = ${nf(Ia,3)} A · reactiva: I₂·sen φ₂ = ${nf(Ir,3)} A ⇒ I = √(${nf(Ia,3)}² + ${nf(Ir,3)}²) = <b>${nf(I,3)} A</b><br>d) cos φ = ${nf(Ia,3)}/${nf(I,3)} = <b>${nf(cf,4)}</b> (inductivo)<br>e) P = V·I·cos φ = I₁²·R₁ + I₂²·R₂ = <b>${nf(P,1)} W</b>`}}
function genPot(){const V=230,f=50,P1=pick([3,4,5,6,8])*1000,c1=pick([.7,.75,.8]),P2=pick([1,1.5,2,3])*1000,c2=.95,P=P1+P2,Q=P1*tg(c1),S=Math.hypot(P,Q),cf=P/S,Qc=P*(tg(cf)-tg(c2)),C=Qc/(2*PI*f*V*V);
 return {k:'potencias',tit:'Potencias y factor de potencia',ctx:`Un pequeño taller, a <b>${V} V</b> y <b>${f} Hz</b>, tiene un motor de <b>${nf(P1/1000,1)} kW</b> con cos φ = <b>${nf(c1,2)}</b> (inductivo) y receptores resistivos de <b>${nf(P2/1000,1)} kW</b>. La compañía le aconseja llevar el factor de potencia a <b>${nf(c2,2)}</b> con una batería de condensadores.`,
  it:[{q:'a) La potencia activa total',pt:.25,u:'pot',a:P},{q:'a) La potencia reactiva total',pt:.5,u:'rea',a:Q},{q:'b) La potencia aparente total',pt:.5,u:'apa',a:S},{q:'b) La corriente de la línea',pt:.25,u:'cor',a:S/V},{q:'c) La potencia reactiva de la batería',pt:.5,u:'rea',a:Qc},{q:'c) La capacidad de la batería',pt:.5,u:'capu',a:C*1e6}],
  sol:`a) P = ${P1} + ${P2} = <b>${P} W</b> · Q = P₁·tg(arccos ${nf(c1,2)}) = ${P1}·${nf(tg(c1),4)} = <b>${nf(Q,1)} var</b> (los resistivos no aportan reactiva)<br>b) S = √(P² + Q²) = <b>${nf(S,1)} VA</b> · I = S/V = <b>${nf(S/V,3)} A</b> (cos φ = P/S = ${nf(cf,4)})<br>c) Q<sub>C</sub> = P·(tg φ₁ − tg φ₂) = ${P}·(${nf(tg(cf),4)} − ${nf(tg(c2),4)}) = <b>${nf(Qc,1)} var</b> · C = Q<sub>C</sub>/(2π·f·V²) = <b>${nf(C*1e6,2)} µF</b>`}}
function genOnda(){const [V,f]=pick([[230,50],[110,60],[48,50],[24,50],[400,50],[120,60]]),Vm=V*Math.SQRT2,w=2*PI*f,T=1000/f,t=pick([1,1.5,2,2.5,3,4]),v=Vm*Math.sin(w*t/1000);
 return {k:'onda',tit:'La onda de un generador',ctx:`Un generador de corriente alterna de un laboratorio entrega una tensión senoidal de <b>${V} V</b> eficaces y <b>${f} Hz</b>, que en t = 0 pasa por cero creciendo.`,
  it:[{q:'a) El valor máximo',pt:.5,u:'vol',a:Vm},{q:'b) El periodo',pt:.5,u:'tiem',a:T},{q:'b) La pulsación',pt:.5,u:'puls',a:w},{q:'c) El valor medio en un semiperiodo',pt:.5,u:'vol',a:2*Vm/PI},{q:`d) El valor instantáneo a los ${nf(t,1)} ms`,pt:.5,u:'vol',a:v}],
  sol:`a) V<sub>máx</sub> = √2·${V} = <b>${nf(Vm,2)} V</b><br>b) T = 1/f = 1/${f} = <b>${nf(T,3)} ms</b> · ω = 2π·${f} = <b>${nf(w,2)} rad/s</b><br>c) V<sub>med</sub> = 2·V<sub>máx</sub>/π = <b>${nf(2*Vm/PI,2)} V</b><br>d) ω·t = ${nf(w,2)}·${nf(t/1000,4)} = ${nf(w*t/1000,4)} rad = ${nf(w*t/1000*D,1)}° ⇒ v = ${nf(Vm,2)}·sen ${nf(w*t/1000*D,1)}° = <b>${nf(v,2)} V</b>`}}
const GEN={serie:genSerie,paralelo:genParalelo,potencias:genPot,onda:genOnda},NAMES={serie:'RLC serie',paralelo:'Paralelo',potencias:'Potencias',onda:'Onda'};
let kind='serie',X=null;
/* ---------- interfaz ---------- */
function item(it,i){const a=X.ans[i]||{};
 if(it.sel)return `<div class="pauitem"><span>${it.q} <span class="muted">(${CA.nf(it.pt,2)} p)</span></span><select data-pi="${i}" data-f="s" aria-label="Respuesta ${i+1}"><option value="">— elige —</option>${it.sel.map(o=>`<option value="${o[0]}"${a.s===o[0]?' selected':''}>${o[1]}</option>`).join('')}</select><span></span></div>`;
 return `<div class="pauitem"><span>${it.q} <span class="muted">(${CA.nf(it.pt,2)} p)</span></span><input type="text" inputmode="decimal" data-pi="${i}" data-f="v" value="${a.v||''}" placeholder="valor" aria-label="Valor ${i+1}"><select data-pi="${i}" data-f="u" aria-label="Unidad ${i+1}"><option value="">— unidad —</option>${U[it.u].o.map((o,k)=>`<option value="${k}"${a.u===String(k)?' selected':''}>${o[0]}</option>`).join('')}</select></div>`}
function card(){return `<div class="card"><div class="ch" style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap"><h3 style="margin:0">Ejercicio de alterna · ${X.tit} <span class="muted" style="font-weight:400">(2,5 puntos)</span></h3><button class="btn" type="button" data-pa="new">🎲 Otro enunciado</button></div>
 <div class="playbar" style="margin:8px 0">${Object.keys(GEN).map(k=>`<button class="btn ppbtn" type="button" data-pk="${k}" aria-pressed="${k===kind}">${NAMES[k]}</button>`).join('')}</div>
 <p>${X.ctx}</p><p>Calcule:</p>${X.it.map(item).join('')}
 <p class="muted" style="margin:6px 0">Escribe cada resultado con su unidad: en la PAU los errores de unidades penalizan en todo el examen (1 error: sin penalización; 2–3: −0,25; 4–5: −0,5; 6 o más: −0,75).</p>
 <div class="playbar"><button class="btn primary" type="button" data-pa="chk">Corregir</button><button class="btn" type="button" data-pa="sol">Ver solución</button></div><div class="sol" id="paSol"></div></div>`}
const num=s=>{s=String(s||'').trim().replace(/\s/g,'').replace(',','.').replace('−','-');return s===''?NaN:+s};
function grade(){let pts=0,uerr=0;const det=X.it.map((it,i)=>{const a=X.ans[i]||{};
 if(it.sel){const ok=a.s===it.a;if(ok)pts+=it.pt;return ok?'✔':'✘'}
 const v=num(a.v),uo=a.u!==undefined&&a.u!==''?U[it.u].o[+a.u]:null,f=uo?uo[1]:null;if(!f)uerr++;
 const base=f?v*f:v,ok=isFinite(v)&&Math.abs(base-it.a)<=Math.max(.01*Math.abs(it.a),1e-9);if(ok)pts+=it.pt;
 return (ok?'✔ valor':'✘ valor')+(f?'':' · ✘ unidad')});
 const pen=uerr<=1?0:uerr<=3?.25:uerr<=5?.5:.75;return {pts,uerr,pen,det,tot:Math.max(0,pts-pen)}}
function check(el){X.done=true;const g=grade();try{const s=PLAT.store.get('pau')||{};s[X.k]=Math.max(s[X.k]||0,g.tot);PLAT.store.set('pau',s)}catch(e){}
 const L='abcdefghij';el.querySelector('#paSol').innerHTML=`${g.tot>=2.5-1e-9?'<span class="good">✔ ¡Perfecto!</span>':'<span class="bad">Revisa lo que falla.</span>'} <b>Puntuación: ${CA.nf(g.tot,2)} / 2,5</b><br><span class="muted">${g.det.map((d,i)=>`${i+1}) ${d}`).join(' · ')}${g.uerr?` · errores de unidades: ${g.uerr}${g.pen?` (−${CA.nf(g.pen,2)})`:' (el primero no penaliza)'}`:''}</span>`}
function render(el){el.innerHTML=card();
 el.querySelectorAll('[data-pi]').forEach(c=>c.addEventListener(c.tagName==='SELECT'?'change':'input',()=>{const i=+c.dataset.pi;X.ans[i]=X.ans[i]||{};X.ans[i][c.dataset.f]=c.value}));
 el.querySelectorAll('[data-pk]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();kind=b.dataset.pk;X=gen();render(el)}));
 el.querySelectorAll('[data-pa]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();const a=b.dataset.pa;
  if(a==='new'){X=gen();render(el)}else if(a==='chk')check(el);else el.querySelector('#paSol').innerHTML=`<span class="muted">Solución</span><br>${X.sol}`}));
 if(X.done)check(el)}
const gen=()=>{const x=GEN[kind]();x.ans={};x.done=false;return x};
return {mount(el){if(!X)X=gen();render(el)},_X:()=>X,setKind:k=>{kind=k;X=gen()},gen:k=>GEN[k](),grade:()=>grade(),U};
})();
