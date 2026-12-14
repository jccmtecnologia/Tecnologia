/* ===== Calculadora del laboratorio de corriente continua ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace(',','.');return s===''?null:parseFloat(s)};
const ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>';return null};
$('c2m').innerHTML=Object.entries(CC.RHO).map(([k,m])=>`<option value="${k}">${m[0]} · ρ = ${nf(m[1],4)} Ω·mm²/m</option>`).join('');
function c1(){const v=num($('c1v').value),i=num($('c1i').value),r=num($('c1r').value);
 const dado=[v,i,r].filter(x=>x!=null).length;if(dado!==2||[v,i,r].some(x=>x!=null&&!(x>0)))return ko('c1o');
 const o=CC.ohm({V:v,I:i,R:r});
 const txt=v==null?`V = I · R = ${nf(i,4)} · ${nf(r,2)} = <b>${nf(o.V,3)} V</b>`:i==null?`I = V / R = ${nf(v,3)} / ${nf(r,2)} = <b>${nf(o.I,5)} A</b> (${eng(o.I,'A')})`:`R = V / I = ${nf(v,3)} / ${nf(i,4)} = <b>${nf(o.R,3)} Ω</b>`;
 $('c1o').innerHTML=`<p>${txt}</p><p class="muted">Potencia: P = V · I = <b>${nf(o.V*o.I,4)} W</b></p>`;return o}
function c2(){const m=CC.RHO[$('c2m').value],L=num($('c2l').value),S=num($('c2s').value);if(!(L>0&&S>0))return ko('c2o');
 const R=CC.resist(m[1],L,S);$('c2o').innerHTML=`<p>R = ρ · L / S = ${nf(m[1],4)} · ${nf(L,2)} / ${nf(S,2)} = <b>${nf(R,3)} Ω</b></p><p class="muted">Valores de ρ orientativos a 20 ºC. Un conductor más largo o más fino resiste más.</p>`;return R}
function c3(){const P=num($('c3p').value),h=num($('c3h').value),d=num($('c3d').value),e=num($('c3e').value);if(![P,h,d,e].every(x=>x>=0))return ko('c3o');
 const E=P*h*d/1000;$('c3o').innerHTML=`<p>E = P · t = ${nf(P,1)} W × ${nf(h,2)} h × ${nf(d,0)} días = ${nf(P*h*d,0)} Wh = <b>${nf(E,2)} kWh</b></p><p>Coste = ${nf(E,2)} kWh × ${nf(e,3)} €/kWh = <b>${nf(E*e,2)} €</b></p>`;return {E,c:E*e}}
function c4(){const V=num($('c4v').value),a=num($('c4a').value),b=num($('c4b').value);if(![V,a,b].every(x=>x>0))return ko('c4o');
 const Vo=CC.divisor(V,a,b);$('c4o').innerHTML=`<p>V₂ = V · R₂ / (R₁ + R₂) = ${nf(V,2)} · ${nf(b,0)} / (${nf(a,0)} + ${nf(b,0)}) = <b>${nf(Vo,3)} V</b></p><p class="muted">V₁ = ${nf(V-Vo,3)} V · I = ${eng(V/(a+b),'A')}</p>`;return Vo}
function c5(){const R=$('c5l').value.split(';').map(num);if(R.length<2||R.some(x=>!(x>0)))return ko('c5o');
 const s=CC.ser(R),p=CC.par(R);$('c5o').innerHTML=`<p>Serie: R = ${R.map(x=>nf(x,2)).join(' + ')} = <b>${nf(s,3)} Ω</b></p><p>Paralelo: 1/R = ${R.map(x=>'1/'+nf(x,2)).join(' + ')} ⇒ R = <b>${nf(p,3)} Ω</b></p>`;return {s,p}}
function c6(){const V=num($('c6v').value),I=num($('c6i').value),Ri=num($('c6r').value),Pm=num($('c6m').value),n=num($('c6n').value);if(![V,I,n].every(x=>x>0)||![Ri,Pm].every(x=>x>=0))return ko('c6o');
 const o=CC.motor({V,I,Ri,Pm,n});if(!(o.Pu>0))return $('c6o').innerHTML='<p class="edko">Las pérdidas superan a la potencia absorbida: revisa los valores.</p>',null;
 $('c6o').innerHTML=`<p>Fuerza contraelectromotriz: E′ = V − Rᵢ·I = ${nf(V,1)} − ${nf(Ri,2)}·${nf(I,2)} = <b>${nf(o.E,2)} V</b></p><p>P absorbida = V·I = <b>${nf(o.Pabs,1)} W</b> · pérdidas Joule = Rᵢ·I² = ${nf(o.Pcu,1)} W · mecánicas = ${nf(Pm,1)} W</p><p>P útil = ${nf(o.Pu,1)} W · η = <b>${nf(o.eta*100,1)} %</b> · par M = P útil / ω = <b>${nf(o.M,3)} N·m</b></p>`;return o}
[['c1v','c1i','c1r'],['c2l','c2s'],['c3p','c3h','c3d','c3e'],['c4v','c4a','c4b'],['c5l'],['c6v','c6i','c6r','c6m','c6n']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',[c1,c2,c3,c4,c5,c6][k])));
$('c2m').addEventListener('change',c2);
c1();c2();c3();c4();c5();c6();window.__calc={c1,c2,c3,c4,c5,c6};
})();
