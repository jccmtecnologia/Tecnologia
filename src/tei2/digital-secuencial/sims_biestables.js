/* ===== Simulación 1 · Biestables RS, D, JK y T con su cronograma ===== */
(function(){
const X=SQ.X,ov=FIG.ovl,html=s=>s.replace(/<tspan text-decoration="overline">(.*?)<\/tspan>/g,'<span class="ov">$1</span>');
let tipo='D',modo='subida',asy=false,ins={},clk=0,q=0,pr=1,clr=1,hist=[],last='',qz=null;
const isLatch=()=>tipo==='rsnor'||tipo==='rsnand',ffType=()=>isLatch()?'RS':tipo,mode=()=>isLatch()?'async':modo;
const inNames=()=>tipo==='rsnand'?['S̅','R̅']:SQ.FF[ffType()].ins;
/* entradas efectivas del biestable (las de la versión NAND son activas a nivel bajo) */
const eff=()=>tipo==='rsnand'?{S:1-ins['S̅'],R:1-ins['R̅']}:Object.assign({},ins);
const qs=v=>v===X?'?':String(v),act=(t,i)=>{if(t==='RS')return i.S&&i.R?'prohibido':i.S?'set (Q = 1)':i.R?'reset (Q = 0)':'mantiene';if(t==='D')return 'copia D';if(t==='T')return i.T?'bascula':'mantiene';return i.J&&i.K?'bascula':i.J?'set (Q = 1)':i.K?'reset (Q = 0)':'mantiene'};
function asyncOverride(){if(!asy)return;if(!pr&&!clr){q=X;last='PR̅ y CLR̅ a 0 a la vez: combinación prohibida.'}else if(!clr){q=0;last='CLR̅ = 0: puesta a 0 inmediata, sin esperar al reloj.'}else if(!pr){q=1;last='PR̅ = 0: puesta a 1 inmediata, sin esperar al reloj.'}}
function rec(){hist.push({ins:Object.assign({},ins),clk,q,pr,clr});if(hist.length>28)hist.shift()}
function apply(edge){const F=SQ.FF[ffType()],i=eff(),q0=q,t=ffType();
 if(mode()==='async'){q=F.f(q,i);last=`Entradas ${t==='RS'&&tipo==='rsnand'?'S̅ = '+ins['S̅']+', R̅ = '+ins['R̅']:'S = '+i.S+', R = '+i.R} → ${act('RS',i)}${q===X?': Q y Q̅ valen lo mismo y el estado siguiente queda indeterminado':''}.`}
 else if(mode()==='nivel'){if(clk){q=F.f(q,i);last=`CLK = 1: el biestable es transparente y responde a sus entradas (${act(t,i)}).`}else if(edge==null)last='CLK = 0: el biestable no responde; mantiene Q.'}
 else if(edge&&edge===mode()){q=F.f(q,i);last=`Flanco de ${edge}: ${F.ins.map(k=>k+' = '+i[k]).join(', ')} → ${act(t,i)}: Q pasa de ${qs(q0)} a ${qs(q)}.`}
 else if(edge)last=`Flanco de ${edge}: este biestable no reacciona a él.`;
 else last='Las entradas cambian, pero el biestable solo reacciona en el flanco activo del reloj.';
 asyncOverride()}
function setInput(k){if(k==='PR̅')pr=1-pr;else if(k==='CLR̅')clr=1-clr;else ins[k]=ins[k]?0:1;apply(null);rec();draw()}
function setClk(v){const e=v===clk?null:v?'subida':'bajada';clk=v;apply(e);rec();draw()}
function pulse(){setClk(1);setClk(0)}
function reset(){hist=[];rec();draw()}
function setTipo(t){tipo=t;ins={};inNames().forEach(n=>ins[n]=tipo==='rsnand'?1:0);q=0;clk=0;pr=1;clr=1;last='';
 const m=$('biModo');[...m.options].forEach(o=>o.disabled=o.value==='nivel'&&(t==='JK'||t==='T'));if((t==='JK'||t==='T')&&modo==='nivel'){modo='subida';m.value='subida'}
 m.disabled=isLatch();$('biAsync').disabled=isLatch();if(isLatch()){asy=false;$('biAsync').checked=false}hist=[];rec();draw()}
function charTable(){const t=ffType(),C=SQ.CHAR[t],F=SQ.FF[t],i=eff(),nm=tipo==='rsnand'?['S̅','R̅']:F.ins,cur=C.findIndex(r=>r[0].every((v,k)=>(tipo==='rsnand'?1-v:v)===(tipo==='rsnand'?ins[nm[k]]:i[F.ins[k]])));
 let h=`<p class="ttcap">Tabla característica</p><table class="ttab"><thead><tr>${nm.map(n=>`<th>${html(n)}</th>`).join('')}<th class="out">Q(t+1)</th><th>Acción</th></tr></thead><tbody>`;
 C.forEach((r,k)=>{h+=`<tr class="${k===cur?'hl':''}">${r[0].map(v=>`<td>${tipo==='rsnand'?1-v:v}</td>`).join('')}<td class="out">${r[1]==='Q̅'?'<span class="ov">Q</span>':r[1]}</td><td style="text-align:left">${r[2]}</td></tr>`});
 h+='</tbody></table>';
 let e=`<p class="ttcap">Tabla de excitación (qué entradas hacen falta para pasar de Q a Q(t+1))</p><table class="ttab"><thead><tr><th>Q</th><th>Q(t+1)</th>${F.ins.map(n=>`<th class="out">${n}</th>`).join('')}</tr></thead><tbody>`;
 ['00','01','10','11'].forEach(k=>{e+=`<tr><td>${k[0]}</td><td>${k[1]}</td>${SQ.EXC[t][k].map(v=>`<td class="out">${v===X?'X':v}</td>`).join('')}</tr>`});
 return `<div>${h}</div><div>${e}</div>`}
function draw(){const t=ffType(),m=mode(),sync=m!=='async';
 const names=inNames(),bitsIn=asy?[...names,'PR̅','CLR̅']:names,vals=Object.assign({},ins,{'PR̅':pr,'CLR̅':clr});
 $('biIns').innerHTML=bitsIn.map(n=>`<button type="button" class="bitbtn${vals[n]?' on':''}" data-b="${n}" aria-pressed="${!!vals[n]}">${n}<b>${vals[n]}</b></button>`).join('');
 $('biPulse').disabled=$('biClk').disabled=!sync;$('biClk').textContent='CLK = '+clk+(sync?' (cambiar)':'');
 const sym={mode:m,pr:asy,clr:asy,q,ins:eff(),W:280,H:asy?190:160};$('biFig').innerHTML=FIG.ffFig(t,sym);
 $('biGates').hidden=!isLatch();$('biFigs').classList.toggle('one',!isLatch());if(isLatch()){const i=eff(),qn=q===X?0:q;$('biGates').innerHTML=FIG.latch(tipo==='rsnor'?'NOR':'NAND',{v:{S:tipo==='rsnand'?ins['S̅']:i.S,R:tipo==='rsnand'?ins['R̅']:i.R,Q:q===X?(tipo==='rsnor'?0:1):qn,nQ:q===X?(tipo==='rsnor'?0:1):1-qn}})}
 const n=hist.length,rows=[];if(sync)rows.push({n:'CLK',clk:1,v:hist.map(h=>h.clk)});
 names.forEach(k=>rows.push({n:k,v:hist.map(h=>h.ins[k])}));if(asy){rows.push({n:'PR̅',v:hist.map(h=>h.pr),c:KC.v});rows.push({n:'CLR̅',v:hist.map(h=>h.clr),c:KC.v})}
 rows.push({n:'Q',v:hist.map(h=>h.q),c:KC.g,w:3});
 const edges=[];if(sync&&m!=='nivel')hist.forEach((h,k)=>{if(k&&h.clk!==hist[k-1].clk&&(m==='subida'?h.clk:!h.clk))edges.push(k)});
 $('biCrono').innerHTML=FIG.crono(rows,{W:FIG.fw('biCrono'),edges,edgeType:m,lbl:'Cronograma de lo que has hecho'});
 $('biMsg').innerHTML=html(last)||'Cambia las entradas o da un pulso de reloj.';
 kcards('biK',[['Q',qs(q),q===X?'indeterminado':'estado guardado'],['Q̅',q===X?'?':String(1-q),'siempre al revés que Q'],['Entradas ahora',act(t,eff()),sync?(m==='nivel'?'actúan mientras CLK = 1':'actúan en el flanco de '+m):'actúan en cuanto cambian'],['Disparo',sync?(m==='nivel'?'por nivel alto':'flanco de '+m):'asíncrono','reloj CLK = '+clk]]);
 $('biTabs').innerHTML=charTable();
 $('biTxt').innerHTML=TXT[tipo]||''}
/* ancho útil para el cronograma */
const TXT={
 rsnor:'<p>Dos puertas <b>NOR</b> realimentadas: cada salida entra en la otra puerta. Con S = R = 0 el circuito <b>mantiene</b> su estado (es la memoria). S = 1 lo pone a 1 y R = 1 lo pone a 0. S = R = 1 es la combinación <b>prohibida</b>: las dos salidas valen 0 y, al volver las dos a 0, el estado final es imprevisible.</p>',
 rsnand:'<p>Con puertas <b>NAND</b> las entradas son activas a nivel bajo (S̅ y R̅): S̅ = 0 pone Q a 1, R̅ = 0 lo pone a 0 y S̅ = R̅ = 1 mantiene. La combinación prohibida es S̅ = R̅ = 0.</p>',
 RS:'<p>El <b>RS síncrono</b> añade un reloj: S y R solo actúan en el flanco activo (o mientras CLK = 1 si es por nivel). Sigue teniendo la combinación prohibida S = R = 1.</p>',
 D:'<p>El biestable <b>D</b> (de dato o de retardo) copia en Q el valor de D en el flanco activo: Q(t+1) = D. Si es por nivel (latch D), Q sigue a D mientras CLK = 1. Es la base de los registros.</p>',
 JK:'<p>El <b>JK</b> es un RS mejorado: J hace de S y K de R, pero J = K = 1 ya no está prohibido: el biestable <b>bascula</b> (cambia de estado) en cada flanco. Q(t+1) = J·Q̅ + K̅·Q.</p>',
 T:'<p>El <b>T</b> (de <i>toggle</i>) bascula en cada flanco si T = 1 y se mantiene si T = 0: Q(t+1) = T ⊕ Q. Con T = 1 fijo divide la frecuencia del reloj entre 2. Se obtiene uniendo J y K de un JK.</p>'};
/* reto: ¿cuánto valdrá Q? */
function quiz(){const tt=['RS','D','JK','T'][Math.floor(Math.random()*4)],F=SQ.FF[tt],m=Math.random()<.5?'subida':'bajada',q0=Math.random()<.5?1:0,i={};F.ins.forEach(k=>i[k]=Math.random()<.5?1:0);
 const kind=Math.random();let txt,ans;
 if(kind<.6){ans=F.f(q0,i);txt=`Un biestable <b>${tt}</b> activo por flanco de ${m} tiene Q = ${q0}. Con ${F.ins.map(k=>k+' = '+i[k]).join(' y ')} llega un flanco de ${m}. ¿Cuánto vale Q después?`}
 else if(kind<.8){ans=q0;txt=`Un biestable <b>${tt}</b> activo por flanco de ${m} tiene Q = ${q0}. Con ${F.ins.map(k=>k+' = '+i[k]).join(' y ')} llega un flanco de ${m==='subida'?'bajada':'subida'}. ¿Cuánto vale Q después?`}
 else{const c=Math.random()<.5;ans=c?0:1;txt=`Un biestable <b>${tt}</b> por flanco de ${m} tiene Q = ${q0} y ${F.ins.map(k=>k+' = '+i[k]).join(', ')}. Sin llegar ningún flanco, su entrada asíncrona ${c?'CLR̅':'PR̅'} se pone a 0. ¿Cuánto vale Q?`}
 qz={ans:ans===X?'x':String(ans),why:kind<.6?`${act(tt,i)}${tt==='RS'&&i.S&&i.R?'':': Q = '+qs(ans)}`:kind<.8?'el biestable solo cambia en su flanco activo: mantiene Q':'las entradas asíncronas actúan sin esperar al reloj'};
 $('biQBox').hidden=false;$('biQTxt').innerHTML=html(txt);$('biQMsg').textContent=''}
$('biQBox').addEventListener('click',e=>{const b=e.target.closest('[data-qa]');if(!b||!qz)return;const ok=b.dataset.qa===qz.ans;
 $('biQMsg').innerHTML=ok?`<span class="edok">✔ Correcto: ${qz.why}.</span>`:`<span class="edko">✘ No: ${qz.why}${qz.ans==='x'?' (S = R = 1 está prohibido)':''}.</span>`});
$('biQ').addEventListener('click',quiz);
$('biIns').addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(b)setInput(b.dataset.b)});
$('biTipo').addEventListener('change',()=>setTipo($('biTipo').value));$('biModo').addEventListener('change',()=>{modo=$('biModo').value;hist=[];rec();draw()});
$('biAsync').addEventListener('change',()=>{asy=$('biAsync').checked;pr=1;clr=1;hist=[];rec();draw()});
$('biPulse').addEventListener('click',pulse);$('biClk').addEventListener('click',()=>setClk(1-clk));$('biReset').addEventListener('click',reset);
setTipo('D');FIG.watch('biCrono',draw);
window.__bie={setTipo,setInput,setClk,pulse,reset,st:()=>({tipo,modo,asy,ins:Object.assign({},ins),clk,q,pr,clr,hist:hist.slice()}),setModo:m=>{modo=m;$('biModo').value=m;hist=[];rec();draw()},setAsync:v=>{asy=v;$('biAsync').checked=v;pr=1;clr=1;hist=[];rec();draw()},quiz,qz:()=>qz};
})();
