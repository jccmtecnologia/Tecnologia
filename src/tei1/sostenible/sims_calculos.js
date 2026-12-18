/* ===== Calculadora del laboratorio de tecnología sostenible ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace(',','.');return s===''?null:parseFloat(s)};
const ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>';return null};
function c1(){const Q=num($('c1q').value),H=num($('c1h').value),e=num($('c1e').value),h=num($('c1t').value);if(!(Q>0&&H>0&&e>0&&e<=100&&h>=0&&h<=8760))return ko('c1o');
 const r=SOS.hidro({Q,H,eta:e/100,h});
 $('c1o').innerHTML=`<p>P = ρ·g·Q·H·η = 1000 · 9,81 · ${nf(Q,2)} · ${nf(H,2)} · ${nf(e/100,3)} = <b>${nf(r.P,3)} MW</b></p><p>E = P·h = ${nf(r.P,3)} · ${nf(h,0)} = <b>${nf(r.E,3)} GWh</b> · factor de capacidad = <b>${nf(h/87.6,2)} %</b></p>`;return r}
function c2(){const D=num($('c2d').value),v=num($('c2v').value),c=num($('c2c').value);if(!(D>0&&v>=0&&c>0&&c<=100))return ko('c2o');
 const r=SOS.aero({D,v,Cp:c/100});
 $('c2o').innerHTML=`<p>A = π·D²/4 = <b>${nf(r.A,2)} m²</b> · P<sub>viento</sub> = ½·1,225·A·v³ = <b>${nf(r.Pv,2)} kW</b></p><p>P = C<sub>p</sub>·P<sub>viento</sub> = <b>${nf(r.P,2)} kW</b>${c>59.3?' · <span class="edko">C<sub>p</sub> supera el límite de Betz (59,3 %)</span>':''}</p>`;return r}
function c3(){const Pc=num($('c3p').value),E=num($('c3e').value),pe=num($('c3m').value),pp=num($('c3k').value),d=num($('c3d').value);if([Pc,E,pe,pp,d].includes(null)||!(Pc>0&&E>=0&&pe>=0&&pp>=0&&d>0))return ko('c3o');
 const r=SOS.facturaSimple({Pc,E,pe,pp,dias:d});
 $('c3o').innerHTML=`<p>Potencia = <b>${nf(r.tp,2)} €</b> · energía = <b>${nf(r.te,2)} €</b> · impuesto eléctrico = <b>${nf(r.iee,2)} €</b> · contador = <b>${nf(r.alq,2)} €</b></p><p>IVA = <b>${nf(r.iva,2)} €</b> · total = <b>${nf(r.total,2)} €</b></p>`;return r}
function c4(){const a=num($('c4a').value),b=num($('c4b').value),h=num($('c4h').value),p=num($('c4p').value),i=num($('c4i').value);if(!(a>=0&&b>=0&&h>=0&&p>=0&&i>=0)||[a,b,h,p,i].includes(null))return ko('c4o');
 const r=SOS.mejora({P1:a,P2:b,h,pr:p,inv:i});
 $('c4o').innerHTML=`<p>Energía ahorrada = (${nf(a,0)} − ${nf(b,0)})·${nf(h,0)}/1000 = <b>${nf(r.dE,2)} kWh/año</b> · ahorro = <b>${nf(r.ah,2)} €/año</b></p><p>${r.ret===null?'<span class="edko">Sin ahorro: la inversión no se recupera.</span>':`Retorno = ${nf(i,2)}/${nf(r.ah,2)} = <b>${nf(r.ret,2)} años</b>`}</p>`;return r}
function c5(){const P=num($('c5p').value),L=num($('c5l').value),S=num($('c5s').value);if(!(P>0&&L>0&&S>0))return ko('c5o');
 const r=SOS.caida({P,L,S});
 $('c5o').innerHTML=`<p>I = P/230 = <b>${nf(r.I,3)} A</b> · ΔU = 2·L·I/(γ·S) = 2·${nf(L,2)}·${nf(r.I,3)}/(48·${nf(S,2)}) = <b>${nf(r.dU,3)} V</b></p><p>ΔU = <b>${nf(r.pct,3)} %</b> de 230 V: ${r.pct<=3?'<span class="edok">cumple el 3 %</span>':'<span class="edko">supera el 3 %</span>'}</p>`;return r}
function c6(){const U=num($('c6u').value),A=num($('c6a').value),g=num($('c6g').value);if(g===null||!(U>0&&A>0&&g>=0))return ko('c6o');
 const r=SOS.transmision({U,A,GD:g});
 $('c6o').innerHTML=`<p>U·A = <b>${nf(r.H,2)} W/K</b>: con 20 K de diferencia se pierden ${nf(r.H*20,0)} W</p><p>Q = U·A·GD·24/1000 = <b>${nf(r.Q,2)} kWh/año</b></p>`;return r}
const C={c1o:[c1,['c1q','c1h','c1e','c1t']],c2o:[c2,['c2d','c2v','c2c']],c3o:[c3,['c3p','c3e','c3m','c3k','c3d']],c4o:[c4,['c4a','c4b','c4h','c4p','c4i']],c5o:[c5,['c5p','c5l','c5s']],c6o:[c6,['c6u','c6a','c6g']]};
Object.values(C).forEach(([f,ids])=>{ids.forEach(id=>$(id).addEventListener('input',f));f()});
})();
