/* ===== Calculadora del laboratorio de inteligencia artificial en el sector ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace('−','-').replace(',','.');return s===''?null:+s};
const val=id=>num($(id).value),ok=(f,...l)=>l.every(x=>x!=null&&isFinite(x)&&f(x)),pos=(...l)=>ok(x=>x>0,...l),cero=(...l)=>ok(x=>x>=0,...l),ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>'};
function c1(){const a=val('c1a'),b=val('c1b'),p=val('c1p'),q=val('c1q'),u=val('c1u');if(!ok(()=>true,a,b,p,q,u))return ko('c1o');const s=a*p+b*q+u;
 $('c1o').innerHTML=`<p>${nf(a,2)}·(${nf(p,2)}) + ${nf(b,2)}·(${nf(q,2)}) + (${nf(u,2)}) = <b>${nf(s,4)}</b></p><p>Respuesta: <b>${s>=0?'1 (sí)':'0 (no)'}</b> · con función sigmoide: <b>${nf(1/(1+Math.exp(-s)),4)}</b></p>`}
function c2(){const a=val('c2a'),b=val('c2b'),c=val('c2c'),d=val('c2d');if(!cero(a,b,c,d)||a+b<=0||a+c<=0)return ko('c2o');
 $('c2o').innerHTML=`<p>Exactitud: <b>${nf((a+d)/(a+b+c+d)*100,2)} %</b></p><p>Precisión: <b>${nf(a/(a+b)*100,2)} %</b> · sensibilidad: <b>${nf(a/(a+c)*100,2)} %</b></p>`}
function c3(){const P=val('c3p'),t=val('c3t'),s=val('c3s'),f=val('c3f'),x=val('c3x'),y=val('c3y');if(!pos(P)||!ok(q=>q>=0&&q<=100,t,s,f)||!cero(x,y))return ko('c3o');const FP=P*(1-t/100)*f/100,FN=P*t/100*(1-s/100);
 $('c3o').innerHTML=`<p>Buenas rechazadas: <b>${nf(FP,2)}</b> · defectos que se escapan: <b>${nf(FN,2)}</b></p><p>Coste: <b>${nf(FP*x+FN*y,2)} €/día</b></p>`}
function c4(){const C=val('c4c'),n=val('c4n'),v=val('c4v');if(!pos(C,v)||!ok(q=>q>0&&q<1,n))return ko('c4o');
 $('c4o').innerHTML=`<p>T = (${nf(C,2)}/${nf(v,2)})<sup>1/${nf(n,3)}</sup> = <b>${nf(Math.pow(C/v,1/n),3)} min</b></p>`}
function c5(){const i=val('c5i'),a=val('c5a'),m=val('c5m'),y=val('c5y');if(!pos(i,y)||!cero(a,m))return ko('c5o');const q=a-m,r=q*y-i;
 $('c5o').innerHTML=`<p>Recuperación: <b>${q>0?nf(i/q*12,2)+' meses':'nunca'}</b></p><p>Resultado: <b>${nf(r,2)} €</b> · retorno: <b>${nf(r/i*100,2)} %</b></p>`}
function c6(){const l=$('c6l').value.split(';').map(num),t=val('c6t');if(l.length<2||!pos(...l)||!pos(t))return ko('c6o');const m=Math.max(...l),p=l.map(x=>Math.pow(x/m,1/t)),s=p.reduce((a,b)=>a+b,0);
 $('c6o').innerHTML=`<p>Probabilidades: ${p.map(x=>`<b>${nf(x/s*100,2)} %</b>`).join(' · ')}</p>`}
[['c1a','c1b','c1p','c1q','c1u'],['c2a','c2b','c2c','c2d'],['c3p','c3t','c3s','c3f','c3x','c3y'],['c4c','c4n','c4v'],['c5i','c5a','c5m','c5y'],['c6l','c6t']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',[c1,c2,c3,c4,c5,c6][k])));
[c1,c2,c3,c4,c5,c6].forEach(f=>f());
})();
