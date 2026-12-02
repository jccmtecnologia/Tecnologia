/* ===== Calculadora del laboratorio de tecnología sostenible ===== */
(function(){
const nf=KIT.nf,num=s=>parseFloat(String(s).replace(/\s/g,'').replace(',','.'));
$('c1m').innerHTML=Object.entries(SO.MAT).map(([k,m])=>`<option value="${k}">${m[0]} · ${nf(m[1],2)} kg CO₂e/kg</option>`).join('');$('c1m').value='alu';
$('c2m').innerHTML=Object.entries(SO.TR).map(([k,m])=>`<option value="${k}">${m[0]} · ${nf(m[1],3)} kg CO₂e/(t·km)</option>`).join('');
function c1(){const m=SO.MAT[$('c1m').value],k=rv('c1k'),e=k*m[1];$('c1kV').textContent=nf(k,1);
 $('c1o').innerHTML=`<p>Huella = ${nf(k,2)} kg × ${nf(m[1],2)} kg CO₂e/kg = <b>${nf(e,3)} kg CO₂e</b></p><p class="muted">≈ ${nf(e/SO.KM_COCHE,1)} km en un turismo medio. ${$('c1m').value==='alu'?'Con aluminio reciclado serían '+nf(k*SO.MAT.alur[1],3)+' kg: un '+nf((1-SO.MAT.alur[1]/m[1])*100,0)+' % menos.':''}</p>`;return e}
function c2(){const f=SO.TR[$('c2m').value],t=num($('c2t').value)/1000,d=num($('c2d').value);if(!(t>=0&&d>=0)){$('c2o').innerHTML='<p class="edko">Revisa los valores.</p>';return null}
 const e=t*d*f[1];$('c2o').innerHTML=`<p>Trabajo de transporte = ${nf(t,3)} t × ${nf(d,0)} km = ${nf(t*d,2)} t·km</p><p>Huella = ${nf(t*d,2)} × ${nf(f[1],3)} = <b>${nf(e,3)} kg CO₂e</b></p><p class="muted">Comparación: ${Object.values(SO.TR).map(x=>`${x[0].toLowerCase()} ${nf(t*d*x[1],2)} kg`).join(' · ')}</p>`;return e}
function c3(){const P=num($('c3p').value),h=num($('c3h').value),d=num($('c3d').value),f=rv('c3f');$('c3fV').textContent=nf(f,2);if(![P,h,d].every(x=>x>=0)){$('c3o').innerHTML='<p class="edko">Revisa los valores.</p>';return null}
 const E=P*h*d/1000,e=E*f;$('c3o').innerHTML=`<p>E = P·t = ${nf(P,1)} W × ${nf(h,2)} h × ${nf(d,0)} días = ${nf(P*h*d,0)} Wh = <b>${nf(E,2)} kWh</b></p><p>Huella = ${nf(E,2)} kWh × ${nf(f,2)} = <b>${nf(e,3)} kg CO₂e</b></p>`;return {E,e}}
function c4(){const Ei=num($('c4e').value),P=num($('c4p').value),hs=num($('c4h').value),f=rv('c4f');$('c4fV').textContent=nf(f,2);if(!(Ei>0&&P>0&&hs>0)){$('c4o').innerHTML='<p class="edko">Revisa los valores.</p>';return null}
 const Ea=P*hs/1000,pb=SO.payback(Ei,Ea);$('c4o').innerHTML=`<p>Producción anual = ${nf(P,0)} W × ${nf(hs,0)} h = <b>${nf(Ea,1)} kWh/año</b></p><p>Amortización energética = ${nf(Ei,0)} / ${nf(Ea,1)} = <b>${nf(pb,2)} años</b></p><p>Emisiones evitadas al año = ${nf(Ea,1)} × ${nf(f,2)} = <b>${nf(Ea*f,1)} kg CO₂e</b>${f>0?` · en 25 años, ${nf(Ea*f*25,0)} kg`:''}</p><p class="muted">Un panel dura unos 25-30 años: devuelve la energía de su fabricación muchas veces.</p>`;return {Ea,pb}}
function c5(){const IN=num($('c5in').value),EX=num($('c5ex').value),R=num($('c5re').value);if(![IN,EX,R].every(isFinite)){$('c5o').innerHTML='<p class="edko">Revisa los valores.</p>';return null}
 const I=3*IN+2*EX+R;$('c5o').innerHTML=`<p>I = 3·${nf(IN,0)} + 2·${nf(EX,0)} + ${nf(R,0)} = <b>${nf(I,0)}</b> ⇒ <b>${SO.conesaCat(I)}</b></p><p class="muted">Escala: menos de 25 compatible, de 25 a 50 moderado, de 50 a 75 severo y más de 75 crítico.</p>`;return I}
function c6(){const F=num($('c6f').value),u=num($('c6u').value)/1000,d=num($('c6d').value)/1000;if(![F,u,d].every(isFinite)){$('c6o').innerHTML='<p class="edko">Revisa los valores.</p>';return null}
 if(d<=u){$('c6o').innerHTML='<p class="edko">Si cada uso del reutilizable emite lo mismo o más que el desechable, no compensa nunca.</p>';return Infinity}
 const n=F/(d-u);$('c6o').innerHTML=`<p>N = huella fija / (desechable − reutilizable por uso) = ${nf(F,3)} / (${nf(d*1000,2)} − ${nf(u*1000,2)})·10⁻³ = <b>${nf(n,1)} usos</b></p><p>Compensa a partir del uso <b>${Math.ceil(n)}</b>.</p>`;return n}
$('c1k').addEventListener('input',c1);$('c1m').addEventListener('change',c1);['c2t','c2d'].forEach(id=>$(id).addEventListener('input',c2));$('c2m').addEventListener('change',c2);
['c3p','c3h','c3d','c3f'].forEach(id=>$(id).addEventListener('input',c3));['c4e','c4p','c4h','c4f'].forEach(id=>$(id).addEventListener('input',c4));['c5in','c5ex','c5re'].forEach(id=>$(id).addEventListener('input',c5));['c6f','c6u','c6d'].forEach(id=>$(id).addEventListener('input',c6));
c1();c2();c3();c4();c5();c6();window.__calc={c1,c2,c3,c4,c5,c6};
})();
