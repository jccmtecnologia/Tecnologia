/* ===== Simulación 5 · Potencias de una instalación (Boucherot) y mejora del factor de potencia ===== */
(function(){
const nf=CA.nf,COL=FIG.COL;
const NOM=['Motor del compresor','Alumbrado y estufas','Motor del taladro'];
function st(){const V=rv('poV'),f=+$('poF').value,cargas=[],idx=[];
 [[1,'ind'],[2,'res'],[3,'ind']].forEach(([k,t])=>{if($('poOn'+k).checked){cargas.push({P:rv('poP'+k)*1000,cos:t==='res'?1:rv('poC'+k),tipo:t});idx.push(k)}});
 const b=CA.boucherot(cargas,V),c2=rv('poCos2'),need=b.P>0&&b.Q>0&&b.cos<c2-1e-9,cr=need?CA.correccion({P:b.P,cos1:b.cos,cos2:c2,V,f}):null,con=$('poCon').checked&&!!cr;
 const fin=con?{P:b.P,Q:b.Q-cr.Qc,S:cr.S2,cos:c2,I:cr.I2}:{P:b.P,Q:b.Q,S:b.S,cos:b.cos,I:b.I};
 return {V,f,cargas,idx,b,c2,need,cr,con,fin}}
const kw=x=>Math.abs(x)>=1000?nf(x/1000,2)+' k':nf(x,0)+' ';
function circ(o){const par=o.idx.map((k,i)=>[{t:k===2?'Lamp':'M',l:`${nf(o.cargas[i].P/1000,1)} kW`,c:k===2?COL.R:COL.L}]),Ib=o.idx.map(k=>'I'+['₁','₂','₃'][k-1]);
 if(o.con){par.push([{t:'C',l:`${nf(o.cr.C*1e6,0)} µF`,c:COL.C}]);Ib.push('I<tspan dy="3" font-size="9">C</tspan>')}
 $('poCirc').innerHTML=par.length?FIG.circ({par,Ib,gen:[nf(o.V,0)+' V',o.f+' Hz'],I:'I',lbl:'Instalación del taller'}):SV.svg(400,120,SV.TX(200,64,'Activa al menos un receptor',{s:14}),'Instalación vacía')}
function tri(o){if(!o.b.P){$('poTri').innerHTML='';return}const sub=(a,b)=>`${a}<tspan dy="3" font-size="9">${b}</tspan><tspan dy="-3"> </tspan>`;
 const t={b:o.b.P,h:o.b.Q,lb:`P = ${kw(o.b.P)}W`,lh:`${o.cr?sub('Q','1'):'Q'}= ${kw(o.b.Q)}var`,ls:`${o.cr?sub('S','1'):'S'}= ${kw(o.b.S)}VA`,W:440,H:260,lbl:'Triángulo de potencias'};
 if(o.cr){t.h2=o.cr.Q2;t.lh2=`${sub('Q','2')}= ${kw(o.cr.Q2)}var`;t.ls2=`${sub('S','2')}= ${kw(o.cr.S2)}VA`}
 $('poTri').innerHTML=FIG.tri(t)}
function tab(o){let h='<table><thead><tr><th>Receptor</th><th>P (W)</th><th>cos φ</th><th>φ</th><th>Q (var)</th><th>S (VA)</th><th>I (A)</th></tr></thead><tbody>';
 o.b.det.forEach((d,i)=>{h+=`<tr><td>${NOM[o.idx[i]-1]}</td><td>${nf(d.P,0)}</td><td>${nf(d.cos,2)}</td><td>${nf(d.phi,2)}°</td><td>${nf(d.Q,1)}</td><td>${nf(d.S,1)}</td><td>${nf(d.I,2)}</td></tr>`});
 if(o.con)h+=`<tr><td>Batería de condensadores</td><td>0</td><td>0</td><td>−90°</td><td>${nf(-o.cr.Qc,1)}</td><td>${nf(o.cr.Qc,1)}</td><td>${nf(o.cr.Qc/o.V,2)}</td></tr>`;
 h+=`<tr><td><b>Total</b></td><td><b>${nf(o.fin.P,0)}</b></td><td><b>${nf(o.fin.cos,3)}</b></td><td><b>${nf(Math.atan2(o.fin.Q,o.fin.P)*CA.R2D,2)}°</b></td><td><b>${nf(o.fin.Q,1)}</b></td><td><b>${nf(o.fin.S,1)}</b></td><td><b>${nf(o.fin.I,2)}</b></td></tr></tbody></table>`;
 $('poTab').innerHTML=h+'<p class="muted">Las potencias activas y reactivas se suman; las aparentes y las corrientes, no (la suma de la columna I sería mayor que la corriente total).</p>'}
function kp(o){const c=o.cr;kcards('poK',[['Potencia activa P',kw(o.fin.P)+'W','ΣP'],['Potencia reactiva Q',kw(o.fin.Q)+'var',o.con?'Q₁ − Q<sub>C</sub>':'ΣQ'],['Potencia aparente S',kw(o.fin.S)+'VA','√(P² + Q²)'],['Factor de potencia',nf(o.fin.cos,3),o.con?'corregido':'cos φ = P/S'],
  ['Corriente de línea',nf(o.fin.I,2)+' A','S/V'],['Reactiva de la batería',c?kw(c.Qc)+'var':'—','Q<sub>C</sub> = P·(tg φ₁ − tg φ₂)'],['Capacidad',c?nf(c.C*1e6,1)+' µF':'—','C = Q<sub>C</sub>/(ω·V²)'],['Ahorro de corriente',c?nf(c.red*100,1)+' %':'—',c?`pérdidas en la línea −${nf(c.perd*100,0)} %`:'']])}
function steps(o){if(!o.b.P){$('poSteps').innerHTML='';return}const b=o.b;let h='<p><b>1) Cada receptor:</b> Q = P·tg φ, con φ = arccos(cos φ)</p><ul>';
 b.det.forEach((d,i)=>{h+=`<li>${NOM[o.idx[i]-1]}: ${d.cos>=1?'resistivo, Q = 0':`φ = arccos ${nf(d.cos,2)} = ${nf(d.phi,2)}° ⇒ Q = ${nf(d.P,0)}·tg ${nf(d.phi,2)}° = <b>${nf(d.Q,1)} var</b>`}</li>`});
 h+=`</ul><div class="formula">P = ΣP<sub>i</sub> · Q = ΣQ<sub>i</sub> · S = √(P² + Q²) · cos φ = P/S · I = S/V</div>
 <p><b>2) Instalación</b> (teorema de Boucherot): P = <b>${nf(b.P,0)} W</b> · Q = <b>${nf(b.Q,1)} var</b> · S = √(${nf(b.P,0)}² + ${nf(b.Q,1)}²) = <b>${nf(b.S,1)} VA</b> · cos φ = <b>${nf(b.cos,4)}</b> · I = S/V = <b>${nf(b.I,2)} A</b></p>`;
 if(o.cr){const c=o.cr;h+=`<div class="formula">Q<sub>C</sub> = P·(tg φ₁ − tg φ₂) · C = Q<sub>C</sub>/(ω·V²)</div>
  <p><b>3) Batería:</b> φ₁ = arccos ${nf(b.cos,4)} = ${nf(c.phi1,2)}° · φ₂ = arccos ${nf(o.c2,2)} = ${nf(c.phi2,2)}° ⇒ Q<sub>C</sub> = ${nf(b.P,0)}·(tg ${nf(c.phi1,2)}° − tg ${nf(c.phi2,2)}°) = <b>${nf(c.Qc,1)} var</b></p>
  <p>C = ${nf(c.Qc,1)}/(2π·${o.f}·${nf(o.V,0)}²) = <b>${nf(c.C*1e6,1)} µF</b></p>
  <p><b>4) Resultado:</b> la potencia activa no cambia. S₂ = P/cos φ₂ = <b>${nf(c.S2,1)} VA</b> · I₂ = S₂/V = <b>${nf(c.I2,2)} A</b> (antes ${nf(c.I1,2)} A): ${nf(c.red*100,1)} % menos corriente y ${nf(c.perd*100,1)} % menos pérdidas por efecto Joule en la línea (∝ I²).</p>
  <p class="muted">Por eso las compañías eléctricas penalizan la energía reactiva: con menos corriente valen cables, transformadores e interruptores más pequeños.</p>`}
 $('poSteps').innerHTML=h}
function draw(){if(![1,2,3].some(k=>$('poOn'+k).checked))$('poOn1').checked=true;
 ['poV','poP1','poP2','poP3'].forEach(id=>$(id+'V').textContent=nf(rv(id),id==='poV'?0:1));['poC1','poC3','poCos2'].forEach(id=>$(id+'V').textContent=nf(rv(id),2));
 [1,3].forEach(k=>{$('poP'+k).disabled=$('poC'+k).disabled=!$('poOn'+k).checked});$('poP2').disabled=!$('poOn2').checked;
 const o=st();$('poMsg').innerHTML=!o.need?`<span class="edok">El factor de potencia (${nf(o.b.cos,3)}) ya alcanza el valor deseado: no hace falta batería.</span>`:o.con?`<span class="edok">✔ Batería conectada: cos φ = ${nf(o.c2,2)} y la corriente baja de ${nf(o.cr.I1,1)} A a ${nf(o.cr.I2,1)} A.</span>`:`Hace falta una batería de ${nf(o.cr.Qc/1000,2)} kvar (${nf(o.cr.C*1e6,0)} µF) para llegar a cos φ = ${nf(o.c2,2)}.`;
 circ(o);tri(o);tab(o);kp(o);steps(o)}
document.querySelectorAll('#potencias input[type=range]').forEach(el=>el.addEventListener('input',draw));
document.querySelectorAll('#potencias input[type=checkbox],#potencias select').forEach(el=>el.addEventListener('change',draw));
draw();
window.__pot={st,draw,set:(o)=>{for(const k in o){const el=$(k);if(el.type==='checkbox')el.checked=!!o[k];else el.value=o[k]}draw()}};
})();
