/* ===== Simulación 1 · Trabajo en equipo: Ishikawa, OKR, mapa de empatía, retrospectiva y principios ágiles ===== */
(function(){
const nf=KIT.nf;let view='ish';
/* ---------- diagrama de causa-efecto ---------- */
const ISH={robot:{p:'El robot seguidor de línea se sale en las curvas',c:[['El programa corrige el giro demasiado tarde',0],['Los motores tienen holgura en el eje',1],['Un motor gira más despacio que el otro',1],['Las pilas están casi gastadas',2],['La cinta negra brilla y refleja la luz',2],['Nadie del equipo ha calibrado los sensores',3],['Cada persona programa una parte sin hablar con las demás',3],['El umbral entre blanco y negro está mal medido',4],['La luz del aula cambia según la hora',5],['El suelo del pasillo tiene polvo',5]]},
 imp:{p:'Las piezas grandes de la impresora 3D se despegan de la cama',c:[['No se usa borde (brim) ni balsa',0],['La velocidad de la primera capa es demasiado alta',0],['La cama no está bien nivelada',1],['El ventilador de capa sopla demasiado',1],['El filamento ha cogido humedad',2],['La superficie de la cama está sucia de grasa',2],['Nadie limpia la cama antes de imprimir',3],['Se cambia la temperatura de la cama a ojo',4],['La altura de la boquilla se mide sin galga',4],['Hay corrientes de aire frío en el taller',5]]}};
Object.values(ISH).forEach(v=>{const o=[3,7,0,9,5,1,8,4,6,2];v.c=o.map(i=>v.c[i])});
$('ishPre').innerHTML=Object.entries(ISH).map(([k,v])=>`<option value="${k}">${v.p}</option>`).join('');
let ish=null;
function ishDraw(){const P=ISH[$('ishPre').value],st=ish?ish.get():[],chk=$('ishSort').dataset.shown==='1';
 const causes=st.filter(([,c])=>c!=null).map(([i,c])=>[P.c[i][0],c,chk?c===P.c[i][1]:null,i+1]);
 $('ishFig').innerHTML=FIG.ishikawa(P.p,causes,{W:Math.max(640,Math.min(1000,($('ishFig').clientWidth||720)-10))})}
function ishNew(){const P=ISH[$('ishPre').value];$('ishSort').dataset.shown='';ish=KIT.sorter('ishSort',P.c.map((c,i)=>[`<b>${i+1}.</b> ${c[0]}`,c[1]]),FIG.M6,{keep:1,onChange:ishDraw,onCheck:()=>{$('ishSort').dataset.shown='1';ishDraw()}});ishDraw()}
$('ishPre').addEventListener('change',ishNew);
/* ---------- OKR ---------- */
const OKR={robot:{o:'Ganar una plaza en la final regional de robótica',kr:[['Vueltas completas seguidas sin salirse',0,10,6,'vueltas'],['Tiempo por vuelta',38,25,30,'s'],['Pruebas documentadas en el cuaderno',0,20,17,'pruebas']]},
 lectura:{o:'Que la biblioteca del instituto se use más',kr:[['Préstamos al mes',40,100,82,'préstamos'],['Alumnado del club de lectura',6,20,9,'personas'],['Libros nuevos catalogados',0,150,150,'libros']]},
 energia:{o:'Reducir el consumo eléctrico del aula de informática',kr:[['Consumo semanal',120,90,99,'kWh'],['Equipos que se apagan solos por la noche',0,30,24,'equipos'],['Carteles de ahorro colocados',0,8,8,'carteles']]}};
$('okPre').innerHTML=Object.entries(OKR).map(([k,v])=>`<option value="${k}">${v.o}</option>`).join('');
function okUI(){const P=OKR[$('okPre').value];$('okObj').innerHTML=`<b>Objetivo:</b> ${P.o}. Es cualitativo e inspirador. Los <b>resultados clave</b> dicen, con números, cómo sabremos que lo hemos logrado. Mueve los valores actuales.`;
 $('okKrs').innerHTML=P.kr.map((k,i)=>{const lo=Math.min(k[1],k[2]),hi=Math.max(k[1],k[2]),pad=Math.max(1,Math.round((hi-lo)*.25));return `<label for="okA${i}">KR${i+1} · ${k[0]}: <b id="okA${i}V">${k[3]}</b> ${k[4]} <span class="muted">(de ${k[1]} a ${k[2]})</span></label><input id="okA${i}" type="range" min="${lo-(k[2]<k[1]?pad:0)}" max="${hi+(k[2]>k[1]?pad:0)}" step="1" value="${k[3]}">`}).join('');
 P.kr.forEach((_,i)=>$('okA'+i).addEventListener('input',okDraw));okDraw()}
function okDraw(){const P=OKR[$('okPre').value],pr=P.kr.map((k,i)=>{const a=rv('okA'+i);$('okA'+i+'V').textContent=a;return PJ.krProg(k[1],k[2],a)}),m=pr.reduce((a,b)=>a+b,0)/pr.length;
 const col=v=>v>=.7?'var(--green)':v>=.4?'var(--orange)':'var(--red)';
 $('okOut').innerHTML=P.kr.map((k,i)=>`<p style="margin:8px 0 2px">KR${i+1} · ${k[0]}: <b>${nf(pr[i]*100,0)} %</b></p><div class="meter"><i style="width:${pr[i]*100}%;background:${col(pr[i])}"></i></div><p class="muted" style="margin:0;font-size:13px">(${rv('okA'+i)} − ${k[1]}) / (${k[2]} − ${k[1]}) = ${nf(pr[i],2)}</p>`).join('')+
 `<div class="formula" style="margin-top:10px">Objetivo = media de los KR = <b>${nf(m*100,0)} %</b> (${nf(m,2)})</div><p>${m>=.7?'<span class="edok">✔ Objetivo cumplido: en los OKR, llegar a 0,7 ya es un éxito, porque las metas se ponen ambiciosas a propósito.</span>':m>=.4?'<span class="edko">Progreso, pero no suficiente. El equipo revisa qué ha fallado y ajusta el plan del próximo trimestre.</span>':'<span class="edko">Muy lejos de la meta: o el plan no funciona o la meta era irreal. Toca hablarlo en equipo.</span>'}</p>`;return m}
$('okPre').addEventListener('change',okUI);
/* ---------- mapa de empatía ---------- */
$('empPersona').innerHTML='<b>Persona:</b> Lucía, 17 años, estudia 2.º de Bachillerato y vive a 25 km del instituto. El equipo va a diseñar una <b>app de horarios del autobús escolar</b> y quiere entenderla antes de diseñar nada.';
const EMP=['Piensa y siente','Ve','Oye','Dice y hace','Esfuerzos (frustraciones)','Resultados (lo que espera)'];
const emp=KIT.sorter('empSort',[['Le agobia llegar tarde al examen de la primera hora',0],['Cree que nadie avisa cuando el autobús se retrasa',0],['Ve a sus compañeros mirando el móvil en la parada',1],['Ve que el horario de la marquesina está roto',1],['Su madre le dice que salga antes por si acaso',2],['Oye en clase que hay una app de la empresa pero que no funciona',2],['Dice: «Siempre pierdo diez minutos esperando»',3],['Escribe al grupo de clase preguntando si ha pasado ya el autobús',3],['Pierde tiempo esperando en la parada con frío',4],['La web de la empresa no se ve bien en el móvil',4],['Quiere saber cuánto falta para que llegue el autobús',5],['Le gustaría recibir un aviso si hay retraso',5]],EMP,{seed:7});
/* ---------- retrospectiva ---------- */
const RET=['¿Qué ha ido bien?','¿Qué podemos mejorar?','Acción concreta para el próximo sprint'];
const ret=KIT.sorter('retroSort',[['El robot ya sigue la línea recta sin salirse',0],['Nos hemos ayudado cuando alguien se atascaba',0],['La reunión diaria de 10 minutos nos ha mantenido coordinados',0],['Dos personas programaron lo mismo sin saberlo',1],['Las piezas impresas llegaron tarde',1],['Nadie apuntaba las pruebas que hacíamos',1],['Anotar cada tarea en el tablero antes de empezarla',2],['Encargar las piezas en la impresora el primer día del sprint',2],['Rellenar el cuaderno de pruebas al final de cada sesión',2]],RET,{seed:5});
/* ---------- principios ágiles ---------- */
const AG=['Colaboración','Retroalimentación continua','Adaptabilidad','Autoorganización','Mejora continua'];
const ag=KIT.sorter('agSort',[['El cliente prueba la web cada dos semanas y dice qué cambiaría',1],['El equipo enseña un prototipo a los usuarios en cuanto funciona, aunque esté sin terminar',1],
 ['Programadores, diseñadora y cliente trabajan juntos en la misma sala',0],['Las decisiones del diseño se toman entre todo el equipo y el cliente',0],
 ['A mitad del proyecto cambian las normas de la competición y el equipo reordena las tareas',2],['Se aceptan cambios en los requisitos aunque el proyecto esté avanzado',2],
 ['El equipo decide cada mañana quién hace cada tarea, sin que nadie se la asigne',3],['Nadie da órdenes: el equipo se organiza para cumplir el objetivo del sprint',3],
 ['En cada retrospectiva el equipo elige una forma de trabajar mejor y la prueba',4],['Tras cada error, el equipo apunta qué ha aprendido para no repetirlo',4]],AG,{seed:9});
window.__equipo={ish:()=>ish,ishNew,ishDraw,okDraw,okUI,OKR,emp,ret,ag};
KIT.views('eqView',{ish:'eqIsh',okr:'eqOkr',emp:'eqEmp',retro:'eqRetro',agil:'eqAgil'},v=>{view=v;if(v==='ish')ishDraw()});
ishNew();okUI();KIT.watch('ishFig',()=>{if(view==='ish')ishDraw()});
})();
