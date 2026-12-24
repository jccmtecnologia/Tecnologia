/* ===== Simulación 4 · Usar con permiso ===== */
(function(){
const P={peM:false,peD:false,peC:false,peS:false};
function pe(){const o=BUI.permiso({m:$('peM').checked,g:$('peD').checked,c:$('peC').checked,s:$('peS').checked}),n=o.filter(x=>!x.length).length;
 $('peTab').innerHTML=`<table><thead><tr><th>Obra</th><th class="t">¿Puedes?</th></tr></thead><tbody>${BUI.OBR.map((b,i)=>`<tr><td class="t">${b[0]}</td><td class="t ${o[i].length?'ko':'ok'}">${o[i].length?'✘ Falta: '+o[i].join(' y '):'✔ Sí'}</td></tr>`).join('')}</tbody></table>`;
 kcards('peKp',[['Puedes usar',n+' de 6','obras, tal como lo has marcado'],['Arreglable citando',o.filter(x=>x.length===1&&x[0].startsWith('citar')).length,'solo falta nombrar al autor']]);
 $('peTxt').innerHTML=n===5?'<span class="pill ok">Todas las que tienen permiso</span> Para la que no indica licencia hay que preguntar.':n>1?'<span class="pill ko">Algunas no</span> Mira qué falta en cada fila.':'<span class="pill ko">Solo una</span> Casi todas piden, como mínimo, nombrar a quien las hizo.'}
Object.keys(P).forEach(k=>$(k).addEventListener('change',pe));$('peRes').addEventListener('click',()=>{pon(P);pe()});pon(P);pe();
opta('ciP',BUI.FIC.map((f,i)=>[i,f.n]));const C=BUI.CAM.map((_,i)=>'ci'+i);$('ciBox').innerHTML=BUI.CAM.map((c,i)=>`<div class="turnoR"><label for="ci${i}">${c}</label><select id="ci${i}"></select><small id="ci${i}R" aria-live="polite"></small></div>`).join('');
const E=[[0,0,1,0,1],[0,1,0,1,2]];
function ci(){const p=rv('ciP'),F=BUI.FIC[p],r=C.map(rv),o=BUI.cita(p,r),t=r.map((x,i)=>F.c[i][x][0]),v=s=>s.startsWith('(');C.forEach((k,i)=>{$(k+'R').innerHTML=`<span class="${o.ok[i]?'edok':'edko'}">${o.ok[i]?'✔':'✘'}</span> ${o.mot[i]}`});
 $('ciVis').innerHTML=`<p>${t[0]}${t[0].endsWith('.')?'':'.'} (${t[1]}). <i>${t[2]}</i>. ${v(t[3])?'':t[3]+'. '}${F.url}${v(t[4])?'':' ['+t[4]+']'}</p>`;
 kcards('ciKp',[['Partes correctas',o.n+' de 5','sin contar la dirección']]);$('ciTxt').innerHTML=o.n===5?'<span class="pill ok">Cita completa</span> Cualquiera puede encontrar la página.':'<span class="pill ko">Se puede mejorar</span> Mira la página y corrige las partes con ✘.'}
const carga=()=>{const p=rv('ciP'),F=BUI.FIC[p];C.forEach((k,i)=>{opta(k,F.c[i].map((o,j)=>[j,o[0]]));$(k).value=E[p][i]});$('ciPag').innerHTML=`<p class="muted">${F.url}</p><h4>${F.tit}</h4><p>${F.pie}</p><p class="muted">Sitio: ${p?'web del Museo del Molino':'Aves de Ciudad'} · Hoy es ${F.hoy}</p>`;ci()};
$('ciP').addEventListener('change',carga);C.forEach(k=>$(k).addEventListener('change',ci));$('ciRes').addEventListener('click',carga);carga();
$('reO').textContent=BUI.ORI;opta('reP',BUI.BOR.map((b,i)=>[i,b[0]]));
function re(){const t=$('reT').value,o=BUI.resumen(t);let h='',i=0;o.w.forEach((w,j)=>{const m=o.c[j]?'':w.q?' class="ci"':null,junta=j&&m!=null&&((o.c[j]&&o.c[j-1])||(!o.c[j]&&w.q&&o.w[j-1].q&&!o.c[j-1]));if(junta)h=h.slice(0,-7)+segu(t.slice(i,w.i))+segu(t.slice(w.i,w.f))+'</mark>';else h+=segu(t.slice(i,w.i))+(m==null?segu(t.slice(w.i,w.f)):`<mark${m}>${segu(t.slice(w.i,w.f))}</mark>`);i=w.f});$('reVis').innerHTML=(h+segu(t.slice(i)))||'<span class="muted">Aquí se marcará lo que coincide.</span>';
 kcards('reKp',[['Copiado sin comillas',nf(o.p,0)+' %',plu(o.co,'palabra','palabras')+' de '+o.n],['Entre comillas',o.ci,'palabras citadas']]);
 $('reTxt').innerHTML={corto:'<span class="pill ko">Muy corto</span> Escribe al menos diez palabras.',copia:'<span class="pill ko">Es una copia</span> Cierra la página original y explícalo como se lo contarías a alguien.',parecido:'<span class="pill ko">Demasiado parecido</span> Cambiar palabras sueltas no basta: cambia la forma de contarlo.',cita:'<span class="pill ko">Casi todo es cita</span> Está bien marcada, pero falta tu parte.',bien:'<span class="pill ok">Con tus palabras</span> Aun así, di de dónde has sacado las ideas.'}[o.e]}
const pone=()=>{$('reT').value=BUI.BOR[rv('reP')][1];re()};$('reP').addEventListener('change',pone);$('reT').addEventListener('input',re);$('reRes').addEventListener('click',()=>{$('reP').value=0;pone()});pone();
})();
