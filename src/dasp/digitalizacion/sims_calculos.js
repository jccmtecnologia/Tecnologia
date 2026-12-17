/* ===== Calculadora del laboratorio de digitalización e IT/OT ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace(',','.');return s===''?null:+s};
const val=id=>num($(id).value),fin=x=>x!=null&&isFinite(x),ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>'};
function c1(){const inv=val('c1i'),ah=val('c1a'),cu=val('c1c'),Y=val('c1y');if(!(inv>0&&Y>0&&ah>=0&&cu>=0))return ko('c1o');const r=DIG.retorno({inv,ah,cu,Y});
 $('c1o').innerHTML=`<p>Ahorro neto = ${nf(ah,2)} − ${nf(cu,2)} = <b>${nf(r.a,2)} €/año</b></p><p>${r.pay===null?'La inversión no se recupera.':`Recuperación = ${nf(inv,2)}/${nf(r.a,2)} = <b>${nf(r.pay,3)} años</b>`}</p><p>Resultado = ${nf(r.a,2)}·${nf(Y,2)} − ${nf(inv,2)} = <b>${nf(r.neto,2)} €</b> · ROI = <b>${nf(r.roi*100,2)} %</b></p>`}
function c2(){const b=val('c2b'),r=val('c2r'),H=val('c2h');if(!(b>0&&r>=0&&H>0))return ko('c2o');const A=DIG.disp(b,r);
 $('c2o').innerHTML=`<p>A = ${nf(b,2)}/(${nf(b,2)} + ${nf(r,2)}) = <b>${nf(A*100,4)} %</b></p><p>Parada = ${nf(H,0)}·(1 − A) = <b>${nf(H*(1-A),3)} h/año</b> · duplicado: <b>${nf(DIG.duplica(A)*100,5)} %</b></p>`}
function c3(){const l=$('c3l').value.split(';').map(num);if(!l.length||l.some(x=>!fin(x)||x<=0||x>100))return ko('c3o');const A=l.map(x=>x/100),s=DIG.serie(A),k=A.indexOf(Math.min(...A)),d=DIG.serie(A.map((a,i)=>i===k?DIG.duplica(a):a));
 $('c3o').innerHTML=`<p>En serie: <b>${nf(s*100,4)} %</b></p><p>Duplicando el peor (${nf(l[k],3)} %): <b>${nf(d*100,4)} %</b></p>`}
function c4(){const v=val('c4v'),B=val('c4b'),T=val('c4t');if(![v,B,T].every(x=>x>0))return ko('c4o');const r=DIG.datos({v,B,T});
 $('c4o').innerHTML=`<p>Caudal = ${nf(v,0)}·${nf(B,0)}·8/${nf(T,3)} = <b>${nf(r.q,2)} bit/s</b></p><p>En un año (31 536 000 s) = <b>${nf(r.gb,3)} GB</b></p>`}
function c5(){const t=val('c5v'),LT=val('c5l'),D=val('c5d'),h=val('c5h');if(!(t>0&&LT>=t&&D>0&&h>0&&h<=24))return ko('c5o');const r=DIG.littlef({val:t,LT,D,h});
 $('c5o').innerHTML=`<p>Eficiencia = ${nf(t,2)}/${nf(LT,2)} = <b>${nf(r.ef*100,2)} %</b></p><p>Plazo = <b>${nf(r.dias,3)} jornadas</b> · pedidos en curso = <b>${nf(r.wip,2)}</b></p>`}
function c6(){const n=val('c6n'),p=val('c6p'),N=val('c6d');if(!(n>=1&&Number.isInteger(n)&&p>=0&&p<=100&&N>0))return ko('c6o');const r=DIG.errores({n,p:p/100,N});
 $('c6o').innerHTML=`<p>P = 1 − (1 − ${nf(p/100,4)})<sup>${nf(n,0)}</sup> = <b>${nf(r.P*100,3)} %</b></p><p>De ${nf(N,0)} documentos, <b>${nf(r.N,2)}</b> tendrán algún error</p>`}
[['c1i','c1a','c1c','c1y'],['c2b','c2r','c2h'],['c3l'],['c4v','c4b','c4t'],['c5v','c5l','c5d','c5h'],['c6n','c6p','c6d']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',[c1,c2,c3,c4,c5,c6][k])));
[c1,c2,c3,c4,c5,c6].forEach(f=>f());
})();
