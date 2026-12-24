/* ===== Calculadora del laboratorio de robótica sostenible ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace('−','-').replace(',','.');return s===''?null:+s};
const val=id=>num($(id).value),ok=(f,...l)=>l.every(x=>x!=null&&isFinite(x)&&f(x)),pos=(...l)=>ok(x=>x>0,...l),nng=(...l)=>ok(x=>x>=0,...l),ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>'};
function c1(){const p=val('c1p'),h=val('c1h'),d=val('c1d'),f=val('c1f');if(!pos(p,d)||!ok(x=>x>0&&x<=24,h)||!ok(x=>x<=366,d)||!nng(f))return ko('c1o');const e=p*h*d/1000;$('c1o').innerHTML=`<p>${nf(p,2)} · ${nf(h,2)} · ${nf(d,0)}/1000 = <b>${nf(e,2)} kWh</b></p><p>${nf(e,2)} · ${nf(f,3)} = <b>${nf(e*f,2)} kg</b> de CO₂</p>`}
function c2(){const w=val('c2w'),n=val('c2n'),e=val('c2e');if(!pos(w,n)||!Number.isInteger(n)||!nng(e))return ko('c2o');const k=w*n*8.76;$('c2o').innerHTML=`<p>${nf(w,2)} · ${n} · 8760 h/1000 = <b>${nf(k,2)} kWh</b> al año</p><p>${nf(k,2)} · ${nf(e,3)} = <b>${nf(k*e,2)} €</b> al año</p>`}
function c3(){const t=val('c3t'),u=val('c3u'),a=val('c3a');if(!nng(t,u)||!pos(a))return ko('c3o');$('c3o').innerHTML=`<p>Total: ${nf(t,2)} + ${nf(u,2)} · ${nf(a,1)} = <b>${nf(t+u*a,2)} kg</b></p><p>Por año: <b>${nf(t/a+u,2)} kg</b></p><p class="muted">Si durase el doble: ${nf(t/a/2+u,2)} kg al año.</p>`}
function c4(){const n=val('c4n'),s=val('c4s'),w=val('c4w'),z=val('c4z');if(!pos(n,s,w,z)||!Number.isInteger(n)||n*s>w*z+1e-9)return ko('c4o');$('c4o').innerHTML=`<p>${n} · ${nf(s,2)}/(${nf(w,1)} · ${nf(z,1)}) = <b>${nf(n*s/(w*z)*100,1)} %</b> aprovechado</p><p>Retal: <b>${nf(w*z-n*s,1)} cm²</b> por plancha</p>`}
function c5(){const x=val('c5x'),s=val('c5s');if(!pos(x,s))return ko('c5o');$('c5o').innerHTML=`<p>${nf(x,2)}/${nf(s,3)} = <b>${nf(x/s,1)} días</b></p><p>Son <b>${nf(x/s/365,2)} años</b>.</p>`}
function c6(){const m=val('c6m'),r=val('c6r'),n=val('c6n'),u=val('c6u');if(!pos(m)||!ok(x=>x>=0&&x<=100,r)||!nng(n,u))return ko('c6o');const f=n*(1-r/100)+u*r/100;$('c6o').innerHTML=`<p>Factor de la mezcla: ${nf(n,2)} · ${nf(1-r/100,3)} + ${nf(u,2)} · ${nf(r/100,3)} = <b>${nf(f,2)} kg/kg</b></p><p>${nf(m,2)} · ${nf(f,2)} = <b>${nf(m*f,2)} kg</b> de CO₂</p>`}
[['c1p','c1h','c1d','c1f'],['c2w','c2n','c2e'],['c3t','c3u','c3a'],['c4n','c4s','c4w','c4z'],['c5x','c5s'],['c6m','c6r','c6n','c6u']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',[c1,c2,c3,c4,c5,c6][k])));
[c1,c2,c3,c4,c5,c6].forEach(f=>f());
})();
