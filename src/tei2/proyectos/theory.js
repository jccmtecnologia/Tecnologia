/* ===== Recorrido teórico A · Proyectos de investigación y desarrollo · contenido ===== */
LAB.theory=function(h){
const {eq,tip,warn,ev,tbl,fig,det}=h;
const nf=KIT.nf,kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const GRP=['Punto de partida','Trabajo en equipo','Metodologías ágiles','Planificación','Documentación y difusión','Práctica y consulta'];
const SABERES=[
 ['Estrategias de trabajo en equipo: metas y roles claros, comunicación abierta, resolución de conflictos y reconocimiento de logros','equipo','equipo','teoria','t'],
 ['Técnicas de trabajo en equipo: tormenta de ideas, diagrama de Ishikawa, mapa de empatía, OKR y retrospectiva','tecnicas','equipo','equipo','t'],
 ['El error y la reevaluación como parte del aprendizaje; gestión de las emociones en el equipo','equipo','equipo','equipo','t'],
 ['Metodologías ágiles: características y principios (colaboración, retroalimentación continua, adaptabilidad, autoorganización y mejora continua)','agil','equipo','kanban','t'],
 ['Kanban: tablero, límite del trabajo en curso y métricas','kanban','kanban','kanban','t'],
 ['Scrum: roles, eventos, artefactos, historias de usuario y velocidad','scrum','kanban','kanban','t'],
 ['Planificación: diagrama de Gantt y camino crítico','planificacion','gantt','gantt','p'],
 ['Estimación con tres tiempos: PERT (ampliación)','pert','gantt','gantt','p'],
 ['Documentación técnica: memoria, planos, pliego de condiciones y presupuesto','documentos','docu','docu','t'],
 ['Presupuesto de un proyecto','presupuesto','docu','docu','p'],
 ['Difusión: referencias bibliográficas, presentación y licencias','difusion','docu','docu','t'],
 ['Las cuestiones del bloque A en la PAU','metodo','calculos','evau','p']];
const r0=PJ.cpm(PJ.parse('A; Buscar información; 2; -\nB; Diseñar el chasis; 3; A\nC; Comprar componentes; 4; A\nD; Imprimir el chasis; 2; B\nE; Montar el robot; 3; C,D\nF; Programar; 4; B\nG; Probar y ajustar; 2; E,F\nH; Memoria y presentación; 2; G').acts);
const P0=PJ.presupuesto([{u:1,p:800}],13,6,21);
const SEC=[
/* ---------- 0 ---------- */
{id:'inicio',g:0,t:'Ficha de la materia y ruta de estudio',html:()=>`
<p>Este recorrido cubre el bloque A (<b>Proyectos de investigación y desarrollo</b>) de <b>Tecnología e Ingeniería II</b> en Castilla-La Mancha: gestión y desarrollo de proyectos, técnicas y estrategias de trabajo en equipo, metodologías ágiles y difusión de la documentación técnica (elaboración, referencias y presentación). Se relaciona con los criterios de evaluación <b>1.1</b> (investigar y diseñar proyectos, seleccionando y referenciando la información), <b>1.2</b> (participar en la gestión de proyectos de mejora continua con un proceso iterativo) y <b>1.3</b> (colaborar en equipo desde el rol asignado, cuidando el bienestar del grupo).</p>
<div class="evaubox evau2627"><b>📌 PAU 2026-27</b> (documento informativo de la UCLM para el curso 2026-27; más abajo, cómo era en 2025-26)
<ul>
<li><b>Bloque 8 · Proyectos, sistemas informáticos emergentes y tecnología sostenible (A.1, E.1 y G.1):</b> peso orientativo de <b>5 sobre 100</b>.</li>
<li><b>Solo teoría:</b> estrategias y técnicas de trabajo en equipo (tormenta de ideas, Ishikawa, Kanban, OKR, mapa de empatía, retrospectiva) y conceptos de los métodos ágiles.</li>
<li><b>En el simulacro:</b> este bloque no entra en el sorteo de la convocatoria 2026-27; se practica en este laboratorio.</li>
</ul></div>
<div class="evaubox"><b>📌 Cómo se evalúa en la PAU de Castilla-La Mancha</b> (según el documento informativo de la UCLM)
<ul>
<li><b>Peso:</b> los bloques A, E y G van juntos en el último bloque de la tabla de pesos, con <b>5 sobre 100</b> entre los tres.</li>
<li><b>Solo teoría:</b> no hay orientaciones para ejercicios prácticos de este bloque.</li>
<li><b>Estrategias de trabajo en equipo:</b> establecer metas y roles claros, fomentar la comunicación abierta, resolver los conflictos de forma constructiva y reconocer y celebrar los logros.</li>
<li><b>Técnicas de trabajo en equipo:</b> tormenta de ideas, diagrama de Ishikawa (causa-efecto), Kanban, OKR (objetivos y resultados clave), mapas de empatía y retrospectiva.</li>
<li><b>Método ágil y sus principios:</b> colaboración, retroalimentación continua, adaptabilidad, autoorganización y mejora continua.</li>
<li><b>Ampliación en este laboratorio:</b> Scrum, diagrama de Gantt con camino crítico y PERT, documentos del proyecto, presupuesto y referencias. Son saberes del bloque y aparecen en la práctica de la asignatura, aunque la UCLM no los cite.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Estrategias y técnicas de trabajo en equipo (simulación 1).</li><li>Metodologías ágiles: Kanban y Scrum (simulación 2).</li><li>Planificación: Gantt y camino crítico (simulación 3).</li><li>Documentación y difusión (simulación 4).</li><li>Cuestiones resueltas, banco de problemas y simulacro.</li></ol>
<h4>Mapa de saberes</h4><!--MAPA-->`,go:{tab:'equipo',l:'Empezar por la Simulación 1',quiz:'teoria'}},
/* ---------- 1 ---------- */
{id:'equipo',g:1,t:'Estrategias de trabajo en equipo',html:()=>`
<p>Un <b>equipo</b> no es solo un grupo de personas: comparte un objetivo, se reparte el trabajo y cada miembro depende de los demás. Los proyectos tecnológicos casi siempre se hacen en equipo, porque necesitan conocimientos distintos (diseño, programación, electrónica, comunicación) y porque varias personas piensan mejor que una.</p>
${tbl(['Estrategia','En qué consiste','Ejemplo'],[
['<b>Metas y roles claros</b>','Todo el equipo sabe qué se quiere conseguir, para cuándo y qué le toca a cada uno','«El viernes el robot sigue la línea recta». Roles: coordinación, diseño, programación, documentación'],
['<b>Comunicación abierta</b>','Se comparte la información, se escucha a todos y se puede decir que algo va mal sin miedo','Reunión breve al empezar cada sesión; un tablero visible con el estado de las tareas'],
['<b>Resolución de conflictos</b>','Los desacuerdos se tratan pronto, hablando de los hechos y no de las personas, buscando una solución que sirva al proyecto','Dos diseños del chasis: se prueban los dos y se decide con datos'],
['<b>Reconocimiento de logros</b>','Se celebra lo conseguido y se agradece la aportación de cada persona','Enseñar el prototipo que funciona y nombrar a quien resolvió el problema']])}
<h4>Roles habituales</h4><p>Coordinación (organiza y vigila los plazos), secretaría (actas y documentación), responsable de materiales, de diseño, de programación, de comunicación… Los roles pueden rotar para que todos aprendan de todo.</p>
<h4>Emociones y error</h4>
<p>En un proyecto aparecen frustración, prisa o desacuerdos. Reconocer las emociones propias y ajenas, ponerles nombre y hablarlas evita que se conviertan en conflictos. El <b>error</b> forma parte del proceso: un prototipo que falla enseña qué hay que cambiar. Por eso los métodos ágiles prueban pronto y a menudo, y revisan después qué ha pasado (retrospectiva) sin buscar culpables.</p>
${ev('Si preguntan las estrategias de trabajo en equipo, nombra las cuatro y explica cada una con un ejemplo de un proyecto del aula.')}`,go:{tab:'equipo',l:'Simulación 1 · Trabajo en equipo',quiz:'teoria'}},
/* ---------- 2 ---------- */
{id:'tecnicas',g:1,t:'Técnicas de trabajo en equipo',html:()=>`
${tbl(['Técnica','Para qué sirve','Cómo se hace'],[
['<b>Tormenta de ideas</b> (<i>brainstorming</i>)','Generar muchas ideas en poco tiempo','Se plantea una pregunta y todos aportan ideas sin criticarlas; cuantas más, mejor; se vale construir sobre las ideas de otros; al final se agrupan y se eligen'],
['<b>Diagrama de Ishikawa</b> (causa-efecto o espina de pescado)','Encontrar las causas de un problema','El problema va en la «cabeza»; las causas se ordenan en espinas por categorías, por ejemplo las 6 M: método, máquina, material, mano de obra, medición y medio ambiente'],
['<b>Mapa de empatía</b>','Entender a la persona que usará el producto','Se describe a un usuario y se anota lo que piensa y siente, ve, oye, dice y hace, sus esfuerzos (frustraciones) y los resultados que espera'],
['<b>OKR</b> (objetivos y resultados clave)','Fijar metas ambiciosas y medir el avance','Un objetivo cualitativo e inspirador y de 2 a 5 resultados clave medibles; se revisan periódicamente y cada uno se puntúa de 0 a 1'],
['<b>Kanban</b>','Visualizar y ordenar el trabajo','Tablero con columnas (por hacer, en curso, hecho) y un límite de tareas en curso (ver apartado propio)'],
['<b>Retrospectiva</b>','Aprender del trabajo hecho y mejorar','Al acabar un ciclo, el equipo responde: ¿qué ha ido bien?, ¿qué podemos mejorar?, ¿qué vamos a cambiar? Se acuerdan acciones concretas']])}
${eq('progreso de un resultado clave = (valor actual − valor inicial) / (meta − valor inicial)')}
<p>Ejemplo de OKR. Objetivo: «Que la biblioteca del instituto se use más». Resultados clave: pasar de 40 a 100 préstamos al mes (van 82 ⇒ 0,7), de 6 a 20 personas en el club de lectura (van 9 ⇒ 0,21) y catalogar 150 libros nuevos (hecho ⇒ 1). Media: 0,64. En los OKR se considera un éxito llegar a 0,7, porque las metas se ponen ambiciosas a propósito.</p>
${tip('En la simulación 1 puedes construir un diagrama de Ishikawa, calcular el grado de cumplimiento de unos OKR y clasificar las notas de un mapa de empatía y de una retrospectiva.')}`,go:{tab:'equipo',l:'Simulación 1 · Técnicas',quiz:'equipo'}},
/* ---------- 3 ---------- */
{id:'agil',g:2,t:'Metodologías ágiles: características y principios',html:()=>`
<p>En la gestión <b>tradicional</b> (en cascada) se planifica todo al principio y se avanza por fases (requisitos, diseño, construcción, pruebas, entrega): el cliente ve el resultado al final, cuando cambiar algo es caro. Las <b>metodologías ágiles</b> dividen el proyecto en <b>ciclos cortos</b> (iteraciones) que terminan con algo que funciona; tras cada ciclo se pide opinión y se ajusta el plan.</p>
${kf(FIG.cascadaAgil(),'Gestión tradicional y gestión ágil.')}
<p>Nacieron en el desarrollo de software (Manifiesto Ágil, 2001), que da más valor a las personas y su interacción que a los procesos y herramientas, al producto que funciona que a la documentación exhaustiva, a la colaboración con el cliente que a la negociación del contrato y a responder al cambio que a seguir un plan. Hoy se usan en ingeniería, educación o diseño de productos.</p>
<h4>Principios</h4>
${tbl(['Principio','Significado'],[['<b>Colaboración</b>','El equipo y el cliente trabajan juntos y en contacto constante'],['<b>Retroalimentación continua</b>','Se enseña pronto y a menudo lo que se hace para recibir opiniones y corregir'],['<b>Adaptabilidad</b>','Se aceptan los cambios, incluso tarde, si mejoran el resultado'],['<b>Autoorganización</b>','El equipo decide cómo hacer el trabajo y se reparte las tareas'],['<b>Mejora continua</b>','Tras cada ciclo se revisa la forma de trabajar y se mejora']])}
${tbl(['','Tradicional (cascada)','Ágil'],[['Planificación','Completa, al principio','Por ciclos, revisable'],['Entregas','Una, al final','Frecuentes, por partes'],['Cambios','Difíciles y caros','Bienvenidos'],['Cliente','Al principio y al final','Durante todo el proyecto'],['Útil cuando…','Los requisitos están claros y no cambian (un puente)','Hay incertidumbre o los requisitos cambian (una app)']])}
${ev('Si preguntan el método ágil, define (ciclos cortos con entregas que funcionan y retroalimentación) y enumera los cinco principios con una frase cada uno.')}`,go:{tab:'equipo',l:'Simulación 1 · Principios ágiles',quiz:'kanban'}},
/* ---------- 4 ---------- */
{id:'kanban',g:2,t:'Kanban',html:()=>`
<p><b>Kanban</b> («tarjeta» en japonés) nació en las fábricas de Toyota y hoy se usa para organizar cualquier trabajo. Se basa en un <b>tablero</b> con columnas que representan las etapas (por hacer, en curso, revisión, hecho) y tarjetas que representan las tareas.</p>
${kf(FIG.tablero(),'Tablero Kanban con límites de trabajo en curso.')}
<ul><li><b>Visualizar el trabajo:</b> todo el equipo ve qué se está haciendo y dónde se atasca.</li><li><b>Limitar el trabajo en curso (WIP):</b> cada columna tiene un máximo de tarjetas. No se empieza una tarea nueva hasta que se termina otra: «deja de empezar y empieza a terminar».</li><li><b>Sistema de arrastre (<i>pull</i>):</b> cada persona toma una tarea cuando queda hueco, en lugar de que se la asignen.</li><li><b>Medir y mejorar el flujo:</b> plazo de cada tarea (desde que empieza hasta que se termina) y rendimiento (tareas terminadas por día o semana).</li></ul>
${eq('Ley de Little: plazo medio = trabajo en curso medio / rendimiento')}
<p>Ejemplo: con 6 tareas en curso de media y 3 terminadas por semana, cada tarea tarda de media 6/3 = 2 semanas. Para entregar antes no hace falta correr más: basta con tener menos tareas abiertas a la vez.</p>
${tip('En la simulación 2, termina el proyecto con un límite WIP igual al número de personas y luego sin límite: con el mismo equipo, el plazo de cada tarea se dispara.')}`,go:{tab:'kanban',l:'Simulación 2 · Kanban',quiz:'kanban'}},
/* ---------- 5 ---------- */
{id:'scrum',g:2,ext:true,t:'Scrum',html:()=>`
<p><b>Scrum</b> es el marco ágil más extendido. El trabajo se hace en <b>sprints</b>: periodos fijos de una a cuatro semanas, cada uno con un objetivo y una entrega (un incremento que funciona).</p>
${kf(FIG.scrumCiclo(),'Ciclo de Scrum.')}
${tbl(['','Elementos'],[['<b>Roles</b>','<b>Propietario del producto</b> (decide qué se hace y en qué orden; representa al cliente) · <b>Scrum Master</b> (facilita el método y elimina obstáculos) · <b>desarrolladores</b> (el equipo que construye, autoorganizado, de pocas personas)'],
['<b>Eventos</b>','Planificación del sprint · reunión diaria de unos 15 minutos (qué hice, qué haré, qué me bloquea) · revisión del sprint (se enseña el incremento) · retrospectiva'],
['<b>Artefactos</b>','<b>Pila del producto</b> (lista ordenada de todo lo que hay que hacer) · <b>pila del sprint</b> (lo elegido para este sprint) · <b>incremento</b> (lo terminado)']])}
<p>Las tareas se escriben como <b>historias de usuario</b>: «Como <i>alumno</i>, quiero <i>recibir avisos de exámenes</i> para <i>no olvidarme de estudiar</i>». Se estiman en <b>puntos</b> (esfuerzo relativo). La <b>velocidad</b> es la cantidad de puntos que el equipo termina por sprint y sirve para prever:</p>
${eq('sprints necesarios = puntos de la pila / velocidad (redondeado hacia arriba)')}<p>Es un mínimo: como las historias no se parten, a veces hace falta algún sprint más.</p>
<p>El <b>gráfico de quemado</b> (<i>burndown</i>) muestra los puntos pendientes día a día frente a una línea ideal: si la real va por encima, el sprint va con retraso.</p>`,go:{tab:'kanban',l:'Simulación 2 · Scrum',quiz:'kanban'}},
/* ---------- 6 ---------- */
{id:'planificacion',g:3,ext:true,t:'Planificación: diagrama de Gantt y camino crítico',html:()=>`
<p>Para planificar un proyecto se divide en <b>actividades</b>, se estima la <b>duración</b> de cada una y se establecen sus <b>dependencias</b> (qué actividades tienen que terminar antes de que empiece otra: sus predecesoras).</p>
<p>El <b>diagrama de Gantt</b> representa cada actividad como una barra sobre un eje de tiempo: se ve de un vistazo qué se hace cada día y qué se solapa. La <b>red de actividades</b> muestra las dependencias con flechas.</p>
${kf(FIG.gantt(r0,{W:640}),'Diagrama de Gantt del robot seguidor de línea (en naranja, el camino crítico).')}
<h4>Método del camino crítico (CPM)</h4>
<ol><li><b>Pasada hacia delante:</b> inicio más temprano ES = mayor fin temprano EF de sus predecesoras (0 si no tiene) · EF = ES + duración. La duración del proyecto es el mayor EF.</li>
<li><b>Pasada hacia atrás:</b> fin más tardío LF = menor inicio tardío LS de sus sucesoras (la duración del proyecto si no tiene) · LS = LF − duración.</li>
<li><b>Holgura</b> = LS − ES = LF − EF: lo que se puede retrasar sin retrasar el proyecto.</li>
<li><b>Camino crítico:</b> la cadena de actividades con holgura cero. Es el camino más largo y fija la duración: un retraso en él retrasa todo el proyecto.</li></ol>
${eq('ES = máx(EF predecesoras) · EF = ES + d · LF = mín(LS sucesoras) · LS = LF − d · H = LS − ES')}
<p>En el robot: duración <b>${nf(r0.T,0)} días</b>, camino crítico <b>${r0.paths[0].join('–')}</b>. «Comprar componentes» (C) y «Programar» (F) tienen 1 día de holgura cada una.</p>
${kf(FIG.red(r0,{W:640}),'Red de actividades con ES y EF arriba y LS y LF abajo.')}`,go:{tab:'gantt',l:'Simulación 3 · Gantt',quiz:'gantt'}},
/* ---------- 7 ---------- */
{id:'pert',g:3,ext:true,t:'PERT: estimar con tres tiempos',html:()=>`
<p>Cuando la duración de una actividad es incierta, el método <b>PERT</b> usa tres estimaciones: optimista (o), más probable (m) y pesimista (p).</p>
${eq('tₑ = (o + 4m + p)/6 · σ = (p − o)/6')}
<p>Con los tiempos esperados tₑ se calcula el camino crítico. La duración del proyecto tiene media Tₑ (suma de los tₑ críticos) y varianza igual a la suma de las varianzas σ² de las actividades críticas. Suponiendo una distribución normal, la probabilidad de terminar antes de un plazo T es la de z = (T − Tₑ)/σ en la tabla normal: con z = 0, el 50 %; con z = 1, el 84 %; con z = 2, el 98 %.</p>
${tip('Ejemplo: o = 2, m = 4, p = 9 ⇒ tₑ = (2 + 16 + 9)/6 = 4,5 días y σ = 7/6 ≈ 1,17 días.')}`,go:{tab:'gantt',l:'Simulación 3 · PERT',quiz:'gantt'}},
/* ---------- 8 ---------- */
{id:'documentos',g:4,t:'Documentación técnica de un proyecto',html:()=>`
<p>La <b>documentación técnica</b> recoge toda la información necesaria para entender, construir, contratar y valorar un proyecto. Tiene que ser precisa, ordenada y comprensible para otras personas.</p>
${kf(FIG.documentos(),'Documentos básicos de un proyecto técnico.')}
${tbl(['Documento','Qué contiene'],[['<b>Memoria</b>','Objeto del proyecto y necesidad que cubre, antecedentes, alternativas estudiadas y solución elegida, descripción del funcionamiento, cálculos justificativos (o en anexos) y conclusiones'],['<b>Planos</b>','Representación gráfica: conjunto y piezas con sus vistas y cotas, esquemas eléctricos o de programación, situación'],['<b>Pliego de condiciones</b>','Condiciones técnicas (calidades de materiales, normas que se cumplen, cómo se ejecuta y se comprueba), facultativas, económicas y legales'],['<b>Presupuesto</b>','Mediciones (cuántas unidades de cada partida), precios unitarios y resumen con los porcentajes'],['<b>Anexos</b>','Cálculos detallados, programas, hojas de características, manual de uso y mantenimiento, estudio de seguridad y salud']])}
<p>En los proyectos del aula se suele añadir un <b>cuaderno de proyecto</b> o diario, donde se anotan las decisiones, las pruebas y los problemas, y que sirve para escribir después la memoria.</p>`,go:{tab:'docu',l:'Simulación 4 · Documentos',quiz:'docu'}},
/* ---------- 9 ---------- */
{id:'presupuesto',g:4,ext:true,t:'El presupuesto',html:()=>`
<p>El presupuesto empieza por las <b>mediciones</b>: cuántas unidades hay de cada partida (componentes, metros de cable, horas de trabajo). Multiplicadas por su <b>precio unitario</b> dan el importe de cada partida.</p>
${eq('PEM = Σ (unidades × precio unitario)<br>PEC = PEM + gastos generales + beneficio industrial<br>Total = PEC + IVA')}
${tbl(['Concepto','Qué es','Valor habitual'],[['Presupuesto de ejecución material (PEM)','Coste de materiales y mano de obra',''],['Gastos generales (GG)','Gastos de la empresa que no son de una partida: oficina, seguros, permisos','13 % del PEM en obra pública'],['Beneficio industrial (BI)','Ganancia de la empresa','6 % del PEM en obra pública'],['Presupuesto de ejecución por contrata (PEC)','PEM + GG + BI',''],['IVA','Impuesto sobre el PEC','21 % (tipo general)']])}
<p>Ejemplo: PEM = 800 € ⇒ GG = ${nf(P0.GG,2)} €, BI = ${nf(P0.BI,2)} € ⇒ PEC = ${nf(P0.pec,2)} € ⇒ IVA = ${nf(P0.IVA,2)} € ⇒ total = <b>${nf(P0.total,2)} €</b>.</p>`,go:{tab:'docu',l:'Simulación 4 · Presupuesto',quiz:'docu'}},
/* ---------- 10 ---------- */
{id:'difusion',g:4,t:'Difusión: referencias, presentación y licencias',html:()=>`
<h4>Referenciar la información</h4>
<p>Toda la información, las imágenes y los datos de otras personas se citan: reconoce su trabajo, permite comprobar lo que se dice y evita el <b>plagio</b>. Se cita brevemente en el texto, por ejemplo (García, 2023), y con la referencia completa en la bibliografía, siguiendo una norma:</p>
${tbl(['Norma','Libro','Web'],[['<b>UNE-ISO 690</b>','GARCÍA LÓPEZ, Ana María. <i>Proyectos de electrónica con Arduino</i>. 2.ª ed. Barcelona: Marcombo, 2023.','AGENCIA ESTATAL DE METEOROLOGÍA. <i>Título de la página</i> [en línea]. 2024 [consulta: 12 de marzo de 2026]. Disponible en: URL'],['<b>APA (7.ª ed.)</b>','García López, A. M. (2023). <i>Proyectos de electrónica con Arduino</i> (2.ª ed.). Marcombo.','Agencia Estatal de Meteorología. (2024). <i>Título de la página</i>. URL']])}
<p class="muted">Los ejemplos son inventados: muestran el formato.</p>
<h4>Presentar el proyecto</h4>
<ul><li>Estructura clara: problema, solución, cómo funciona, resultados, conclusiones y mejoras.</li><li>Diapositivas con poco texto, imágenes, esquemas y datos; letra grande.</li><li>Ensayar y repartir las partes del equipo; controlar el tiempo.</li><li>Demostración del prototipo funcionando y preguntas del público.</li></ul>
<h4>Licencias</h4><p>El autor decide cómo se puede usar su obra. Las licencias <b>Creative Commons</b> permiten compartirla con condiciones: reconocimiento (BY), no comercial (NC), sin obras derivadas (ND) o compartir igual (SA). Esta app, por ejemplo, usa CC BY-NC-SA. En el software se usan licencias libres (GPL, MIT…).</p>`,go:{tab:'docu',l:'Simulación 4 · Referencias',quiz:'docu'}},
/* ---------- 11 ---------- */
{id:'metodo',g:5,t:'Las cuestiones del bloque A en la PAU',html:()=>`
<p>Las preguntas de este bloque son de <b>teoría</b> y valen poco dentro de un ejercicio. Responde con un esquema fijo:</p>
<ol><li><b>Definición</b> en una o dos frases.</li><li><b>Elementos o pasos</b> que pida el enunciado.</li><li><b>Un ejemplo</b> de un proyecto concreto (el robot, la feria de la ciencia, una app).</li></ol>
${tbl(['Si preguntan…','No olvides'],[['Estrategias de trabajo en equipo','Metas y roles claros, comunicación abierta, resolución de conflictos y reconocimiento de logros'],['Tormenta de ideas','Muchas ideas, sin críticas, construir sobre las de otros, después agrupar y elegir'],['Ishikawa','Problema en la cabeza, causas en espinas por categorías (6 M)'],['Kanban','Tablero, columnas, límite de trabajo en curso'],['OKR','Objetivo cualitativo y resultados clave medibles; puntuación de 0 a 1'],['Mapa de empatía','Piensa y siente, ve, oye, dice y hace, esfuerzos y resultados'],['Retrospectiva','Qué fue bien, qué mejorar, qué acciones'],['Principios ágiles','Colaboración, retroalimentación continua, adaptabilidad, autoorganización, mejora continua']])}
${warn('No confundas Kanban (flujo continuo con límite de trabajo en curso) con Scrum (sprints de duración fija), ni el objetivo de un OKR (cualitativo) con sus resultados clave (números).')}`,go:{tab:'retos',l:'Ir a Retos y test',quiz:'evau'}},
/* ---------- 12 ---------- */
{id:'resueltos',g:5,t:'Cuestiones resueltas',html:()=>`
${det('Cuestión 1 · Estrategias de trabajo en equipo (0,75 p)',`<p>Explica cuatro estrategias para que un equipo de proyecto funcione bien.</p>${eq('1) Metas y roles claros: todos saben qué se quiere conseguir y qué hace cada uno.<br>2) Comunicación abierta: compartir información, escuchar y poder decir que algo va mal.<br>3) Resolución constructiva de conflictos: hablar pronto, de hechos y no de personas, buscando lo mejor para el proyecto.<br>4) Reconocer y celebrar los logros y la aportación de cada miembro.')}`)}
${det('Cuestión 2 · Diagrama de Ishikawa (0,75 p)',`<p>¿Para qué sirve un diagrama de Ishikawa y cómo se construye?</p>${eq('Sirve para analizar las causas de un problema (diagrama causa-efecto o espina de pescado). El problema se escribe en la cabeza; de la espina central salen espinas por categorías (método, máquina, material, mano de obra, medición, medio ambiente) y en cada una se anotan las causas, a menudo tras una tormenta de ideas.')}`)}
${det('Cuestión 3 · Metodologías ágiles (1 p)',`<p>¿Qué es una metodología ágil? Explica tres de sus principios.</p>${eq('Forma de gestionar proyectos en ciclos cortos que terminan con un producto que funciona, con retroalimentación del cliente tras cada ciclo y ajustes del plan.<br>Colaboración (equipo y cliente trabajan juntos) · retroalimentación continua (se enseña pronto y a menudo) · adaptabilidad (se aceptan cambios) · autoorganización (el equipo decide cómo trabajar) · mejora continua (tras cada ciclo se mejora la forma de trabajar).')}`)}
${det('Cuestión 4 · OKR (0,5 p)',`<p>Un resultado clave pasa de 40 a 100 préstamos al mes y van 82. ¿Cuál es su progreso?</p>${eq('(82 − 40)/(100 − 40) = 42/60 = 0,7 ⇒ 70 %, que en los OKR se considera conseguido.')}`)}`,go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
/* ---------- 13 ---------- */
{id:'banco',g:5,t:'Banco de problemas tipo PAU (3 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'evau'}},
/* ---------- 14 ---------- */
{id:'formulario',g:5,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Estrategias de equipo','Metas y roles claros · comunicación abierta · resolución de conflictos · reconocimiento de logros'],
['Técnicas','Tormenta de ideas · Ishikawa (6 M) · Kanban · OKR · mapa de empatía · retrospectiva'],
['OKR','progreso = (actual − inicio)/(meta − inicio) · objetivo = media de los resultados clave · 0,7 = éxito'],
['Ágil','Ciclos cortos con entregas que funcionan · colaboración, retroalimentación continua, adaptabilidad, autoorganización, mejora continua'],
['Kanban','Tablero · límite WIP · arrastre · plazo medio = WIP / rendimiento (ley de Little)'],
['Scrum','Propietario del producto, Scrum Master, desarrolladores · sprint, planificación, reunión diaria, revisión, retrospectiva · sprints = ⌈puntos / velocidad⌉'],
['Camino crítico','ES = máx EF pred. · EF = ES + d · LF = mín LS suc. · LS = LF − d · H = LS − ES · crítico: H = 0'],
['PERT','tₑ = (o + 4m + p)/6 · σ = (p − o)/6 · σ² del proyecto = Σ σ² críticas'],
['Documentos','Memoria · planos · pliego de condiciones · presupuesto · anexos'],
['Presupuesto','PEM = Σ u·p · PEC = PEM·(1 + GG + BI) · total = PEC·(1 + IVA)']])}`}
];
return {GRP,SABERES,SEC};
};
