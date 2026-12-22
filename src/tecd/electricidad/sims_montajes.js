/* ===== Simulación 3 · Serie, paralelo y mixto ===== */
(function(){
const EJ={moK:'s',moV:6,mo1:30,mo2:30,mo3:30};
function calc(){const o={k:$('moK').value,V:rv('moV'),R:[1,2,3].map(i=>rv('mo'+i)),ok:[1,2,3].map(i=>!$('mf'+i).checked)},r=ELD.montaje(o);['moV','mo1','mo2','mo3'].forEach(k=>{$(k+'V').textContent=nf(rv(k),1)});
 $('moFig').innerHTML=FIG.mont({...o,r});
 $('moTab').innerHTML=`<table><thead><tr><th>Lámpara</th><th>Tensión (V)</th><th>Intensidad (mA)</th><th>Potencia (W)</th></tr></thead><tbody>${r.L.map((l,i)=>`<tr><td>L${i+1}${o.ok[i]?'':' (fundida)'}</td><td>${nf(l.V,2)}</td><td>${nf(l.I*1000,2)}</td><td>${nf(l.P,3)}</td></tr>`).join('')}</tbody></table>`;
 kcards('moKp',[['Resistencia equivalente',isFinite(r.Req)?nf(r.Req,2)+' Ω':'circuito abierto','lo que «ve» la pila'],['Intensidad total',nf(r.I*1000,2)+' mA','la que da la pila'],['Potencia total',nf(r.P,3)+' W','suma de las tres']]);
 const n=o.ok.filter(x=>!x).length,luz=r.L.filter(l=>l.P>1e-6),mx=Math.max(...r.L.map(l=>l.P)),ig=luz.every(l=>Math.abs(l.P-mx)<1e-3*mx),q=r.L.map((l,i)=>mx>0&&l.P>mx*(1-1e-3)?'L'+(i+1):'').filter(Boolean).join(' y ');
 $('moTxt').innerHTML=!luz.length?'<span class="pill ko">Todo apagado</span> No queda ningún camino cerrado para la corriente.':(n?`<span class="pill ko">${n===1?'Una fundida':n+' fundidas'}</span> ${luz.length===3-n?'Las demás siguen luciendo por su propio camino. ':'Alguna lámpara sana también se ha apagado. '}`:'<span class="pill ok">Todas lucen</span> ')+(ig?luz.length>1?'Lucen igual.':'':'La que más luce: '+q+'.')}
[...Object.keys(EJ),'mf1','mf2','mf3'].forEach(k=>$(k).addEventListener('input',calc));
$('moRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});[1,2,3].forEach(i=>{$('mf'+i).checked=false});calc()});
calc();
})();
