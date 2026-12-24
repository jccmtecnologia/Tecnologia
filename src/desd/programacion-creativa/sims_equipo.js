/* ===== Simulación 4 · Equipo ===== */
(function(){
/* A · comparar soluciones */
const E={cmK:3,cmN:6,cmU:1};
function cm(){const q={k:rv('cmK'),n:rv('cmN'),u:rv('cmU')},o=PCR.compara(q);['cmK','cmN','cmU'].forEach(c=>{$(c+'V').textContent=rv(c)});$('cmFig').innerHTML=FIG.barras(o);
 $('cmTab').innerHTML=`<table><thead><tr><th>Solución</th><th>Bloques</th><th>Cambios</th></tr></thead><tbody>${PCR.SOL.map((s,i)=>`<tr${o.g.includes(i)?' class="best"':''}><td>${s}</td><td>${nf(o.b[i])}</td><td>${nf(o.c[i])}</td></tr>`).join('')}</tbody></table>`;
 $('cmTxt').innerHTML=(o.g.length>1?`<span class="pill ok">Empate</span> ${o.g.map(i=>'«'+PCR.SOL[i]+'»').join(' y ')} ocupan lo mismo. `:`<span class="pill ok">La más corta: ${PCR.SOL[o.g[0]].toLowerCase()}</span> `)+(o.c[0]===1?'Con una sola farola, repetir no ahorra nada.':'Fíjate también en los cambios: cuantos menos sitios haya que tocar, menos fallos.')}
Object.keys(E).forEach(c=>$(c).addEventListener('input',cm));$('cmRes').addEventListener('click',()=>{pon(E);cm()});pon(E);cm();
/* B · repartir */
const N=PCR.TAR.map((_,i)=>'rp'+i);$('rpBox').innerHTML=PCR.TAR.map((t,i)=>`<div class="clrow ancho"><label for="${N[i]}">${i+1} · ${t[0]} <small>(${plu(t[1],'sesión','sesiones')}${t[2].length?'; después de '+t[2].map(j=>j+1).join(', ').replace(/, (\d)$/,' y $1'):''})</small></label><select id="${N[i]}"></select></div>`).join('');N.forEach(k=>opta(k,PCR.GEN.map((g,i)=>[i,g])));
function rp(){const o=PCR.reparte(N.map(rv));$('rpFig').innerHTML=FIG.agenda(o);kcards('rpKp',[['Terminan en',plu(o.fin,'sesión','sesiones'),'el plazo son 6'],...PCR.GEN.map((g,i)=>[g,plu(o.car[i],'sesión','sesiones'),'de trabajo'])]);
 $('rpTxt').innerHTML={sin:'<span class="pill ko">Alguien se queda fuera</span> En un equipo, todo el mundo aporta.',mucho:'<span class="pill ko">Demasiado para una persona</span> Nadie debería pasar de 4 sesiones.',larga:'<span class="pill ko">No llegáis</span> Alguien tiene dos tareas que podrían hacerse a la vez. Pásale una a otra persona.',bien:'<span class="pill ok">Buen reparto</span> Todo el mundo trabaja y llegáis a tiempo.'}[o.e]}
N.forEach(c=>$(c).addEventListener('input',rp));const cero=()=>{N.forEach(k=>{$(k).value=0});rp()};$('rpRes').addEventListener('click',cero);cero();
/* C · trabajar juntos */
clasificador({caja:'juBox',out:'juOut',btn:'juChk',res:'juRes',pre:'ju',ops:PCR.NCOL,filas:PCR.COL});
})();
