/* ===== Calculadora del laboratorio de datos y su protección ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace(',','.');return s===''?null:+s};
const val=id=>num($(id).value),ok=(f,...l)=>l.every(x=>x!=null&&isFinite(x)&&f(x)),pos=(...l)=>ok(x=>x>0,...l),cero=(...l)=>ok(x=>x>=0,...l),ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>'};
function c1(){const n=val('c1n'),b=val('c1b'),f=val('c1f');if(!pos(n,b,f))return ko('c1o');const q=n*b*f;
 $('c1o').innerHTML=`<p>${nf(n,0)}·${nf(b,0)}·${nf(f,2)} = <b>${nf(q,2)} B/s</b></p><p>Al día: <b>${nf(q*86400/1e9,4)} GB</b> · al año: <b>${nf(q*31536000/1e12,4)} TB</b></p>`}
function c2(){const T=val('c2t'),v=val('c2v'),h=val('c2h');if(!pos(T,v,h))return ko('c2o');const t=T*1e6/v/3600;
 $('c2o').innerHTML=`<p>Un equipo: ${nf(T,2)}·10⁶/${nf(v,0)} s = <b>${nf(t,3)} h</b></p><p>Para ${nf(h,2)} h: <b>${nf(Math.ceil(t/h-1e-9),0)} equipos</b></p>`}
function c3(){const x=$('c3x').value.split(';').map(num),y=$('c3y').value.split(';').map(num);if(x.length<3||x.length!==y.length||!ok(()=>true,...x,...y)||new Set(x).size<2||new Set(y).size<2)return ko('c3o');const r=DAT.recta(x.map((p,i)=>({p,k:y[i]})));
 $('c3o').innerHTML=`<p>y = a + b·x · b = <b>${nf(r.m,4)}</b> · a = <b>${nf(r.o,4)}</b></p><p>R² = <b>${nf(r.r2,4)}</b></p>`}
function c4(){const G=val('c4g'),r=val('c4r'),Y=val('c4y');if(!pos(G)||!cero(r,Y))return ko('c4o');const f=G*(1+r/100)**Y;
 $('c4o').innerHTML=`<p>${nf(G,2)}·${nf(1+r/100,4)}<sup>${nf(Y,2)}</sup> = <b>${nf(f,2)} GB</b></p><p>Se multiplica por <b>${nf(f/G,3)}</b></p>`}
function c5(){const G=val('c5g'),c=val('c5c'),n=val('c5n'),v=val('c5v');if(!pos(G,v)||!cero(c,n))return ko('c5o');const e=G*(1+c/100*n);
 $('c5o').innerHTML=`<p>Completa + ${nf(n,0)} incrementales = <b>${nf(e,2)} GB</b></p><p>Recuperar a ${nf(v,0)} Mbit/s = <b>${nf(e*8000/v/3600,3)} h</b></p>`}
function c6(){const p=val('c6p'),f=val('c6f'),r=val('c6r'),c=val('c6c');if(!pos(p,f)||!ok(x=>x>=0&&x<=100,r)||!cero(c))return ko('c6o');const a=p*f,b=a*(1-r/100);
 $('c6o').innerHTML=`<p>Antes: ${nf(p,0)}·${nf(f,3)} = <b>${nf(a,2)} €/año</b> · después: <b>${nf(b,2)} €/año</b></p><p>Ahorro = ${nf(a-b,2)} − ${nf(c,2)} = <b>${nf(a-b-c,2)} €/año</b></p>`}
[['c1n','c1b','c1f'],['c2t','c2v','c2h'],['c3x','c3y'],['c4g','c4r','c4y'],['c5g','c5c','c5n','c5v'],['c6p','c6f','c6r','c6c']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',[c1,c2,c3,c4,c5,c6][k])));
[c1,c2,c3,c4,c5,c6].forEach(f=>f());
})();
