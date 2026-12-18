/* ===== Calculadora del laboratorio de tecnologías habilitadoras ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace(',','.');return s===''?null:+s};
const val=id=>num($(id).value),pos=(...l)=>l.every(x=>x!=null&&isFinite(x)&&x>0),cero=(...l)=>l.every(x=>x!=null&&isFinite(x)&&x>=0),ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>'};
function c1(){const Q=val('c1q'),I0=val('c1r'),I1=val('c1i'),t=val('c1t'),T=val('c1p');if(!pos(Q,I1,t,T)||!cero(I0)||t>T)return ko('c1o');const r=THD.autonomia({Q,I0,I1,t,T});
 $('c1o').innerHTML=`<p>I<sub>media</sub> = (${nf(I1,2)}·${nf(t,3)} + ${nf(I0/1000,4)}·${nf(T-t,3)})/${nf(T,2)} = <b>${nf(r.im,5)} mA</b></p><p>Autonomía = ${nf(Q,0)}/${nf(r.im,5)} = <b>${nf(r.h,1)} h</b> = <b>${nf(r.d,2)} días</b></p>`}
function c2(){const D=val('c2d'),v=val('c2v'),n=val('c2n');if(!pos(D,v,n))return ko('c2o');const r=THD.aire({D,v,n});
 $('c2o').innerHTML=`<p>Por mensaje = ${nf(D,0)}·8/${nf(v,0)} = <b>${nf(r.t*1000,3)} ms</b></p><p>Al día = <b>${nf(r.dia,3)} s</b> · ocupación del canal = <b>${nf(r.c,4)} %</b></p>`}
function c3(){const U=val('c3u'),a=val('c3a'),c=val('c3c');if(!pos(U,a)||!cero(c))return ko('c3o');
 $('c3o').innerHTML=a<=c?'<p>La aditiva es más barata con cualquier lote.</p>':`<p>n = ${nf(U,2)}/(${nf(a,2)} − ${nf(c,2)}) = <b>${nf(U/(a-c),2)} piezas</b></p><p>Coste total en ese punto = <b>${nf(a*U/(a-c),2)} €</b></p>`}
function c4(){const V=val('c4v'),d=val('c4d'),q=val('c4q'),p=val('c4p');if(!pos(V,d,q,p))return ko('c4o');
 $('c4o').innerHTML=`<p>Masa = ${nf(V,2)}·${nf(d,2)} = <b>${nf(V*d,2)} g</b> · material = <b>${nf(V*d/1000*p,3)} €</b></p><p>Tiempo = ${nf(V,2)}/${nf(q,2)} = <b>${nf(V/q,3)} h</b></p>`}
function c5(){const P=val('c5p'),f=val('c5f'),h=val('c5h');if(!pos(P,f,h)||f>100)return ko('c5o');const x=P*Math.pow(f/100,3);
 $('c5o').innerHTML=`<p>P = ${nf(P,2)}·${nf(f/100,4)}³ = <b>${nf(x,4)} kW</b></p><p>Energía = <b>${nf(x*h,2)} kWh</b> · baja un <b>${nf(100-x/P*100,2)} %</b></p>`}
function c6(){const vh=val('c6h'),vr=val('c6v'),Tr=val('c6r'),Ts=val('c6s'),C=val('c6c');if(!pos(vh)||!cero(vr,Tr,Ts,C))return ko('c6o');const r=THD.separa({vh,vr,Tr,Ts,C,d:0});
 $('c6o').innerHTML=`<p>S = ${nf(vh,0)}·${nf(Tr+Ts,3)} + ${nf(vr,0)}·${nf(Tr,3)} + ${nf(vr,0)}·${nf(Ts,3)}/2 + ${nf(C,0)}</p><p>S = <b>${nf(r.S,2)} mm</b></p>`}
[['c1q','c1r','c1i','c1t','c1p'],['c2d','c2v','c2n'],['c3u','c3a','c3c'],['c4v','c4d','c4q','c4p'],['c5p','c5f','c5h'],['c6h','c6v','c6r','c6s','c6c']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',[c1,c2,c3,c4,c5,c6][k])));
[c1,c2,c3,c4,c5,c6].forEach(f=>f());
})();
