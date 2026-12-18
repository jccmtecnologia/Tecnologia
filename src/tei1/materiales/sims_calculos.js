/* ===== Calculadora del laboratorio de materiales y fabricación ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace(',','.');return s===''?null:parseFloat(s)};
const ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>';return null};
function c1(){const id=$('c1m').value,V=num($('c1v').value);if(!(V>0))return ko('c1o');const m=MAT.get(id),x=MAT.pieza(id,V);
 $('c1o').innerHTML=`<p>m = ρ · V = ${nf(m.rho,0)} kg/m³ · ${nf(V,2)}·10⁻⁶ m³ = <b>${nf(x.masa,4)} kg</b></p><p>Coste = ${nf(x.masa,4)} · ${nf(m.precio,2)} = <b>${nf(x.coste,2)} €</b> · Huella = ${nf(x.masa,4)} · ${nf(m.co2,2)} = <b>${nf(x.co2,3)} kg CO₂e</b></p>`;return x}
function c2(){const F=num($('c2f').value),A=num($('c2a').value),E=num($('c2e').value),L=num($('c2l').value);if(![F,A,E,L].every(x=>x>0))return ko('c2o');
 const s=F/A,e=s/(E*1000),dL=e*L;$('c2o').innerHTML=`<p>σ = F / A = ${nf(F,1)} / ${nf(A,2)} = <b>${nf(s,2)} MPa</b></p><p>ε = σ / E = ${nf(s,2)} / ${nf(E*1000,0)} = <b>${nf(e*100,4)} %</b> · ΔL = ε · L = <b>${nf(dL,4)} mm</b></p>`;return {s,e,dL}}
function c3(){const id=$('c3m').value,F=num($('c3f').value),n=num($('c3n').value);if(!(F>0&&n>=1))return ko('c3o');const m=MAT.get(id),A=n*F*1000/m.sy,d=Math.sqrt(4*A/Math.PI);
 $('c3o').innerHTML=`<p>A = n · F / σ = ${nf(n,2)} · ${nf(F*1000,0)} / ${nf(m.sy,0)} = <b>${nf(A,2)} mm²</b></p><p>Barra redonda: d = √(4A/π) = <b>${nf(d,2)} mm</b></p>`;return {A,d}}
function c4(){const xs=$('c4l').value.split(';').map(num),nom=num($('c4n').value),t=num($('c4t').value);if(xs.length<2||xs.some(x=>x==null||!isFinite(x))||!(nom>0)||!(t>0))return ko('c4o');
 const c=MAT.control(xs,nom,t);$('c4o').innerHTML=`<p>x̄ = <b>${nf(c.me,4)} mm</b> · s = <b>${nf(c.s,4)} mm</b> · fuera de tolerancia: <b>${c.fuera}</b> de ${c.n}</p><p>Cp = 2t / 6s = <b>${nf(c.Cp,3)}</b> · Cpk = <b>${nf(c.Cpk,3)}</b> · ${c.veredicto==='capaz'?'proceso capaz':c.veredicto==='justo'?'proceso justo (1 ≤ Cpk < 1,33)':'proceso no capaz'}</p>`;return c}
function c5(){const a=num($('c5a').value),b=num($('c5b').value),c=num($('c5c').value),d=num($('c5d').value);if([a,b,c,d].some(x=>x==null||x<0))return ko('c5o');
 const e=MAT.equilibrio({Cf1:a,cu1:b,Cf2:c,cu2:d}).N;$('c5o').innerHTML=e?`<p>N* = (Cf₂ − Cf₁) / (cu₁ − cu₂) = (${nf(c,2)} − ${nf(a,2)}) / (${nf(b,2)} − ${nf(d,2)}) = <b>${nf(e,2)} piezas</b></p><p class="muted">A partir de ${nf(Math.ceil(e),0)} piezas compensa la técnica de menor coste por pieza.</p>`:'<p>No hay punto de equilibrio: una técnica es más barata para cualquier número de piezas.</p>';return {N:e}}
function c6(){const id=$('c6m').value,m=num($('c6k').value),r=num($('c6r').value);if(!(m>0)||r==null||r<0||r>100)return ko('c6o');const x=MAT.get(id),v=m*x.co2,h=m*((1-r/100)*x.co2+r/100*x.co2*x.krec);
 $('c6o').innerHTML=`<p>Material primario: ${nf(m,2)} · ${nf(x.co2,2)} = <b>${nf(v,3)} kg CO₂e</b></p><p>Con un ${nf(r,1)} % reciclado: ${nf(m,2)} · [${nf(1-r/100,3)} · ${nf(x.co2,2)} + ${nf(r/100,3)} · ${nf(x.co2*x.krec,3)}] = <b>${nf(h,3)} kg CO₂e</b> · ahorro <b>${nf((v-h)/v*100,1)} %</b></p>`;return {v,h}}
[['c1v'],['c2f','c2a','c2e','c2l'],['c3f','c3n'],['c4l','c4n','c4t'],['c5a','c5b','c5c','c5d'],['c6k','c6r']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',[c1,c2,c3,c4,c5,c6][k])));
[['c1m',c1],['c3m',c3],['c6m',c6]].forEach(([id,f])=>$(id).addEventListener('change',f));
c1();c2();c3();c4();c5();c6();window.__calc={c1,c2,c3,c4,c5,c6};
})();
