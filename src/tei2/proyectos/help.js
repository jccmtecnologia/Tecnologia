/* ===== Ayuda didáctica · textos del laboratorio de proyectos de investigación y desarrollo ===== */
LAB.help=(function(){
const V={
 ishPre:{n:'Problema',s:'—',u:'—',c:'n',t:'Efecto que se analiza; va en la cabeza del diagrama de Ishikawa.'},
 okPre:{n:'Objetivo del equipo',s:'—',u:'—',c:'n',t:'Objetivo cualitativo e inspirador con tres resultados clave medibles.'},
 kbPre:{n:'Proyecto',s:'—',u:'—',c:'n',t:'Lista de tareas del proyecto con su esfuerzo en días de trabajo de una persona.'},
 kbWip:{n:'Límite de trabajo en curso',s:'WIP',u:'tareas',c:'p',t:'Máximo de tareas en «En curso» y «Revisión» a la vez. Si se llena, no se empieza ninguna tarea nueva.'},
 kbPeople:{n:'Personas',s:'—',u:'—',c:'p',t:'Cada persona hace un día de trabajo al día. Si hay más tareas en curso que personas, se reparten y se pierde tiempo al cambiar de tarea.'},
 scVel:{n:'Velocidad',s:'v',u:'puntos/sprint',c:'p',t:'Puntos que el equipo suele terminar en un sprint. Con ella se planifica cuánto cabe.'},
 scDays:{n:'Duración del sprint',s:'—',u:'días',c:'t',t:'En Scrum los sprints duran entre una y cuatro semanas, siempre lo mismo.'},
 scEff:{n:'Rendimiento real',s:'—',u:'%',c:'p',t:'Si el equipo rinde menos de lo previsto (bajas, imprevistos), el gráfico de quemado lo muestra.'},
 scSp:{n:'Sprint',s:'—',u:'—',c:'n',t:'Sprint cuyo gráfico de quemado se dibuja.'},
 gtPre:{n:'Proyecto',s:'—',u:'—',c:'n',t:'Proyectos de ejemplo. Puedes editar el texto y crear el tuyo.'},
 gtTxt:{n:'Actividades',s:'—',u:'—',c:'n',t:'Una por línea: letra; nombre; duración en días; predecesoras separadas por comas (o «-» si no tiene).'},
 gtDel:{n:'Actividad que se retrasa',s:'—',u:'—',c:'n',t:'Elige una actividad para alargar su duración.'},
 gtDd:{n:'Retraso',s:'—',u:'días',c:'t',t:'Si es menor o igual que la holgura de la actividad, el proyecto no se retrasa.'},
 gpT:{n:'Plazo de entrega',s:'T',u:'días',c:'t',t:'Con PERT se calcula la probabilidad de terminar antes de este plazo.'},
 prGG:{n:'Gastos generales',s:'GG',u:'%',c:'p',t:'Porcentaje sobre el PEM para los gastos de la empresa que no son de una partida concreta. En obra pública, 13 %.'},
 prBI:{n:'Beneficio industrial',s:'BI',u:'%',c:'p',t:'Ganancia de la empresa, en porcentaje sobre el PEM. En obra pública, 6 %.'},
 prIVA:{n:'IVA',s:'—',u:'%',c:'p',t:'Impuesto sobre el valor añadido, que se aplica al PEC. Tipo general: 21 %.'},
 rfTipo:{n:'Tipo de fuente',s:'—',u:'—',c:'n',t:'Libro, página web o artículo de revista: cada uno tiene su formato.'},
 rfStyle:{n:'Norma',s:'—',u:'—',c:'n',t:'UNE-ISO 690 es la norma española e internacional; APA es muy usada en ciencias.'},
 c1t:{n:'Actividades',s:'—',u:'—',c:'n',t:'Letra, duración y predecesoras, separadas por punto y coma: «A 3; B 2 A; C 4 A,B».'},
 c2o:{n:'Tiempo optimista',s:'o',u:'días',c:'t',t:'Duración si todo sale bien.'},c2m:{n:'Tiempo más probable',s:'m',u:'días',c:'t',t:'Duración más habitual.'},c2p:{n:'Tiempo pesimista',s:'p',u:'días',c:'t',t:'Duración si todo sale mal (sin catástrofes).'},
 c3w:{n:'Trabajo en curso medio',s:'WIP',u:'tareas',c:'p',t:'Tareas empezadas y no terminadas, de media.'},c3t:{n:'Rendimiento',s:'—',u:'tareas/semana',c:'p',t:'Tareas terminadas por semana.'},
 c4p:{n:'Puntos de la pila',s:'—',u:'puntos',c:'p',t:'Suma de las estimaciones de las historias pendientes.'},c4v:{n:'Velocidad',s:'v',u:'puntos/sprint',c:'p',t:'Puntos terminados por sprint.'},c4s:{n:'Duración del sprint',s:'—',u:'semanas',c:'t',t:'Entre una y cuatro semanas.'},
 c5pem:{n:'PEM',s:'—',u:'€',c:'e',t:'Presupuesto de ejecución material: suma de unidades por precio.'},c5gg:{n:'Gastos generales',s:'GG',u:'%',c:'p',t:'Porcentaje sobre el PEM.'},c5bi:{n:'Beneficio industrial',s:'BI',u:'%',c:'p',t:'Porcentaje sobre el PEM.'},c5iva:{n:'IVA',s:'—',u:'%',c:'p',t:'Porcentaje sobre el PEC.'},
 c6s:{n:'Valor inicial',s:'—',u:'—',c:'e',t:'Valor del resultado clave al empezar.'},c6t:{n:'Meta',s:'—',u:'—',c:'e',t:'Valor que se quiere alcanzar (puede ser menor que el inicial).'},c6a:{n:'Valor actual',s:'—',u:'—',c:'e',t:'Valor medido ahora.'}};
const KPI={};
const THEO={equipo:'tecnicas',kanban:'kanban',gantt:'planificacion',docu:'documentos',calculos:'formulario'};
const H={
equipo:{icon:'🤝',title:'Simulación 1 · Trabajo en equipo',intro:`<p>Cinco técnicas de trabajo en equipo.</p><ol><li><b>Ishikawa:</b> coloca las causas en su espina; el diagrama se dibuja con tus respuestas.</li><li><b>OKR:</b> mueve los valores actuales y mira el grado de cumplimiento.</li><li><b>Mapa de empatía:</b> coloca cada nota en su zona.</li><li><b>Retrospectiva:</b> separa lo que fue bien, lo que hay que mejorar y las acciones.</li><li><b>Principios ágiles:</b> relaciona cada situación con su principio.</li></ol>`,vars:['ishPre','okPre'],tech:`<div class="eqb">progreso de un resultado clave = (actual − inicial)/(meta − inicial), entre 0 y 1 · objetivo = media de sus resultados clave</div><p>Las 6 M del diagrama de Ishikawa son método, máquina, material, mano de obra, medición y medio ambiente.</p>`},
kanban:{icon:'🗂️',title:'Simulación 2 · Kanban y Scrum',intro:`<p><b>Kanban:</b> elige el límite WIP y las personas, avanza día a día y mira el tablero y el flujo acumulado. Compara el plazo de cada tarea con límites distintos.</p><p><b>Scrum:</b> cambia la velocidad, la duración del sprint y el rendimiento real, y mira el plan de sprints y el gráfico de quemado.</p>`,vars:['kbPre','kbWip','kbPeople','scVel','scDays','scEff','scSp'],tech:`<div class="eqb">plazo medio = WIP medio / rendimiento (ley de Little) · sprints = ⌈puntos / velocidad⌉</div><p>Modelo del tablero: cada día se llenan «En curso» y «Revisión» hasta el límite; cada persona aporta un día de trabajo, repartido entre las tareas en curso (con un 20 % de pérdida si hay más tareas que personas); la revisión dura un día.</p>`},
gantt:{icon:'📅',title:'Simulación 3 · Gantt y camino crítico',intro:`<p>Elige un proyecto o escribe el tuyo: una actividad por línea con su letra, nombre, duración y predecesoras. La app calcula los tiempos, dibuja el diagrama de Gantt y la red, y marca el camino crítico. Retrasa una actividad para ver qué pasa. En PERT, cambia el plazo y mira la probabilidad de cumplirlo.</p>`,vars:['gtPre','gtTxt','gtDel','gtDd','gpT'],tech:`<div class="eqb">ES = máx(EF de las predecesoras) · EF = ES + d · LF = mín(LS de las sucesoras) · LS = LF − d · H = LS − ES · PERT: tₑ = (o + 4m + p)/6, σ = (p − o)/6, z = (T − Tₑ)/σ</div>`},
docu:{icon:'📑',title:'Simulación 4 · Documentación técnica',intro:`<p><b>Documentos:</b> coloca cada contenido en su documento. <b>Presupuesto:</b> cambia partidas y porcentajes. <b>Referencias:</b> rellena los datos de una fuente y mira cómo se cita con cada norma.</p>`,vars:['prGG','prBI','prIVA','rfTipo','rfStyle'],tech:`<div class="eqb">PEM = Σ unidades × precio · PEC = PEM + GG + BI · total = PEC + IVA</div>`},
calculos:{icon:'🧮',title:'Calculadora',intro:`<p>Camino crítico, PERT, ley de Little, sprints, presupuesto y OKR, con su desarrollo.</p>`,vars:['c1t','c2o','c2m','c2p','c3w','c3t','c4p','c4v','c4s','c5pem','c5gg','c5bi','c5iva','c6s','c6t','c6a'],tech:''},
teoria:{icon:'📖',title:'Recorrido teórico · Proyectos de investigación y desarrollo',intro:`<p>Teoría ordenada según los saberes del bloque A y lo que pide la PAU de la UCLM, con cuestiones resueltas, banco de problemas y resumen.</p>`,vars:[],tech:''},
retos:{icon:'🏆',title:'Retos y test',intro:`<p>Tests de al menos 10 preguntas y retos con datos aleatorios por simulación. El <b>Simulacro PAU</b> plantea cuestiones del bloque A con el formato del examen.</p>`,vars:[],tech:''}};
return {V,KPI,THEO,H};
})();
