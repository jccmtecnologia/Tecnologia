/* ===== Recorrido teórico · Bloque D · Programación creativa ===== */
LAB.theory=function(h){
const {eq,tip,warn,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const kb=(svg,cap)=>`<div class="bfig">${fig(svg,cap)}</div>`;
const sb=(c,t)=>`<p class="muted"><b>Saber D.0${c}</b> · ${t}</p>`;
const GRP=['Punto de partida','El entorno','El orden','Dar vida','Trabajar en equipo','Práctica y consulta'];
const SABERES=[
 ['D.01 · El entorno de programación','entornoT','escenario','escenario','p'],
 ['D.01 · El escenario y sus coordenadas','coordenadas','escenario','escenario','p'],
 ['D.02 · Tipos de instrucciones','tipos','escenario','escenario','p'],
 ['D.02 · La secuencia','secuencia','orden','orden','p'],
 ['D.03 · Condiciones','condiciones','orden','orden','p'],
 ['D.03 · Repeticiones','repeticiones','orden','orden','p'],
 ['D.04 · Imágenes y animación','animarT','animar','animar','p'],
 ['D.04 · Sonidos, eventos y avisos','eventos','animar','animar','p'],
 ['D.05 · Programar en equipo','equipoT','equipo','equipo','p']];
const SEC=[
{id:'inicio',g:0,t:'Ficha del laboratorio y ruta de estudio',html:()=>`
<p>Este laboratorio trabaja el <b>bloque D, Programación creativa</b>, de Desarrollo Digital, materia de <b>2.º de ESO</b> en Castilla-La Mancha (Decreto 82/2022, modificado por el Decreto 31/2024).</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Saberes: <b>D.01 a D.05</b>.</li>
<li>Criterios que más se trabajan: <b>4.1</b> (entorno y herramientas visuales), <b>4.2</b> (orden de ejecución, condiciones y repeticiones) y <b>4.3</b> (diseñar programas sencillos, colaborar y comparar soluciones).</li>
<li>El Decreto no reparte los criterios entre los bloques: la relación es una propuesta de este laboratorio.</li></ul></div>
<h4>Ruta recomendada</h4>
<ol><li>Conocer los bloques y hacer las seis misiones (simulación 1).</li><li>Seguir programas, decidir y repetir (2).</li><li>Animar y poner música (3).</li><li>Comparar soluciones y repartir un proyecto (4).</li><li>Crear vuestra propia historia, con el entorno que uséis en clase.</li><li>Repaso con el banco de problemas y la prueba general.</li></ol>
<h4>Mapa del laboratorio</h4><!--MAPA-->`,go:{tab:'escenario',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'entornoT',g:1,t:'El entorno de programación',html:()=>`${sb(1,'entornos y herramientas de programación')}
<p><b>Programar</b> es dar órdenes a una máquina, en un orden y con un lenguaje que entienda. El <b>entorno</b> es el sitio donde las escribes y las pruebas.</p>
${kf(FIG.entorno(),'Las partes de casi cualquier entorno de bloques.')}
<ul><li><b>Paleta</b>: los bloques, ordenados por familias.</li><li><b>Programa</b>: el sitio donde los encajas.</li><li><b>Escenario</b>: donde se ve lo que pasa.</li><li><b>Personajes</b>: cada uno, con su programa, sus disfraces y sus sonidos.</li><li><b>Ejecutar</b> y <b>parar</b>.</li></ul>
<h4>Bloques o texto</h4>
<p>Los bloques no dejan escribir mal una orden. El texto cabe en menos sitio y se usa en la mayoría de los programas profesionales. Las ideas son las mismas.</p>
${kb(FIG.blVue(),'Un programa con bloques…')}
<pre class="code" tabindex="0" aria-label="El mismo programa en texto">${FIG.teVue()}</pre>
<p class="muted">… y el mismo, en texto.</p>
<p>En el texto, el <b>espacio de la izquierda</b> dice qué hay dentro de cada repetición.</p>
${tip('Prueba a menudo. Si algo falla después de cambiar una sola cosa, ya sabes dónde mirar.')}`,go:{tab:'escenario',l:'Abrir el editor de la Simulación 1',quiz:'escenario'}},
{id:'coordenadas',g:1,t:'El escenario y sus coordenadas',html:()=>`${sb(1,'colocar personajes en el escenario')}
<p>Cada punto del escenario tiene dos números. La <b>x</b> dice cuánto está a la derecha o a la izquierda. La <b>y</b>, cuánto está arriba o abajo. El centro es (0, 0).</p>
${kf(FIG.esCua(),'Lumi está en x: −150, y: 50. Bruno, en x: 180, y: −30.')}
<ul><li>x crece hacia la <b>derecha</b>, y a la izquierda del centro es negativa.</li><li>y crece hacia <b>arriba</b>, y por debajo del centro es negativa.</li><li>En este escenario, x va de −240 a 240, e y, de −120 a 120.</li></ul>
<h4>Dos maneras de moverse</h4>
${tbl(['Bloque','Qué hace','Depende de dónde esté'],[['ve a x: 100','Lo coloca en ese punto','No'],['suma 30 a x','Lo mueve 30 desde donde está','Sí']])}
<p><b>Ejemplo.</b> Lumi está en x: −150 y suma 60: −150 + 60 = <b>−90</b>. Si resta 60: −150 − 60 = <b>−210</b>.</p>`,go:{tab:'escenario',l:'Llevar a Lumi al farol en la Simulación 1',quiz:'escenario'}},
{id:'tipos',g:1,t:'Tipos de instrucciones',html:()=>`${sb(2,'tipos de instrucciones en un programa')}
${tbl(['Familia','Para qué','Ejemplo'],[['Eventos','Decir cuándo empieza algo','al empezar, al tocar'],['Movimiento','Cambiar de sitio','suma 30 a x'],['Apariencia','Cambiar lo que se ve','siguiente disfraz, di «Hola»'],['Sonido','Hacer sonar algo','toca Sol'],['Control','Decidir, repetir o esperar','repite 4 veces, si…'],['Datos','Recordar cosas','suma 1 a los puntos']])}
<h4>Variables</h4>
<p>Una <b>variable</b> es una caja con nombre que guarda un dato: los puntos, las vidas, el nombre de quien juega. La x y la y de cada personaje también lo son.</p>
<p><b>Ejemplo.</b> Empiezas con 0 puntos. Tocas a Lumi 3 veces y cada toque suma 2: 0 + 3 · 2 = <b>6 puntos</b>.</p>
${tip('Ponle a cada variable un nombre que se entienda. «puntos» es mejor que «p», y mucho mejor que «cosa2».')}`,go:{tab:'escenario',l:'Clasificar bloques en la Simulación 1',quiz:'escenario'}},
{id:'secuencia',g:2,t:'La secuencia: el orden importa',html:()=>`${sb(2,'secuencia de ejecución')}
<p>El ordenador cumple las órdenes <b>de arriba abajo, de una en una</b>. No adivina lo que querías hacer.</p>
${kf(FIG.orden(),'Las mismas dos órdenes, en distinto orden.')}
<h4>Hacer una traza</h4>
<p>Una <b>traza</b> es una tabla en la que apuntas qué vale cada cosa después de cada orden. Es la mejor manera de entender un programa y de encontrar un fallo.</p>
${tbl(['Orden','x'],[['ve a x: −40','−40'],['suma 20 a x','−20'],['resta 50 a x','−70'],['suma 30 a x','−40']])}
<h4>Varios programas a la vez</h4>
<p>Cada programa tiene su propio orden, pero Lumi y Bruno se mueven <b>al mismo tiempo</b>. Si uno tiene que esperar al otro, hace falta un <b>aviso</b>.</p>
${warn('Si algo no sale, no lo cambies todo. Ejecuta paso a paso, busca la <b>primera</b> orden que hace algo raro y corrige esa.')}`,go:{tab:'orden',l:'Hacer de ordenador en la Simulación 2',quiz:'orden'}},
{id:'condiciones',g:2,t:'Decidir: si… si no…',html:()=>`${sb(3,'sentencias condicionales')}
<p>Una <b>condición</b> es una pregunta que se contesta con sí o no. Según la respuesta, el programa va por un camino o por otro.</p>
${kb(FIG.blSi(),'De noche, Bruno sube. De día, duerme.')}
<h4>Unir condiciones</h4>
${tbl(['Unión','Se cumple cuando…','Ejemplo'],[['y','se cumplen las dos','es de noche y no hay ruido'],['o','se cumple al menos una','es de día o hay ruido'],['no','no se cumple la que lleva detrás','no hay ruido']])}
<p>Con dos preguntas hay 2 · 2 = <b>4 casos</b>. Con tres, 2 · 2 · 2 = <b>8</b>. Hay que probarlos <b>todos</b>.</p>
${warn('En la calle decimos «trae fruta o yogur» y solemos querer una de las dos cosas. En un programa, <b>«o» también se cumple si pasan las dos</b>.')}`,go:{tab:'orden',l:'Montar condiciones en la Simulación 2',quiz:'orden'}},
{id:'repeticiones',g:2,t:'Repetir: bucles',html:()=>`${sb(3,'sentencias repetitivas')}
<p>Un <b>bucle</b> repite órdenes sin que tengas que copiarlas.</p>
${tbl(['Bloque','Cuándo usarlo'],[['repite 10 veces','Sabes cuántas'],['repite hasta que…','Sabes cuándo parar, pero no cuántas veces serán'],['repite siempre','No tiene que parar mientras dure el juego']])}
${kf(FIG.reRec(),'Diez saltos de 40: de −200 a 200.')}
${eq('x final = x de salida + veces · lo que sumas')}
<p><b>Ejemplo.</b> −200 + 10 · 40 = <b>200</b>. Y si un bucle de 4 vueltas está dentro de otro de 3, lo de dentro se hace 3 · 4 = <b>12 veces</b>.</p>
<h4>El bucle que no para</h4>
${kf(FIG.haMal(),'«Hasta que x es igual a 100»: con saltos de 35 no cae justo en 100, y no para.')}
${kf(FIG.haBien(),'«Hasta que x es 100 o más»: para.')}
${tip('Antes de ejecutar un «repite hasta que», pregúntate: ¿seguro que llegará a cumplirse?')}`,go:{tab:'orden',l:'Buscar la condición de parada en la Simulación 2',quiz:'orden'}},
{id:'animarT',g:3,t:'Imágenes y animación',html:()=>`${sb(4,'manejo de imágenes y animación de objetos')}
<p>Animar es enseñar muchas imágenes quietas, una detrás de otra. En un programa se hace con dos cosas: <b>cambiar de sitio</b> y <b>cambiar de disfraz</b>.</p>
${kf(FIG.disfraces(),'Dos disfraces que se alternan: parece que aletea.')}
<p>Casi todas las animaciones siguen esta receta: <b>muévete un poco → siguiente disfraz → espera un poco</b>, y repite.</p>
${kf(FIG.anMal(),'Saltos largos y pocos: va a tirones.')}
${kf(FIG.anBien(),'Saltos cortos y seguidos: vuela.')}
${eq('saltos por segundo = 1 / espera')}
${eq('velocidad = puntos por salto · saltos por segundo')}
<p><b>Ejemplo.</b> Con saltos de 20 y esperas de 0,1 s: 1/0,1 = <b>10 por segundo</b>; 20 · 10 = <b>200 puntos por segundo</b>. Los 480 puntos del escenario se cruzan en 480/200 = <b>2,4 s</b>.</p>
<h4>De dónde salen los dibujos</h4>
<p>De vuestras manos, de la biblioteca del entorno o de una página con <b>licencia libre</b>, nombrando a su autor o autora. Los personajes famosos tienen dueño.</p>
${warn('Nada de destellos rápidos de toda la pantalla: <b>más de tres por segundo</b> pueden provocar una crisis a algunas personas.')}`,go:{tab:'animar',l:'Afinar el vuelo en la Simulación 3',quiz:'animar'}},
{id:'eventos',g:3,t:'Sonidos, eventos y avisos',html:()=>`${sb(4,'manejo de sonidos y respuesta a lo que ocurre')}
<h4>Melodías</h4>
<p>Una melodía es una lista de notas con su duración. Busca el <b>patrón</b>: si se repite, usa un bucle.</p>
${kf(FIG.meEj(),'Do, Mi, Sol, Mi… Las cuatro primeras y las cuatro últimas son iguales.')}
${eq('duración = notas · segundos de cada una · veces')}
<p><b>Ejemplo.</b> 8 notas de 0,5 s, tres veces: 8 · 0,5 · 3 = <b>12 s</b>. Nota a nota, son 8 órdenes por vuelta. Con el patrón, <b>5 bloques</b>: «repite» y cuatro notas.</p>
<h4>Eventos</h4>
<p>Un <b>evento</b> es algo que ocurre: se pulsa ▶, alguien toca a un personaje, llega un aviso. El programa espera y, cuando pasa, responde.</p>
${kb(FIG.blEv(),'El programa de un juego puede ser así de corto.')}
<h4>Avisos entre personajes</h4>
${kf(FIG.avisos(),'Bruno no necesita saber cuánto tarda Lumi: espera su aviso.')}
<p>Podrías calcular cuántos segundos tarda Lumi y poner a Bruno a esperar. Pero si luego cambias el vuelo, dejarían de ir a la vez. Con un aviso, no.</p>
${tip('Sonidos cortos y a volumen moderado. Y que el juego se entienda también sin oírlo: no todo el mundo puede.')}`,go:{tab:'animar',l:'Componer en la Simulación 3',quiz:'animar'}},
{id:'equipoT',g:4,t:'Programar en equipo',html:()=>`${sb(5,'colaboración en proyectos de programación')}
<ol><li><b>Idea</b>: qué cuenta la historia o cómo se juega. En dos frases.</li><li><b>Reparto</b>: tareas pequeñas, cada una con su responsable.</li><li><b>Primera versión</b>: pequeña, pero que funcione.</li><li><b>Probar y mejorar</b>, varias veces.</li><li><b>Enseñarlo</b>: qué hace, cómo se usa y quién lo ha hecho.</li></ol>
${kf(FIG.agEj(),'Un reparto en el que nadie espera de más: 6 sesiones.')}
<h4>Comparar soluciones</h4>
<p>Un problema tiene muchas soluciones. Pregunta: ¿hace lo que se pide en <b>todos</b> los casos? ¿Se <b>entiende</b>? ¿Es <b>fácil de cambiar</b>? ¿Es <b>corta</b>? En ese orden.</p>
${kf(FIG.coEj(),'Cuatro bloques por farola y diez farolas.')}
<p><b>Ejemplo.</b> Copiando, 4 · 10 = <b>40 bloques</b>. Con «repite», 4 + 1 = <b>5</b>. Con un <b>bloque propio</b> son 7, pero, si lo usas en varias escenas, solo lo escribes una vez.</p>
<h4>Costumbres que evitan líos</h4>
<ul><li>Guardad <b>versiones</b> con fecha antes de un cambio grande.</li><li>Que dos personas no cambien <b>lo mismo a la vez</b>.</li><li>Escribid <b>comentarios</b>: para qué sirve cada parte.</li><li>Quien prueba no debería ser quien lo ha programado.</li><li>Critica el programa, no a la persona.</li></ul>
<h4>Compartir y reutilizar</h4>
<p>Muchos entornos dejan partir de proyectos de otras personas. Está bien si su licencia lo permite, <b>dices de quién es</b> y cuentas qué has cambiado. No pongas en un proyecto público tu nombre completo, tu cara ni tu centro.</p>
<p>Un asistente de <b>inteligencia artificial</b> puede proponerte un programa, y también equivocarse. Sigue las normas de tu centro, dilo si lo usas y no entregues nada que no sepas explicar.</p>`,go:{tab:'equipo',l:'Repartir un proyecto en la Simulación 4',quiz:'equipo'}},
{id:'resueltos',g:5,t:'Cuestiones resueltas',html:()=>`
${det('1 · Lumi está en x: −120 y repite 6 veces «suma 30 a x». ¿Dónde acaba?',`<div class="eqb">−120 + 6 · 30 = <b>60</b></div>`)}
${det('2 · El programa dice «suma 80 a x» y después «ve a x: 10». ¿Dónde acaba?',`<p>En <b>x: 10</b>. «Ve a» no tiene en cuenta dónde estaba antes.</p>`)}
${det('3 · «Repite 5 veces» lleva dentro «repite 4 veces: toca Do». ¿Cuántas notas suenan?',`<div class="eqb">5 · 4 = <b>20 notas</b></div>`)}
${det('4 · Bruno repite hasta que x es igual a 50. Sale de 0 y suma 20 cada vez. ¿Para?',`<p><b>No</b>: pasa por 40 y por 60, pero nunca por 50. Cambia la condición por «x es 50 o más».</p>`)}
${det('5 · «Si es de noche o hay ruido, escóndete». Es de noche y hay ruido. ¿Se esconde?',`<p><b>Sí</b>. «O» se cumple con una de las dos, y también con las dos.</p>`)}
${det('6 · Cada salto es de 12 puntos y la espera, de 0,05 s. ¿A qué velocidad va?',`<div class="eqb">1/0,05 = <b>20 saltos por segundo</b><br>12 · 20 = <b>240 puntos por segundo</b></div>`)}
${det('7 · Bruno habla antes de que llegue Lumi. ¿Qué dos soluciones hay? ¿Cuál es mejor?',`<p>Hacer que Bruno <b>espere</b> unos segundos, o que Lumi le mande un <b>aviso</b> al llegar. Es mejor el aviso: sigue funcionando aunque cambies el vuelo.</p>`)}
${det('8 · Un trozo de 6 bloques se repite 9 veces. ¿Cuántos bloques ahorras con «repite»?',`<div class="eqb">6 · 9 = <b>54</b>; 6 + 1 = <b>7</b><br>54 − 7 = <b>47 bloques</b></div>`)}`},
{id:'banco',g:5,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:5,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Entorno','paleta, programa, escenario, personajes, ejecutar'],
['Coordenadas','x, derecha e izquierda; y, arriba y abajo; centro (0, 0)'],
['Ve a / suma a','colocar en un sitio / mover desde donde está'],
['Familias','eventos, movimiento, apariencia, sonido, control, datos'],
['Secuencia','de arriba abajo, de una en una'],
['Traza','tabla con lo que vale cada cosa tras cada orden'],
['Condición','sí o no; y, las dos; o, al menos una'],
['Repetir','n veces; hasta que…; siempre'],
['x final','x de salida + veces · lo que sumas'],
['Bucle dentro de otro','se multiplican las vueltas'],
['Animación','muévete, cambia de disfraz, espera'],
['Velocidad','puntos por salto · saltos por segundo'],
['Melodía','notas · segundos de cada una · veces'],
['Evento y aviso','responder a lo que ocurre; coordinar personajes'],
['Comparar','funciona, se entiende, se cambia fácil, es corta'],
['Equipo','repartir, guardar versiones, probar, citar']])}`}
];
return {GRP,SABERES,SEC};
};
