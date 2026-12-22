/* ===== Simulación 5 · Seguridad y bienestar ===== */
(function(){
clasificador({caja:'amBox',out:'amOut',btn:'amChk',res:'amRes',pre:'am',ops:EDP.NAME,filas:EDP.AME});
opta('ayS',EDP.SIT.map((s,i)=>[i,s[0]]));const A=EDP.PAS.map((_,i)=>'ay'+i);
const oculto=()=>{const s=rv('ayS');$('ayT').textContent=EDP.SIT[s][1];$('ayTxt').textContent='Marca lo que harías y pulsa «Ver si ayuda».';kcards('ayKp',[['Pasos que ayudan','?','los imprescindibles'],['Pasos que empeoran','?','mejor evitarlos'],['Ayuda','ANAR 116 111','gratis, a cualquier hora']])};
$('ayS').addEventListener('change',()=>{A.forEach(k=>{$(k).checked=false});oculto()});A.forEach(k=>$(k).addEventListener('change',oculto));$('ayRes').addEventListener('click',()=>{A.forEach(k=>{$(k).checked=false});oculto()});
$('ayChk').addEventListener('click',()=>{const s=rv('ayS'),o=EDP.plan({s,on:A.map(k=>$(k).checked)}),li=l=>`<ul class="segl">${l.map(i=>`<li>${EDP.PAS[i]}</li>`).join('')}</ul>`;
 kcards('ayKp',[['Pasos que ayudan',o.hec+' de '+o.tot,'los imprescindibles'],['Pasos que empeoran',o.mal.length,'mejor evitarlos'],['Ayuda','ANAR 116 111','gratis, a cualquier hora']]);
 $('ayTxt').innerHTML={bien:'<span class="pill ok">Buen plan</span> ',falta:'<span class="pill ko">Falta algo importante</span> ',peor:'<span class="pill ko">Eso lo empeora</span> '}[o.e]+EDP.SIT[s][3]+(o.mal.length?'<br><b>Evita:</b>'+li(o.mal):'')+(o.fal.length?'<br><b>Añade:</b>'+li(o.fal):'')});oculto();
const L=['A','B','C','D','E'],K=EDP.CTA.map((_,i)=>'cu'+i),F=EDP.CTA.map((_,i)=>'cf'+i);
$('cuBox').innerHTML=EDP.CTA.map((n,i)=>`<div class="cta"><label for="cu${i}">${n}</label><select id="cu${i}">${L.map(l=>`<option value="${l}">Clave ${l}</option>`).join('')}</select><label class="f2" for="cf${i}"><input type="checkbox" id="cf${i}"> <span>Con segundo paso (${n.toLowerCase()})</span></label></div>`).join('');
opta('cuL',EDP.CTA.map((n,i)=>[i,n]));const E={cuL:2,cu0:'A',cu1:'B',cu2:'A',cu3:'A',cu4:'C'};F.forEach(k=>{E[k]=false});
function cu(){const q={k:K.map(k=>$(k).value),f:F.map(k=>$(k).checked),l:rv('cuL')},o=EDP.cuentas(q);$('cuFig').innerHTML=FIG.cuentasF({...q,o});
 kcards('cuKp',[['Cuentas perdidas',o.n+' de 5','por esta filtración'],['Claves distintas',o.dis,'lo ideal son 5'],['Claves que cambiar',o.cam,o.cam===1?'solo esa cuenta':'todas las que la repiten']]);
 $('cuTxt').innerHTML={nadie:'<span class="pill ok">No entra en ninguna</span> El segundo paso la ha frenado. Cambia la clave filtrada igualmente.',una:'<span class="pill ok">Daño limitado</span> Solo cae una cuenta. Cambia su clave y activa el segundo paso.',domino:`<span class="pill ko">Efecto dominó</span> ${o.via[0]?'Con el correo se pueden restablecer las claves de las demás cuentas. Es la que más hay que proteger.':'Has repetido la clave en varias cuentas.'}`}[o.e]}
Object.keys(E).forEach(k=>$(k).addEventListener('change',cu));$('cuRes').addEventListener('click',()=>{pon(E);cu()});pon(E);cu();
})();
$('ayFig').innerHTML=FIG.redF();
