/* ===== Simulación 2 · Kanban (límite WIP, flujo acumulado, ley de Little) y Scrum (sprints y gráfico de quemado) ===== */
(function(){
const nf=KIT.nf,esc=KIT.esc;let view='kb';
$('kbPre').innerHTML=Object.entries(PJ.KB_TASKS).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('');
let S=PJ.kbNew('robot');
const COLS=['Por hacer','En curso','Revisión','Hecho'];
function kbDraw(){const wip=rv('kbWip'),pp=rv('kbPeople');$('kbWipV').textContent=wip;$('kbPeopleV').textContent=pp;
 const inP=S.tasks.filter(t=>t.col===1||t.col===2).length;
 $('kbBoard').innerHTML=COLS.map((c,k)=>{const ts=S.tasks.filter(t=>t.col===k),full=(k===1||k===2)&&inP>=wip;
  return `<div class="bcol${full&&k===1?' full':''}"><h4><span>${c}</span><span class="muted">${ts.length}${k===1?` · WIP ${inP}/${wip}`:''}</span></h4>${ts.map(t=>`<div class="kcardt${k===3?' done':''}"><div class="kt"><span>${esc(t.n)}</span><span class="muted">${t.e} d</span></div>${k===1?`<div class="bar"><i style="width:${(1-t.left/t.e)*100}%"></i></div>`:''}${k===3?`<small class="muted">días ${t.start}–${t.end}</small>`:''}</div>`).join('')}</div>`}).join('');
 $('kbCfd').innerHTML=FIG.cfd(S.hist,{W:KIT.fw('kbCfd',520)});
 const st=PJ.kbStats(S),end=S.tasks.every(t=>t.col===3);
 kcards('kbKp',[['Día',String(S.day),end?'proyecto terminado':'pulsa «Un día»'],['Tareas terminadas',`${st.done} de ${S.tasks.length}`,'columna «Hecho»'],['Rendimiento',st.days?nf(st.thr,2)+' tareas/día':'—','terminadas / días'],['Plazo medio de cada tarea',st.done?nf(st.avgLT,2)+' días':'—','de empezar a terminar']]);
 let tx='';if(!S.day)tx=`El equipo tiene ${pp} persona${pp>1?'s':''}. Cada día se empiezan tareas hasta llenar el límite de trabajo en curso (WIP): «En curso» y «Revisión» juntas no pueden pasar de ${wip}.`;
 else if(end)tx=`<b>Proyecto terminado en ${S.day} días.</b> Ley de Little: WIP medio / rendimiento = ${nf(st.wipAvg,2)} / ${nf(st.thr,3)} = <b>${nf(st.wipAvg/st.thr,2)} días</b>, igual que el plazo medio de cada tarea (${nf(st.avgLT,2)}). ${wip>pp+1?'<span class="edko">Con tantas tareas a la vez, cada una avanza despacio y se pierde tiempo cambiando de tarea: baja el límite WIP y compara.</span>':wip<pp?'<span class="edko">Con un límite tan bajo hay personas sin tarea. Súbelo hasta el número de personas.</span>':'<span class="edok">Con un límite parecido al número de personas, cada tarea fluye sin esperas: «deja de empezar y empieza a terminar».</span>'}`;
 else tx=`Hay ${inP} tarea${inP===1?'':'s'} en curso o en revisión. ${S.tasks.filter(t=>t.col===1).length>pp?'Hay más tareas en curso que personas: se reparten el tiempo y rinden menos.':''}`;
 $('kbTxt').innerHTML=tx}
function kbReset(){S=PJ.kbNew($('kbPre').value);kbDraw()}
function kbStep(){if(S.tasks.every(t=>t.col===3))return;PJ.kbDay(S,rv('kbWip'),rv('kbPeople'));kbDraw()}
function kbRun(){let n=0;while(S.tasks.some(t=>t.col<3)&&n<200){PJ.kbDay(S,rv('kbWip'),rv('kbPeople'));n++}kbDraw()}
$('kbDay').addEventListener('click',kbStep);$('kbRun').addEventListener('click',kbRun);$('kbReset').addEventListener('click',kbReset);$('kbPre').addEventListener('change',kbReset);
['kbWip','kbPeople'].forEach(id=>$(id).addEventListener('input',()=>{if(S.day)kbReset();else kbDraw()}));
/* ---------- Scrum ---------- */
function sc(){const vel=rv('scVel'),days=+$('scDays').value,eff=rv('scEff')/100,B=PJ.BACKLOG,tot=B.reduce((a,b)=>a+b[1],0),sp=PJ.plan(B,vel);
 $('scSp').max=sp.length;if(rv('scSp')>sp.length)$('scSp').value=sp.length;const k=rv('scSp')-1,cur=sp[k];
 const rem=PJ.burndown(cur.items.map(i=>B[i][1]),days,vel,7+k,eff);return {vel,days,eff,B,tot,sp,k,cur,rem}}
function scDraw(){const o=sc();$('scVelV').textContent=o.vel;$('scEffV').textContent=rv('scEff');$('scSpV').textContent=o.k+1;
 $('scFig').innerHTML=FIG.quemado(o.rem,{W:KIT.fw('scFig',520)});
 const left=o.rem[o.rem.length-1],sem=o.days/5;
 kcards('scKp',[['Pila del producto',o.tot+' puntos',o.B.length+' historias de usuario'],['Sprints necesarios',String(o.sp.length),`mínimo ⌈${o.tot}/${o.vel}⌉ = ${Math.ceil(o.tot/o.vel)}; sin partir historias, ${o.sp.length} (${nf(o.sp.length*sem,0)} semanas)`],[`Sprint ${o.k+1}: comprometido`,o.cur.pts+' puntos','historias que caben en la velocidad'],[`Sprint ${o.k+1}: sin terminar`,left+' puntos',left?'vuelven a la pila':'¡objetivo cumplido!',left?'⚠':'']]);
 $('scTxt').innerHTML=left?`<span class="edko">El equipo rinde menos de lo previsto: quedan ${left} puntos sin terminar. No se alarga el sprint: lo pendiente vuelve a la pila y en la retrospectiva se busca por qué.</span>`:o.eff>1.05?'<span class="edok">El equipo ha ido más rápido de lo previsto y termina antes. En la próxima planificación puede comprometer algo más.</span>':'<span class="edok">El equipo termina todo lo comprometido. La línea real sigue a la ideal a saltos, porque cada historia solo cuenta cuando está terminada del todo.</span>';
 $('scBack').innerHTML=KIT.table(['Prioridad','Historia de usuario','Puntos','Sprint'],o.B.map((b,i)=>[i+1,esc(b[0]),b[1],o.sp.findIndex(s=>s.items.includes(i))+1]),'Pila del producto',' wrap left')+`<p class="muted">Total ${o.tot} puntos · velocidad ${o.vel} ⇒ ${o.sp.length} sprints de ${o.days} días. Las historias se planifican en orden de prioridad y sin partirlas.</p>`}
['scVel','scEff','scSp'].forEach(id=>$(id).addEventListener('input',scDraw));$('scDays').addEventListener('change',scDraw);
window.__kanban={S:()=>S,kbReset,kbStep,kbRun,kbDraw,sc,scDraw,set:o=>{Object.entries(o).forEach(([k,v])=>{$(k).value=v});kbReset();scDraw()}};
KIT.views('kbView',{kb:'kbBox',sc:'scBox'},v=>{view=v;v==='kb'?kbDraw():scDraw()});
kbDraw();scDraw();KIT.watch('kbCfd',()=>{if(view==='kb')kbDraw()});KIT.watch('scFig',()=>{if(view==='sc')scDraw()});
})();
