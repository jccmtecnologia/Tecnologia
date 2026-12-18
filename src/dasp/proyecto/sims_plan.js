/* ===== Simulación 3 · Plan y cuentas ===== */
(function(){
$('plR').innerHTML=PTD.TAR.map(t=>`<option value="${t[0]}">${t[1]}</option>`).join('');
const EJ={plS:0,plU:100,plM:12};
const lee=()=>{const p=PTD.plan({ret:$('plR').value,sem:rv('plS'),serie:$('plE').checked});return {p,c:PTD.caja(p,rv('plU')/100,rv('plM')/100)}};
function calc(){
 Object.keys(EJ).forEach(k=>{$(k+'V').textContent=nf(rv(k),0)});const {p,c}=lee(),k=$('plR').value,s=rv('plS'),b=PTD.plan({ret:k,sem:0,serie:$('plE').checked}),h0=b.l.find(q=>q.k===k).h,dif=p.fin-b.fin;
 kcards('plKp',[['Duración',nf(p.fin,0)+' semanas',nf(p.fin*12/52,1)+' meses'],['Tareas críticas',nf(p.l.filter(q=>q.h===0).length,0)+' de 9','sin ningún margen'],['Margen de la tarea elegida',nf(h0,0)+' semanas','antes del retraso'],['El final se retrasa',nf(dif,0)+' semanas','por '+nf(s,0)+' de retraso'],['Coste total',nf(c.tot,0)+' €','nueve tareas'],['Dinero que hay que adelantar',nf(-c.min,0)+' €','el peor momento'],['Se recupera',c.rec==null?'Nunca':nf(c.rec*12/52,1)+' meses',c.rec==null?'en 10 años':'desde el comienzo'],['Resultado a los 5 años',nf(c.cin,0)+' €','ahorros menos gastos']]);
 $('plFig').innerHTML=FIG.gantt(p,k);$('plFig2').innerHTML=FIG.dinero(c,p.fin);
 $('plTab').innerHTML='<table><thead><tr><th>Tarea</th><th class="t">Necesita</th><th>Semanas</th><th>Empieza</th><th>Acaba</th><th>Margen</th><th>Coste (€)</th><th>Ahorro (€/mes)</th></tr></thead><tbody>'+p.l.map((q,i)=>`<tr${q.h===0?' class="best"':''}><td>${q.n}</td><td class="t">${PTD.TAR[i][3].map(x=>PTD.TAR.find(t=>t[0]===x)[1].split(':')[0]).join(' y ')||'—'}</td><td>${q.d}</td><td>${q.i}</td><td>${q.f}</td><td>${q.h}</td><td>${nf(PTD.TAR[i][4],0)}</td><td>${nf(PTD.TAR[i][5],0)}</td></tr>`).join('')+'</tbody></table>';
 $('plTxt').innerHTML=$('plE').checked?'<span class="pill ko">Todo en fila</span> Ninguna tarea tiene margen y el proyecto se alarga. Haz a la vez lo que no depende de lo demás.':!s?'<span class="pill ok">Plan inicial</span> Elige una tarea y retrásala: ¿se mueve el final?':dif===0?'<span class="pill ok">Absorbido</span> La tarea tenía margen: el proyecto acaba igual.':dif===s?'<span class="pill ko">Tarea crítica</span> Cada semana de retraso es una semana más de proyecto.':'<span class="pill ko">Margen agotado</span> Parte del retraso se absorbe, pero la tarea ha pasado a ser crítica.';
 if(c.rec==null)$('plTxt').innerHTML+=' Además, con ese aprovechamiento los ahorros no pagan el proyecto: la tecnología que nadie usa solo cuesta.'}
MEM.pla=()=>{const {p,c}=lee();return {fin:p.fin,cri:p.l.filter(q=>q.h===0).map(q=>q.n.split(':')[0]).join(', '),tot:nf(c.tot,0),max:nf(-c.min,0),rec:c.rec==null?'no se recupera en 10 años':nf(c.rec*12/52,1)+' meses',cin:nf(c.cin,0)}};
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',calc));['plR','plE'].forEach(k=>$(k).addEventListener('change',calc));
$('plRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});$('plR').value='erp';$('plE').checked=false;calc()});
$('plR').value='erp';calc();
})();
