/* ===== Calculadora del laboratorio de entorno digital personal ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace('−','-').replace(',','.');return s===''?null:+s};
const val=id=>num($(id).value),pos=(...l)=>l.every(x=>x!=null&&isFinite(x)&&x>0),ent=(...l)=>l.every(Number.isInteger),ko=(id,t)=>{$(id).innerHTML=`<p class="edko">${t||'Revisa los valores.'}</p>`};
const SUP='⁰¹²³⁴⁵⁶⁷⁸⁹',gr=x=>{if(x<1e6)return nf(x,x<10?2:0);let e=Math.floor(Math.log10(x)),m=Math.round(x/10**e*100)/100;if(m>=10){m/=10;e++}return nf(m,2)+' · 10'+String(e).split('').map(c=>SUP[c]).join('')};
const tie=s=>s<60?gr(s)+' s':s<3600?nf(s/60,1)+' min':s<86400?nf(s/3600,1)+' h':s<31536000?nf(s/86400,1)+' días':gr(s/31536000)+' años';
function c1(){const n=val('c1n'),m=val('c1m'),g=val('c1g');if(!pos(n,m,g))return ko('c1o');const t=n*m/1000;$('c1o').innerHTML=`<p>${nf(n,0)} · ${nf(m,2)} MB = ${nf(n*m,1)} MB = <b>${nf(t,2)} GB</b></p><p>${t<=g?`Caben. Sobran <b>${nf(g-t,2)} GB</b>`:`No caben. Faltan <b>${nf(t-g,2)} GB</b>`}</p>`}
function c2(){const t=val('c2t'),c=val('c2c');if(!pos(t,c))return ko('c2o');const n=Math.ceil(+(t*1000/c).toFixed(9)),b=t*1000+n*40;$('c2o').innerHTML=`<p>${nf(t*1000,0)}/${nf(c,0)} = ${nf(t*1000/c,2)} → <b>${nf(n,0)}</b> ${n===1?'paquete':'paquetes'}</p><p>Cabeceras = ${nf(n,0)} · 40 = <b>${nf(n*40,0)}</b> bytes</p><p>Aprovechamiento = <b>${nf(t*1e5/b,1)} %</b></p>`}
function c3(){const p=val('c3p'),n=val('c3n'),m=val('c3m');if(!pos(p,n,m)||!ent(n,m))return ko('c3o');$('c3o').innerHTML=`<p>Al mes: ${nf(p,2)} · ${nf(n,0)} = <b>${nf(p*n,2)} €</b></p><p>En total: ${nf(p*n,2)} · ${nf(m,0)} = <b>${nf(p*n*m,2)} €</b></p>`}
function c4(){const l=val('c4l'),s=val('c4s'),v=val('c4v');if(!pos(l,s,v)||!ent(l,s)||l>40||s<2||s>200)return ko('c4o');const N=s**l;$('c4o').innerHTML=`<p>${nf(s,0)} elevado a ${nf(l,0)} = <b>${gr(N)}</b> claves posibles</p><p>Probarlas todas: <b>${tie(N/v)}</b></p>`}
function c5(){const m=val('c5m'),d=val('c5d');if(!pos(m,d)||m>1440||d>7)return ko('c5o',m>1440?'Un día tiene 1440 minutos.':d>7?'Una semana tiene 7 días.':'');const h=m*d*52/60;$('c5o').innerHTML=`<p>A la semana: ${nf(m,0)} · ${nf(d,0)}/60 = <b>${nf(m*d/60,1)} h</b></p><p>Al año (52 semanas): <b>${nf(h,0)} h</b></p><p>Son <b>${nf(h/24,1)} días</b> enteros, de 24 horas</p>`}
function c6(){const g=val('c6g'),v=val('c6v');if(!pos(g,v))return ko('c6o');const s=g*1000/v;$('c6o').innerHTML=`<p>${nf(g,1)} GB = ${nf(g*1000,0)} MB</p><p>${nf(g*1000,0)}/${nf(v,1)} = <b>${nf(s,0)} s</b> = <b>${nf(s/60,1)} min</b></p>`}
const F=[c1,c2,c3,c4,c5,c6];[['c1n','c1m','c1g'],['c2t','c2c'],['c3p','c3n','c3m'],['c4l','c4s','c4v'],['c5m','c5d'],['c6g','c6v']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',F[k])));
F.forEach(f=>f());
})();
