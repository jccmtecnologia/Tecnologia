/* ===== Simulacro PAU · Ejercicio 4 (competencial) de materiales, como en el modelo de la UCLM ===== */
LAB.quizExtra=(function(){
const pick=a=>a[Math.floor(Math.random()*a.length)],rnd=(a,b,s=1)=>Math.round((a+Math.random()*(b-a))/s)*s;
const nf=(x,d=3)=>fmtA(x,d);
/* unidades: [texto, factor a la unidad base] · factor null = magnitud equivocada */
const U={
 st:{base:'MPa',o:[['MPa',1],['N/mm²',1],['GPa',1000],['Pa',1e-6],['N/m²',1e-6],['N',null],['N·mm',null]]},
 eps:{base:'adimensional',o:[['adimensional (sin unidades)',1],['mm/mm',1],['%',.01],['mm',null],['MPa',null]]},
 mod:{base:'MPa',o:[['GPa',1000],['MPa',1],['N/mm²',1],['Pa',1e-6],['N',null],['mm',null]]},
 hb:{base:'kp/mm²',o:[['kp/mm²',1],['N/mm²',1/9.81],['MPa',1/9.81],['kp',null],['mm²',null],['N',null]]},
 en:{base:'J',o:[['J',1],['kJ',1000],['N·m',1],['N',null],['W',null],['J/cm²',null]]},
 rho:{base:'J/cm²',o:[['J/cm²',1],['J/mm²',100],['kJ/m²',.1],['J/m²',1e-4],['J',null],['N/mm²',null]]}};
const SN=[['sí','sí'],['no','no']];
/* ---------- generadores ---------- */
function genTrac(){const d=pick([10,12,14,16]),L=pick([100,150,200]),se=pick([235,250,275,300,355]),plast=Math.random()<.6;
 const S=Math.PI*d*d/4,sig0=se*(plast?rnd(1.12,1.45,.01):rnd(.6,.88,.01)),F=Math.round(sig0*S/100)*100,sig=F/S;
 const eps0=plast?rnd(.02,.09,.001):sig/210000,dL=+((eps0*L).toFixed(plast?1:3)),eps=dL/L,perm=sig>se;
 const ctx=pick([['un cable de acero para un puente colgante','el cable'],['el tirante de acero de una grúa torre','el tirante'],['los pernos de anclaje de un aerogenerador','el perno']]);
 return {k:'trac',tit:'Ensayo de tracción',ctx:`Para ${ctx[0]} se ensaya a tracción una probeta del acero elegido, de <b>d₀ = ${d} mm</b> de diámetro y <b>L₀ = ${L} mm</b> de longitud entre marcas. Con la carga máxima de servicio prevista, <b>F = ${fmtA(F,0)} N</b>, la probeta se alarga <b>ΔL = ${fmtA(dL,3)} mm</b>. El fabricante indica que el acero empieza a deformarse plásticamente a <b>${se} MPa</b>.`,
  it:[{q:'a) La tensión (esfuerzo) que soporta la probeta con esa carga',pt:1,u:'st',a:sig},
   {q:`b) ¿Quedará ${ctx[1]} con deformación permanente al retirar la carga?`,pt:.5,sel:SN,a:perm?'sí':'no'},
   {q:'c) El alargamiento unitario (deformación) de la probeta',pt:1,u:'eps',a:eps}],
  sol:`a) S₀ = π·d₀²/4 = π·${d}²/4 = ${nf(S,2)} mm² ⇒ σ = F/S₀ = ${fmtA(F,0)}/${nf(S,2)} = <b>${nf(sig,1)} MPa</b> (N/mm²)<br>b) σ = ${nf(sig,1)} MPa ${perm?'&gt;':'&lt;'} σₑ = ${se} MPa ⇒ <b>${perm?'sí':'no'}</b>: ${perm?'se supera el límite elástico y queda deformación plástica':'trabaja en la zona elástica y recupera su longitud'}.<br>c) ε = ΔL/L₀ = ${fmtA(dL,3)}/${L} = <b>${nf(eps,5)}</b> (adimensional) = ${nf(eps*100,3)} %`}}
function genHooke(){const mat=pick([['acero',210],['aluminio',70],['cobre',117],['titanio',110]]),d=pick([8,10,12,15,20]),L=pick([200,250,300,500]);
 const S=Math.PI*d*d/4,sig0=rnd(40,mat[1]>100?180:110,1),F=Math.round(sig0*S/50)*50,sig=F/S,dL=+((sig/(mat[1]*1000)*L).toFixed(3)),eps=dL/L,E=sig/eps/1000;
 return {k:'hooke',tit:'Ley de Hooke',ctx:`Un tirante de una estructura ligera es una barra de <b>${d} mm</b> de diámetro y <b>${L} mm</b> de longitud. En el laboratorio se le aplica una carga de <b>${fmtA(F,0)} N</b> y se mide un alargamiento de <b>${fmtA(dL,3)} mm</b>, que desaparece por completo al retirar la carga. Se quiere identificar el metal del que está hecho.`,
  it:[{q:'a) La tensión en la barra',pt:.75,u:'st',a:sig},{q:'b) La deformación unitaria',pt:.5,u:'eps',a:eps},{q:'c) El módulo de elasticidad del material',pt:.75,u:'mod',a:E*1000},
   {q:'d) ¿De qué metal se trata? (E: acero ≈ 210 GPa, cobre ≈ 117 GPa, titanio ≈ 110 GPa, aluminio ≈ 70 GPa)',pt:.5,sel:[['acero','acero'],['cobre','cobre'],['titanio','titanio'],['aluminio','aluminio']],a:mat[0]}],
  sol:`a) S = π·${d}²/4 = ${nf(S,2)} mm² ⇒ σ = ${fmtA(F,0)}/${nf(S,2)} = <b>${nf(sig,2)} MPa</b><br>b) ε = ${fmtA(dL,3)}/${L} = <b>${nf(eps,6)}</b><br>c) Como el alargamiento es elástico, se cumple Hooke: E = σ/ε = <b>${nf(E,1)} GPa</b> (${nf(E*1000,0)} MPa)<br>d) El valor más cercano es el del <b>${mat[0]}</b>.`}}
function genBrinell(){const HB0=rnd(140,340,1),D=10,K=30,P=K*D*D,d=+MAT.brinellD(HB0,P,D).toFixed(2),HB=MAT.HBof(P,D,d),req=pick([180,200,220,250,280]),t=pick([15,20,30]);
 const ok=HB>=req,val=d>=.25*D&&d<=.6*D,expr=`${Math.round(HB)} HB ${D} ${P} ${t}`;
 const opts=[expr,`${Math.round(HB)} HB ${P} ${D} ${t}`,`${Math.round(HB)} HB ${t} ${D} ${P}`,`${D} HB ${P} ${t} ${Math.round(HB)}`].map(x=>[x,x]).sort(()=>Math.random()-.5);
 return {k:'brinell',tit:'Ensayo de dureza Brinell',ctx:`Para un eje de transmisión se exige una dureza mínima de <b>${req} HB</b>. Se ensaya el acero disponible con una bola de <b>D = ${D} mm</b>, una carga de <b>${P} kp</b> aplicada durante <b>${t} s</b>, y se obtiene una huella de <b>d = ${fmtA(d,2)} mm</b> de diámetro.`,
  it:[{q:'a) La dureza Brinell del acero',pt:1.25,u:'hb',a:HB},{q:'b) Su expresión normalizada',pt:.5,sel:opts,a:expr},{q:'c) ¿Es válido el ensayo (0,25·D ≤ d ≤ 0,6·D)?',pt:.25,sel:SN,a:val?'sí':'no'},{q:'d) ¿Sirve este acero para el eje?',pt:.5,sel:SN,a:ok?'sí':'no'}],
  sol:`a) HB = 2P/[π·D·(D − √(D² − d²))] = 2·${P}/[π·${D}·(${D} − √(${D}² − ${fmtA(d,2)}²))] = <b>${nf(HB,1)} kp/mm²</b><br>b) <b>${expr}</b> (dureza · HB · D en mm · P en kp · t en s)<br>c) ${fmtA(.25*D,2)} ≤ ${fmtA(d,2)} ≤ ${fmtA(.6*D,2)} ⇒ <b>${val?'sí':'no'}</b><br>d) ${nf(HB,1)} ${ok?'≥':'&lt;'} ${req} ⇒ <b>${ok?'sí':'no'}</b> cumple la exigencia.`}}
function genCharpy(){const m=pick([20,22,25,30]),L=pick([.8,.85,.9,1]),a=pick([150,155,160]),S=pick([80,50]),b=rnd(40,120,1),req=pick([30,35,40,50,60]);
 const E=m*MAT.G*L*(Math.cos(b*Math.PI/180)-Math.cos(a*Math.PI/180)),rho=E/(S/100),ok=rho>=req;
 return {k:'charpy',tit:'Ensayo de resiliencia Charpy',ctx:`Para la plataforma de una estación de esquí se exige que el acero tenga una resiliencia mínima de <b>${req} J/cm²</b> a −20 °C. Se ensaya una probeta enfriada con un péndulo de Charpy de <b>${m} kg</b> y <b>${fmtA(L,2)} m</b> de brazo, que se suelta desde <b>α = ${a}°</b> y, tras romper la probeta, sube hasta <b>β = ${b}°</b> (ángulos medidos desde la vertical de reposo). La sección de la probeta en la entalla es <b>${S} mm²</b>.`,
  it:[{q:'a) La energía absorbida en la rotura',pt:1,u:'en',a:E},{q:'b) La resiliencia del acero',pt:1,u:'rho',a:rho},{q:'c) ¿Cumple la exigencia para la plataforma?',pt:.5,sel:SN,a:ok?'sí':'no'}],
  sol:`a) E = m·g·L·(cos β − cos α) = ${m}·9,81·${fmtA(L,2)}·(cos ${b}° − cos ${a}°) = <b>${nf(E,2)} J</b><br>b) ρ = E/S = ${nf(E,2)} J / ${S/100} cm² = <b>${nf(rho,2)} J/cm²</b> (${nf(rho/100,4)} J/mm²)<br>c) ${nf(rho,2)} ${ok?'≥':'&lt;'} ${req} J/cm² ⇒ <b>${ok?'sí':'no'}</b>.${ok?'':' Habría que elegir un acero con menor temperatura de transición dúctil-frágil (por ejemplo, de grano fino o un inoxidable austenítico, FCC).'}`}}
const GEN={trac:genTrac,hooke:genHooke,brinell:genBrinell,charpy:genCharpy},NAMES={trac:'Tracción',hooke:'Hooke',brinell:'Brinell',charpy:'Charpy'};
let kind='trac',X=null;
/* ---------- interfaz ---------- */
function item(it,i){const a=X.ans[i]||{};
 if(it.sel)return `<div class="pauitem"><span>${it.q} <span class="muted">(${fmtA(it.pt,2)} p)</span></span><select data-pi="${i}" data-f="s" aria-label="Respuesta ${i+1}"><option value="">— elige —</option>${it.sel.map(o=>`<option value="${o[0]}"${a.s===o[0]?' selected':''}>${o[1]}</option>`).join('')}</select><span></span></div>`;
 return `<div class="pauitem"><span>${it.q} <span class="muted">(${fmtA(it.pt,2)} p)</span></span><input type="text" inputmode="decimal" data-pi="${i}" data-f="v" value="${a.v||''}" placeholder="valor" aria-label="Valor ${i+1}"><select data-pi="${i}" data-f="u" aria-label="Unidad ${i+1}"><option value="">— unidad —</option>${U[it.u].o.map((o,k)=>`<option value="${k}"${a.u===String(k)?' selected':''}>${o[0]}</option>`).join('')}</select></div>`}
function card(){return `<div class="card"><div class="ch" style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap"><h3 style="margin:0">Ejercicio 4 · ${X.tit} <span class="muted" style="font-weight:400">(2,5 puntos, obligatorio)</span></h3><button class="btn" type="button" data-pa="new">🎲 Otro enunciado</button></div>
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
 el.querySelector('#paSol').innerHTML=`${g.tot>=2.5?'<span class="good">✔ ¡Perfecto!</span>':'<span class="bad">Revisa lo que falla.</span>'} <b>Puntuación: ${fmtA(g.tot,2)} / 2,5</b><br><span class="muted">${g.det.map((d,i)=>`${String.fromCharCode(97+i)}) ${d}`).join(' · ')}${g.uerr?` · errores de unidades: ${g.uerr}${g.pen?` (−${fmtA(g.pen,2)})`:' (el primero no penaliza)'}`:''}</span>`}
function render(el){el.innerHTML=card();
 el.querySelectorAll('[data-pi]').forEach(c=>c.addEventListener(c.tagName==='SELECT'?'change':'input',()=>{const i=+c.dataset.pi;X.ans[i]=X.ans[i]||{};X.ans[i][c.dataset.f]=c.value}));
 el.querySelectorAll('[data-pk]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();kind=b.dataset.pk;X=gen();render(el)}));
 el.querySelectorAll('[data-pa]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();const a=b.dataset.pa;
  if(a==='new'){X=gen();render(el)}else if(a==='chk')check(el);else el.querySelector('#paSol').innerHTML=`<span class="muted">Solución</span><br>${X.sol}`}));
 if(X.done)check(el)}
const gen=()=>{const x=GEN[kind]();x.ans={};x.done=false;return x};
return {mount(el){if(!X)X=gen();render(el)},_X:()=>X,setKind:k=>{kind=k;X=gen()},gen:k=>GEN[k](),grade:()=>grade(),U};
})();
