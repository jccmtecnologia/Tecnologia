/* ===== Simulacro PAU · ejercicio de estructuras (opción a o b de los ejercicios 1 a 3), con unidades ===== */
LAB.quizExtra=(function(){
const pick=a=>a[Math.floor(Math.random()*a.length)],nf=(x,d=3)=>ES.nf(x,d);
/* unidades: [texto, factor a la unidad base] · factor null = magnitud equivocada */
const U={
 fue:{base:'kN',o:[['kN',1],['N',.001],['MN',1000],['kN·m',null],['kN/m',null],['MPa',null]]},
 mom:{base:'kN·m',o:[['kN·m',1],['N·m',.001],['N·mm',1e-6],['kN',null],['kN/m',null]]},
 area:{base:'mm²',o:[['mm²',1],['cm²',100],['m²',1e6],['mm',null],['mm³',null]]},
 tens:{base:'MPa',o:[['MPa',1],['N/mm²',1],['GPa',1000],['kPa',.001],['Pa',1e-6],['kN',null],['N',null]]},
 long:{base:'mm',o:[['mm',1],['cm',10],['m',1000],['mm²',null],['kN',null]]},
 adim:{base:'sin unidad',o:[['sin unidad',1],['%',.01],['mm',null],['MPa',null]]}};
const TC=[['C','Compresión'],['T','Tracción'],['0','Barra nula']];
const twoX=L=>{let a,b;do{a=1+Math.floor(Math.random()*(2*L-3))/2;b=1+Math.floor(Math.random()*(2*L-3))/2}while(Math.abs(a-b)<.9);return [Math.min(a,b),Math.max(a,b)]};
/* ---------- generadores ---------- */
function genViga(){const L=pick([4,5,6,8]),[x1,x2]=twoX(L),F1=pick([4,5,6,8,10,12]),F2=pick([5,6,8,10,12,15,20]),B={L,sup:'apoyada',a:0,b:L,loads:[{t:'P',x:x1,F:F1},{t:'P',x:x2,F:F2}]},r=ES.beam(B);
 const V1=r.V(x1/2),V2=r.V((x1+x2)/2),V3=r.V((x2+L)/2),M1=r.M(x1),M2=r.M(x2),xm=Math.abs(M1)>=Math.abs(M2)?x1:x2;
 const ctx=pick(['La viga de un altillo de madera','Una pasarela peatonal de un parque','La viga de una nave que sostiene dos polipastos']);
 return {k:'viga',tit:'Viga simplemente apoyada',ctx:`${ctx} se modeliza como una viga de <b>${L} m</b> apoyada en sus extremos (A fijo, B móvil), con una carga de <b>${F1} kN</b> a ${nf(x1,2)} m de A y otra de <b>${F2} kN</b> a ${nf(x2,2)} m de A.`,B,
  it:[{q:'a) La reacción en A',pt:.25,u:'fue',a:r.RA},{q:'a) La reacción en B',pt:.25,u:'fue',a:r.RB},{q:'b) El cortante entre A y la primera carga',pt:.25,u:'fue',a:V1},{q:'b) El cortante entre las dos cargas (con su signo)',pt:.25,u:'fue',a:V2},
   {q:'b) El cortante entre la segunda carga y B (con su signo)',pt:.25,u:'fue',a:V3},{q:'b) El flector bajo la primera carga',pt:.25,u:'mom',a:M1},{q:'b) El flector bajo la segunda carga',pt:.25,u:'mom',a:M2},
   {q:'c) El flector máximo',pt:.5,u:'mom',a:r.Mmax},{q:'c) Entre las dos cargas, el diagrama de flectores es…',pt:.25,sel:[['recta','una recta'],['parabola','una parábola'],['constante','constante']],a:'recta'}],
  sol:`a) ΣM<sub>A</sub> = 0: R<sub>B</sub>·${L} − ${F1}·${nf(x1,2)} − ${F2}·${nf(x2,2)} = 0 ⇒ <b>R<sub>B</sub> = ${nf(r.RB,3)} kN</b> · ΣF<sub>y</sub> = 0 ⇒ <b>R<sub>A</sub> = ${F1+F2} − ${nf(r.RB,3)} = ${nf(r.RA,3)} kN</b><br>
  b) 0 ≤ x ≤ ${nf(x1,2)}: V = R<sub>A</sub> = <b>${nf(V1,3)} kN</b>, M = ${nf(r.RA,3)}·x ⇒ M(${nf(x1,2)}) = <b>${nf(M1,3)} kN·m</b><br>${nf(x1,2)} ≤ x ≤ ${nf(x2,2)}: V = ${nf(r.RA,3)} − ${F1} = <b>${nf(V2,3)} kN</b> ⇒ M(${nf(x2,2)}) = <b>${nf(M2,3)} kN·m</b><br>${nf(x2,2)} ≤ x ≤ ${L}: V = <b>${nf(V3,3)} kN</b> (= −R<sub>B</sub>), M(${L}) = 0<br>
  c) Flector máximo: <b>${nf(r.Mmax,3)} kN·m</b> en x = ${nf(xm,2)} m, donde el cortante cambia de signo. Entre cargas puntuales, V es constante y M es <b>una recta</b>.`}}
function genVolad(){const L=pick([2,2.5,3,4]),x1=pick([.5,1,1.5,2].filter(v=>v<L-.4)),F1=pick([2,3,4,5,6]),F2=pick([2,3,4,5,8]),B={L,sup:'voladizo',emp:'izq',loads:[{t:'P',x:x1,F:F1},{t:'P',x:L,F:F2}]},r=ES.beam(B);
 const ctx=pick(['Un balcón','La marquesina de una parada de autobús','El brazo de un soporte de pared']);
 return {k:'voladizo',tit:'Viga en voladizo',ctx:`${ctx} se modeliza como una viga de <b>${nf(L,2)} m</b> empotrada en A, con una carga de <b>${F1} kN</b> a ${nf(x1,2)} m de A y otra de <b>${F2} kN</b> en el extremo libre.`,B,
  it:[{q:'a) La reacción vertical en el empotramiento',pt:.25,u:'fue',a:r.R},{q:'a) El momento de empotramiento (valor absoluto)',pt:.5,u:'mom',a:Math.abs(r.ME)},{q:'b) El cortante entre A y la primera carga',pt:.25,u:'fue',a:r.V(x1/2)},
   {q:'b) El cortante entre la primera carga y el extremo',pt:.25,u:'fue',a:r.V((x1+L)/2)},{q:'b) El flector bajo la primera carga (con su signo)',pt:.5,u:'mom',a:r.M(x1)},
   {q:'c) ¿Dónde es máximo el flector?',pt:.25,sel:[['emp','En el empotramiento'],['libre','En el extremo libre'],['carga','Bajo la primera carga']],a:'emp'},
   {q:'c) ¿Qué cara de la viga está traccionada?',pt:.5,sel:[['sup','La superior'],['inf','La inferior'],['ninguna','Ninguna']],a:'sup'}],
  sol:`a) ΣF<sub>y</sub> = 0 ⇒ <b>R = ${F1} + ${F2} = ${nf(r.R,3)} kN</b> · ΣM<sub>A</sub> = 0 ⇒ M<sub>E</sub> = ${F1}·${nf(x1,2)} + ${F2}·${nf(L,2)} = <b>${nf(r.ME,3)} kN·m</b> (antihorario)<br>
  b) 0 ≤ x ≤ ${nf(x1,2)}: V = <b>${nf(r.V(x1/2),3)} kN</b>, M = ${nf(r.R,3)}·x − ${nf(r.ME,3)} ⇒ M(0) = ${nf(r.M(0,1),3)} kN·m, M(${nf(x1,2)}) = <b>${nf(r.M(x1),3)} kN·m</b><br>${nf(x1,2)} ≤ x ≤ ${nf(L,2)}: V = <b>${nf(r.V((x1+L)/2),3)} kN</b>, M(${nf(L,2)}) = 0<br>
  c) El flector es negativo en todo el voladizo y máximo en valor absoluto en el <b>empotramiento</b> (${nf(r.M(0,1),3)} kN·m): la viga se curva hacia abajo y tracciona la <b>cara superior</b>.`}}
function genCelosia(){const L=pick([3,4,6,8]),H=pick([1,1.5,2,2.5,3]),P=pick([6,8,10,12,15,20]),T={nodes:[{id:'A',x:0,y:0},{id:'B',x:L,y:0},{id:'C',x:L/2,y:H}],bars:[[0,1],[0,2],[1,2]],sup:[{n:0,t:'fijo'},{n:1,t:'movil'}],loads:[{n:2,Fx:0,Fy:-P}]},res=ES.truss(T),th=Math.atan2(H,L/2);
 return {k:'celosia',tit:'Celosía triangular (ampliación)',ctx:`La cercha de la cubierta de un cobertizo es un triángulo de <b>${L} m</b> de luz y <b>${nf(H,2)} m</b> de altura, apoyado en A (fijo) y B (móvil), con una carga de <b>${P} kN</b> en el vértice C.`,T,res,
  it:[{q:'a) La reacción vertical en A',pt:.25,u:'fue',a:res.R[1].v},{q:'a) La reacción vertical en B',pt:.25,u:'fue',a:res.R[2].v},{q:'b) El esfuerzo en la barra AC (valor absoluto)',pt:.75,u:'fue',a:Math.abs(res.F[1])},{q:'b) La barra AC trabaja a…',pt:.25,sel:TC,a:'C'},
   {q:'c) El esfuerzo en la barra AB (valor absoluto)',pt:.75,u:'fue',a:Math.abs(res.F[0])},{q:'c) La barra AB trabaja a…',pt:.25,sel:TC,a:'T'}],
  sol:`a) Por simetría, <b>V<sub>A</sub> = V<sub>B</sub> = ${nf(res.R[1].v,3)} kN</b><br>b) tg θ = ${nf(H,2)}/${nf(L/2,2)} ⇒ θ = ${nf(th*180/Math.PI,2)}° · nudo C: 2·F·sen θ = ${P} ⇒ <b>F<sub>AC</sub> = F<sub>BC</sub> = ${nf(Math.abs(res.F[1]),3)} kN</b>, <b>compresión</b><br>c) Nudo A: F<sub>AB</sub> = F<sub>AC</sub>·cos θ = <b>${nf(res.F[0],3)} kN</b>, <b>tracción</b>`}}
function genTension(){const F=pick([20,30,40,50,60,80]),d=pick([12,16,20,25,30]),L=pick([1.5,2,2.5,3,4]),E=210,se=pick([235,275,355]),A=Math.PI*d*d/4,s=F*1000/A,eps=s/(E*1000),dL=eps*L*1000,n=se/s;
 return {k:'tension',tit:'Tirante de acero (ampliación)',ctx:`Un tirante de acero (E = <b>${E} GPa</b>, límite elástico <b>${se} MPa</b>) de <b>${d} mm</b> de diámetro y <b>${nf(L,2)} m</b> de longitud sostiene una carga de <b>${F} kN</b>.`,
  it:[{q:'a) El área de la sección',pt:.5,u:'area',a:A},{q:'a) La tensión',pt:.5,u:'tens',a:s},{q:'b) La deformación unitaria',pt:.25,u:'adim',a:eps},{q:'b) El alargamiento',pt:.5,u:'long',a:dL},{q:'c) El coeficiente de seguridad',pt:.5,u:'adim',a:n},
   {q:'c) ¿Cumple un coeficiente de seguridad mínimo de 2?',pt:.25,sel:[['si','Sí'],['no','No']],a:n>=2?'si':'no'}],
  sol:`a) A = π·${d}²/4 = <b>${nf(A,2)} mm²</b> · σ = F/A = ${F*1000}/${nf(A,2)} = <b>${nf(s,3)} MPa</b><br>b) ε = σ/E = ${nf(s,3)}/${E*1000} = <b>${nf(eps,7)}</b> (sin unidades) · ΔL = ε·L₀ = <b>${nf(dL,4)} mm</b><br>c) n = σe/σ = ${se}/${nf(s,3)} = <b>${nf(n,3)}</b> ⇒ <b>${n>=2?'sí':'no'}</b> cumple n ≥ 2`}}
const GEN={viga:genViga,voladizo:genVolad,celosia:genCelosia,tension:genTension},NAMES={viga:'Viga apoyada',voladizo:'Voladizo',celosia:'Celosía',tension:'Tirante'};
let kind='viga',X=null;
/* ---------- interfaz ---------- */
function item(it,i){const a=X.ans[i]||{};
 if(it.sel)return `<div class="pauitem"><span>${it.q} <span class="muted">(${ES.nf(it.pt,2)} p)</span></span><select data-pi="${i}" data-f="s" aria-label="Respuesta ${i+1}"><option value="">— elige —</option>${it.sel.map(o=>`<option value="${o[0]}"${a.s===o[0]?' selected':''}>${o[1]}</option>`).join('')}</select><span></span></div>`;
 return `<div class="pauitem"><span>${it.q} <span class="muted">(${ES.nf(it.pt,2)} p)</span></span><input type="text" inputmode="decimal" data-pi="${i}" data-f="v" value="${a.v||''}" placeholder="valor" aria-label="Valor ${i+1}"><select data-pi="${i}" data-f="u" aria-label="Unidad ${i+1}"><option value="">— unidad —</option>${U[it.u].o.map((o,k)=>`<option value="${k}"${a.u===String(k)?' selected':''}>${o[0]}</option>`).join('')}</select></div>`}
function figure(){if(X.B)return `<div class="svgstage" style="margin:8px 0">${FIG.beam(X.B,{names:X.B.loads.map((_,i)=>'P'+'₁₂'[i])})}</div>`;if(X.T)return `<div class="svgstage" style="margin:8px auto;max-width:460px">${FIG.truss(X.T,null,{W:460,H:240})}</div>`;return `<div class="svgstage" style="margin:8px 0">${FIG.barra({k:.5})}</div>`}
function card(){return `<div class="card"><div class="ch" style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap"><h3 style="margin:0">Ejercicio de estructuras · ${X.tit} <span class="muted" style="font-weight:400">(2,5 puntos)</span></h3><button class="btn" type="button" data-pa="new">🎲 Otro enunciado</button></div>
 <div class="playbar" style="margin:8px 0">${Object.keys(GEN).map(k=>`<button class="btn ppbtn" type="button" data-pk="${k}" aria-pressed="${k===kind}">${NAMES[k]}</button>`).join('')}</div>
 <p>${X.ctx}</p>${figure()}<p>Calcule:</p>${X.it.map(item).join('')}
 <p class="muted" style="margin:6px 0">Convenio: cortante positivo si las fuerzas de la izquierda de la sección suben; flector positivo si tracciona la cara inferior. Escribe cada resultado con su unidad: en la PAU los errores de unidades penalizan en todo el examen (1 error: sin penalización; 2–3: −0,25; 4–5: −0,5; 6 o más: −0,75).</p>
 <div class="playbar"><button class="btn primary" type="button" data-pa="chk">Corregir</button><button class="btn" type="button" data-pa="sol">Ver solución</button></div><div class="sol" id="paSol"></div></div>`}
const num=s=>{s=String(s||'').trim().replace(/\s/g,'').replace(',','.').replace('−','-');return s===''?NaN:+s};
function grade(){let pts=0,uerr=0;const det=X.it.map((it,i)=>{const a=X.ans[i]||{};
 if(it.sel){const ok=a.s===it.a;if(ok)pts+=it.pt;return ok?'✔':'✘'}
 const v=num(a.v),uo=a.u!==undefined&&a.u!==''?U[it.u].o[+a.u]:null,f=uo?uo[1]:null;if(!f)uerr++;
 const base=f?v*f:v,ok=isFinite(v)&&Math.abs(base-it.a)<=Math.max(.01*Math.abs(it.a),1e-9);if(ok)pts+=it.pt;
 return (ok?'✔ valor':'✘ valor')+(f?'':' · ✘ unidad')});
 const pen=uerr<=1?0:uerr<=3?.25:uerr<=5?.5:.75;return {pts,uerr,pen,det,tot:Math.max(0,pts-pen)}}
function check(el){X.done=true;const g=grade();try{const s=PLAT.store.get('pau')||{};s[X.k]=Math.max(s[X.k]||0,g.tot);PLAT.store.set('pau',s)}catch(e){}
 el.querySelector('#paSol').innerHTML=`${g.tot>=2.5-1e-9?'<span class="good">✔ ¡Perfecto!</span>':'<span class="bad">Revisa lo que falla.</span>'} <b>Puntuación: ${ES.nf(g.tot,2)} / 2,5</b><br><span class="muted">${g.det.map((d,i)=>`${i+1}) ${d}`).join(' · ')}${g.uerr?` · errores de unidades: ${g.uerr}${g.pen?` (−${ES.nf(g.pen,2)})`:' (el primero no penaliza)'}`:''}</span>`}
function render(el){el.innerHTML=card();
 el.querySelectorAll('[data-pi]').forEach(c=>c.addEventListener(c.tagName==='SELECT'?'change':'input',()=>{const i=+c.dataset.pi;X.ans[i]=X.ans[i]||{};X.ans[i][c.dataset.f]=c.value}));
 el.querySelectorAll('[data-pk]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();kind=b.dataset.pk;X=gen();render(el)}));
 el.querySelectorAll('[data-pa]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();const a=b.dataset.pa;
  if(a==='new'){X=gen();render(el)}else if(a==='chk')check(el);else el.querySelector('#paSol').innerHTML=`<span class="muted">Solución</span><br>${X.sol}`}));
 if(X.done)check(el)}
const gen=()=>{const x=GEN[kind]();x.ans={};x.done=false;return x};
return {mount(el){if(!X)X=gen();render(el)},_X:()=>X,setKind:k=>{kind=k;X=gen()},gen:k=>GEN[k](),grade:()=>grade(),U};
})();
