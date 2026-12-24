/* ===== Simulación 5 · Probar y emprender ===== */
(function(){
clasificador({caja:'acBox',out:'acOut',btn:'acChk',res:'acRes',pre:'ac',ops:PTC.NACT,filas:PTC.ACT});
/* B · paracaídas por versiones */
opta('pcK',PTC.TEL.map((t,i)=>[i,t[0]]));const P0={pcM:60,pcD:30,pcK:0};let log=[];
function pc(){muestra(['pcM','pcD']);const n=log.length,z=n?PTC.versiones(log):null,o=z&&z.o;
 $('pcFig').innerHTML=o?FIG.paraF({q:log[n-1],o}):'<p class="muted" style="padding:14px">Todavía no has lanzado ninguno.</p>';
 $('pcTab').innerHTML=n?`<table><thead><tr><th>Versión</th><th>Baja a</th><th>Carga</th><th>Diámetro</th><th class="t">Material</th></tr></thead><tbody>${log.map((q,i)=>`<tr${i===n-1?' class="cur"':''}><td>${i+1}</td><td>${nf(PTC.cae(q).v,2)} m/s</td><td>${q.m} g</td><td>${q.d} cm</td><td class="t corto">${PTC.TEL[q.k][0]}</td></tr>`).join('')}</tbody></table>`:'';
 kcards('pcKp',[['Velocidad de bajada',o?nf(o.v,2)+' m/s':'—','buena: de 2 a 2,5 m/s'],['Tarda en caer',o?nf(o.t,1)+' s':'—','desde 6 m'],['Se desvía',o?nf(o.x,1)+' m':'—','con viento de 1 m/s; máximo, 3 m'],['Versiones',n,'como mucho se guardan 8']]);
 $('pcTxt').innerHTML=!o?'Ajusta tu paracaídas y pulsa «Lanzar».':{bien:`<span class="pill ok">¡Conseguido!</span> Baja despacio y cae cerca${n>1?`. Han hecho falta ${n} versiones: así se trabaja de verdad.`:' a la primera. Prueba con otra carga.'}`,fuerte:'<span class="pill ko">Cae demasiado fuerte</span> La carga se golpearía. Hace falta más superficie o menos peso.',lejos:'<span class="pill ko">Se lo lleva el viento</span> Baja tan despacio que se va lejos. Hace falta menos superficie o más peso.'}[o.e]+({primera:'',igual:' Es el mismo que antes y cae igual.',mismo:' No está ni más cerca ni más lejos que antes.',mejor:o.e==='bien'?'':' <b>Vas mejor</b> que en la versión anterior.',peor:' <b>Vas peor</b> que en la versión anterior.'}[z.e])+(z.d&&z.d.length>1?` Has cambiado ${lista(z.d.map(i=>PTC.VAR[i]))}: no sabrás qué ha influido más.`:'')}
$('pcGo').addEventListener('click',()=>{log.push({m:rv('pcM'),d:rv('pcD'),k:rv('pcK')});if(log.length>8)log.shift();pc()});$('pcRes').addEventListener('click',()=>{log=[];pon(P0);pc()});['pcM','pcD'].forEach(k=>$(k).addEventListener('input',()=>muestra(['pcM','pcD'])));pon(P0);pc();
/* C · mercadillo */
function mk(){muestra(['mkP','mkQ','mkF']);muestra(['mkC'],1);const p=rv('mkP'),q=rv('mkQ'),o=PTC.puesto({p,q,c:rv('mkC'),f:rv('mkF')});$('mkFig').innerHTML=FIG.puestoF({p,q,o});
 kcards('mkKp',[['Se venden',o.s,`querrían ${o.D} a ${p} €`],['Ingresos',nf(o.I,2)+' €',`${o.s} · ${p} €`],['Gastos',nf(o.G,2)+' €','fabricar y montar el puesto'],[o.B<0?'Pérdida':'Ganancia',nf(Math.abs(o.B),2)+' €','ingresos menos gastos']]);
 $('mkTxt').innerHTML={pierde:'<span class="pill ko">Se pierde dinero</span> Revisa el precio, la cantidad o los gastos.',cero:'<span class="pill ko">Ni ganas ni pierdes</span> Solo cubres los gastos.',sobran:'<span class="pill ko">Has fabricado de más</span>',faltan:'<span class="pill ko">Se agotan</span>',justo:'<span class="pill ok">Cantidad justa</span> Fabricas lo que se vende. ¿Se ganaría más con otro precio?'}[o.e]+(o.so?` Sobran ${plu(o.so,'casa','casas')}.`:'')+(o.fa?` ${o.fa===1?'Una familia se queda':nf(o.fa,0)+' familias se quedan'} sin casa.`:'')}
oye({mkP:4,mkQ:60,mkC:3,mkF:30},mk,'mkRes');
})();
