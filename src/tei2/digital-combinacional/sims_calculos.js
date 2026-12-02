/* ===== Calculadora digital: bases, tablas y formas canónicas, simplificación, suma binaria, NAND y NOR ===== */
(function(){
const bad=(out,msg)=>{$(out).innerHTML=`<p class="edko">${msg}</p>`};
const row=(a,b)=>`<p>${a} = <b>${b}</b></p>`,ov=x=>`<span class="ov">${x}</span>`;
function c1(){const b=+$('c1b').value,n=LG.fromBase($('c1v').value,b);if(!isFinite(n)||n>1e9)return bad('c1Out','Escribe un número válido en esa base.');
 $('c1Out').innerHTML=row('Decimal',n)+row('Binario',LG.toBase(n,2).replace(/\B(?=(.{4})+$)/g,' '))+row('Octal',LG.toBase(n,8))+row('Hexadecimal',LG.toBase(n,16))+(n<=99999?row('BCD',LG.bcd(n)):'')+`<p class="muted">Con ${LG.toBase(n,2).length} bits se pueden representar números de 0 a ${2**LG.toBase(n,2).length-1}.</p>`}
function c2(){let e;try{e=LG.parse($('c2e').value)}catch(x){return bad('c2Out',x.message)}const vs=LG.vars(e);if(!vs.length||vs.length>4)return bad('c2Out','Usa entre una y cuatro variables.');
 const tt=LG.table(e,vs),c=LG.canon(tt,vs,true),s=LG.split(tt);
 $('c2Out').innerHTML=DL.tt(vs,[{n:'F',v:tt}])+row('F',c.sigma+' = '+c.pi)+`<p>1.ª forma canónica: F = ${c.sop}</p><p>2.ª forma canónica: F = ${c.pos}</p>`+row('Simplificada (suma de productos)',LG.sopText(LG.minimize(s.ones,[],vs.length),vs,true))+row('Simplificada (producto de sumas)',LG.posText(LG.minimize(s.zeros,[],vs.length),vs,true))}
function c3(){const n=+$('c3n').value,m=DL.ints($('c3m').value),d=DL.ints($('c3d').value)||[],N=1<<n,vs=DL.VS.slice(0,n);
 if(!m||m.some(k=>k>=N)||d.some(k=>k>=N))return bad('c3Out',`Mintérminos e indiferencias entre 0 y ${N-1}, separados por comas.`);if(m.some(k=>d.includes(k)))return bad('c3Out','Un número no puede ser a la vez mintérmino e indiferencia.');
 const tt=Array.from({length:N},(_,k)=>m.includes(k)?1:d.includes(k)?'x':0),s=LG.split(tt),P=LG.primes(s.ones,s.dcs,n).filter(c=>s.ones.some(k=>LG.has(c,k))),min=LG.minimize(s.ones,s.dcs,n);
 const ess=P.filter(p=>s.ones.some(k=>P.filter(q=>LG.has(q,k)).length===1&&LG.has(p,k)));
 $('c3Out').innerHTML=`<p>Implicantes primos: ${P.map(p=>`${LG.cubeTerm(p,vs,true)}${ess.includes(p)?' (esencial)':''}`).join(' · ')||'—'}</p>`+row('Mínima en suma de productos',LG.sopText(min,vs,true))+row('Mínima en producto de sumas',LG.posText(LG.minimize(s.zeros,s.dcs,n),vs,true))+`<p class="muted">${min.length} término${min.length!==1?'s':''} y ${min.reduce((a,c)=>a+LG.cubeLits(c),0)} literales. Los esenciales cubren algún 1 que ningún otro grupo cubre.</p>`}
function c4(){const a=$('c4a').value.replace(/\s+/g,''),b=$('c4b').value.replace(/\s+/g,'');if(!/^[01]+$/.test(a)||!/^[01]+$/.test(b)||a.length>24||b.length>24)return bad('c4Out','Escribe dos números binarios.');
 const A=parseInt(a,2),B=parseInt(b,2),S=A+B,W=Math.max(a.length,b.length);let c=0,car='';for(let i=0;i<W;i++){const da=+(a[a.length-1-i]||0),db=+(b[b.length-1-i]||0);car=(c?'1':'0')+car;c=(da+db+c)>1?1:0}car=(c?'1':'0')+car;
 $('c4Out').innerHTML=`<pre class="formula" style="font-size:15px">  ${car.replace(/0/g,' ')}   ← acarreos\n  ${a.padStart(W+1,' ')}\n+ ${b.padStart(W+1,' ')}\n  ${'─'.repeat(W+1)}\n  ${LG.toBase(S,2).padStart(W+1,' ')}</pre>`+row('Comprobación en decimal',`${A} + ${B} = ${S}`)}
function c5(){let e;try{e=LG.parse($('c5e').value)}catch(x){return bad('c5Out',x.message)}const vs=LG.vars(e);if(!vs.length||vs.length>4)return bad('c5Out','Usa entre una y cuatro variables.');
 const tt=LG.table(e,vs),s=LG.split(tt),c1_=LG.minimize(s.ones,[],vs.length),c0=LG.minimize(s.zeros,[],vs.length);if(!c1_.length||c1_.some(c=>c.m===0))return bad('c5Out','La función es constante: no necesita puertas.');
 const P=c1_.map(c=>LG.cubeTerm(c,vs,true)),S=c0.map(c=>LG.cubeSum(c,vs,true).replace(/^\(|\)$/g,'')),cnt=st=>{const k=LG.count(LG.net(c1_,vs,st,c0));return Object.entries(k).map(([t,n])=>`${n} ${t}`).join(' + ')};
 $('c5Out').innerHTML=row('Simplificada',LG.sopText(c1_,vs,true))+`<p><b>Solo NAND</b>: F = ${ov(P.map(ov).join('·'))} → ${cnt('nand')}</p>`+row('Producto de sumas',LG.posText(c0,vs,true))+`<p><b>Solo NOR</b>: F = ${ov(S.map(ov).join(' + '))} → ${cnt('nor')}</p><p class="muted">Las variables negadas se obtienen con una NAND (o una NOR) con las entradas unidas.</p>`}
[['c1v',c1],['c1b',c1],['c2e',c2],['c3n',c3],['c3m',c3],['c3d',c3],['c4a',c4],['c4b',c4],['c5e',c5]].forEach(([id,f])=>$(id).addEventListener($(id).tagName==='SELECT'?'change':'input',f));
c1();c2();c3();c4();c5();
window.__calc={c1,c2,c3,c4,c5};
})();
