/* ===== Textos de las vigas (VT): ecuaciones de equilibrio y ecuaciones por tramos de V(x) y M(x) =====
   Los usan las simulaciones, la calculadora y el simulacro. */
const VT=(function(){
const nf=ES.nf,sub=s=>`<sub>${s}</sub>`;
/* número con signo para escribir dentro de una suma: «+ 12·2» o «− 12·2» */
const sg=v=>v<0?' − ':' + ';
function poly(c,v='x',u=''){const t=[];for(let k=c.length-1;k>=0;k--){const a=Math.round(c[k]*1000)/1000;if(Math.abs(a)<1e-9)continue;
  const m=Math.abs(a),coef=(k&&Math.abs(m-1)<1e-9)?'':nf(m,3)+(k?'·':''),p=k===0?coef:coef+v+(k===2?'²':'');t.push([a<0,p])}
 if(!t.length)return '0'+u;return t.map(([neg,p],i)=>i?(neg?' − ':' + ')+p:(neg?'−':'')+p).join('')+u}
/* reacciones con su desarrollo */
function reac(B,r,nm){nm=nm||B.loads.map((l,i)=>l.t+(i+1));let h='',eqs=[];const L=B.L,ld=B.loads;
 const eqv=[];ld.forEach((l,i)=>{if(l.t==='q'){const W=l.q*(l.b-l.a),xc=(l.a+l.b)/2;eqv.push(`${nm[i]}: carga repartida ⇒ fuerza equivalente W = q·l = ${nf(l.q,2)}·${nf(l.b-l.a,2)} = <b>${nf(W,2)} kN</b>, aplicada en su centro, x = ${nf(xc,2)} m`)}
  else if(l.t==='P'&&l.ang!=null&&Math.abs(l.ang-90)>1e-9){const c=ES.comps(l);eqv.push(`${nm[i]} inclinada ${nf(l.ang,0)}°: F${sub('y')} = F·sen α = ${nf(l.F,2)}·sen ${nf(l.ang,0)}° = <b>${nf(c.Fy,3)} kN</b> (hacia abajo) · F${sub('x')} = F·cos α = <b>${nf(c.Fx,3)} kN</b>`)}});
 if(eqv.length)h+=`<ul class="csteps">${eqv.map(x=>`<li>${x}</li>`).join('')}</ul>`;
 /* lista de fuerzas verticales equivalentes {F, x, nombre} */
 const fv=[];ld.forEach((l,i)=>{if(l.t==='P'){const c=ES.comps(l);if(Math.abs(c.Fy)>1e-12)fv.push({F:c.Fy,x:l.x,n:nm[i]})}else if(l.t==='q')fv.push({F:l.q*(l.b-l.a),x:(l.a+l.b)/2,n:'W'})});
 const mo=ld.map((l,i)=>l.t==='M'?{M:l.M,n:nm[i]}:null).filter(Boolean),SFx=r.SFx,SFy=r.SFy;
 const momTerms=p=>{let s='';fv.forEach(f=>{const d=f.x-p;if(Math.abs(d)<1e-12)return;const m=-f.F*d;s+=sg(m)+nf(Math.abs(f.F),3)+'·'+nf(Math.abs(d),3)});mo.forEach(m=>{s+=sg(m.M)+nf(Math.abs(m.M),3)});return s};
 if(B.sup==='voladizo'){const xe=r.xe;
  h+=`<p><b>Cuerpo libre:</b> el empotramiento (x = ${nf(xe,2)} m) impide desplazarse y girar: reacciones R (vertical), H (horizontal) y el momento de empotramiento M${sub('E')}. Tres incógnitas y tres ecuaciones: <b>isostática</b>.</p>`;
  h+=Math.abs(SFx)>1e-9?`<div class="formula">ΣF${sub('x')} = 0 ⇒ H${sg(SFx)+nf(Math.abs(SFx),3)} = 0 ⇒ <b>H = ${nf(r.H,3)} kN</b></div>`:`<div class="formula">ΣF${sub('x')} = 0 ⇒ <b>H = 0</b> (no hay cargas horizontales)</div>`;
  h+=`<div class="formula">ΣF${sub('y')} = 0 ⇒ R${fv.map(f=>' − '+nf(f.F,3)).join('')} = 0 ⇒ <b>R = ${nf(r.R,3)} kN</b> (hacia arriba)</div>`;
  h+=`<div class="formula">ΣM${sub('E')} = 0 (antihorario +) ⇒ M${sub('E')}${momTerms(xe)} = 0 ⇒ <b>M${sub('E')} = ${nf(Math.abs(r.ME),3)} kN·m</b>, ${r.ME>=0?'antihorario':'horario'}</div>`;
  h+=`<p class="muted">El momento de empotramiento es igual al flector en el empotramiento: M(${nf(xe,2)}) = ${nf(r.M(xe,xe>0?-1:1),3)} kN·m (negativo: la viga en voladizo se curva hacia abajo y tracciona su cara superior).</p>`}
 else{const a=r.a,b=r.b;
  h+=`<p><b>Cuerpo libre:</b> el apoyo fijo A (x = ${nf(a,2)} m) da R${sub('A')} y H${sub('A')}; el apoyo móvil B (x = ${nf(b,2)} m), solo R${sub('B')}. Tres incógnitas y tres ecuaciones: <b>isostática</b>.</p>`;
  h+=Math.abs(SFx)>1e-9?`<div class="formula">ΣF${sub('x')} = 0 ⇒ H${sub('A')}${sg(SFx)+nf(Math.abs(SFx),3)} = 0 ⇒ <b>H${sub('A')} = ${nf(r.HA,3)} kN</b></div>`:`<div class="formula">ΣF${sub('x')} = 0 ⇒ <b>H${sub('A')} = 0</b> (no hay cargas horizontales)</div>`;
  h+=`<div class="formula">ΣM${sub('A')} = 0 (antihorario +) ⇒ R${sub('B')}·${nf(b-a,3)}${momTerms(a)} = 0 ⇒ <b>R${sub('B')} = ${nf(r.RB,3)} kN</b></div>`;
  h+=`<div class="formula">ΣF${sub('y')} = 0 ⇒ R${sub('A')} + R${sub('B')}${fv.map(f=>' − '+nf(f.F,3)).join('')} = 0 ⇒ <b>R${sub('A')} = ${nf(r.RA,3)} kN</b></div>`;
  const chk=r.RA*(a-b)+(()=>{let m=0;fv.forEach(f=>{m+=-f.F*(f.x-b)});mo.forEach(x=>m+=x.M);return m})();
  h+=`<p class="muted">Comprobación con ΣM${sub('B')} = 0: −R${sub('A')}·${nf(b-a,3)}${momTerms(b)} = ${nf(chk,4)} ✓${r.RA<0||r.RB<0?' · Una reacción negativa significa que el apoyo tira de la viga hacia abajo.':''}</p>`}
 return h}
/* ecuaciones por tramos */
function tramos(B,r){const ks=r.keys,rows=[];
 for(let i=0;i<ks.length-1;i++){const a=ks[i],b=ks[i+1];if(b-a<1e-9)continue;const x1=a+(b-a)*.25,x2=a+(b-a)*.5,x3=a+(b-a)*.75;
  const v1=r.V(x1),v3=r.V(x3),c1=(v3-v1)/(x3-x1),c0=v1-c1*x1;
  const m1=r.M(x1),m2=r.M(x2),m3=r.M(x3),d2=((m3-m2)/(x3-x2)-(m2-m1)/(x2-x1))/(x3-x1),d1=(m2-m1)/(x2-x1)-d2*(x1+x2),d0=m1-d1*x1-d2*x1*x1;
  rows.push({a,b,V:poly([c0,c1]),M:poly([d0,d1,d2]),Va:r.V(a,1),Vb:r.V(b,-1),Ma:r.M(a,1),Mb:r.M(b,-1)})}
 return rows}
function tramosHtml(B,r){const T=tramos(B,r);
 let h=`<div class="tblwrap" tabindex="0" role="region" aria-label="Ecuaciones por tramos"><table><thead><tr><th>Tramo</th><th>V(x) (kN)</th><th>M(x) (kN·m)</th><th>V en los extremos</th><th>M en los extremos</th></tr></thead><tbody>`;
 h+=T.map(t=>`<tr><td>${nf(t.a,2)} ≤ x ≤ ${nf(t.b,2)}</td><td>${t.V}</td><td>${t.M}</td><td>${nf(t.Va,2)} · ${nf(t.Vb,2)}</td><td>${nf(t.Ma,2)} · ${nf(t.Mb,2)}</td></tr>`).join('');
 h+=`</tbody></table></div>`;
 h+=`<p>Flector máximo (en valor absoluto): <b>|M|<sub>máx</sub> = ${nf(Math.abs(r.Mmax),3)} kN·m</b> en x = ${nf(r.xMmax,3)} m${r.zeros.length?` (donde el cortante se anula, V = 0)`:''}. Cortante máximo: <b>|V|<sub>máx</sub> = ${nf(Math.abs(r.Vmax),3)} kN</b>.</p>`;
 h+=`<p class="muted">En cada tramo, la derivada del flector es el cortante: dM/dx = V. Con cargas puntuales, V es constante en cada tramo y M es una recta; con carga repartida, V es una recta y M una parábola. En cada carga puntual el cortante da un salto igual a la carga.</p>`;
 return h}
return {reac,tramos,tramosHtml,poly};
})();
