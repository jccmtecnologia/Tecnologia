/* ===== Simulacro PAU · ejercicio de electrónica digital (opción a o b de los ejercicios 1 a 3) =====
   Campos: num (número exacto), txt (texto exacto, p. ej. hexadecimal), set (lista de números sin orden),
   expr (expresión booleana: tiene que coincidir con la función y, para la nota completa, ser mínima), sel (desplegable). */
LAB.quizExtra=(function(){
const pick=a=>a[Math.floor(Math.random()*a.length)],ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),bin=n=>n.toString(2),VS=['A','B','C','D'];
const minL=(tt,n)=>{const s=LG.split(tt);return LG.minimize(s.ones,s.dcs,n)},litsOf=cs=>cs.reduce((a,c)=>a+LG.cubeLits(c),0);
const nandCount=(cs,n)=>LG.count(LG.net(cs,VS.slice(0,n),'nand')).NAND||0;
function genNum(){const n=ri(60,250),m=ri(20,120),a=ri(9,40),b=ri(9,40);
 return {k:'num',tit:'Sistemas de numeración',ctx:`Un microcontrolador guarda el valor <b>${n}</b> en un registro de 8 bits. Otro registro contiene <b>${bin(m)}₂</b>. Para comprobar su unidad aritmética se suman <b>${bin(a)}₂</b> y <b>${bin(b)}₂</b>.`,
  it:[{q:`a) ${n} en binario`,pt:.5,t:'num',a:+bin(n)},{q:`b) ${n} en hexadecimal`,pt:.5,t:'txt',a:LG.toBase(n,16)},{q:`c) ${n} en octal`,pt:.5,t:'num',a:+n.toString(8)},{q:`d) ${bin(m)}₂ en decimal`,pt:.5,t:'num',a:m},{q:`e) ${bin(a)} + ${bin(b)} en binario`,pt:.5,t:'num',a:+bin(a+b)}],
  sol:`a) Divisiones sucesivas entre 2 ⇒ <b>${bin(n)}₂</b><br>b) Grupos de 4 bits: ${bin(n).padStart(8,'0').match(/.{4}/g).join(' ')} ⇒ <b>${LG.toBase(n,16)}₁₆</b><br>c) Grupos de 3 bits: ${bin(n).padStart(9,'0').match(/.{3}/g).join(' ')} ⇒ <b>${n.toString(8)}₈</b><br>d) ${bin(m).split('').map((c,i,x)=>c==='1'?2**(x.length-1-i):null).filter(x=>x!=null).join(' + ')} = <b>${m}</b><br>e) ${a} + ${b} = ${a+b} ⇒ <b>${bin(a+b)}₂</b>`}}
function genEnun(){const T=window.__tab?window.__tab.P:null,p=T?pick(T.filter(x=>x.f!=='A⊕B⊕C')):null,vs=Object.keys(p.v),n=vs.length,tt=LG.table(LG.parse(p.f),vs);(p.x||[]).forEach(k=>tt[k]='x');const s=LG.split(tt),cs=minL(tt,n);
 return {k:'enun',tit:p.t,ctx:`${p.q} Las entradas son: ${vs.map(v=>`<b>${v}</b> = 1 si ${p.v[v]}`).join('; ')}.${s.dcs.length?' Hay combinaciones imposibles.':''}`,tt,n,
  it:[{q:'a) Mintérminos de F (sin las indiferencias), separados por comas',pt:.75,t:'set',a:s.ones},{q:'b) Función simplificada (suma de productos)',pt:1,t:'expr',a:LG.sopText(cs,vs),L:litsOf(cs)},{q:'c) Puertas NAND para montarla solo con NAND (dos niveles)',pt:.75,t:'num',a:nandCount(cs,n)}],
  sol:`a) Tabla de verdad ⇒ <b>F = Σm(${s.ones.join(', ')})</b>${s.dcs.length?` + d(${s.dcs.join(', ')})`:''}<br>b) Karnaugh ⇒ <b>F = ${LG.sopText(cs,vs,true)}</b><br>c) <b>${nandCount(cs,n)} NAND</b>: una por cada producto, una por cada variable negada (entradas unidas) y la final.`}}
function genKar(){let tt,s,cs;for(;;){tt=Array.from({length:16},()=>{const r=Math.random();return r<.15?'x':r<.55?1:0});s=LG.split(tt);if(s.ones.length>=3&&s.zeros.length>=3&&s.dcs.length>=1){cs=LG.minimize(s.ones,s.dcs,4);if(cs.length>=2&&cs.length<=4)break}}
 const k=s.dcs[0],sv=LG.sopText(cs,VS);
 return {k:'kar',tit:'Simplificación con indiferencias',ctx:`Un circuito de cuatro entradas (A, B, C, D) tiene como función <b>F = Σm(${s.ones.join(', ')}) + d(${s.dcs.join(', ')})</b>.`,tt,n:4,
  it:[{q:'a) Función simplificada con Karnaugh (suma de productos)',pt:1.25,t:'expr',a:sv,L:litsOf(cs)},{q:'b) Número de términos de la expresión mínima',pt:.5,t:'num',a:cs.length},{q:'c) Número de literales de la expresión mínima',pt:.25,t:'num',a:litsOf(cs)},{q:`d) ¿Qué valor puede tener F en la fila ${k}?`,pt:.5,t:'sel',o:[['x','0 o 1: es una indiferencia'],['1','Siempre 1'],['0','Siempre 0']],a:'x'}],
  sol:`a) Agrupando los unos y usando las X que agrandan los grupos: <b>F = ${LG.sopText(cs,VS,true)}</b><br>b) <b>${cs.length}</b> términos · c) <b>${litsOf(cs)}</b> literales<br>d) La fila ${k} está en d(…): es una <b>indiferencia</b>; en la simplificación se ha tomado como ${cs.some(c=>LG.has(c,k))?'1':'0'}.`}}
function genNand(){let tt,s,cs;const V3=VS.slice(0,3);for(;;){tt=Array.from({length:8},()=>Math.random()<.5?1:0);s=LG.split(tt);cs=LG.minimize(s.ones,[],3);if(cs.length>=2&&cs.length<=3&&!cs.some(c=>c.m===0))break}
 const P=cs.map(c=>LG.cubeTerm(c,V3,true)),ov=x=>`<span class="ov">${x}</span>`,ok=ov(P.map(ov).join('·'));
 const wrong=[ov(P.join('·')),P.map(ov).join(' + '),ov(P.map(ov).join(' + '))];
 const opts=[['ok',ok],...wrong.map((w,i)=>['w'+i,w])].sort(()=>Math.random()-.5);
 return {k:'nand',tit:'Puertas universales',ctx:`Se quiere montar con un único tipo de circuito integrado (puertas NAND) la función de tres variables <b>F = Σm(${s.ones.join(', ')})</b>.`,tt,n:3,
  it:[{q:'a) Función simplificada (suma de productos)',pt:1,t:'expr',a:LG.sopText(cs,V3),L:litsOf(cs)},{q:'b) Expresión con solo NAND',pt:.75,t:'sel',o:opts,a:'ok',html:true},{q:'c) Número de puertas NAND (dos niveles)',pt:.75,t:'num',a:nandCount(cs,3)}],
  sol:`a) <b>F = ${LG.sopText(cs,V3,true)}</b><br>b) Doble negación y De Morgan: <b>F = ${ok}</b><br>c) <b>${nandCount(cs,3)} NAND</b>`}}
const GEN={num:genNum,enun:genEnun,kar:genKar,nand:genNand},NAMES={num:'Numeración',enun:'Desde un enunciado',kar:'Karnaugh',nand:'Solo NAND'};
let kind='enun',X=null;
const esc=s=>String(s).replace(/"/g,'&quot;');
function item(it,i){const a=X.ans[i]||'',pts=`<span class="muted">(${CA_nf(it.pt)} p)</span>`;
 if(it.t==='sel')return `<div class="pauitem pdig"><span>${it.q} ${pts}</span><select data-pi="${i}" aria-label="Respuesta ${i+1}"><option value="">— elige —</option>${it.o.map(o=>`<option value="${o[0]}"${a===o[0]?' selected':''}>${it.html?o[1].replace(/<span class="ov">([^<]*)<\/span>/g,'($1)\''):o[1]}</option>`).join('')}</select></div>`;
 return `<div class="pauitem pdig"><span>${it.q} ${pts}</span><input type="text" data-pi="${i}" value="${esc(a)}" placeholder="${it.t==='expr'?"p. ej. A'B + C":it.t==='set'?'p. ej. 1, 3, 5':'respuesta'}" aria-label="Respuesta ${i+1}" autocomplete="off"></div>`}
const CA_nf=x=>Number(x).toLocaleString('es-ES',{maximumFractionDigits:2});
function card(){return `<div class="card"><div class="ch" style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap"><h3 style="margin:0">Ejercicio de digital · ${X.tit} <span class="muted" style="font-weight:400">(2,5 puntos)</span></h3><button class="btn" type="button" data-pa="new">🎲 Otro enunciado</button></div>
 <div class="playbar" style="margin:8px 0">${Object.keys(GEN).map(k=>`<button class="btn ppbtn" type="button" data-pk="${k}" aria-pressed="${k===kind}">${NAMES[k]}</button>`).join('')}</div>
 <p>${X.ctx}</p><p>Calcule:</p>${X.it.map(item).join('')}
 <p class="muted" style="margin:6px 0">Expresiones: A' (o ¬A) para la negación, AB o A·B para el producto y + para la suma. Una expresión equivalente pero no mínima vale la mitad.</p>
 <div class="playbar"><button class="btn primary" type="button" data-pa="chk">Corregir</button><button class="btn" type="button" data-pa="sol">Ver solución</button></div><div class="sol" id="paSol"></div></div>`}
function gradeOne(it,a){a=String(a||'').trim();if(!a)return [0,'✘ en blanco'];
 if(it.t==='num'){const v=+a.replace(/\s+/g,'').replace(',','.');return v===it.a?[1,'✔']:[0,'✘']}
 if(it.t==='txt')return a.replace(/\s+/g,'').toUpperCase()===String(it.a).toUpperCase()?[1,'✔']:[0,'✘'];
 if(it.t==='set'){const v=DL.ints(a);return v&&v.length===it.a.length&&v.every((x,k)=>x===it.a[k])?[1,'✔']:[0,'✘']}
 if(it.t==='sel')return a===it.a?[1,'✔']:[0,'✘'];
 if(it.t==='expr'){let e;try{e=LG.parse(a)}catch(x){return [0,'✘ no se entiende']}const vs=VS.slice(0,X.n);if(LG.vars(e).some(v=>!vs.includes(v)))return [0,'✘ variables'];if(!LG.matches(e,X.tt,vs))return [0,'✘ no coincide'];return LG.lits(e)<=it.L?[1,'✔ mínima']:[.5,'½ no es mínima']}
 return [0,'✘']}
function grade(){let pts=0;const det=X.it.map((it,i)=>{const [f,t]=gradeOne(it,X.ans[i]);pts+=f*it.pt;return t});return {pts,det,tot:pts}}
function check(el){X.done=true;const g=grade();try{const s=PLAT.store.get('pau')||{};s[X.k]=Math.max(s[X.k]||0,g.tot);PLAT.store.set('pau',s)}catch(e){}
 el.querySelector('#paSol').innerHTML=`${g.tot>=2.5-1e-9?'<span class="good">✔ ¡Perfecto!</span>':'<span class="bad">Revisa lo que falla.</span>'} <b>Puntuación: ${CA_nf(g.tot)} / 2,5</b><br><span class="muted">${g.det.map((d,i)=>`${i+1}) ${d}`).join(' · ')}</span>`}
function render(el){el.innerHTML=card();
 el.querySelectorAll('[data-pi]').forEach(c=>c.addEventListener(c.tagName==='SELECT'?'change':'input',()=>{X.ans[+c.dataset.pi]=c.value}));
 el.querySelectorAll('[data-pk]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();kind=b.dataset.pk;X=gen();render(el)}));
 el.querySelectorAll('[data-pa]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();const a=b.dataset.pa;
  if(a==='new'){X=gen();render(el)}else if(a==='chk')check(el);else el.querySelector('#paSol').innerHTML=`<span class="muted">Solución</span><br>${X.sol}`}));
 if(X.done)check(el)}
const gen=()=>{const x=GEN[kind]();x.ans={};x.done=false;return x};
return {mount(el){if(!X)X=gen();render(el)},_X:()=>X,setKind:k=>{kind=k;X=gen()},gen:k=>GEN[k](),grade:()=>grade()};
})();
