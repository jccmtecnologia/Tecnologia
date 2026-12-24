/* ===== Simulación 2 · Elegir el material ===== */
(function(){
$('enK').innerHTML=MTT.ENC.map((e,i)=>`<option value="${i}">${e[0]}</option>`).join('');$('enM').innerHTML=MTT.CAN.map(k=>`<option value="${k}">${MTT.MAT[k][0]}</option>`).join('');
function enc(){const i=rv('enK'),k=$('enM').value,o=MTT.encargo(i,k),c=MTT.ENC[i][1];$('enFig').innerHTML=FIG.casaF(i,o.ok);
 $('enLs').innerHTML=c.map((p,j)=>`<li><span class="${o.c[j]?'edok':'edko'}">${o.c[j]?'✔ Sí':'✘ No'}</span> · ${MTT.COND[p]}</li>`).join('');
 kcards('enKp',[['Condiciones cumplidas',o.n+' de '+c.length,MTT.MAT[k][0]],['Densidad',nf(MTT.MAT[k][2],2)+' g/cm³',MTT.tiene(k,'ligero')?'ligero (menos de 1,5)':'no es ligero'],['Materiales que sirven',nf(o.sol.length,0)+' de '+MTT.CAN.length,'cumplen todas las condiciones']]);
 $('enTxt').innerHTML=o.ok?`<span class="pill ok">Sirve</span> ${o.sol.length>1?'Hay otros que también: compara precio, acabado y facilidad de trabajo.':'Es el único de la lista que lo cumple todo.'}`:'<span class="pill ko">No sirve</span> Falla en alguna condición. Prueba otro.'}
['enK','enM'].forEach(k=>$(k).addEventListener('change',enc));enc();
const EJ={pdT:3,pdL:5,pdP:5,pdH:5,pdA:5};
function tabla(){const o=MTT.matriz({t:rv('pdT'),w:['pdL','pdP','pdH','pdA'].map(rv)}),N=k=>MTT.MAT[k][0];Object.keys(EJ).forEach(k=>{$(k+'V').textContent=nf(rv(k),0)});$('pdFig').innerHTML=FIG.notasF(o);
 $('pdTb').innerHTML='<table><thead><tr><th>Material</th><th>Ligero</th><th>Barato</th><th>Huella</th><th>Lluvia</th><th>Nota</th></tr></thead><tbody>'+o.f.map(x=>`<tr${o.g===x?' class="best"':''}><td>${N(x.k)}</td>${x.n.map(v=>`<td>${nf(v,1)}</td>`).join('')}<td>${nf(x.T,2)}</td></tr>`).join('')+'</tbody></table>';
 const g=o.g;kcards('pdKp',g?[['Nota del ganador',nf(g.T,2)+' de 10',N(g.k)],['Masa del panel',nf(g.m,0)+' g','densidad · volumen'],['Precio del material',nf(g.p,2)+' €','orientativo'],['Huella',nf(g.h,2)+' kg CO₂e','con material nuevo']]:[['Nota del ganador','—','todos los pesos son 0']]);
 $('pdTxt').innerHTML=g?'El grosor cambia la masa, el precio y la huella, pero <b>no la nota</b>: a todos les afecta igual.':'<span class="pill ko">Sin criterio</span> Da importancia a algo: con todo a 0 no se puede decidir.'}
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',tabla));$('pdRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});tabla()});tabla();
})();
