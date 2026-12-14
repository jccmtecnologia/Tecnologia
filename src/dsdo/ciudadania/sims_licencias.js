/* ===== Simulación 2 · Licencias y propiedad intelectual ===== */
(function(){
const opts=CIU.CC.map(l=>`<option value="${l}">${CIU.nombreCC(l)}</option>`).join('');
$('cbA').innerHTML=opts;$('cbB').innerHTML=opts;$('cbA').value='BY-SA';$('cbB').value='BY-NC';
const si=b=>b?'sí':'no';
function lic(){const com=$('lcCom').value==='1',der=$('lcDer').value!=='0',sa=$('lcDer').value==='sa',l=CIU.construir(com,der,sa),pm=CIU.permisos(l);
 kcards('lcKp',[['Licencia',CIU.nombreCC(l),'código corto: CC '+l],['Uso comercial',si(pm.comercial),pm.comercial?'cualquiera puede venderla':'NC'],['Obras derivadas',pm.derivadas?(pm.compartirIgual?'sí, con la misma licencia':'sí'):'no',pm.derivadas?'':'ND'],['Citar la autoría','siempre','BY']]);return l}
function comb(){const a=$('cbA').value,b=$('cbB').value,r=CIU.combinar(a,b);
 kcards('cbKp',[['¿Se pueden mezclar?',r.ok?'sí':'no',CIU.nombreCC(a)+' + '+CIU.nombreCC(b)],['Licencia de la obra nueva',r.ok?CIU.nombreCC(r.res):'—',r.ok?'como mínimo':'']]);
 $('cbTxt').innerHTML=(r.ok?'<b class="edok">Compatibles.</b> ':'<b class="edko">Incompatibles.</b> ')+r.motivo;
 document.querySelectorAll('#cbTab td[data-ab]').forEach(td=>td.classList.toggle('selc',td.dataset.ab===a+'|'+b));return r}
$('cbTab').innerHTML='<table><thead><tr><th>A \\ B</th>'+CIU.CC.map(l=>`<th>${l}</th>`).join('')+'</tr></thead><tbody>'+CIU.CC.map(a=>`<tr><th>${a}</th>`+CIU.CC.map(b=>{const r=CIU.combinar(a,b);return `<td data-ab="${a}|${b}" class="${r.ok?'edok':'edko'}">${r.ok?r.res:'✗'}</td>`}).join('')+'</tr>').join('')+'</tbody></table>';
$('cbTab').addEventListener('click',e=>{const td=e.target.closest('td[data-ab]');if(!td)return;const [a,b]=td.dataset.ab.split('|');$('cbA').value=a;$('cbB').value=b;comb()});
['lcCom','lcDer'].forEach(id=>$(id).addEventListener('change',lic));['cbA','cbB'].forEach(id=>$(id).addEventListener('change',comb));
lic();comb();window.__lc={lic,comb};
})();
