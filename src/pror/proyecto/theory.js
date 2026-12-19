/* ===== Recorrido teórico · Bloque A · Proceso de resolución de problemas ===== */
LAB.theory=function(h){
const {eq,tip,warn,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const sb=(l,t)=>`<p class="muted"><b>Saber A.${l}</b> · ${t}</p>`;
const GRP=['Punto de partida','Del problema a la idea','En equipo','Con ganas y sin atascos','Simular, probar y contar','Práctica y consulta'];
const SABERES=[
 ['A.01 · Plantear el problema','necesidad','ideas','ideas','p'],
 ['A.01 · Generar ideas','generar','ideas','ideas','p'],
 ['A.01 · Elegir una idea','decidir','ideas','ideas','p'],
 ['A.01 · De la idea al sistema','sistema','prototipo','prototipo','p'],
 ['A.02 · Colaborar y cooperar','colaborar','equipo','equipo','p'],
 ['A.02 · Respeto y conflictos','convivir','equipo','equipo','p'],
 ['A.02 · Planificar','planificar','plan','plan','p'],
 ['A.02 · Servir al centro y al entorno','servir','equipo','equipo','t'],
 ['A.03 · Motivación','motivar','plan','plan','t'],
 ['A.03 · Salir de un atasco','atasco','plan','plan','p'],
 ['A.04 · Herramientas digitales','digital','prototipo','prototipo','p'],
 ['A.04 · Simular antes de construir','simular','prototipo','prototipo','p'],
 ['A.04 · Probar para encontrar fallos','probar','prototipo','prototipo','p'],
 ['A.02 y A.03 · Presentar y mejorar','contar','presentar','presentar','p']];
const SEC=[
{id:'inicio',g:0,t:'Ficha del bloque A y ruta de estudio',html:()=>`
<p>Este laboratorio trabaja el <b>bloque A, Proceso de resolución de problemas</b>, de Proyectos de Robótica, materia <b>optativa de 4.º de ESO</b> en Castilla-La Mancha (Decreto 82/2022). Reúne lo aprendido en los demás bloques.</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Cuatro saberes: generar ideas para resolver problemas cotidianos con sistemas automáticos y robots; proyectos en equipo que atiendan necesidades del centro y del entorno; motivación e interés; y herramientas digitales de programación y simulación.</li>
<li>Criterios que se trabajan: <b>1.1</b> (participar de forma activa, colaborativa y respetuosa en idear, planificar y realizar proyectos) y <b>1.2</b> (diseñar y planificar soluciones automáticas, sostenibles e innovadoras para necesidades del centro y del entorno).</li>
<li>El proyecto de verdad se hace en el aula. Aquí se ensayan los pasos.</li></ul></div>
${kf(FIG.ciclo(),'Un proyecto no es una línea recta: se prueba, se mejora y se vuelve a probar.')}
<h4>Ruta de estudio</h4>
<ol><li>Plantear el problema e inventar soluciones (simulación 1).</li><li>Repartir el trabajo y cuidar el equipo (simulación 2).</li><li>Planificar con imprevistos (simulación 3).</li><li>Simular y buscar fallos (simulación 4).</li><li>Valorar y escribir la memoria (simulación 5).</li><li>Cuestiones resueltas, banco de problemas y test.</li></ol>
<h4>Mapa del bloque A</h4><!--MAPA-->`,go:{tab:'ideas',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'necesidad',g:1,t:'Plantear bien el problema',html:()=>`${sb('01','problemas cotidianos que se pueden resolver')}
<p>La mitad del proyecto es entender el problema. Sal al pasillo y <b>observa</b>, <b>pregunta</b> y <b>mide</b>.</p>
${tbl(['Mal planteado','Por qué','Mejor así'],[
['«Hace falta un robot en el pasillo»','Ya trae la solución','«En los cambios de clase se forma un atasco en la escalera»'],['«Hay que salvar el planeta»','Demasiado amplio','«El aula de música tiene la luz encendida en el recreo»'],['«Los pequeños lo ensucian todo»','Busca culpables','«La papelera del patio rebosa a las 11:40»']])}
<h4>La pregunta que abre puertas</h4>
${eq('¿Cómo podríamos… para que… sin…?')}
<div class="eqb">¿Cómo podríamos <b>ventilar el aula</b> para que <b>el aire esté limpio</b> sin <b>pasar frío</b>?</div>
<ul><li>No dice la solución: caben muchas.</li><li>Dice a quién ayuda y qué límite hay.</li></ul>
${tip('Pregunta «¿por qué?» varias veces seguidas. «La luz está encendida». ¿Por qué? «Nadie la apaga». ¿Por qué? «El interruptor está dentro del cuarto de limpieza». Quizá baste con cambiar un interruptor.')}`,go:{tab:'ideas',l:'Revisar enunciados en la Simulación 1',quiz:'ideas'}},
{id:'generar',g:1,t:'Técnicas para generar ideas',html:()=>`${sb('01','técnicas y estrategias de generación de ideas')}
${kf(FIG.abanico(),'No se abre y se cierra a la vez: juzgar demasiado pronto mata las ideas.')}
<h4>Lluvia de ideas</h4>
<ul><li>Primero, <b>cantidad</b>: treinta ideas en diez minutos.</li><li>Prohibido decir «eso no va a funcionar».</li><li>Se construye sobre las ideas de los demás: «sí, y además…».</li><li>Empezad <b>escribiendo en silencio</b> tres minutos: así participan todas las personas, no solo quien habla más.</li></ul>
<h4>Caja de mezclas</h4>
<p>Se hace una lista de necesidades, otra de sensores, otra de actuadores y otra de reglas, y se combinan:</p>
${eq('mezclas = necesidades · sensores · actuadores · reglas')}
<p>Con 6, 6, 5 y 3 salen 540. En nuestra máquina solo encajan 22. Las absurdas también ayudan: hacen reír y despiertan otras.</p>
<h4>SCAMPER: siete verbos</h4>
${tbl(['Letra','Verbo','Pregunta'],[['S','Sustituir','¿Y si uso otra pieza?'],['C','Combinar','¿Y si junto dos aparatos?'],['A','Adaptar','¿Quién ha resuelto algo parecido?'],['M','Modificar','¿Más grande, más lento, de otra forma?'],['P','Proponer otro uso','¿Para qué más sirve?'],['E','Eliminar','¿Qué sobra?'],['R','Reordenar','¿Y si lo hago al revés?']])}`,go:{tab:'ideas',l:'Usar la máquina de ideas en la Simulación 1',quiz:'ideas'}},
{id:'decidir',g:1,t:'Elegir una idea',html:()=>`${sb('01','de muchas ideas a una que se pueda hacer')}
<p>Ahora sí toca juzgar. Cada idea pasa por cuatro filtros:</p>
${tbl(['Filtro','Pregunta'],[['Necesaria','¿Le importa de verdad a alguien? ¿Se lo habéis preguntado?'],['Posible','¿Sabemos hacerla, o aprender a hacerla, con el tiempo y el dinero que hay?'],['Sostenible','¿Gasta poco? ¿Se puede reparar? ¿Hace falta?'],['Segura','¿Puede hacer daño a alguien? ¿Graba o guarda datos de personas?']])}
<p>Si varias los pasan, se puntúan con criterios acordados <b>antes</b> de votar.</p>
<h4>La versión más pequeña que sirve</h4>
<p>En lugar de empezar por el proyecto completo, piensa en la versión mínima que ya ayuda:</p>
<div class="eqb">Versión 1: un LED rojo cuando hay que ventilar.<br>Versión 2: además, guarda los datos.<br>Versión 3: además, abre la ventana.</div>
${tip('Si se acaba el tiempo en la versión 2, tenéis un proyecto que funciona. Si empezáis por la 3 y se acaba el tiempo, no tenéis nada.')}`,go:{tab:'ideas',l:'Guardar y comparar ideas en la Simulación 1',quiz:'ideas'}},
{id:'sistema',g:1,t:'De la idea al sistema automático',html:()=>`${sb('01','aplicación en sistemas automáticos y robots')}
${kf(FIG.ideaEj(),'Todo sistema automático mide, decide y actúa.')}
<p>Escribe la idea en una sola frase: «<b>Cuando</b> (medida) <b>entonces</b> (acción)». Si no sale, aún no está clara.</p>
<div class="eqb">Cuando el CO₂ llegue a 1000 ppm, entonces se abre la ventana.<br>Cuando baje a 800 ppm, entonces se cierra.</div>
<h4>Por qué dos límites</h4>
${kf(FIG.dosLim(),'Entre los dos límites, el aparato se queda como estaba.')}
<p>Con un solo límite, la medida sube y baja un poco alrededor de ese valor y el motor se vuelve loco. La distancia entre los dos límites se llama <b>histéresis</b>. Es la misma idea de un termostato.</p>
${warn('Un motor que abre una ventana o una puerta puede pillar una mano. Añade siempre un botón de parada, poca fuerza y un sensor que detecte obstáculos.')}`,go:{tab:'prototipo',l:'Probar los dos límites en la Simulación 4',quiz:'prototipo'}},
{id:'colaborar',g:2,t:'Colaborar y cooperar',html:()=>`${sb('02','proyectos colaborativos y cooperativos')}
${tbl(['','Cooperar','Colaborar'],[['Cómo','Cada persona hace una parte y se juntan','Se hace entre todas, a la vez'],['Va bien para','Tareas claras y separadas','Decidir, inventar y unir las partes'],['Riesgo','Que las partes no encajen','Que algunas personas miren y no hagan']])}
<p>Un buen proyecto usa las dos: se <b>colabora</b> al idear y al integrar, y se <b>coopera</b> al construir.</p>
<h4>Papeles que rotan</h4>
<ul><li><b>Coordinación:</b> vigila el plan y reparte la palabra.</li><li><b>Material:</b> cuida las piezas y la seguridad.</li><li><b>Registro:</b> apunta decisiones, pruebas y versiones.</li><li><b>Portavoz:</b> cuenta cómo va el grupo.</li></ul>
<h4>Repartir bien</h4>
<ul><li>Horas <b>parecidas</b> para cada persona.</li><li>Cada cual tiene algo que <b>ya domina</b> y algo que <b>quiere aprender</b>.</li><li>Nadie empieza de cero y en solitario: las tareas nuevas, en pareja.</li></ul>
${kf(FIG.eqEj(),'23 horas repartidas entre cuatro personas.')}
${tip('Programación para quien ya programa y cartulinas para el resto: así el proyecto sale rápido, pero casi nadie aprende. Comprobadlo al repartir.')}`,go:{tab:'equipo',l:'Repartir tareas en la Simulación 2',quiz:'equipo'}},
{id:'convivir',g:2,t:'Respeto, acuerdos y conflictos',html:()=>`${sb('02','actitudes de respeto y tolerancia (criterio 1.1)')}
<p>En todos los grupos hay desacuerdos. No son un fracaso: bien llevados, mejoran el proyecto.</p>
${tbl(['En lugar de…','Prueba con…'],[['«Esa idea es una tontería»','«¿Cómo funcionaría si llueve?»'],['«Nunca haces nada»','«La caja no está y la necesitamos el martes. ¿Qué ha pasado?»'],['«Lo hago yo y ya está»','«¿Lo hacemos en pareja y me lo enseñas?»'],['«Votamos y punto»','«¿Qué criterio es el más importante?»']])}
<h4>Escuchar de verdad</h4>
<ol><li>Deja terminar.</li><li>Repite con tus palabras lo que has entendido.</li><li>Pregunta.</li><li>Y entonces, opina.</li></ol>
<h4>Un acuerdo de equipo en cinco líneas</h4>
<ul><li>Cómo nos avisamos y con cuánto tiempo.</li><li>Cómo decidimos si no hay acuerdo.</li><li>Qué hacemos si alguien se retrasa.</li><li>Dónde guardamos los archivos.</li><li>Cómo celebramos lo que sale bien.</li></ul>
${warn('Los insultos, las burlas o dejar fuera a alguien no son un conflicto del proyecto: son un problema de convivencia. Se cuenta a una persona adulta del centro.')}`,go:{tab:'equipo',l:'Resolver situaciones en la Simulación 2',quiz:'equipo'}},
{id:'planificar',g:2,t:'Planificar con margen',html:()=>`${sb('02','planificación del proyecto')}
<ol><li>Haz una lista de <b>tareas pequeñas</b>: de una a tres clases cada una.</li><li>Apunta qué tiene que estar <b>hecho antes</b> de cada una.</li><li>Pon fecha y responsable.</li><li>Deja un <b>margen</b>: algo saldrá mal.</li></ol>
${kf(FIG.plEj(),'Con tres personas, 14 sesiones. En gris, la espera del material.')}
<p>La cadena de tareas más larga marca el <b>mínimo</b>: en el ejemplo, 14 sesiones. Por mucha gente que se sume, el material no llega antes. La solución es <b>pedirlo cuanto antes</b>.</p>
${eq('margen = sesiones hasta la entrega − sesiones del plan')}
<h4>Un tablero con tres columnas</h4>
${tbl(['Por hacer','Haciendo','Hecho'],[['Todo lo pendiente','Una o dos tareas por persona, no más','Probado y guardado']])}
${tip('Al empezar cada clase, dos minutos de pie: qué hice, qué voy a hacer y qué me frena.')}`,go:{tab:'plan',l:'Añadir imprevistos en la Simulación 3',quiz:'plan'}},
{id:'servir',g:2,t:'Servir al centro y al entorno',html:()=>`${sb('02','necesidades del centro y del entorno')}
<p>Un proyecto para alguien real motiva más y se hace mejor. Ideas para buscar necesidades:</p>
${tbl(['Lugar','Posibles necesidades'],[['Aula','Aire, luz, ruido, temperatura'],['Biblioteca y comedor','Avisos de ocupación y de ruido'],['Huerto y patio','Riego, compost, papeleras'],['Accesos','Puertas, timbres y avisos para quien no ve, no oye o no puede usar las manos'],['Barrio o pueblo','Residencia de mayores, protectora de animales, pequeño comercio']])}
<h4>Antes de instalar nada</h4>
<ul><li>Pide <b>permiso</b> a quien corresponda.</li><li>Pregunta a quien lo va a usar y vuelve con el prototipo.</li><li>Piensa en la <b>accesibilidad</b>: luz <b>y</b> sonido, textos grandes, botones a una altura cómoda.</li><li>No grabes imagen ni voz. Un sensor de presencia no sabe quién eres; una cámara, sí.</li><li>Decide quién lo <b>mantiene</b> cuando acabe el curso.</li></ul>
${tip('«Para» las personas es bueno; «con» las personas es mejor. Quien tiene el problema sabe cosas que tú no.')}`,go:{tab:'equipo',l:'Formar el equipo en la Simulación 2',quiz:'equipo'}},
{id:'motivar',g:3,t:'Mantener las ganas',html:()=>`${sb('03','motivación e interés en la resolución de problemas')}
<p>Las ganas no son un punto de partida: se <b>construyen</b>. Lo que más ayuda:</p>
${tbl(['Ayuda','Cómo'],[['Que importe','Elegir un problema que os toque de cerca'],['Poder decidir','Que el grupo elija el cómo'],['Ver avances','Metas pequeñas y algo que enseñar cada semana'],['Reto a tu medida','Ni tan fácil que aburra ni tan difícil que bloquee'],['No hacerlo a solas','Contar con alguien al lado']])}
<h4>La palabra «todavía»</h4>
<div class="eqb">«No sé programar» → «No sé programar esto <b>todavía</b>».<br>«Se me dan mal los circuitos» → «Aún no he encontrado quién me lo explique a mi manera».</div>
<h4>El diario de avances</h4>
<p>Al terminar cada clase, tres líneas: <b>qué funciona ya</b>, <b>qué hemos aprendido</b> y <b>qué toca mañana</b>. A las tres semanas, releerlo anima mucho.</p>`,go:{tab:'plan',l:'Planificar metas en la Simulación 3',quiz:'plan'}},
{id:'atasco',g:3,t:'Qué hacer al atascarse',html:()=>`${sb('03','interés y constancia ante un problema')}
<p>Atascarse significa que has llegado a algo que no sabías. Es justo donde se aprende.</p>
${tbl(['Estrategia','Cuándo'],[['Dividir y probar una parte sola','No funciona nada y no sabes por dónde empezar'],['Explicarlo en voz alta','Crees que está bien, pero hace otra cosa'],['Volver a la última versión buena','Dejó de ir después de un cambio'],['Descansar','Llevas mucho rato y estás de mal humor'],['Pedir ayuda','Has probado varias cosas y las has apuntado']])}
<h4>Cómo pedir ayuda</h4>
<ol><li>Qué <b>querías</b> que pasara.</li><li>Qué <b>pasa</b> en realidad.</li><li>Qué has <b>probado</b> ya.</li></ol>
<p>Muchas veces, al prepararlo, se encuentra la respuesta. Hay quien programa con un <b>patito de goma</b> en la mesa y se lo explica a él.</p>
${warn('Cambia una sola cosa cada vez. Si cambias tres y funciona, no sabrás por qué; si deja de funcionar, tampoco.')}`,go:{tab:'plan',l:'Elegir estrategia en la Simulación 3',quiz:'plan'}},
{id:'digital',g:4,t:'Herramientas digitales del proyecto',html:()=>`${sb('04','herramientas digitales de programación y simulación')}
${tbl(['Para…','Herramienta','Dónde practicarlo'],[
['Programar','Editor de bloques o de código','Bloque D'],['Comprobar circuitos','Simulador de circuitos','Bloque C'],['Ver el sistema completo','Simulador de robots y automatismos','Bloque E'],['Diseñar piezas','Programa de diseño 3D','Bloque B'],['Analizar datos','Hoja de cálculo','Este bloque'],['Organizarse','Tablero de tareas y carpeta compartida','Este bloque'],['Preguntar','Formulario en línea','Este bloque']])}
<h4>Guardar versiones</h4>
<p>Nada de «final», «final2» y «final_bueno». Mejor, fecha y una nota:</p>
<div class="eqb">2027-02-11_aire_v3 · añade el segundo límite<br>2027-02-13_aire_v4 · el botón abre siempre</div>
<h4>Usar asistentes de IA</h4>
<ul><li>Sirven para pedir <b>explicaciones</b>, ideas o pistas.</li><li>Lo que no entiendas, no lo uses: tendrás que arreglarlo tú.</li><li>Comprueba todo con pruebas y cuenta en la memoria <b>para qué</b> lo has usado.</li><li>Sin datos personales.</li></ul>`,go:{tab:'prototipo',l:'Elegir herramienta en la Simulación 4',quiz:'prototipo'}},
{id:'simular',g:4,t:'Simular antes de construir',html:()=>`${sb('04','la simulación ayuda a comprender sistemas robóticos')}
<p>Una <b>simulación</b> imita un sistema con un modelo. Permite equivocarse gratis, repetir lo mismo cien veces y acelerar el tiempo: una mañana entera en un segundo.</p>
${kf(FIG.auEj(),'Aula con 26 personas, límites de 1000 y 800 ppm. La ventana solo se abre dos veces.')}
${kf(FIG.auNo(),'La misma mañana con la ventana cerrada.')}
${eq('subida por minuto = personas · 0,018 · 1 000 000/(volumen · 60)')}
<p>Con 26 personas en 150 m³ sube 52 ppm cada minuto: en poco más de 11 minutos pasa de 420 a 1000.</p>
<h4>Un modelo no es la realidad</h4>
${tbl(['El modelo supone…','En realidad…'],[['El aire se mezcla por igual','Al fondo del aula puede estar peor'],['El sensor acierta siempre','Se equivoca un poco y tarda en responder'],['La ventana abre al instante','El motor tarda y hace ruido'],['Nadie toca nada','Alguien la cerrará porque tiene frío']])}
${tip('Primero, simulación. Después, una prueba pequeña de verdad. Si no coinciden, has aprendido algo sobre tu modelo.')}`,go:{tab:'prototipo',l:'Simular una mañana en la Simulación 4',quiz:'prototipo'}},
{id:'probar',g:4,t:'Probar es buscar fallos',html:()=>`${sb('04','comprobar un sistema robótico')}
<p>Quien prueba su proyecto suele elegir casos fáciles, sin darse cuenta. Una buena prueba <b>intenta que falle</b>.</p>
<h4>Un caso de prueba tiene tres partes</h4>
${tbl(['Situación','Debe hacer','Hace'],[['1000 ppm, ventana cerrada','Abrir','…'],['900 ppm, ventana abierta','Seguir abierta','…'],['500 ppm y botón pulsado','Abrir','…']])}
<h4>Dónde se esconden los fallos</h4>
<ul><li>En los <b>límites</b>: ¿qué pasa justo con 1000? ¿Y con 999?</li><li>En los valores <b>extremos</b>: cero, el máximo, el sensor desconectado.</li><li>Cuando pasan <b>dos cosas a la vez</b>: botón y aire limpio.</li><li>Cuando el sistema debe <b>recordar</b> cómo estaba.</li><li>Cuando lo usa <b>otra persona</b>.</li></ul>
<h4>Muchas partes, más fallos</h4>
${eq('fiabilidad total = fiabilidad de cada parte multiplicadas')}
<p>Cinco partes que funcionan el 95 % de las veces, juntas, funcionan el <b>77 %</b>: 0,95 · 0,95 · 0,95 · 0,95 · 0,95. Cuanto más sencillo, mejor.</p>
${warn('Que todas las pruebas salgan bien no demuestra que no haya fallos. Solo que aún no los has encontrado.')}`,go:{tab:'prototipo',l:'Cazar fallos en la Simulación 4',quiz:'prototipo'}},
{id:'contar',g:4,t:'Presentar, opinar y mejorar',html:()=>`${sb('02 y A.03','comunicar el proyecto y aprender de él')}
<h4>La memoria responde a seis preguntas</h4>
${tbl(['Pregunta','Contenido'],[['¿Qué problema?','La necesidad y a quién afecta'],['¿Qué habéis hecho?','Medir, decidir y actuar, con un dibujo'],['¿Funciona?','Pruebas y resultados, también los malos'],['¿Merece la pena?','Coste, consumo y sostenibilidad'],['¿Quién ha hecho qué?','Reparto y lo aprendido'],['¿Y ahora?','La próxima mejora']])}
<h4>La demostración</h4>
<ul><li>Empieza por el <b>problema</b>, no por los cables.</li><li>Ensáyala tres veces, una con alguien que no conozca el proyecto.</li><li>Ten un <b>plan B</b>: un vídeo grabado el día que funcionó.</li><li>Que hable todo el equipo.</li></ul>
<h4>Opinar para ayudar</h4>
<div class="eqb">Algo que <b>funciona</b> + algo que <b>no he entendido</b> + una <b>propuesta</b>.</div>
<p>Se habla del trabajo, no de la persona. Y al recibir una crítica: respira, da las gracias, pregunta y decide después.</p>`,go:{tab:'presentar',l:'Valorar el proyecto en la Simulación 5',quiz:'presentar'}},
{id:'resueltos',g:5,t:'Cuestiones resueltas',html:()=>`
${det('1 · Con 4 necesidades, 5 sensores, 4 actuadores y 2 reglas, ¿cuántas mezclas salen?',`<div class="eqb">4 · 5 · 4 · 2 = <b>160</b></div>`)}
${det('2 · El proyecto tiene 24 horas de trabajo y sois 4. ¿Cuántas sesiones de 0,75 h hacen falta? ¿Y con un 25 % de margen?',`<div class="eqb">24/(4 · 0,75) = <b>8 sesiones</b> · 8 · 1,25 = <b>10</b></div>`)}
${det('3 · El plan acaba en la sesión 14 y la entrega es en la 18. El material se retrasa 3 sesiones y está en la cadena más larga. ¿Llegáis?',`<div class="eqb">14 + 3 = 17 · 18 − 17 = <b>1 sesión</b> de margen</div><p>Sí, pero muy justo.</p>`)}
${det('4 · 30 personas en un aula de 180 m³ cerrada. ¿Cuánto sube el CO₂ cada minuto?',`<div class="eqb">30 · 0,018 · 1 000 000/(180 · 60) = <b>50 ppm</b></div>`)}
${det('5 · Un sistema tiene 3 partes que funcionan el 90 % de las veces. ¿Cuánto funciona el conjunto?',`<div class="eqb">0,9³ = 0,729 = <b>72,9 %</b></div>`)}
${det('6 · «Abre si CO₂ &gt; 1000». La norma dice «con 1000 o más». ¿Qué prueba descubre el fallo?',`<div class="eqb">Exactamente <b>1000 ppm</b>, con la ventana cerrada</div><p>Debería abrir y no abre.</p>`)}
${det('7 · El material cuesta 46 € y queréis un 20 % para imprevistos. ¿Cuánto pone cada una de las 4 personas?',`<div class="eqb">46 · 1,2 = 55,2 € · 55,2/4 = <b>13,8 €</b></div>`)}
${det('8 · Con los pesos 30, 20, 15, 20 y 15, y las notas 3, 3, 2, 3 y 2 (sobre 4), ¿qué valoración sale sobre 10?',`<div class="eqb">(90 + 60 + 30 + 60 + 30)/400 · 10 = <b>6,75</b></div>`)}`},
{id:'banco',g:5,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:5,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Buen problema','qué pasa, a quién y cuándo, sin la solución'],['Pregunta','¿cómo podríamos… para que… sin…?'],['Ideas','primero cantidad, después juicio'],['Mezclas','necesidades · sensores · actuadores · reglas'],['SCAMPER','sustituir, combinar, adaptar, modificar, otro uso, eliminar, reordenar'],['Sistema','medir, decidir y actuar'],['Dos límites','uno para encender y otro para apagar'],
['Equipo','horas parecidas; algo que dominas y algo que aprendes'],['Sesiones','horas/(personas · horas por sesión), más margen'],['Mínimo del plan','la cadena de tareas más larga'],['Atasco','dividir, explicar, volver atrás, descansar, pedir ayuda'],['Subida del CO₂','personas · 0,018 · 1 000 000/(volumen · 60) ppm por minuto'],['Prueba','situación, lo que debe hacer y lo que hace'],['Fiabilidad','se multiplican las de todas las partes'],['Opinión útil','qué funciona, qué no se entiende y una propuesta']])}`}
];
return {GRP,SABERES,SEC};
};
