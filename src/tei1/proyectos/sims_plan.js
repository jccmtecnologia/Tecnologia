/* ===== Simulación 1 · Planificación del proyecto ===== */
(function(){
const IDS=['gtA','gtB','gtC','gtD','gtE','gtF','gtG','gtH'];
function gantt(){
 const o={d:IDS.map(rv),hd:rv('gtHd'),eur:rv('gtEur'),ret:rv('gtRet'),tr:$('gtTr').value};
 IDS.forEach((id,i)=>{$(id+'V').textContent=nf(o.d[i],0)});[['gtRetV',o.ret],['gtHdV',o.hd],['gtEurV',o.eur]].forEach(([i,x])=>{$(i).textContent=nf(x,0)});
 const r=PRY.gantt(o),base=PRY.gantt({...o,ret:0}),t=r.T.find(x=>x.id===o.tr),t0=base.T.find(x=>x.id===o.tr);
 kcards('gtKp',[['Duración del proyecto',nf(r.dur,0)+' días','fin de la última tarea'],['Camino crítico',r.crit.join(' → '),'tareas sin holgura'],['Retraso del proyecto',nf(r.dur-base.dur,0)+' días','por el retraso de '+o.tr],
  ['Holgura de '+o.tr+' sin retraso',nf(t0.H,0)+' días','LS − ES'],['Horas de trabajo',nf(r.horas,0)+' h','Σ días · personas · '+nf(o.hd,0)+' h'],['Coste del trabajo',nf(r.coste,0)+' €','horas · '+nf(o.eur,0)+' €/h'],
  ['Máximo de personas a la vez',nf(r.cmax,0),'carga diaria más alta'],['Holgura total',nf(r.hol,0)+' días','suma de las holguras']]);
 $('gtFig').innerHTML=FIG.gantt(r);
 $('gtTab').innerHTML='<table><thead><tr><th>Tarea</th><th>Precede</th><th>d</th><th>ES</th><th>EF</th><th>LS</th><th>LF</th><th>Holgura</th></tr></thead><tbody>'+r.T.map(x=>`<tr${x.crit?' class="best"':''}><td>${x.id} · ${x.c}</td><td>${x.pre.join(', ')||'—'}</td><td>${x.d}</td><td>${x.ES}</td><td>${x.EF}</td><td>${x.LS}</td><td>${x.LF}</td><td>${x.H}</td></tr>`).join('')+'</tbody></table>';
 $('gtTxt').innerHTML=o.ret===0?`Las tareas <b>${r.crit.join(', ')}</b> forman el <b>camino crítico</b>: cualquier retraso en ellas retrasa el proyecto entero. Las demás tienen holgura y pueden empezar más tarde sin consecuencias.`
  :r.dur===base.dur?`<span class="pill ok">Sin efecto</span> La tarea ${o.tr} tenía <b>${t0.H} días</b> de holgura y se ha retrasado ${o.ret}: el proyecto sigue terminando el día ${r.dur}. ${t.crit?'Pero ahora es <b>crítica</b>: ya no admite más retraso.':''}`
  :`<span class="pill ko">Proyecto retrasado</span> La tarea ${o.tr} tenía ${t0.H} días de holgura y se ha retrasado ${o.ret}: el proyecto se alarga <b>${r.dur-base.dur} días</b>. Para recuperar el plazo habría que acortar tareas críticas (más personas, trabajo en paralelo) o reducir el alcance.`}
IDS.concat(['gtHd','gtEur','gtRet']).forEach(id=>$(id).addEventListener('input',gantt));$('gtTr').addEventListener('change',gantt);
$('gtRes').addEventListener('click',()=>{PRY.TAREAS.forEach((t,i)=>{$(IDS[i]).value=t.d});[['gtHd',2],['gtEur',15],['gtRet',0]].forEach(([k,x])=>{$(k).value=x});$('gtTr').value='E';gantt()});
gantt();
function agil(){
 const o={P:rv('agP'),hecho:rv('agH'),w:rv('agW'),v:[rv('agV1'),rv('agV2'),rv('agV3')]};
 [['agPV',o.P],['agHV',o.hecho],['agWV',o.w],['agV1V',o.v[0]],['agV2V',o.v[1]],['agV3V',o.v[2]]].forEach(([i,x])=>{$(i).textContent=nf(x,0)});
 const r=PRY.agil(o);
 kcards('agKp',[['Velocidad media',nf(r.vm,2)+' puntos/sprint','media de los 3 últimos'],['Puntos pendientes',nf(r.pend,0),'pila − terminados'],['Avance',nf(r.av*100,1)+' %','terminados / pila'],
  ['Sprints que faltan',r.n===null?'—':nf(r.n,0),'⌈pendientes / velocidad⌉'],['Semanas que faltan',r.n===null?'—':nf(r.sem,0)+' semanas','sprints · '+nf(o.w,0)+' semanas'],['Carga del último sprint',r.n===null?'—':nf(r.ult,2)+' puntos','lo que queda para el final']]);
 $('agFig').innerHTML=FIG.agil(r,o);
 $('agTxt').innerHTML=r.n===null?`<span class="pill ko">Sin velocidad</span> Si el equipo no ha terminado nada en los últimos sprints no se puede prever el final: hay que revisar los bloqueos en la retrospectiva.`
  :r.n===0?`<span class="pill ok">Pila vacía</span> Todo el trabajo previsto está terminado.`
  :`Con ${nf(r.vm,2)} puntos por sprint faltan <b>${r.n} sprints</b> (${r.sem} semanas). Es una <b>previsión</b>: se recalcula al final de cada sprint con la velocidad real, y la pila puede cambiar si el cliente prioriza otras historias.`}
['agP','agH','agW','agV1','agV2','agV3'].forEach(id=>$(id).addEventListener('input',agil));
agil();
})();
