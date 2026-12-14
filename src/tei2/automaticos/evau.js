/* ===== Simulacro PAU · Ejercicio de sistemas automáticos (opciones a y b, como en el modelo de la UCLM) ===== */
LAB.quizExtra=(function(){
const {R,P}=CTRL;
const pick=a=>a[Math.floor(Math.random()*a.length)],ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const nf=x=>CTRL.nf(x,3);
let A=null,B=null;
/* ---------- opción a: rango de K ---------- */
function genA(){const T=ri(0,4);let G,sg=-1,txt;
 if(T===0){const p1=ri(1,4),p2=ri(p1+1,6);G=`1/((s+${p1})(s+${p2}))`}
 else if(T===1){const p=ri(1,6);G=`1/(s(s+${p}))`}
 else if(T===2){const z=ri(1,4),p=ri(1,4),q=ri(2,8);G=`(s+${z})/(s^2-${p}s+${q})`}
 else if(T===3){const z=ri(1,4),p1=ri(1,3),p2=ri(p1+1,6);G=`(${z}-s)/((s+${p1})(s+${p2}))`}
 else{const p1=ri(1,3),p2=ri(p1+1,6);G=`1/((s+${p1})(s+${p2}))`;sg=1}
 const g=CTRL.parse(G),tree=BD.F(BD.S(BD.B('K'),BD.B('G1')),BD.U());tree.sg=sg;
 const M=R.fb(R.mul(R.s('K'),g),R.c(1),sg),ch=M.d,iv=CTRL.kRange(ch);
 /* distractores de la ecuación característica */
 const dn=g.d,nn=g.n,K=P.s('K');const opts=[ch,P.add(dn,P.mul(K,nn),sg<0?-1:1),dn,P.add(P.mul(dn,K),nn)];
 const uniq=[];opts.forEach(o=>{if(!uniq.some(u=>P.zero(P.add(u,o,-1))))uniq.push(o)});
 while(uniq.length<4){const extra=P.add(ch,P.c(ri(1,5)));if(!uniq.some(u=>P.zero(P.add(u,extra,-1))))uniq.push(extra)}
 const order=shuffle(uniq.map((_,i)=>i));
 return {tree,map:{G1:g},G,sg,M,ch,iv,opts:uniq,order,lo:iv.length?iv[0][0]:NaN,hi:iv.length?iv[0][1]:NaN,ans:{},done:false}}
/* ---------- opción b: función de transferencia S/E ---------- */
function mutants(t){const out=[];const c=()=>BD.clone(t);
 (function w(n,path){if(n.t==='f'){const x=c(),m=BD.get(x,path);m.sg=-m.sg;out.push(x);const y=c(),k=BD.get(y,path);k.t='s';k.a=[k.a[0]];out.push(y)}
  if(n.t==='p'){const x=c(),m=BD.get(x,path);m.t='s';delete m.sg;out.push(x)}if(n.a)n.a.forEach((ch,i)=>w(ch,path+'.'+i))})(t,'r');return out}
function genB(){let tree;do{tree=BD.gen(Math.random,{pos:.15})}while(BD.count(tree)<3);
 const r=BD.tf(tree),cands=[r];shuffle(mutants(tree)).forEach(m=>{const x=BD.tf(m);if(cands.length<4&&!cands.some(c=>R.eq(c,x)))cands.push(x)});
 while(cands.length<4){const x=R.simp(R.add(r,R.c(1)));if(!cands.some(c=>R.eq(c,x)))cands.push(x);else break}
 /* valores numéricos: se repiten si el denominador se anula (S/E infinita) */
 let vals,num,tries=0;do{vals={};BD.leaves(tree).forEach(l=>{vals[l.g]=l.g[0]==='H'?pick([0.1,0.2,0.5,1,2]):pick([1,2,3,4,5,10])});
  const env={};Object.keys(vals).forEach(k=>env[k]=vals[k]);const den=P.eval(r.d,env);num=P.eval(r.n,env)/den;if(Math.abs(den)<1e-9)num=NaN}while(!isFinite(num)&&++tries<50);
 return {tree,r,cands,order:shuffle(cands.map((_,i)=>i)),vals,num,ans:{},done:false}}
/* ---------- interfaz ---------- */
function cardA(){const a=A;return `<div class="card" style="margin-bottom:14px"><div class="ch" style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap"><h3 style="margin:0">Opción a · Estabilidad <span class="muted" style="font-weight:400">(2,5 puntos)</span></h3><button class="btn" type="button" data-pa="newA">🎲 Otro ejercicio</button></div>
 <p style="margin:8px 0">Dado el sistema de control de la figura, con G(s) = ${R.fmt(CTRL.parse(a.G))}:</p>
 <div class="svgstage" style="max-width:640px;margin:0 auto">${BD.draw(a.tree,{map:a.map,inName:'E(s)',outName:'S(s)'})}</div>
 <h4 style="margin:12px 0 6px">a) (1 punto) ¿Cuál es su ecuación característica?</h4>
 <div class="pauopts">${a.order.map(i=>`<label class="chk"><input type="radio" name="paA" value="${i}"${a.ans.eq===i?' checked':''}> <span>${P.fmt(a.opts[i])} = 0</span></label>`).join('')}</div>
 <h4 style="margin:12px 0 6px">b) (1,5 puntos) Determine el rango de valores de K para los que el sistema es estable</h4>
 <div class="edrow" style="align-items:center;flex-wrap:wrap"><input type="text" data-pk="lo" placeholder="K mínimo" value="${a.ans.lo||''}" style="max-width:140px" aria-label="K mínimo"> <span>&lt; K &lt;</span> <input type="text" data-pk="hi" placeholder="K máximo" value="${a.ans.hi||''}" style="max-width:140px" aria-label="K máximo"></div>
 <p class="muted" style="margin:4px 0">Si un lado no tiene límite, escribe <b>inf</b> (o −inf).</p>
 <div class="playbar"><button class="btn primary" type="button" data-pa="chkA">Corregir</button><button class="btn" type="button" data-pa="solA">Ver solución</button></div><div class="sol" id="paSolA"></div></div>`}
function cardB(){const b=B;return `<div class="card" style="margin-bottom:14px"><div class="ch" style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap"><h3 style="margin:0">Opción b · Función de transferencia <span class="muted" style="font-weight:400">(2,5 puntos)</span></h3><button class="btn" type="button" data-pa="newB">🎲 Otro diagrama</button></div>
 <p style="margin:8px 0">Averigüe la función de transferencia S/E del sistema de control de la figura.</p>
 <div class="svgstage" style="max-width:700px;margin:0 auto">${BD.draw(b.tree,{})}</div>
 <h4 style="margin:12px 0 6px">a) (1,5 puntos) ¿Cuál es S(s)/E(s)?</h4>
 <div class="pauopts">${b.order.map(i=>`<label class="chk"><input type="radio" name="paB" value="${i}"${b.ans.tf===i?' checked':''}> <span>${R.fmt(b.cands[i])}</span></label>`).join('')}</div>
 <h4 style="margin:12px 0 6px">b) (1 punto) Si ${Object.keys(b.vals).sort((x,y)=>x.localeCompare(y,'es',{numeric:true})).map(k=>`${CTRL.symH(k,true)} = ${nf(b.vals[k])}`).join(', ')}, ¿cuánto vale S/E?</h4>
 <div class="edrow"><input type="text" data-pb="num" placeholder="S/E" value="${b.ans.num||''}" style="max-width:160px" aria-label="Valor de S/E"></div>
 <div class="playbar"><button class="btn primary" type="button" data-pa="chkB">Corregir</button><button class="btn" type="button" data-pa="solB">Ver solución</button></div><div class="sol" id="paSolB"></div></div>`}
const num=s=>{s=String(s||'').trim().toLowerCase().replace(',','.').replace('−','-');if(/^-?(inf|∞|infinito)$/.test(s))return s.startsWith('-')?-Infinity:Infinity;if(s==='')return NaN;return +s};
const close=(x,y)=>(!isFinite(x)&&!isFinite(y)&&Math.sign(x)===Math.sign(y))||(isFinite(x)&&isFinite(y)&&Math.abs(x-y)<=Math.max(.01*Math.abs(y),.02));
function checkA(el){const a=A;a.done=true;const eqOk=a.ans.eq===0;const lo=num(a.ans.lo),hi=num(a.ans.hi);
 const loOk=close(lo,a.lo),hiOk=close(hi,a.hi),pts=(eqOk?1:0)+(loOk?.75:0)+(hiOk?.75:0);
 store('a',pts);el.querySelector('#paSolA').innerHTML=`${pts>=2.5?'<span class="good">✔ ¡Perfecto!</span>':'<span class="bad">Revisa lo que falla.</span>'} <b>Puntuación: ${CTRL.nf(pts,2)} / 2,5</b><br><span class="muted">a) ${eqOk?'✔':'✘'} ecuación característica · b) límite inferior ${loOk?'✔':'✘'} · límite superior ${hiOk?'✔':'✘'}</span>`}
function solA(el){const a=A,c=P.coef(a.ch,'s');el.querySelector('#paSolA').innerHTML=`<span class="muted">Solución</span><br>M(s) = K·G/(1 ${a.sg<0?'+':'−'} K·G) = ${R.fmt(a.M)}<br>a) Ecuación característica: <b>${P.fmt(a.ch)} = 0</b><br>b) Segundo grado: todos los coeficientes con el mismo signo (positivos): ${c.slice().reverse().map(p=>P.fmt(p)+' &gt; 0').join(' ; ')}<br>⇒ <b>${a.iv.length?a.iv.map(([x,y])=>isFinite(x)&&isFinite(y)?`${nf(x)} &lt; K &lt; ${nf(y)}`:isFinite(x)?`K &gt; ${nf(x)}`:`K &lt; ${nf(y)}`).join(' o '):'ningún K'}</b>`}
function checkB(el){const b=B;b.done=true;const ok1=b.ans.tf===0,v=num(b.ans.num),ok2=isFinite(v)&&Math.abs(v-b.num)<=Math.max(.01*Math.abs(b.num),.005),pts=(ok1?1.5:0)+(ok2?1:0);
 store('b',pts);el.querySelector('#paSolB').innerHTML=`${pts>=2.5?'<span class="good">✔ ¡Perfecto!</span>':'<span class="bad">Revisa lo que falla.</span>'} <b>Puntuación: ${CTRL.nf(pts,2)} / 2,5</b><br><span class="muted">a) ${ok1?'✔':'✘'} función de transferencia · b) ${ok2?'✔':'✘'} valor numérico</span>`}
function solB(el){const b=B,steps=BD.solve(b.tree);el.querySelector('#paSolB').innerHTML=`<span class="muted">Solución paso a paso</span><ol style="margin:6px 0">${steps.map(s=>`<li><b>${s.k}</b>: ${s.e} = ${R.fmt(s.r)}</li>`).join('')}</ol>a) <b>S/E = ${R.fmt(b.r)}</b><br>b) Sustituyendo: S/E = ${nf(b.num)}`}
function store(k,p){try{const s=PLAT.store.get('pau')||{};s[k]=Math.max(s[k]||0,p);PLAT.store.set('pau',s)}catch(e){}}
function render(el){el.innerHTML=cardA()+cardB();
 el.querySelectorAll('input[name=paA]').forEach(r=>r.addEventListener('change',()=>{A.ans.eq=+r.value}));
 el.querySelectorAll('input[name=paB]').forEach(r=>r.addEventListener('change',()=>{B.ans.tf=+r.value}));
 el.querySelectorAll('[data-pk]').forEach(i=>i.addEventListener('input',()=>{A.ans[i.dataset.pk]=i.value}));
 el.querySelectorAll('[data-pb]').forEach(i=>i.addEventListener('input',()=>{B.ans.num=i.value}));
 el.querySelectorAll('[data-pa]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();const a=b.dataset.pa;
  if(a==='newA'){A=genA();render(el)}else if(a==='newB'){B=genB();render(el)}else if(a==='chkA')checkA(el);else if(a==='solA')solA(el);else if(a==='chkB')checkB(el);else if(a==='solB')solB(el)}));
 if(A.done)checkA(el);if(B.done)checkB(el)}
return {mount(el){if(!A)A=genA();if(!B)B=genB();render(el)},_A:()=>A,_B:()=>B,genA,genB};
})();
