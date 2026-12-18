/* ===== Simulación 4 · Datos y brechas ===== */
(function(){
clasificador({caja:'daBox',out:'daOut',btn:'daChk',res:'daRes',filas:PTD.DATOS,pre:'da',ops:PTD.TTR});
$('brBox').innerHTML=PTD.AREAS.map(([k,n])=>{const b=PTD.BRE[k];return `<label for="br_${k}"><input type="checkbox" id="br_${k}"> <span>${n}: ${b[3].charAt(0).toLowerCase()+b[3].slice(1)} · ${nf(b[6],0)} €/año</span></label>`}).join('')+`<label for="br_glo"><input type="checkbox" id="br_glo"> <span>Todas: formar a la plantilla · ${nf(PTD.CURSO,0)} €/año</span></label>`;
const KS=[...PTD.AREAS.map(a=>a[0]),'glo'],sel=()=>KS.filter(k=>$('br_'+k).checked),pon=l=>KS.forEach(k=>{$('br_'+k).checked=l.includes(k)});
function calc(){
 const t=rv('brT');$('brTV').textContent=nf(t,0);const s=sel(),r=PTD.brechas(s),mal=r.l.filter(q=>q.r>t),pe=r.l.reduce((a,b)=>b.r>a.r?b:a);
 kcards('brKp',[['Áreas por encima del límite',nf(mal.length,0)+' de 7','riesgo mayor que '+nf(t,0)],['Riesgo más alto',nf(pe.r,0),pe.n],['Suma de riesgos',nf(r.l.reduce((a,q)=>a+q.r,0),0),'sin medidas: '+nf(r.l.reduce((a,q)=>a+q.r0,0),0)],['Coste de las medidas',nf(r.c,0)+' €/año',nf(s.length,0)+' de 8 medidas']]);
 $('brFig').innerHTML=FIG.matriz(r.l,t);
 $('brTab').innerHTML='<table><thead><tr><th>Área</th><th class="t">Brecha posible</th><th>Antes (P × I)</th><th>Ahora (P × I)</th></tr></thead><tbody>'+r.l.map(q=>`<tr><td>${q.n}</td><td class="t">${PTD.BRE[q.k][0]}</td><td>${q.p0} × ${q.i0} = ${q.r0}</td><td${q.r<=t?' class="on"':''}>${q.p} × ${q.i} = ${q.r}</td></tr>`).join('')+'</tbody></table>';
 $('brTxt').innerHTML=mal.length?`<span class="pill ko">Riesgo sin tratar</span> ${mal.length===1?'Supera':'Superan'} el límite: ${mal.map(q=>q.n).join(', ')}.`:'<span class="pill ok">Dentro del límite</span> Todas las áreas tienen un riesgo aceptable. Habrá que revisarlo cuando cambie algo.'}
MEM.rie=()=>{const s=sel(),r=PTD.brechas(s),t=rv('brT');return {t,med:s.map(k=>k==='glo'?'formar a toda la plantilla':PTD.NOM[k]+': '+PTD.BRE[k][3].charAt(0).toLowerCase()+PTD.BRE[k][3].slice(1)).join('; ')||'ninguna',c:nf(r.c,0),mal:r.l.filter(q=>q.r>t).map(q=>q.n).join(', ')||'ninguna'}};
KS.forEach(k=>$('br_'+k).addEventListener('change',calc));$('brT').addEventListener('input',calc);
$('brBest').addEventListener('click',()=>{const m=PTD.minima(rv('brT'));if(m){pon(m.sel);calc();$('brTxt').innerHTML=`<span class="pill ok">Al menor coste</span> De las 256 combinaciones, ninguna cumple el límite por menos de ${nf(m.c,0)} €/año.`}else{pon(KS);calc();$('brTxt').innerHTML='<span class="pill ko">Imposible</span> Ni con todas las medidas se llega a ese límite: habría que buscar otras o aceptar más riesgo.'}});
$('brRes').addEventListener('click',()=>{$('brT').value=6;pon([]);calc()});
calc();
})();
