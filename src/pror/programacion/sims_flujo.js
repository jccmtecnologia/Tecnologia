/* ===== Simulación 2 · Diagramas de flujo ===== */
(function(){
clasificador({caja:'sfBox',out:'sfOut',btn:'sfChk',res:'sfRes',filas:PRR.SIMF,ops:PRR.NSF,pre:'sf'});
let k=0,f;const COL=[['T','motor'],['I','D'],['peso','max','total','cajas']],QUE=[r=>[r===0?'parado':'a '+r,'velocidad del motor, de 0 a 255'],r=>[{parar:'parar',izquierda:'izquierda',derecha:'derecha',recto:'recto'}[r],'orden a los motores'],r=>[nf(r,0)+(r===1?' caja':' cajas'),'sin pasar del máximo']];
const datos=()=>({T:rv('flT'),I:$('flI').checked?1:0,D:$('flD').checked?1:0,peso:rv('flP'),max:rv('flX')});
function dibuja(){const q=rv('flK'),s=f.s.slice(0,k+1),a=f.s[k],D=PRR.DIA[q],fin=k===f.s.length-1;$('flFig').innerHTML=FIG.diagrama(q,a.n);
 $('flTab').innerHTML=`<table><thead><tr><th>Paso</th><th class="t">Caja</th>${COL[q].map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${s.map((x,i)=>`<tr${i===k?' class="cur"':''}><td>${i+1}</td><td class="t">${D.nodos[x.n][5].replace('|',' ')}</td>${COL[q].map(c=>`<td>${x.v[c]==null?'—':nf(x.v[c],1)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
 const r=QUE[q](f.r);kcards('flKp',[['Pasos dados',k+1,fin?'recorrido completo':'de momento'],['Preguntas',s.filter(x=>D.nodos[x.n][0]==='de').length,'rombos por los que ha pasado'],['Resultado',fin?r[0]:'—',fin?r[1]:'llega hasta el final']]);
 $('flTxt').textContent=a.t;$('flStep').disabled=$('flEnd').disabled=fin}
function nuevo(){const q=rv('flK');[0,1,2].forEach(i=>{$('flE'+i).hidden=i!==q});['flT','flP','flX'].forEach(i=>{$(i+'V').textContent=nf(rv(i),1)});f=PRR.flujo(q,datos());k=0;dibuja()}
['flT','flP','flX'].forEach(i=>$(i).addEventListener('input',nuevo));['flK','flI','flD'].forEach(i=>$(i).addEventListener('change',nuevo));
$('flStep').addEventListener('click',()=>{if(k<f.s.length-1)k++;dibuja()});$('flEnd').addEventListener('click',()=>{k=f.s.length-1;dibuja()});$('flRes').addEventListener('click',nuevo);
nuevo();
})();
