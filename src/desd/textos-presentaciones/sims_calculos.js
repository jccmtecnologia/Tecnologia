/* ===== Calculadora del laboratorio de textos y presentaciones ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace('−','-').replace(',','.');return s===''?null:+s};
const val=id=>num($(id).value),ent=(...l)=>l.every(x=>x!=null&&Number.isInteger(x)&&x>0&&x<=100000),ko=(id,t)=>{$(id).innerHTML=`<p class="edko">${t||'Revisa los valores.'}</p>`};
function c1(){const w=val('c1w'),p=val('c1p');if(!ent(w,p))return ko('c1o');const n=Math.ceil(w/p);$('c1o').innerHTML=`<p>${w}/${p} = ${nf(w/p)} → <b>${nf(n,0)}</b> ${n===1?'página':'páginas'}</p><p>En la última quedan <b>${nf(w-(n-1)*p,0)}</b> palabras</p>`}
function c2(){const n=val('c2n'),m=val('c2m');if(!ent(n,m))return ko('c2o');const o=TXP.tiempo({n,m});$('c2o').innerHTML=`<p>A mano: ${n} · ${m} · 10 = <b>${nf(o.a,0)}</b> s</p><p>Con estilos: ${n} · 10 + ${m} · 15 = <b>${nf(o.b,0)}</b> s</p><p>${o.d<0?'Pierdes':'Ahorras'} <b>${nf(Math.abs(o.d)/60,1)}</b> min</p>`}
function c3(){const h=val('c3h'),d=val('c3d');if(!(h>0&&h<=10&&d>0&&d<=50))return ko('c3o');const o=TXP.lectura({p:20,h,d});$('c3o').innerHTML=`<p>Altura de una mayúscula: ${nf(d)} · 100/200 = <b>${nf(d/2,1)}</b> cm</p><p>Mínimo: <b>${nf(o.min,0)}</b> pt</p><p>Cómodo: <b>${nf(o.com,0)}</b> pt</p>`}
function c4(){const w=val('c4w'),v=val('c4v'),s=val('c4s');if(!ent(w,v,s))return ko('c4o');const o=TXP.charla({w,v,s,t:5}),r=Math.round(o.d);$('c4o').innerHTML=`<p>${w}/${v} · 60 + ${s} · 5 = <b>${nf(o.d,0)}</b> s</p><p>Son <b>${nf(Math.floor(r/60),0)}</b> min y <b>${r%60}</b> s</p>`}
const F=[c1,c2,c3,c4];[['c1w','c1p'],['c2n','c2m'],['c3h','c3d'],['c4w','c4v','c4s']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',F[k])));F.forEach(f=>f());
})();
