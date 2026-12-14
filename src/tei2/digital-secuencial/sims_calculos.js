/* ===== Calculadora de electrónica secuencial ===== */
(function(){
const X=SQ.X,bits=s=>String(s||'').replace(/[^01]/g,'').split('').map(Number),bin=(v,b)=>v.toString(2).padStart(b,'0');
const out=(id,h)=>$(id).innerHTML=h,bad=(id,t)=>out(id,`<p class="edko">${t}</p>`);
const act=(t,i)=>t==='RS'?(i.S&&i.R?'prohibido':i.S?'set':i.R?'reset':'mantiene'):t==='D'?'copia D':t==='T'?(i.T?'bascula':'mantiene'):(i.J&&i.K?'bascula':i.J?'set':i.K?'reset':'mantiene');
function lbl(){const t=$('c1t').value,F=SQ.FF[t].ins;$('c1aL').textContent=F[0]+' en cada flanco (bits seguidos)';$('c1bL').textContent=F[1]?F[1]+' en cada flanco':'—';$('c1b').disabled=!F[1];$('c1b').closest('.card').querySelector('#c1bL').style.opacity=F[1]?1:.4}
function c1(){lbl();const t=$('c1t').value,F=SQ.FF[t],a=bits($('c1a').value),b=bits($('c1b').value),q0=+$('c1q').value;
 if(!a.length||(F.ins[1]&&b.length!==a.length))return bad('c1Out',`Escribe ${F.ins[1]?'dos secuencias de bits de la misma longitud':'una secuencia de bits'} (un bit por flanco).`);
 let q=q0;const rows=a.map((v,k)=>{const i={[F.ins[0]]:v};if(F.ins[1])i[F.ins[1]]=b[k];const qb=q;q=F.f(q,i);return {k,i,qb,q}});
 out('c1Out',`<div class="tblwrap" tabindex="0" role="region" aria-label="Cronograma flanco a flanco"><table class="ttab"><thead><tr><th>#</th>${F.ins.map(x=>`<th>${x}</th>`).join('')}<th>Q</th><th>Acción</th><th class="out">Q(t+1)</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r.k+1}</td>${F.ins.map(x=>`<td>${r.i[x]}</td>`).join('')}<td>${r.qb===X?'?':r.qb}</td><td style="text-align:left">${act(t,r.i)}</td><td class="out">${r.q===X?'?':r.q}</td></tr>`).join('')}</tbody></table></div>
 <p>Q después de cada flanco: <b>${rows.map(r=>r.q===X?'?':r.q).join(' ')}</b>${rows.some(r=>r.q===X)?' (? = indeterminado: S = R = 1 está prohibido)':''}.</p>`)}
function c2(){const N=Math.round(+String($('c2m').value).replace(',','.')),f=+String($('c2f').value).replace(',','.'),p=Math.round(+$('c2p').value);
 if(!(N>=2)||!(f>0)||!(p>=0))return bad('c2Out','Escribe un módulo de al menos 2, una frecuencia positiva y un número de pulsos.');
 const n=SQ.nFF(N),e=p%N;out('c2Out',`<p>Biestables necesarios: el menor n con 2ⁿ ≥ ${N} ⇒ <b>n = ${n}</b> (2<sup>${n}</sup> = ${1<<n}${(1<<n)>N?`; sobran ${(1<<n)-N} estados`:''}).</p>
 <p>Frecuencia de la salida de mayor peso: f/N = ${fmtA(f,3)}/${N} = <b>${fmtA(f/N,4)} Hz</b>; su periodo es N/f = ${fmtA(N/f*1000,4)} ms.</p>
 <p>Tras ${p} pulsos desde 0: ${p} = ${Math.floor(p/N)}·${N} + ${e} ⇒ estado <b>${e}</b> = ${bin(e,n)}₂ (ascendente)${e?`; en un descendente, ${(N-e)%N} = ${bin((N-e)%N,n)}₂`:''}.</p>
 ${(1<<n)===N?`<p class="muted">Con módulo 2ⁿ, cada Qᵢ divide entre 2ⁱ⁺¹: ${[...Array(n).keys()].map(i=>`Q${i}: ${fmtA(f/(1<<(i+1)),3)} Hz`).join(' · ')}.</p>`:`<p class="muted">En un contador asíncrono de módulo ${N} se pone a 0 al llegar a ${N} = ${bin(N,n)}₂: NAND de Q${SQ.resetBits(N,n).join(', Q')} a las entradas CLR̅.</p>`}`)}
function c3(){const init=bits($('c3i').value),e=bits($('c3e').value),m=$('c3m').value;if(init.length!==4)return bad('c3Out','El contenido inicial tiene que tener 4 bits (Q0 Q1 Q2 Q3).');
 const k=m==='serie'?e.length:Math.max(1,e.length||4);if(m==='serie'&&!k)return bad('c3Out','Escribe los bits que entran por E.');
 const r=SQ.shift({n:4,modo:m,dir:'der',din:e,init,steps:k});
 out('c3Out',`<div class="tblwrap" tabindex="0" role="region" aria-label="Estados del registro"><table class="ttab"><thead><tr><th>Pulso</th>${m==='serie'?'<th>E</th>':''}<th>Q0</th><th>Q1</th><th>Q2</th><th>Q3</th><th>Sale</th></tr></thead><tbody>${r.st.map((s,j)=>`<tr><td>${j||'inicio'}</td>${m==='serie'?`<td>${j?e[j-1]:'—'}</td>`:''}${s.map(b=>`<td>${b}</td>`).join('')}<td>${j?r.out[j-1]:'—'}</td></tr>`).join('')}</tbody></table></div>
 <p>Contenido final Q0Q1Q2Q3 = <b>${r.st[k].join('')}</b>${m!=='serie'?` (${m==='anillo'?'anillo: se repite cada 4 pulsos':'Johnson: se repite cada 8 pulsos'})`:''}.</p>`)}
function c4(){const M=Math.round(+$('c4m').value),t=$('c4t').value,d=$('c4d').value;if(!(M>=2&&M<=16))return bad('c4Out','El módulo tiene que estar entre 2 y 16.');
 const n=SQ.nFF(M),D=SQ.syncDesign(M,n,d,t),nx=c=>d==='down'?(c-1+M)%M:(c+1)%M,ins=SQ.FF[t].ins;
 let h=`<table class="ttab"><thead><tr><th>Estado</th><th>Siguiente</th>${[...Array(n).keys()].reverse().map(b=>ins.map(i=>`<th class="out">${i}${b}</th>`).join('')).join('')}</tr></thead><tbody>`;
 for(let c=0;c<1<<n;c++){h+=`<tr><td>${bin(c,n)}</td><td>${c<M?bin(nx(c),n):'—'}</td>${[...Array(n).keys()].reverse().map(b=>ins.map((_,ii)=>{const f=D.F.find(x=>x.ff===b&&x.n===ins[ii]+b);const v=f.tt[c];return `<td class="out">${v===X?'X':v}</td>`}).join('')).join('')}</tr>`}
 out('c4Out',`<p>${n} biestables ${t} (${M} estados${(1<<n)>M?`; los ${(1<<n)-M} códigos que no se usan son indiferencias`:''}).</p><div class="tblwrap" tabindex="0" role="region" aria-label="Tabla de excitación del contador">${h}</tbody></table></div>
 <div class="formula">${D.F.map(x=>x.n.replace(/(\d+)$/,'<sub>$1</sub>')+' = '+x.html).join('<br>')}</div>`)}
['c1t','c1a','c1b','c1q'].forEach(id=>$(id).addEventListener(id==='c1t'||id==='c1q'?'change':'input',c1));['c2m','c2f','c2p'].forEach(id=>$(id).addEventListener('input',c2));
['c3i','c3e','c3m'].forEach(id=>$(id).addEventListener(id==='c3m'?'change':'input',c3));['c4m','c4t','c4d'].forEach(id=>$(id).addEventListener(id==='c4m'?'input':'change',c4));
c1();c2();c3();c4();
window.__calc={c1,c2,c3,c4};
})();
