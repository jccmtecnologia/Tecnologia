/* ===== Simulacro PAU · ejercicio de electrónica secuencial (teoría de la PAU, cronograma, contador y registro) ===== */
LAB.quizExtra=(function(){
const pick=a=>a[Math.floor(Math.random()*a.length)],ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),rb=()=>Math.random()<.5?1:0,bin=(v,n)=>v.toString(2).padStart(n,'0');
const shuffle=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
/* unidades: [texto, factor a la unidad base] · null = magnitud equivocada */
const U={frec:{base:'Hz',o:[['Hz',1],['kHz',1000],['MHz',1e6],['s',null],['ms',null]]}};
/* un desplegable con la opción correcta primero (se barajan al generar) */
const sel=(q,pt,ops)=>{const o=shuffle(ops.map((t,k)=>[String(k),t]));return {q,pt,sel:o,a:'0'}};
const CIRC=[['Decodificador',0],['Multiplexor',0],['Sumador completo',0],['Comparador',0],['Codificador',0],['Contador',1],['Registro de desplazamiento',1],['Biestable JK',1],['Memoria RAM',1],['Semáforo con control de tiempos',1]];
/* ---------- generadores ---------- */
function genTeoria(){const c=shuffle(CIRC).slice(0,6);if(!c.some(x=>x[1]))c[0]=CIRC[6];if(c.every(x=>x[1]))c[5]=CIRC[1];const nb=pick([4,8,16,32]);
 return {k:'teoria',tit:'Combinacional y secuencial',ctx:'Responde a estas cuestiones de teoría sobre circuitos digitales (la pregunta de electrónica secuencial de la PAU).',
  it:[sel('a) ¿Qué distingue a un circuito secuencial de uno combinacional?',.75,['Sus salidas dependen de las entradas y del estado anterior: tiene memoria y realimentación','Sus salidas dependen solo de las entradas de ese instante','Usa puertas NAND y NOR en lugar de AND y OR','Trabaja con señales analógicas']),
   {q:'b) Marca los circuitos secuenciales',pt:1,chk:c.map(x=>[x[0],x[1]])},
   {q:`c) ¿Cuántos biestables hacen falta para guardar ${nb} bits?`,pt:.75,n:1,a:nb}],
  sol:`a) En un <b>combinacional</b> las salidas dependen solo de las entradas actuales (no tiene memoria). En un <b>secuencial</b> dependen de las entradas y del <b>estado</b> anterior: tiene memoria (biestables) y realimentación, y normalmente un reloj.<br>b) Secuenciales: <b>${c.filter(x=>x[1]).map(x=>x[0].toLowerCase()).join(', ')}</b>. Combinacionales: ${c.filter(x=>!x[1]).map(x=>x[0].toLowerCase()).join(', ')}.<br>c) Un biestable por bit: <b>${nb}</b>.`}}
function genCrono(){const t=pick(['D','JK','T','RS']),mode=pick(['subida','bajada']),N=8,n=4*N+2,q0=rb(),sig=SQ.randSig(t,mode,N,{n,p:.5}),E=SQ.edges(mode,n),Q=SQ.afterEdges(t,mode,sig,n,q0),F=SQ.FF[t];
 const ch=Q.filter((v,k)=>v!==(k?Q[k-1]:q0)).length;
 const op={D:['Copia en Q el valor de D en cada flanco activo','Invierte Q en cada flanco','Mantiene Q pase lo que pase','Pone Q a 1 cuando D = 0'],
  JK:['Con J = K = 1 bascula: Q pasa a valer Q̅','Con J = K = 1 queda prohibido','Con J = K = 1 se pone a 1','Con J = K = 1 mantiene Q'],
  T:['Con T = 1 bascula en cada flanco y con T = 0 mantiene','Con T = 1 se pone a 1','Con T = 0 bascula','Copia T en Q'],
  RS:['S = R = 1 es la combinación prohibida','S = R = 1 hace bascular a Q','S = R = 0 pone Q a 0','S = R = 1 mantiene Q']}[t];
 const rows=[{n:'CLK',clk:1,v:[...Array(n).keys()].map(SQ.clk)}];F.ins.forEach(k=>rows.push({n:k,v:sig[k]}));rows.push({n:'Q',v:[...Array(n).keys()].map(x=>x<E[0]?q0:null),c:KC.g,w:3});
 return {k:'crono',tit:'Cronograma de un biestable',fig:FIG.crono(rows,{W:640,edges:E,edgeType:mode,nums:true,lbl:'Cronograma del ejercicio'}),
  ctx:`El cronograma muestra el reloj y las entradas de un biestable <b>${t}${t==='RS'?' síncrono':''}</b> activo por <b>flanco de ${mode}</b>, que parte de Q = ${q0}.`,
  it:[{q:'a) Valor de Q después de cada flanco activo (ocho bits seguidos, del 1.º al 8.º)',pt:1.5,bits:1,a:Q.join('')},{q:'b) ¿Cuántas veces cambia Q?',pt:.5,n:1,a:ch},sel('c) Funcionamiento del biestable',.5,op)],
  sol:`a) En cada flanco, las entradas justo antes: ${E.map((e,k)=>`${k+1}: ${F.ins.map(x=>x+' = '+sig[x][e-1]).join(', ')} ⇒ ${Q[k]}`).join(' · ')}<br>Q = <b>${Q.join(' ')}</b><br>b) Partiendo de ${q0}: <b>${ch}</b> cambio${ch!==1?'s':''}.<br>c) ${op[0]}.`}}
function genCont(){const N=pick([5,6,10,12,3,7,9]),n=SQ.nFF(N),f=N*pick([50,100,200,500]),p=ri(N+2,4*N),e=p%N,rs=SQ.resetBits(N,n);
 return {k:'cont',tit:'Contador de módulo N',fig:FIG.counterCirc({bits:n,tipo:'asinc',dir:'up',mod:N,W:640}),
  ctx:`Un contador asíncrono ascendente de <b>módulo ${N}</b> con biestables T se pone a cero con una puerta al llegar a ${N}. Recibe un reloj de <b>${f} Hz</b> y parte de 0.`,
  it:[{q:'a) Número de biestables',pt:.5,n:1,a:n},{q:`b) Estado después de ${p} pulsos (en decimal)`,pt:.75,n:1,a:e},{q:`b) El mismo estado en binario (${n} bits)`,pt:.25,bits:1,a:bin(e,n)},{q:`c) Frecuencia de la salida Q${n-1}`,pt:1,u:'frec',a:f/N}],
  sol:`a) 2<sup>${n}</sup> = ${1<<n} ≥ ${N} ⇒ <b>${n}</b> biestables (la puerta recibe Q${rs.join(' y Q')}, las salidas a 1 en ${N} = ${bin(N,n)}).<br>b) ${p} = ${Math.floor(p/N)}·${N} + ${e} ⇒ estado <b>${e}</b> = <b>${bin(e,n)}</b><br>c) Q${n-1} hace un ciclo cada ${N} pulsos: f/N = ${f}/${N} = <b>${(f/N).toLocaleString('es-ES',{maximumFractionDigits:3})} Hz</b>.`}}
function genReg(){const E=[...Array(4)].map(rb),r=SQ.shift({n:4,modo:'serie',dir:'der',din:E,init:[0,0,0,0],steps:4}),s2=r.st[2].join(''),s4=r.st[4].join(''),v=r.st[4].reduce((a,b,i)=>a+(b<<i),0);
 return {k:'reg',tit:'Registro de desplazamiento',fig:FIG.regCirc({n:4,modo:'serie',dir:'der',q:[0,0,0,0],W:640}),
  ctx:`Un registro de desplazamiento de 4 bits con biestables D desplaza hacia la derecha (el dato entra por Q0). Parte de 0000 y por la entrada serie E entran, uno en cada pulso, los bits <b>${E.join(', ')}</b>.`,
  it:[{q:'a) Contenido Q0Q1Q2Q3 después del 2.º pulso',pt:.75,bits:1,a:s2},{q:'b) Contenido Q0Q1Q2Q3 después del 4.º pulso',pt:.75,bits:1,a:s4},{q:'c) Número Q3Q2Q1Q0 en decimal (Q0, bit de menos peso)',pt:.5,n:1,a:v},sel('c) Tipo de registro',.5,['Serie-paralelo (SIPO)','Paralelo-serie (PISO)','Paralelo-paralelo (PIPO)','Contador en anillo'])],
  sol:`a) Pulso 1: ${r.st[1].join('')} · pulso 2: <b>${s2}</b><br>b) Pulso 3: ${r.st[3].join('')} · pulso 4: <b>${s4}</b><br>c) Q3Q2Q1Q0 = ${r.st[4].slice().reverse().join('')}₂ = <b>${v}</b>. Entra en serie y se lee en paralelo: <b>SIPO</b>.`}}
const GEN={teoria:genTeoria,crono:genCrono,cont:genCont,reg:genReg},NAMES={teoria:'Teoría PAU',crono:'Cronograma',cont:'Contador',reg:'Registro'};
let kind='teoria',X=null;
/* ---------- interfaz ---------- */
function item(it,i){const a=X.ans[i]||{};
 if(it.sel)return `<div class="pauitem"><span>${it.q} <span class="muted">(${fmtA(it.pt,2)} p)</span></span><select data-pi="${i}" data-f="s" aria-label="Respuesta ${i+1}" style="grid-column:2/-1"><option value="">— elige —</option>${it.sel.map(o=>`<option value="${o[0]}"${a.s===o[0]?' selected':''}>${o[1]}</option>`).join('')}</select></div>`;
 if(it.chk)return `<div class="pauitem" style="display:block"><span>${it.q} <span class="muted">(${fmtA(it.pt,2)} p)</span></span><div class="bitrow" role="group" aria-label="${it.q}">${it.chk.map((c,k)=>`<label style="display:inline-flex;gap:6px;align-items:center;margin:4px 16px 4px 0;font-size:15px"><input type="checkbox" data-pi="${i}" data-f="c" data-k="${k}"${a.c&&a.c[k]?' checked':''}> ${c[0]}</label>`).join('')}</div></div>`;
 if(it.u)return `<div class="pauitem"><span>${it.q} <span class="muted">(${fmtA(it.pt,2)} p)</span></span><input type="text" inputmode="decimal" data-pi="${i}" data-f="v" value="${a.v||''}" placeholder="valor" aria-label="Valor ${i+1}"><select data-pi="${i}" data-f="u" aria-label="Unidad ${i+1}"><option value="">— unidad —</option>${U[it.u].o.map((o,k)=>`<option value="${k}"${a.u===String(k)?' selected':''}>${o[0]}</option>`).join('')}</select></div>`;
 return `<div class="pauitem"><span>${it.q} <span class="muted">(${fmtA(it.pt,2)} p)</span></span><input type="text" inputmode="numeric" data-pi="${i}" data-f="v" value="${a.v||''}" placeholder="${it.bits?'bits':'valor'}" aria-label="Respuesta ${i+1}" style="grid-column:2/-1"></div>`}
function card(){return `<div class="card"><div class="ch" style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap"><h3 style="margin:0">Ejercicio de electrónica secuencial · ${X.tit} <span class="muted" style="font-weight:400">(2,5 puntos)</span></h3><button class="btn" type="button" data-pa="new">🎲 Otro enunciado</button></div>
 <div class="playbar" style="margin:8px 0">${Object.keys(GEN).map(k=>`<button class="btn ppbtn" type="button" data-pk="${k}" aria-pressed="${k===kind}">${NAMES[k]}</button>`).join('')}</div>
 <p>${X.ctx}</p>${X.fig?`<div class="svgstage" style="margin:8px 0">${X.fig}</div>`:''}<p>Responde:</p>${X.it.map(item).join('')}
 <p class="muted" style="margin:6px 0">Los bits se escriben seguidos (por ejemplo 0110); los espacios no cuentan. Las casillas valen por la proporción de aciertos (cada fallo resta uno). La frecuencia lleva su unidad.</p>
 <div class="playbar"><button class="btn primary" type="button" data-pa="chk">Corregir</button><button class="btn" type="button" data-pa="sol">Ver solución</button></div><div class="sol" id="paSol"></div></div>`}
const num=s=>{s=String(s||'').trim().replace(/\s/g,'').replace(',','.').replace('−','-');return s===''?NaN:+s};
function grade(){let pts=0;const det=X.it.map((it,i)=>{const a=X.ans[i]||{};let ok=false,part=0;
 if(it.sel)ok=a.s===it.a;
 else if(it.chk){let good=0,bad=0;it.chk.forEach((c,k)=>{const m=!!(a.c&&a.c[k]);if(m&&c[1])good++;else if(m&&!c[1])bad++});const tot=it.chk.filter(c=>c[1]).length;part=Math.max(0,(good-bad)/tot);pts+=it.pt*part;return part>=1-1e-9?'✔':part>0?'½':'✘'}
 else if(it.bits)ok=String(a.v||'').replace(/\s/g,'')===it.a;
 else if(it.u){const uo=a.u!==undefined&&a.u!==''?U[it.u].o[+a.u]:null,f=uo?uo[1]:null,v=num(a.v);ok=!!f&&isFinite(v)&&Math.abs(v*f-it.a)<=Math.max(.01*Math.abs(it.a),1e-9);if(!ok&&isFinite(v)&&!f)return '✘ unidad'}
 else{const v=num(a.v);ok=isFinite(v)&&Math.abs(v-it.a)<1e-9}
 if(ok)pts+=it.pt;return ok?'✔':'✘'});
 return {pts,det,tot:pts}}
function check(el){X.done=true;const g=grade();try{const s=PLAT.store.get('pau')||{};s[X.k]=Math.max(s[X.k]||0,g.tot);PLAT.store.set('pau',s)}catch(e){}
 el.querySelector('#paSol').innerHTML=`${g.tot>=2.5-1e-9?'<span class="good">✔ ¡Perfecto!</span>':'<span class="bad">Revisa lo que falla.</span>'} <b>Puntuación: ${fmtA(g.tot,2)} / 2,5</b><br><span class="muted">${g.det.map((d,i)=>`${i+1}) ${d}`).join(' · ')}</span>`}
function render(el){el.innerHTML=card();
 el.querySelectorAll('[data-pi]').forEach(c=>c.addEventListener(c.tagName==='SELECT'||c.type==='checkbox'?'change':'input',()=>{const i=+c.dataset.pi;X.ans[i]=X.ans[i]||{};
  if(c.dataset.f==='c'){X.ans[i].c=X.ans[i].c||{};X.ans[i].c[+c.dataset.k]=c.checked}else X.ans[i][c.dataset.f]=c.value}));
 el.querySelectorAll('[data-pk]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();kind=b.dataset.pk;X=gen();render(el)}));
 el.querySelectorAll('[data-pa]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();const a=b.dataset.pa;
  if(a==='new'){X=gen();render(el)}else if(a==='chk')check(el);else el.querySelector('#paSol').innerHTML=`<span class="muted">Solución</span><br>${X.sol}`}));
 if(X.done)check(el)}
const gen=()=>{const x=GEN[kind]();x.ans={};x.done=false;return x};
return {mount(el){if(!X)X=gen();render(el)},_X:()=>X,setKind:k=>{kind=k;X=gen()},gen:k=>GEN[k](),grade:()=>grade(),U};
})();
