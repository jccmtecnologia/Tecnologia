/* ===== Calculadora del laboratorio de seguridad digital ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace(',','.');return /^[0-9.]+(e[0-9]+)?$/i.test(s)?parseFloat(s):null};
const ent=s=>{s=String(s).trim();return /^\d+$/.test(s)?+s:null};
const ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>';return null};
const big=x=>x>=1e9?x.toExponential(3).replace('.',','):nf(x,x<10?4:0);
function c1(){const l=ent($('c1l').value),n=ent($('c1n').value);if(!(l>0)||!(n>1))return ko('c1o');const b=l*Math.log2(n);
 $('c1o').innerHTML=`<p>bits = ${l} · log₂ ${n} = ${l} · ${nf(Math.log2(n),4)} = <b>${nf(b,2)} bits</b></p><p>Combinaciones: ${n}<sup>${l}</sup> ≈ <b>${big(n**l)}</b> · nivel: <b>${SEC.nivel(b)}</b></p>`;return b}
function c2(){const b=num($('c2b').value),v=num($('c2v').value);if(b==null||!(v>0))return ko('c2o');const t=SEC.tiempo(b,v);
 $('c2o').innerHTML=`<p>t = 2<sup>${nf(b,2)}</sup> / 2 / ${big(v)} = <b>${big(t)} s</b></p><p>≈ <b>${SEC.duracion(t)}</b> de media</p>`;return t}
function c3(){const n=ent($('c3n').value),k=ent($('c3k').value);if(!(n>0&&n<=12)||k==null||k<1)return ko('c3o');const c=SEC.pin(n);
 $('c3o').innerHTML=`<p>Combinaciones: 10<sup>${n}</sup> = <b>${c.toLocaleString('es-ES')}</b></p><p>Probabilidad de acertar en ${k} intentos: ${k} / ${c.toLocaleString('es-ES')} = <b>${nf(Math.min(100,k/c*100),4)} %</b></p>`;return [c,Math.min(100,k/c*100)]}
function c4(){const t=$('c4t').value,k=parseInt($('c4k').value,10);if(!t||isNaN(k))return ko('c4o');const c=SEC.cesar(t,k);
 $('c4o').innerHTML=`<p>Cifrado: <b class="mono">${c.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</b></p><p class="muted">Alfabeto de 27 letras (con Ñ). Para descifrar se desplaza ${k} hacia atrás.</p>`;return c}
function c5(){const h=SEC.sha256($('c5t').value);$('c5o').innerHTML=`<p class="mono" style="overflow-wrap:anywhere"><b>${h}</b></p><p class="muted">64 cifras hexadecimales = 256 bits, sea cual sea la longitud del texto.</p>`;return h}
function c6(){const d=ent($('c6d').value),k=ent($('c6k').value);if(!(d>0&&d<=10)||k==null||k<1)return ko('c6o');const p=SEC.otp(k,d);
 $('c6o').innerHTML=`<p>Probabilidad = ${k} / 10<sup>${d}</sup> = <b>${nf(Math.min(100,p),6)} %</b></p><p class="muted">El código cambia cada 30 segundos y el servicio bloquea tras pocos fallos.</p>`;return p}
[['c1l','c1n'],['c2b','c2v'],['c3n','c3k'],['c4t','c4k'],['c5t'],['c6d','c6k']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',[c1,c2,c3,c4,c5,c6][k])));
c1();c2();c3();c4();c5();c6();window.__calc={c1,c2,c3,c4,c5,c6};
})();
