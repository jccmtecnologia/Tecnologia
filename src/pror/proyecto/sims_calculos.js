/* ===== Calculadora del laboratorio de proyecto de robótica ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace('−','-').replace(',','.');return s===''?null:+s};
const val=id=>num($(id).value),ok=(f,...l)=>l.every(x=>x!=null&&isFinite(x)&&f(x)),pos=(...l)=>ok(x=>x>0,...l),nng=(...l)=>ok(x=>x>=0,...l),ent=(...l)=>ok(x=>x>0&&Number.isInteger(x),...l),ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>'};
function c1(){const l=['c1a','c1b','c1c','c1d'].map(val);if(!ent(...l))return ko('c1o');const p=l.reduce((a,b)=>a*b,1);$('c1o').innerHTML=`<p>${l.join(' · ')} = <b>${nf(p,0)} mezclas</b></p><p>A una por minuto: <b>${nf(p/60,1)} h</b></p>`}
function c2(){const h=val('c2h'),p=val('c2p'),s=val('c2s'),m=val('c2m');if(!pos(h,s)||!ent(p)||!nng(m))return ko('c2o');const b=h/(p*s),t=b*(1+m/100);$('c2o').innerHTML=`<p>${nf(h,2)}/(${p} · ${nf(s,2)}) = <b>${nf(b,2)}</b> sesiones sin margen</p><p>Con el margen: ${nf(t,2)} → <b>${nf(Math.ceil(t-1e-9),0)} sesiones</b></p><p class="muted">Si nadie tiene que esperar a nadie.</p>`}
function c3(){const m=val('c3m'),i=val('c3i'),p=val('c3p');if(!pos(m)||!nng(i)||!ent(p))return ko('c3o');const t=m*(1+i/100);$('c3o').innerHTML=`<p>${nf(m,2)} · ${nf(1+i/100,3)} = <b>${nf(t,2)} €</b></p><p>Entre ${p}: <b>${nf(t/p,2)} €</b> cada persona</p>`}
function c4(){const p=val('c4p'),n=val('c4n');if(!ok(x=>x>0&&x<=100,p)||!ent(n))return ko('c4o');const f=(p/100)**n*100;$('c4o').innerHTML=`<p>${nf(p/100,4)} elevado a ${n} = <b>${nf(f,1)} %</b></p><p>De cada 100 veces, falla unas <b>${nf(100-f,0)}</b>.</p>`}
function c5(){const n=val('c5n'),v=val('c5v'),t=val('c5t');if(!ent(n)||!pos(v,t))return ko('c5o');const d=n*.018/v*1e6*t/60;$('c5o').innerHTML=`<p>${n} · 0,018/${nf(v,1)} · 1 000 000 · ${nf(t,1)}/60 = <b>${nf(d,0)} ppm</b> más</p><p>Desde 420: <b>${nf(420+d,0)} ppm</b></p>`}
function c6(){const r=val('c6r'),v=val('c6v'),n=val('c6n');if(!pos(r,v)||!ent(n))return ko('c6o');$('c6o').innerHTML=`<p>${nf(r,2)} · ${nf(v,1)} = <b>${nf(r*v,0)} m³/h</b></p><p>Por persona: <b>${nf(r*v/n/3.6,1)} L/s</b></p>`}
[['c1a','c1b','c1c','c1d'],['c2h','c2p','c2s','c2m'],['c3m','c3i','c3p'],['c4p','c4n'],['c5n','c5v','c5t'],['c6r','c6v','c6n']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',[c1,c2,c3,c4,c5,c6][k])));
[c1,c2,c3,c4,c5,c6].forEach(f=>f());
})();
