/* ===== Calculadora del laboratorio de materiales y taller ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace('−','-').replace(',','.');return s===''?null:+s};
const val=id=>num($(id).value),pos=(...l)=>l.every(x=>x!=null&&isFinite(x)&&x>0),ko=(id,t)=>{$(id).innerHTML=`<p class="edko">${t||'Revisa los valores.'}</p>`};
function c1(){const m=val('c1m'),v=val('c1v');if(!pos(m,v))return ko('c1o');$('c1o').innerHTML=`<p>densidad = ${nf(m,3)}/${nf(v,3)} = <b>${nf(m/v,3)} g/cm³</b></p><p>En el agua, ${m/v<1?'flota':m/v>1?'se hunde':'queda entre dos aguas'}.</p>`}
function c2(){const [l,a,e,d,p]=['c2l','c2a','c2e','c2d','c2p'].map(val);if(!pos(l,a,e,d,p))return ko('c2o');const V=l*a*e/10,m=V*d;$('c2o').innerHTML=`<p>Volumen = ${nf(l,2)} · ${nf(a,2)} · ${nf(e/10,3)} cm = <b>${nf(V,2)} cm³</b></p><p>Masa = volumen · densidad = <b>${nf(m,2)} g</b></p><p>Precio = <b>${nf(m/1000*p,2)} €</b></p>`}
function c3(){const [w,h,a,b,n]=['c3w','c3h','c3a','c3b','c3n'].map(val);if(!pos(w,h,a,b,n)||!Number.isInteger(n))return ko('c3o');const x=100*n*a*b/(w*h);if(x>100+1e-9)return ko('c3o','Las piezas ocupan más que el tablero.');$('c3o').innerHTML=`<p>Aprovechado = ${nf(n,0)} · ${nf(a,1)} · ${nf(b,1)}/(${nf(w,1)} · ${nf(h,1)}) = <b>${nf(x,2)} %</b></p><p>Sobra: <b>${nf(100-x,2)} %</b></p>`}
function c4(){const [m,f,u]=['c4m','c4f','c4u'].map(val);if(!pos(m,f,u))return ko('c4o');const T=m/1000*f;$('c4o').innerHTML=`<p>Total = ${nf(m/1000,4)} kg · ${nf(f,2)} = <b>${nf(T*1000,1)} g CO₂e</b></p><p>Por uso: <b>${nf(T*1000/u,1)} g CO₂e</b></p>`}
function c5(){const v=val('c5v'),d=val('c5d');if(!pos(v,d))return ko('c5o');$('c5o').innerHTML=`<p>n = 1000 · ${nf(v,2)}/(π · ${nf(d,2)}) = <b>${nf(1000*v/(Math.PI*d),0)} rpm</b></p>`}
function c6(){const [v,d,q]=['c6v','c6d','c6q'].map(val);if(!pos(v,d,q))return ko('c6o');$('c6o').innerHTML=`<p>Masa = ${nf(v,2)} · ${nf(d,2)} = <b>${nf(v*d,2)} g</b></p><p>Tiempo = ${nf(v*1000,0)}/${nf(q,2)} s = <b>${nf(v*1000/q/60,2)} min</b></p>`}
const F=[c1,c2,c3,c4,c5,c6];[['c1m','c1v'],['c2l','c2a','c2e','c2d','c2p'],['c3w','c3h','c3a','c3b','c3n'],['c4m','c4f','c4u'],['c5v','c5d'],['c6v','c6d','c6q']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',F[k])));
F.forEach(f=>f());
})();
