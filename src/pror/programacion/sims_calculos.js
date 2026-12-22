/* ===== Calculadora del laboratorio de programación de robots ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace('−','-').replace(',','.');return s===''?null:+s};
const val=id=>num($(id).value),ok=(f,...l)=>l.every(x=>x!=null&&isFinite(x)&&f(x)),ent=(...l)=>ok(Number.isInteger,...l),ko=(id,t)=>{$(id).innerHTML=`<p class="edko">${t||'Revisa los valores.'}</p>`};
const n0=x=>nf(x,0).replace('-','−');
function c1(){const [x,a,b,c,d]=['c1x','c1a','c1b','c1c','c1d'].map(val);if(!ent(x,a,b,c,d)||a===b)return ko('c1o');const r=(x-a)*(d-c)/(b-a)+c,m=PRR.mapa(x,a,b,c,d);
 $('c1o').innerHTML=`<p>(${n0(x)} − ${n0(a)}) · (${n0(d)} − ${n0(c)})/(${n0(b)} − ${n0(a)}) + ${n0(c)} = ${nf(r,3)}</p><p>map( ) corta los decimales: <b>${n0(m)}</b></p>${x<Math.min(a,b)||x>Math.max(a,b)?'<p class="edko">El valor está fuera de la entrada: map( ) no lo limita. Usa constrain( ).</p>':''}`}
function c2(){const n=val('c2n'),s=$('c2s').value==='1';if(!ent(n)||n<1||n>32)return ko('c2o');const [a,b]=PRR.rango(n,s);
 $('c2o').innerHTML=`<p>2<sup>${n}</sup> = <b>${n0(2**n)}</b> valores distintos</p><p>De <b>${n0(a)}</b> a <b>${n0(b)}</b></p>`}
function c3(){const a=val('c3a'),b=val('c3b');if(!ok(x=>x>=0,a,b)||a+b<=0)return ko('c3o');const T=a+b;
 $('c3o').innerHTML=`<p>Periodo: ${nf(a,2)} + ${nf(b,2)} = <b>${nf(T,2)} ms</b></p><p>Frecuencia: 1000/${nf(T,2)} = <b>${nf(1000/T,3)} Hz</b></p><p>Encendido el <b>${nf(a/T*100,2)} %</b> del tiempo</p>`}
function c4(){const a=val('c4a'),b=val('c4b');if(!ent(a,b))return ko('c4o');if(b===0)return ko('c4o','No se puede dividir entre cero.');const q=PRR.entero(a/b)+0;
 $('c4o').innerHTML=`<p>${n0(a)} / ${n0(b)} = <b>${n0(q)}</b></p><p>${n0(a)} % ${n0(b)} = <b>${n0(a-q*b+0)}</b></p><p class="muted">Con decimales sería ${nf(a/b,4)}.</p>`}
function c5(){const l=val('c5l'),b=val('c5b');if(!ent(l,b)||l<1||b<1)return ko('c5o');const t=l*10/b*1000;
 $('c5o').innerHTML=`<p>${n0(l)} · 10 bits/${n0(b)} = <b>${nf(t,3)} ms</b></p><p>Caben como mucho <b>${nf(1000/t,2)}</b> mensajes por segundo</p>`}
function c6(){const i=val('c6i'),f=val('c6f'),p=val('c6p'),o=$('c6c').value;if(!ent(i,f,p)||Math.abs(i)>1e5||Math.abs(f)>1e5)return ko('c6o');const r=PRR.vueltas(i,o,f,p);
 $('c6o').innerHTML=`<p class="muted"><code>for (int i = ${i}; i ${esc(o)} ${f}; i += ${p})</code></p>`+(r.n===Infinity?'<p class="edko">No termina: i nunca llega a incumplir la condición.</p>':`<p>Vueltas: <b>${n0(r.n)}</b></p>`+(r.n?`<p>En la última, i vale <b>${n0(r.u)}</b>; al salir, ${n0(r.s)}</p>`:'<p>La condición ya es falsa al empezar.</p>'))}
[['c1x','c1a','c1b','c1c','c1d'],['c2n','c2s'],['c3a','c3b'],['c4a','c4b'],['c5l','c5b'],['c6i','c6c','c6f','c6p']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',[c1,c2,c3,c4,c5,c6][k])));
[c1,c2,c3,c4,c5,c6].forEach(f=>f());
})();
