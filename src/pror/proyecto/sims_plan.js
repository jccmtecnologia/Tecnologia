/* ===== Simulación 3 · Plan ===== */
(function(){
clas('or',PYR.OR,PYR.NOR);clas('at',PYR.AT,PYR.NAT);const EJ={plP:3,plD:18,plX:0,plY:0,plZ:0};
function calc(){rot(['plP','plD'],0);const o={p:rv('plP'),d:rv('plD'),x:$('plX').checked,y:$('plY').checked,z:$('plZ').checked},r=PYR.plan(o);$('plFg').innerHTML=FIG.gantt(r,o.d);
 kcards('plKp',[['Final',nf(r.fin,0)+' sesiones','del primer día al último'],['Margen',nf(r.mar,0)+' sesiones',r.mar<0?'no se llega':'para imprevistos'],['Mínimo posible',nf(r.cri,0)+' sesiones','aunque hubiera más gente'],['Ocupación',nf(r.uso,0)+' %','del tiempo del equipo']]);
 $('plTx').innerHTML=si(r.mar>=2,r.mar<0?'No se llega':r.mar<2?'Muy justo':'Se llega con margen',(r.mar<0?`Faltan ${-r.mar} sesiones. `:r.mar<2?'Cualquier imprevisto os deja sin terminar. ':'')+(r.fin>r.cri?'Con más manos se acabaría antes.':'Más gente no lo acorta: las tareas se esperan unas a otras. Si no da tiempo, recorta alcance o empieza antes lo que tarda.')+(o.y?' <b>Saltarse la simulación</b> ha salido caro: los fallos aparecen todos al final.':''))}
oye(EJ,calc);$('plRes').addEventListener('click',ponEj(EJ,calc));calc();
})();
