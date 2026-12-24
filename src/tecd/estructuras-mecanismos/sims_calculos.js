/* ===== Calculadora del laboratorio de estructuras y mecanismos ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace('−','-').replace(',','.');return s===''?null:+s};
const val=id=>num($(id).value),ok=(f,...l)=>l.every(x=>x!=null&&isFinite(x)&&f(x)),pos=(...l)=>ok(x=>x>0,...l),ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>'};
function c1(){const R=val('c1r'),a=val('c1a'),b=val('c1b');if(!pos(R,a,b))return ko('c1o');$('c1o').innerHTML=`<p>F = R · b<sub>R</sub>/b<sub>F</sub> = ${nf(R,2)} · ${nf(a,2)}/${nf(b,2)} = <b>${nf(R*a/b,3)} N</b></p>`}
function c2(){const m=val('c2m'),n=val('c2n'),h=val('c2h');if(!pos(m,h)||!ok(x=>x>=1&&x<=10&&Number.isInteger(x),n))return ko('c2o');$('c2o').innerHTML=`<p>F = m · 9,8/(2n) = <b>${nf(m*ESM.G/(2*n),3)} N</b></p><p>Cuerda: 2 · ${n} · ${nf(h,2)} = <b>${nf(2*n*h,3)} m</b></p>`}
function c3(){const a=val('c3a'),b=val('c3b'),n=val('c3n');if(!pos(a,b,n))return ko('c3o');$('c3o').innerHTML=`<p>i = ${nf(a,2)}/${nf(b,2)} = <b>${nf(a/b,4)}</b></p><p>n₂ = ${nf(n,2)} · i = <b>${nf(n*a/b,3)} rpm</b></p>`}
function c4(){const z=['c4a','c4b','c4c','c4d'].map(val),n=val('c4n');if(!pos(...z,n))return ko('c4o');const i=z[0]*z[2]/(z[1]*z[3]);$('c4o').innerHTML=`<p>i = (${nf(z[0],0)} · ${nf(z[2],0)})/(${nf(z[1],0)} · ${nf(z[3],0)}) = <b>${nf(i,5)}</b></p><p>Salida: <b>${nf(n*i,3)} rpm</b></p>`}
function c5(){const k=$('c5k').value,s=val('c5s'),n=val('c5n');$('c5L').textContent=k==='t'?'Paso (mm)':'Diámetro (mm)';if(!pos(s,n))return ko('c5o');$('c5o').innerHTML=k==='t'?`<p>Avance = paso · vueltas = <b>${nf(s*n,3)} mm</b></p>`:`<p>Avance = π · ${nf(s,2)} · ${nf(n,2)} = <b>${nf(Math.PI*s*n,3)} mm</b></p>`}
function c6(){const b=val('c6b'),h=val('c6h');if(!pos(b,h))return ko('c6o');$('c6o').innerHTML=`<p>tan α = (base/2)/altura = ${nf(b/2,2)}/${nf(h,2)} = <b>${nf(b/2/h,4)}</b></p><p>Vuelca a partir de <b>${nf(Math.atan(b/2/h)/ESM.RAD,2)}°</b></p>`}
const F=[c1,c2,c3,c4,c5,c6];[['c1r','c1a','c1b'],['c2m','c2n','c2h'],['c3a','c3b','c3n'],['c4a','c4b','c4c','c4d','c4n'],['c5k','c5s','c5n'],['c6b','c6h']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',F[k])));
F.forEach(f=>f());
})();
