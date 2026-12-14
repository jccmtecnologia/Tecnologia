/* ===== Calculadora técnica de sistemas de control ===== */
(function(){
const {R,P}=CTRL;
const err=e=>`<p class="edko">No se entiende la expresión: ${e.message}.</p>`;
const ivTxt=(iv,v='K')=>!iv.length?`ningún valor de ${v}`:iv.map(([a,b])=>isFinite(a)&&isFinite(b)?`${CTRL.nf(a)} &lt; ${v} &lt; ${CTRL.nf(b)}`:isFinite(a)?`${v} &gt; ${CTRL.nf(a)}`:isFinite(b)?`${v} &lt; ${CTRL.nf(b)}`:`cualquier ${v}`).join(' o ');
function stabText(poly){const c=P.num(poly);if(!c)return '';if(c.length<2)return '';const st=CTRL.stable(c);
 return `<p><b>Polos:</b> ${st.r.map(cplx).join(' ; ')}</p><p>${st.ok?'<span class="edok">✔ Estable: todos los polos tienen la parte real negativa.</span>':st.marg?'<span class="edko">⚠️ Límite de estabilidad: polos sobre el eje imaginario.</span>':'<span class="edko">✘ Inestable: hay polos con la parte real positiva.</span>'}</p>`}
function kText(poly){const v=P.vars(poly);v.delete('s');if(!(v.size===1&&v.has('K')))return '';return `<p><b>Rango de K estable:</b> ${ivTxt(CTRL.kRange(poly))}</p>`}
function c1(){let G,Hh;const sg=+($('c1S').querySelector('.active')||{dataset:{v:-1}}).dataset.v;
 try{G=CTRL.parse($('c1G').value);Hh=CTRL.parse($('c1H').value)}catch(e){$('c1Out').innerHTML=err(e);return}
 const M=R.fb(G,Hh,sg);
 $('c1Out').innerHTML=`<div class="formula">M(s) = G/(1 ${sg<0?'+':'−'} G·H)</div><p>G·H = ${R.fmt(R.simp(R.mul(G,Hh)))}</p><p>M(s) = ${R.fmt(M)}</p><p><b>Ecuación característica:</b> ${P.fmt(M.d)} = 0</p>${stabText(M.d)}${kText(M.d)}`}
function c2(){let r;try{r=CTRL.parse($('c2P').value)}catch(e){$('c2Out').innerHTML=err(e);return}
 const p=r.n,c=P.num(p);if(!c){$('c2Out').innerHTML=kText(p)||'<p class="muted">Escribe un polinomio en s con números (o con K para el rango).</p>';return}
 const n=c.length-1,coef=c.slice().reverse();let h=`<p>Grado ${n}: ${P.fmt(p)} = 0</p>`;
 if(n===2)h+=`<p>Segundo grado: estable si los tres coeficientes tienen el mismo signo (${coef.map(x=>CTRL.nf(x)).join(', ')}).</p><p>s = [−b ± √(b² − 4ac)]/2a con discriminante ${CTRL.nf(coef[1]**2-4*coef[0]*coef[2])}.</p>`;
 if(n===3)h+=`<p>Tercer grado: estable si todos los coeficientes son positivos y a₂·a₁ &gt; a₃·a₀: ${CTRL.nf(coef[1])}·${CTRL.nf(coef[2])} = ${CTRL.nf(coef[1]*coef[2])} ${coef[1]*coef[2]>coef[0]*coef[3]?'&gt;':'≤'} ${CTRL.nf(coef[0]*coef[3])}.</p>`;
 $('c2Out').innerHTML=h+stabText(p)}
function c3(){let r;try{r=CTRL.parse($('c3P').value)}catch(e){$('c3Out').innerHTML=err(e);return}
 const p=r.n,c=P.coef(p,'s'),n=c.length-1,v=P.vars(p);v.delete('s');if(!v.has('K')){$('c3Out').innerHTML='<p class="muted">La ecuación tiene que depender de K.</p>';return}
 let h=`<p>${P.fmt(p)} = 0 · grado ${n} en s.</p>`;const cs=c.slice().reverse();
 if(n<=2)h+=`<p>Grado ${n}: todos los coeficientes deben tener el mismo signo:</p><ul>${cs.map(q=>`<li>${P.fmt(q)} &gt; 0</li>`).join('')}</ul>`;
 else if(n===3)h+=`<p>Tercer grado (Routh): coeficientes positivos y a₂·a₁ &gt; a₃·a₀:</p><ul>${cs.map(q=>`<li>${P.fmt(q)} &gt; 0</li>`).join('')}<li>(${P.fmt(cs[1])})·(${P.fmt(cs[2])}) &gt; (${P.fmt(cs[0])})·(${P.fmt(cs[3])})</li></ul>`;
 $('c3Out').innerHTML=h+`<p><b>Resultado:</b> estable para ${ivTxt(CTRL.kRange(p))}.</p>`}
function c4(){let G;try{G=CTRL.parse($('c4G').value)}catch(e){$('c4Out').innerHTML=err(e);return}
 const n=P.num(G.n),d=P.num(G.d);if(!n||!d){$('c4Out').innerHTML='<p class="muted">Usa una G(s) con números.</p>';return}
 let tipo=0;while(tipo<d.length&&Math.abs(d[tipo])<1e-12)tipo++;const M=R.fb(G,R.c(1)),st=CTRL.stable(P.num(M.d));
 let h=`<p>M(s) = G/(1 + G) = ${R.fmt(M)}</p>${stabText(M.d)}`;
 if(!st.ok){$('c4Out').innerHTML=h+'<p class="edko">El lazo cerrado no es estable: no hay régimen permanente.</p>';return}
 if(tipo===0){const Kp=n[0]/d[0],e=1/(1+Kp);h+=`<p>Tipo 0 (sin polos en s = 0). Constante de posición: Kp = lím G(s) (s → 0) = ${CTRL.nf(n[0])}/${CTRL.nf(d[0])} = ${CTRL.nf(Kp)}</p><div class="formula">e<sub>ss</sub> = 1/(1 + Kp) = ${CTRL.nf(e,4)} · y<sub>ss</sub> = 1 − e<sub>ss</sub> = ${CTRL.nf(1-e,4)}</div><p class="muted">Ante un escalón unitario. En porcentaje, el error es del ${CTRL.nf(e*100,2)} %.</p>`}
 else h+=`<p>Tipo ${tipo}: G(s) tiene ${tipo===1?'un integrador':tipo+' integradores'} (polo en s = 0). Kp → ∞ ⇒ <b>e<sub>ss</sub> = 0</b> ante un escalón: la salida llega exactamente a la referencia.</p>`;
 $('c4Out').innerHTML=h}
[['c1G',c1],['c1H',c1],['c2P',c2],['c3P',c3],['c4G',c4]].forEach(([id,f])=>$(id).addEventListener('input',f));
$('c1S').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('c1S').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));c1()});
c1();c2();c3();c4();
window.__calc={c1,c2,c3,c4};
})();
