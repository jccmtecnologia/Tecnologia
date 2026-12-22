/* ===== Simulación 3 · Tecnologías de planta y de negocio ===== */
(function(){
const N=id=>DIG.TEC.find(t=>t.id===id).n;
$('teBox').innerHTML=['planta','negocio','ambas'].map(z=>`<h4>${{planta:'En planta (OT)',negocio:'En negocio (IT)',ambas:'Une las dos'}[z]}</h4>`+DIG.TEC.filter(t=>t.z===z).map(t=>`<label for="te_${t.id}"><input type="checkbox" id="te_${t.id}"${['sen','gma'].includes(t.id)?' checked':''}> <span>${t.n} · ${nf(t.c,1)} k€ → ${nf(t.b,1)} k€/año${t.r.length?` <small class="muted">(necesita ${t.r.map(q=>N(q).split(' (')[0]).join(' y ')})</small>`:''}</span></label>`).join('')).join('');
const sel=()=>DIG.TEC.filter(t=>$('te_'+t.id).checked).map(t=>t.id);
function calc(){
 const P=rv('teP'),Y=rv('teY');$('tePV').textContent=nf(P,0);$('teYV').textContent=nf(Y,0);
 const s=sel(),r=DIG.cartera(s,{P,Y});
 kcards('teKp',[['Coste',nf(r.c,1)+' k€',r.cabe?'dentro del presupuesto':'supera el presupuesto'],['En planta',nf(r.cp,1)+' k€','tecnologías OT'],['En negocio',nf(r.cn,1)+' k€','tecnologías IT'],['Beneficio anual',nf(r.b,1)+' k€/año','solo las que tienen sus requisitos'],['Recuperación',r.pay===null?'—':nf(r.pay,2)+' años','coste / beneficio anual'],['Valor de la cartera',nf(r.valor,1)+' k€','beneficio en '+nf(Y,0)+' años − coste']]);
 $('teFig').innerHTML=FIG.cartera(r,P,Y);
 $('teTxt').innerHTML=!s.length?'Elige al menos una tecnología.':r.faltan.length?`<span class="pill ko">Faltan requisitos</span> Sin beneficio todavía: ${r.faltan.map(N).join('; ')}. Les faltan datos de otra tecnología.`:!r.cabe?`<span class="pill ko">Fuera de presupuesto</span> Sobran ${nf(r.c-P,1)} k€.`:`<span class="pill ok">Cartera viable</span> Valor de ${nf(r.valor,1)} k€ en ${nf(Y,0)} ${Y===1?'año':'años'}. ¿Es la mejor posible? Compruébalo.`}
DIG.TEC.forEach(t=>$('te_'+t.id).addEventListener('change',calc));['teP','teY'].forEach(k=>$(k).addEventListener('input',calc));
$('teBest').addEventListener('click',()=>{const m=DIG.mejor({P:rv('teP'),Y:rv('teY')});DIG.TEC.forEach(t=>{$('te_'+t.id).checked=m.sel.includes(t.id)});calc();
 $('teTxt').innerHTML=m.sel.length?`<span class="pill ok">Mejor cartera</span> De las 2048 combinaciones, esta da el mayor valor: ${nf(m.valor,1)} k€ con ${nf(m.c,1)} k€ de inversión.`:'<span class="pill ko">Ninguna compensa</span> Con este plazo y este presupuesto, ninguna cartera recupera su coste.'});
$('teRes').addEventListener('click',()=>{DIG.TEC.forEach(t=>{$('te_'+t.id).checked=['sen','gma'].includes(t.id)});$('teP').value=90;$('teY').value=5;calc()});
$('teReq').innerHTML=FIG.requisitos();calc();
})();
