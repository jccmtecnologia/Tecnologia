/* ===== Calculadora del laboratorio de sistemas automáticos ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace(',','.');return s===''?null:parseFloat(s)};
const ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>';return null};
const fin=x=>x!=null&&isFinite(x);
function c1(){const T0=num($('c1a').value),dT=num($('c1d').value),tau=num($('c1u').value),t=num($('c1t').value);if(![T0,dT].every(fin)||!(tau>0)||!(t>=0))return ko('c1o');
 const T=AUT.primer({T0,dT,tau,t}),p=(1-Math.exp(-t/tau))*100;
 $('c1o').innerHTML=`<p>T(t) = T₀ + ΔT·(1 − e<sup>−t/τ</sup>) = ${nf(T0,2)} + ${nf(dT,2)}·(1 − e<sup>−${nf(t,2)}/${nf(tau,2)}</sup>) = <b>${nf(T,3)} °C</b></p><p>Ha recorrido el <b>${nf(p,2)} %</b> del salto · T final = <b>${nf(T0+dT,2)} °C</b> · 95 % en 3τ = <b>${nf(3*tau,2)} min</b></p>`;return {T,p}}
function c2(){const A=num($('c2a').value),dh=num($('c2h').value),Qb=num($('c2b').value),Qc=num($('c2c').value);if(![A,dh,Qb,Qc].every(x=>x>0))return ko('c2o');
 const dV=A*dh*1000;if(Qb<=Qc){$('c2o').innerHTML=`<p>ΔV = <b>${nf(dV,2)} L</b></p><p>La bomba no da abasto: Q<sub>b</sub> ≤ Q<sub>c</sub> y el depósito no llega a llenarse.</p>`;return {dV}}
 const tll=dV/(Qb-Qc),tva=dV/Qc,T=tll+tva;
 $('c2o').innerHTML=`<p>ΔV = A·Δh = <b>${nf(dV,2)} L</b> · llenado = ${nf(dV,2)}/(${nf(Qb,2)} − ${nf(Qc,2)}) = <b>${nf(tll,3)} min</b></p><p>Vaciado = ${nf(dV,2)}/${nf(Qc,2)} = <b>${nf(tva,3)} min</b> · ciclo = <b>${nf(T,3)} min</b> · <b>${nf(60/T,3)}</b> arranques por hora</p>`;return {dV,tll,tva,T}}
function c3(){const Tp=num($('c3t').value),par=num($('c3p').value),ci=num($('c3c').value),pz=num($('c3n').value),df=num($('c3d').value);
 if(!(Tp>0&&par>=0&&par<Tp&&ci>0&&pz>0&&df>=0&&df<=pz))return ko('c3o');const o=AUT.oee({Tp,par,ciclo:ci,piezas:pz,def:df});
 $('c3o').innerHTML=`<p>D = ${nf(o.Top,2)}/${nf(Tp,2)} = <b>${nf(o.D*100,2)} %</b> · R = ${nf(pz,0)}·${nf(ci,2)}/60/${nf(o.Top,2)} = <b>${nf(o.R*100,2)} %</b> · C = ${nf(o.buenas,0)}/${nf(pz,0)} = <b>${nf(o.C*100,2)} %</b></p><p>OEE = D·R·C = <b>${nf(o.O*100,2)} %</b>${o.coherente?'':' · <span class="edko">R &gt; 100 %: datos incoherentes</span>'}</p>`;return o}
function c4(){const ys=$('c4l').value.split(';').map(num),lim=num($('c4m').value);if(ys.length<2||ys.some(y=>!fin(y))||!fin(lim))return ko('c4o');
 const p=AUT.prediccion(ys,lim);
 $('c4o').innerHTML=`<p>Recta: v = a + b·día · b = <b>${nf(p.b,4)}</b> · a = <b>${nf(p.a,4)}</b> · R² = <b>${nf(p.R2,4)}</b></p><p>${p.dia===null?'La tendencia no crece: no se prevé alcanzar el límite.':`Día del límite = (${nf(lim,2)} − ${nf(p.a,4)})/${nf(p.b,4)} = <b>${nf(p.dia,2)}</b> · margen = <b>${nf(p.resto,2)} días</b>`}</p>`;return p}
function c5(){const L1=num($('c5a').value),L2=num($('c5b').value),t1=num($('c5c').value),t2=num($('c5d').value);if(!(L1>0&&L2>0&&fin(t1)&&fin(t2)))return ko('c5o');
 const d=AUT.directa({L1,L2,t1,t2});
 $('c5o').innerHTML=`<p>x = ${nf(L1,2)}·cos ${nf(t1,2)}° + ${nf(L2,2)}·cos ${nf(t1+t2,2)}° = <b>${nf(d.x,3)} cm</b></p><p>y = ${nf(L1,2)}·sen ${nf(t1,2)}° + ${nf(L2,2)}·sen ${nf(t1+t2,2)}° = <b>${nf(d.y,3)} cm</b> · distancia a la base = <b>${nf(d.r,3)} cm</b></p>`;return d}
function c6(){const alfa=num($('c6a').value),micro=num($('c6m').value),i=num($('c6i').value),dth=num($('c6d').value),f=num($('c6f').value);if(![alfa,micro,i,dth,f].every(x=>x>0))return ko('c6o');
 const p=AUT.pasos({alfa,micro,i,dth,f});
 $('c6o').innerHTML=`<p>Resolución = ${nf(alfa,3)}/(${nf(micro,0)}·${nf(i,2)}) = <b>${nf(p.res,5)}°</b> · N = ${nf(dth,2)}/${nf(p.res,5)} ≈ <b>${nf(p.N,0)} pasos</b></p><p>Error = <b>${nf(p.err,5)}°</b> · tiempo = ${nf(p.N,0)}/${nf(f,0)} = <b>${nf(p.t,4)} s</b></p>`;return p}
[['c1a','c1d','c1u','c1t'],['c2a','c2h','c2b','c2c'],['c3t','c3p','c3c','c3n','c3d'],['c4l','c4m'],['c5a','c5b','c5c','c5d'],['c6a','c6m','c6i','c6d','c6f']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',[c1,c2,c3,c4,c5,c6][k])));
c1();c2();c3();c4();c5();c6();window.__calc={c1,c2,c3,c4,c5,c6};
})();
