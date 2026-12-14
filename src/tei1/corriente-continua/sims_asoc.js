/* ===== Simulación 2 · Asociación de resistencias ===== */
(function(){
$('asTopo').innerHTML=Object.entries(CC.TOPO).map(([k,t])=>`<option value="${k}">${t.n}</option>`).join('');
function pinta(){
 const t=$('asTopo').value,V=rv('asV'),R=[1,2,3].map(i=>rv('asR'+i));
 $('asVV').textContent=nf(V,1);R.forEach((r,i)=>$('asR'+(i+1)+'V').textContent=nf(r,0));
 const x=CC.red(t,V,...R);
 $('asFig').innerHTML=FIG.red(t,x);
 kcards('asKp',[['R equivalente',nf(x.Req,2)+' Ω',CC.TOPO[t].f],['Intensidad total',eng(x.I,'A'),'I = V / R eq'],['Potencia de la fuente',eng(x.P,'W'),'P = V · I'],['Suma de potencias',eng(x.Pr,'W'),'ΣP de las resistencias']]);
 $('asTab').innerHTML='<div class="tblwrap"><table><thead><tr><th>Resistencia</th><th>R (Ω)</th><th>V (V)</th><th>I</th><th>P</th></tr></thead><tbody>'+x.b.map(b=>`<tr><td>${b.n}</td><td>${nf(b.R,0)}</td><td>${nf(b.V,3)}</td><td>${eng(b.I,'A',3)}</td><td>${eng(b.P,'W',3)}</td></tr>`).join('')+'</tbody></table></div>';
 $('asTxt').innerHTML=t==='serie'?'En serie circula la <b>misma intensidad</b> por las tres y las tensiones se reparten: V₁ + V₂ + V₃ = V.':t==='paralelo'?'En paralelo las tres soportan la <b>misma tensión</b> y las intensidades se suman: I = I₁ + I₂ + I₃. La equivalente es menor que la menor de las tres.':'En la mixta se resuelve por partes: primero el grupo en paralelo, que se sustituye por su equivalente, y después la serie.'}
['asTopo','asV','asR1','asR2','asR3'].forEach(id=>$(id).addEventListener('input',pinta));
$('asRes').addEventListener('click',()=>{$('asTopo').value='mixta1';$('asV').value=12;$('asR1').value=100;$('asR2').value=200;$('asR3').value=300;pinta()});
pinta();window.__as={pinta};
})();
