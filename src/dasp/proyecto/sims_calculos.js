/* ===== Calculadora del laboratorio de transformación digital ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace('−','-').replace(',','.');return s===''?null:+s};
const val=id=>num($(id).value),ok=(f,...l)=>l.every(x=>x!=null&&isFinite(x)&&f(x)),pos=(...l)=>ok(x=>x>0,...l),cero=(...l)=>ok(x=>x>=0,...l),ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>'};
function c1(){const w=$('c1w').value.split(';').map(num),i=$('c1i').value.split(';').map(num),n=val('c1n'),m=val('c1m');if(w.length!==i.length||!cero(...w)||!ok(x=>x>=0&&x<=3,...i)||!ok(x=>x>=0&&x<=4,n,m))return ko('c1o');const s=w.reduce((a,b)=>a+b,0);if(!s)return ko('c1o');const im=w.reduce((a,x,j)=>a+x*i[j],0)/(3*s),d=Math.max(0,m-n);
 $('c1o').innerHTML=`<p>Importancia: <b>${nf(im*100,2)} %</b> · distancia: <b>${nf(d,0)}</b></p><p>Prioridad: ${nf(im*100,2)}·${nf(d,0)}/4 = <b>${nf(im*d/4*100,2)}</b></p>`}
function c2(){const d=val('c2d'),m=val('c2m'),h=val('c2h');if(!pos(d,m)||!cero(h))return ko('c2o');
 $('c2o').innerHTML=`<p>${nf(d,0)}·${nf(m,2)}/60 = <b>${nf(d*m/60,2)} h/mes</b></p><p>Al año: <b>${nf(d*m/60*h*12,2)} €</b></p>`}
function c3(){const n=val('c3n'),c=val('c3c'),a=val('c3a'),f=val('c3f'),p=val('c3p');if(!cero(n,a)||!pos(c)||!cero(f,p))return ko('c3o');const x=n*c,y=f+a*p;
 $('c3o').innerHTML=`<p>Una a una: <b>${nf(x,2)} €</b> · plataforma: <b>${nf(y,2)} €</b></p><p>Más barata: <b>${x<y?'una a una':x>y?'plataforma':'empate'}</b></p>`}
function c4(){const o=val('c4o1'),m=val('c4m'),p=val('c4p');if(!pos(o,m,p)||!(o<=m&&m<=p))return ko('c4o');const r=PTD.pert(o,m,p);
 $('c4o').innerHTML=`<p>(${nf(o,2)} + 4·${nf(m,2)} + ${nf(p,2)})/6 = <b>${nf(r.e,3)} semanas</b></p><p>Desviación: <b>${nf(r.s,3)} semanas</b></p>`}
function c5(){const p=val('c5p'),i=val('c5i'),a=val('c5a'),b=val('c5b');if(!ok(x=>x>=1&&x<=5&&Number.isInteger(x),p,i)||!ok(x=>x>=0&&Number.isInteger(x),a,b))return ko('c5o');const q=Math.max(1,p-a),r=Math.max(1,i-b);
 $('c5o').innerHTML=`<p>Antes: ${p}·${i} = <b>${p*i}</b> · después: ${q}·${r} = <b>${q*r}</b></p><p>Reducción: <b>${nf((1-q*r/(p*i))*100,2)} %</b></p>`}
function c6(){const I=val('c6i'),a=val('c6a'),u=val('c6u'),m=val('c6m'),Y=val('c6y');if(!pos(I,Y)||!cero(a,u,m))return ko('c6o');const q=a*u/100-I*m/100;
 $('c6o').innerHTML=`<p>Ahorro neto: <b>${nf(q,2)} €/año</b></p><p>Recuperación: <b>${q>0?nf(I/q*12,2)+' meses':'nunca'}</b> · resultado en ${nf(Y,1)} años: <b>${nf(q*Y-I,2)} €</b></p>`}
[['c1w','c1i','c1n','c1m'],['c2d','c2m','c2h'],['c3n','c3c','c3a','c3f','c3p'],['c4o1','c4m','c4p'],['c5p','c5i','c5a','c5b'],['c6i','c6a','c6u','c6m','c6y']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',[c1,c2,c3,c4,c5,c6][k])));
[c1,c2,c3,c4,c5,c6].forEach(f=>f());
})();
