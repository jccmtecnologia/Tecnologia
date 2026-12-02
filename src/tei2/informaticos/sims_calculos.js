/* ===== Calculadora del laboratorio de sistemas informáticos emergentes ===== */
(function(){
const nf=KIT.nf,num=s=>parseFloat(String(s).replace(/\s/g,'').replace(',','.'));
const sup=n=>{if(!isFinite(n))return '∞';if(n<1e6)return nf(n,0);const e=Math.floor(Math.log10(n)),m=n/10**e;return nf(m,3)+'·10<sup>'+e+'</sup>'};
function c1(){const N=+$('c1N').value,L=rv('c1L'),v=+$('c1V').value,comb=N**L,bits=L*Math.log2(N),t=comb/v;$('c1LV').textContent=L;
 $('c1o').innerHTML=`<p>Combinaciones = N<sup>L</sup> = ${N}<sup>${L}</sup> = <b>${sup(comb)}</b></p><p>Entropía = L·log₂ N = ${L}·${nf(Math.log2(N),3)} = <b>${nf(bits,2)} bits</b></p><p>Tiempo máximo = ${sup(comb)} / ${sup(v)} = ${sup(t)} s ≈ <b>${EM.human(t)}</b> (de media, la mitad)</p>`;return {comb,bits,t}}
function c2(){const v=num($('c2v').value),f=+$('c2u').value,s=rv('c2s'),B=v*f;$('c2sV').textContent=s;
 if(!isFinite(B)||B<0){$('c2o').innerHTML='<p class="edko">Escribe una cantidad.</p>';return null}
 const t=B*8/(s*1e6);
 $('c2o').innerHTML=`<p>${nf(v,3)} ${$('c2u').selectedOptions[0].text} = <b>${sup(B)} B</b> = ${sup(B*8)} bits</p><p>En el SI (potencias de 1000): <b>${EM.bytesTo(B,false)}</b> · en binario (potencias de 1024): <b>${EM.bytesTo(B,true)}</b></p>
 <p>Descarga a ${s} Mb/s: t = bits / velocidad = ${sup(B*8)} / ${sup(s*1e6)} = <b>${nf(t,t<10?2:0)} s</b>${t>=60?' ≈ '+EM.human(t):''}</p><p class="muted">Ojo: las conexiones se miden en megabits por segundo (Mb/s) y los archivos en megabytes (MB): 1 B = 8 bits.</p>`;return {B,t}}
function c3(){const n=rv('c3n'),f=rv('c3f'),b=rv('c3b'),d=rv('c3d'),B=n*f*24*d*b;['c3n','c3f','c3b','c3d'].forEach(id=>$(id+'V').textContent=nf(rv(id),0));
 $('c3o').innerHTML=`<p>Lecturas = ${nf(n,0)} × ${nf(f,0)} × 24 × ${nf(d,0)} = <b>${sup(n*f*24*d)}</b></p><p>Volumen = lecturas × ${b} B = <b>${EM.bytesTo(B,false)}</b></p><p>Velocidad: ${nf(n*f/3600,2)} lecturas por segundo</p>`;return {B}}
function c4(){const k=rv('c4k'),t=$('c4t').value,m=$('c4m').value,o=EM.caesar(t,m==='c'?k:-k);$('c4kV').textContent=k;
 const ex=[...EM.norm(t)].filter(c=>EM.AB.includes(c)).slice(0,1)[0];
 $('c4o').innerHTML=`<p class="mono"><b>${KIT.esc(o)}</b></p>${ex?`<p class="muted">Ejemplo: ${ex} es la posición ${EM.AB.indexOf(ex)} del alfabeto de 27 letras (A = 0, Ñ = 14); ${m==='c'?'+':'−'}${k} ⇒ ${(EM.AB.indexOf(ex)+(m==='c'?k:-k)+270)%27} = ${EM.caesar(ex,m==='c'?k:-k)} (módulo 27)</p>`:''}`;return o}
function c5(){const p=num($('c5p').value),q=num($('c5q').value),e=num($('c5e').value),m=num($('c5m').value),r=EM.rsa(p,q,e);
 if(r.err){$('c5o').innerHTML=`<p class="edko">${r.err}</p>`;return null}if(!(m>=0&&m<r.n&&m%1===0)){$('c5o').innerHTML=`<p class="edko">m tiene que ser un entero entre 0 y ${r.n-1}.</p>`;return null}
 const c=r.enc(m);$('c5o').innerHTML=`<p>n = ${p}·${q} = <b>${r.n}</b> · φ = ${p-1}·${q-1} = <b>${r.phi}</b></p><p>d: e·d ≡ 1 (mod ${r.phi}) ⇒ <b>d = ${r.d}</b> (${e}·${r.d} = ${e*r.d})</p><p>c = ${m}<sup>${e}</sup> mod ${r.n} = <b>${c}</b> · descifrado: ${c}<sup>${r.d}</sup> mod ${r.n} = ${r.dec(c)}</p>`;return {...r,c}}
function c6(){const N=rv('c6N'),W=Math.min(rv('c6W'),N),R=Math.min(rv('c6R'),N),p=rv('c6p')/100;$('c6NV').textContent=N;$('c6WV').textContent=W;$('c6RV').textContent=R;$('c6pV').textContent=nf(p*100,1);
 const atl=k=>{let s=0;const C=(n,r)=>{let c=1;for(let i=0;i<r;i++)c=c*(n-i)/(i+1);return c};for(let i=k;i<=N;i++)s+=C(N,i)*p**i*(1-p)**(N-i);return s};
 const pW=atl(W),pR=atl(R),any=1-(1-p)**N;
 $('c6o').innerHTML=`<p>W + R = ${W+R} ${W+R>N?'&gt;':'≤'} ${N} ⇒ ${W+R>N?'<span class="edok">lecturas consistentes</span>':'<span class="edko">se pueden leer datos viejos</span>'}</p><p>Tolera <b>${N-W}</b> caídas al escribir y <b>${N-R}</b> al leer.</p>
 <p>Probabilidad de poder escribir (≥ ${W} réplicas activas): <b>${nf(pW*100,4)} %</b> · de poder leer: <b>${nf(pR*100,4)} %</b></p><p>Probabilidad de que quede al menos una copia: 1 − (1 − p)<sup>N</sup> = <b>${nf(any*100,6)} %</b></p>`;return {pW,pR,any,ok:W+R>N}}
['c1L'].forEach(id=>$(id).addEventListener('input',c1));['c1N','c1V'].forEach(id=>$(id).addEventListener('change',c1));
$('c2v').addEventListener('input',c2);$('c2s').addEventListener('input',c2);$('c2u').addEventListener('change',c2);
['c3n','c3f','c3b','c3d'].forEach(id=>$(id).addEventListener('input',c3));
['c4t','c4k'].forEach(id=>$(id).addEventListener('input',c4));$('c4m').addEventListener('change',c4);
['c5p','c5q','c5e','c5m'].forEach(id=>$(id).addEventListener('input',c5));
['c6N','c6W','c6R','c6p'].forEach(id=>$(id).addEventListener('input',c6));
c1();c2();c3();c4();c5();c6();
window.__calc={c1,c2,c3,c4,c5,c6};
})();
