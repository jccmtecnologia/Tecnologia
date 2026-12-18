/* ===== Simulación 5 · Seguridad y regulación ===== */
(function(){
clasificador({caja:'peBox',out:'peOut',btn:'peChk',res:'peRes',filas:DAT.PER,pre:'pe',ops:[['no','dato no personal'],['si','dato personal'],['es','categoría especial']]});
const ZN={equipo:'En cada equipo',sistema:'En el sistema (red, servidores y copias)',global:'Global (personas y organización)'};
$('meBox').innerHTML=Object.keys(ZN).map(z=>`<h4>${ZN[z]}</h4>`+DAT.MED.filter(m=>m.z===z).map(m=>`<label for="me_${m.id}"><input type="checkbox" id="me_${m.id}"> <span>${m.n} · ${nf(m.c,0)} €/año</span></label>`).join('')).join('');
const sel=()=>DAT.MED.filter(m=>$('me_'+m.id).checked).map(m=>m.id);
function calc(){
 const P=rv('meP');$('mePV').textContent=nf(P,0);const s=sel(),r=DAT.riesgo(s),z=new Set(DAT.MED.filter(m=>s.includes(m.id)).map(m=>m.z)).size;
 kcards('meKp',[['Pérdida esperada inicial',nf(r.ini,0)+' €/año','sin medidas'],['Pérdida esperada actual',nf(r.res,2)+' €/año','con tus medidas'],['Coste de las medidas',nf(r.c,0)+' €/año',r.c<=P?'dentro del presupuesto':'supera el presupuesto'],['Coste total',nf(r.tot,2)+' €/año','medidas + pérdida esperada'],['Ahorro',nf(r.ah,2)+' €/año','respecto a no hacer nada'],['Riesgo reducido',nf((1-r.res/r.ini)*100,2)+' %','nunca llega al 100 %'],['Ámbitos cubiertos',nf(z,0)+' de 3','equipo, sistema y global']]);
 $('meFig').innerHTML=FIG.riesgos(r);
 $('meTxt').innerHTML=!s.length?'Elige medidas y observa qué amenazas reducen.':r.c>P?`<span class="pill ko">Fuera de presupuesto</span> Sobran ${nf(r.c-P,0)} €.`:z<3?'<span class="pill ko">Defensa incompleta</span> Falta algún ámbito: un buen cortafuegos no sirve si se comparte la contraseña.':'<span class="pill ok">Defensa en profundidad</span> Hay medidas en los tres ámbitos: si una falla, queda otra.'}
DAT.MED.forEach(m=>$('me_'+m.id).addEventListener('change',calc));$('meP').addEventListener('input',calc);
const pon=l=>DAT.MED.forEach(m=>{$('me_'+m.id).checked=l.includes(m.id)});
$('meBest').addEventListener('click',()=>{const m=DAT.mejor(rv('meP'));pon(m.sel);calc();$('meTxt').innerHTML=m.sel.length?`<span class="pill ok">Menor coste total</span> De las 256 combinaciones, esta deja el total en ${nf(m.tot,0)} €/año.`:'<span class="pill ko">Sin opciones</span> Con ese presupuesto no cabe ninguna medida.'});
$('meRes').addEventListener('click',()=>{$('meP').value=3000;pon([]);calc()});
calc();
})();
