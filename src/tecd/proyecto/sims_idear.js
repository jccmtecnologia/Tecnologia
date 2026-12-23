/* ===== Simulación 4 · Idear y planificar ===== */
(function(){
/* A · elegir la solución */
const M=PTC.SIS.map((_,i)=>'mo'+i);PTC.SIS.forEach((s,i)=>opta('mo'+i,s[1].map((o,j)=>[j,`${o[0]} · ${o[1]} €, ${plu(o[2],'sesión','sesiones')}`])));
function mo(){const c=M.map(rv),o=PTC.casa(c);$('moFig').innerHTML=FIG.casaF({c,o});$('moLs').innerHTML=PTC.CON.map((t,i)=>`<li class="${o.ok[i]?'edok':'edko'}">${o.ok[i]?'✔':'✘'} ${t}</li>`).join('');
 kcards('moKp',[['Coste',o.eur+' €','máximo 20 €'],['Trabajo',plu(o.ses,'sesión','sesiones'),'máximo 9'],['Aguanta',o.kg+' kg','hacen falta 5 kg'],['Condiciones',o.n+' de 6','todas son obligatorias']]);
 $('moTxt').innerHTML={bien:'<span class="pill ok">Cumple todo</span> Esta casa se puede construir. ¿Hay otra que también valga?',casi:'<span class="pill ko">Casi</span> Mira qué condición falla y cambia solo lo necesario.',lejos:'<span class="pill ko">Todavía no</span> Fallan varias condiciones. Empieza por la más difícil de cumplir.'}[o.e]}
oye({mo0:0,mo1:0,mo2:2,mo3:1},mo,'moRes');
/* B · el plan de taller */
const S=PTC.TAR.map((_,i)=>'tp'+i);
function tp(){muestra(S);const s=S.map(rv),o=PTC.planea(s),n=i=>PTC.TAR[i][0].toLowerCase();$('tpFig').innerHTML=FIG.planF({s,o});
 kcards('tpKp',[['Terminan en la sesión',o.f,'la entrega es en la '+PTC.ENT],['Choques',o.c.length,'cosas imposibles del plan'],['Lo mínimo posible',o.e==='mejor'?PTC.MINP:'?','lo verás si lo consigues'],['Parejas',PTC.PAR,'cada una hace una tarea a la vez']]);
 $('tpLs').innerHTML=o.c.slice(0,5).map(x=>`<li>${x[0]==='ord'?`«${PTC.TAR[x[1]][0]}» empieza antes de terminar de ${n(x[2])}.`:x[0]==='sie'?`Sesión ${x[1]}: dos tareas quieren la misma sierra.`:`Sesión ${x[1]}: ${x[2]} tareas para ${PTC.PAR} parejas.`}</li>`).join('')+(o.c.length>5?`<li>Y ${o.c.length-5} más.</li>`:'');
 $('tpTxt').innerHTML={choca:'<span class="pill ko">El plan choca</span> Mueve las tareas rojas:',tarde:'<span class="pill ko">Llega tarde</span> No hay choques, pero se pasa de la entrega. Junta las tareas que pueden ir a la vez.',bien:'<span class="pill ok">A tiempo</span> Funciona. ¿Se puede terminar una sesión antes?',mejor:'<span class="pill ok">El más corto posible</span> Terminas en 7 y te sobra una sesión para imprevistos.'}[o.e]}
oye(Object.fromEntries(S.map((k,i)=>[k,[1,2,3,4,5,6,7][i]])),tp,'tpRes');
/* C · fabricar en cadena */
const E=PTC.EST.map((_,i)=>'cd'+i);
function cd(){muestra([...E,'cdN']);const p=E.map(rv),o=PTC.cadena({p,n:rv('cdN')}),cu=lista(o.cu.map(i=>PTC.EST[i][0].toLowerCase()));$('cdFig').innerHTML=FIG.cadF({p,o});
 kcards('cdKp',[['Personas',o.g,'como mucho, '+PTC.GEN],['Sale una pieza cada',nf(o.r,2)+' min','lo marca: '+cu],['Tiempo total',nf(o.T,0)+' min',plu(rv('cdN'),'pieza','piezas')],['Tiempo de espera',nf(o.lib,0)+' %','gente parada, de media']]);
 $('cdTxt').innerHTML={muchos:`<span class="pill ko">Sois demasiados</span> El equipo tiene ${PTC.GEN} personas y has colocado ${o.g}.`,cuello:`<span class="pill ko">Hay un cuello de botella</span> Se acumulan piezas antes de: ${cu}. Pon ahí a más gente.`,bien:'<span class="pill ok">Cadena equilibrada</span> Todas las estaciones llevan un ritmo parecido.'}[o.e]}
oye({cd0:1,cd1:1,cd2:1,cd3:1,cdN:30},cd,'cdRes');
})();
