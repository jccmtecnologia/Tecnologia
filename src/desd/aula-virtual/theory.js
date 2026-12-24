/* ===== Recorrido teórico · Bloque A · Aula virtual ===== */
LAB.theory=function(h){
const {eq,tip,warn,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const sb=(s,t)=>`<p class="muted"><b>Saber A.0${s}</b> · ${t}</p>`;
const GRP=['Punto de partida','Entrar','Trabajar en el aula','Comunicarse','Práctica y consulta'];
const SABERES=[
 ['A.01 · Presentación del entorno','entorno','aula','aula','p'],
 ['A.01 · Métodos de acceso','acceso','entrar','entrar','p'],
 ['A.01 · Seguridad de las contraseñas','claves','entrar','entrar','p'],
 ['A.01 · Recuperar el acceso','recuperar','entrar','entrar','p'],
 ['A.02 · Acceso a los contenidos','contenidos','aula','aula','p'],
 ['A.02 · Ajustes del perfil y de la lectura','ajustesT','ajustes','ajustes','p'],
 ['A.03 · Actividades y tareas','tareas','aula','aula','p'],
 ['A.03 · Calendario, avisos y organización','agendaT','ajustes','ajustes','p'],
 ['A.04 · Comunicaciones y mensajería','comunica','comunicar','comunicar','p']];
const SEC=[
{id:'inicio',g:0,t:'Ficha del laboratorio y ruta de estudio',html:()=>`
<p>Este laboratorio trabaja el <b>bloque A, Uso de entornos virtuales en el aula</b>, de Desarrollo Digital, materia de <b>2.º de ESO</b> en Castilla-La Mancha (Decreto 82/2022, modificado por el Decreto 31/2024).</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Saberes: <b>A.01</b> (el entorno y las contraseñas), <b>A.02</b> (contenidos), <b>A.03</b> (actividades, tareas y recursos) y <b>A.04</b> (comunicaciones y mensajería).</li>
<li>Criterios que más se trabajan: <b>1.1</b> (métodos de acceso, contraseñas seguras y recuperación), <b>1.2</b> (configurar el entorno para llegar a contenidos y tareas) y <b>1.3</b> (comunicarse de forma activa, eficaz y respetuosa).</li>
<li>El Decreto no reparte los criterios entre los bloques: la relación es una propuesta de este laboratorio.</li></ul></div>
<h4>Ruta recomendada</h4>
<ol><li>Conocer el aula y sus formas de entrar (simulación 1A).</li><li>Contraseñas y recuperación (1B y 1C).</li><li>Encontrar y entregar (2A y 2B).</li><li>Perfil, lectura y agenda (3A, 3B y 3C).</li><li>Canales, mensajes y foro (4A, 4B y 4C).</li><li>Repaso con el banco de problemas y la prueba general.</li></ol>
<h4>Mapa del laboratorio</h4><!--MAPA-->`,go:{tab:'entrar',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'entorno',g:0,t:'Qué es un aula virtual',html:()=>`${sb(1,'presentación del entorno')}
<p>Es una página o una aplicación donde cada materia tiene su sitio: los apuntes, las tareas, las notas y una forma de preguntar. Sirve en clase, en casa y cuando faltas.</p>
${kf(FIG.partesF(),'Las seis partes que encontrarás en casi todas.')}
${tbl(['Si buscas…','Mira en…'],[['Un cambio de aula o de fecha','Tablón de avisos'],['Los apuntes o un vídeo','Temas y materiales'],['Qué hay que hacer','Tareas o calendario'],['Una duda que quizá ya se resolvió','Foro'],['Qué te han comentado de un trabajo','Calificaciones']])}
<p>Forma parte de tu <b>entorno personal de aprendizaje</b>: el conjunto de herramientas con las que aprendes. También entran ahí el correo, la agenda, la biblioteca y los programas que usas.</p>
${tip('En un aula nueva, dedica cinco minutos a abrir cada sección una vez. Después encontrarás todo mucho antes.')}`,go:{tab:'aula',l:'Explorar el aula en la Simulación 2',quiz:'teoria'}},
{id:'acceso',g:1,t:'Maneras de entrar',html:()=>`${sb(1,'métodos de acceso')}
<p>Entrar es <b>demostrar quién eres</b>. Se puede hacer con tres tipos de prueba.</p>
${kf(FIG.factF(),'Lo que sabes, lo que tienes y lo que eres.')}
${tbl(['Método','Cómo funciona'],[['Usuario y contraseña','Escribes las dos cosas'],['Cuenta única del centro','Entras una vez y se abren varios servicios'],['Segundo paso','Además de la contraseña, un código o una confirmación'],['Código QR personal','Una tarjeta que lee la cámara'],['Clave de matriculación','Te apunta a un curso; se usa una vez'],['Invitado','Miras sin identificarte, si el curso lo permite']])}
<h4>En un equipo compartido</h4>
<ul><li>No dejes que el navegador <b>recuerde</b> tu contraseña.</li><li>Al terminar, <b>cierra la sesión</b>. Cerrar la ventana no siempre basta.</li><li>Si encuentras la sesión de otra persona abierta, ciérrala. No mires ni escribas nada.</li></ul>
${warn('Una sola cuenta para todo es cómoda, pero quien consiga esa contraseña abre todas las puertas. Protégela más que ninguna.')}`,go:{tab:'entrar',l:'Reconocer los métodos en la Simulación 1',quiz:'entrar'}},
{id:'claves',g:1,t:'Contraseñas seguras',html:()=>`${sb(1,'seguridad de las contraseñas')}
<p>Nadie se sienta a adivinar tu contraseña: lo hace un <b>programa</b>. Empieza por lo más usado (nombres, fechas, palabras con un 1 al final) y sigue con todo lo demás.</p>
${eq('posibilidades = símbolos distintos elevado a la longitud')}
<p><b>Ejemplo.</b> Con 26 letras y 8 posiciones hay unos 209 000 millones de posibilidades. Parecen muchas, pero a un millón de intentos por segundo se prueban en <b>2,4 días</b>. Con 12 posiciones harían falta unos <b>3000 años</b>.</p>
${kf(FIG.clMal(),'Un nombre y un año: cae en menos de un segundo.')}
${kf(FIG.clBien(),'Cinco palabras sorteadas: más de mil años.')}
<h4>Tres reglas</h4>
<ol><li><b>Larga</b>. Cinco palabras al azar son fáciles de recordar y muy difíciles de adivinar.</li><li><b>Al azar</b>. Cambiar la «a» por un 4 no engaña a un programa.</li><li><b>Distinta</b> en cada sitio. Un <b>gestor de contraseñas</b> las guarda por ti.</li></ol>
${warn('La contraseña es solo tuya. No se comparte con amistades, y ninguna empresa ni ningún profesor necesita que se la escribas en un mensaje.')}
${tip('El segundo paso cubre los descuidos: con la contraseña sola, no se entra.')}`,go:{tab:'entrar',l:'Comparar contraseñas en la Simulación 1',quiz:'entrar'}},
{id:'recuperar',g:1,t:'Recuperar el acceso',html:()=>`${sb(1,'cuando se te olvida')}
<p>Olvidar una contraseña es normal. Lo importante es recuperarla por el <b>camino oficial</b>.</p>
${kf(FIG.recEj(),'Los cinco pasos.')}
<ol><li><b>Pídela</b> en la propia página del aula, con «He olvidado mi contraseña».</li><li><b>Identifícate</b> con tu usuario. Si no lo recuerdas, pregunta en el centro.</li><li><b>Abre el enlace</b> que recibes, después de comprobar quién lo envía. Suele caducar pronto.</li><li><b>Elige una nueva</b>, larga y distinta de las demás.</li><li><b>Guárdala</b> en un gestor y comprueba que tu correo de recuperación sigue siendo el tuyo.</li></ol>
<p>En muchos centros, la cuenta la gestiona el instituto. Entonces es el <b>centro</b> quien te da una contraseña provisional, que tendrás que cambiar al entrar.</p>
${warn('Si te llega un correo de recuperación que <b>no has pedido</b>, no pulses el enlace. Entra tú en la página y cambia la contraseña si dudas.')}`,go:{tab:'entrar',l:'Recuperar la cuenta en la Simulación 1',quiz:'entrar'}},
{id:'contenidos',g:2,t:'Llegar a los contenidos',html:()=>`${sb(2,'moverse sin perderse')}
<p>Un aula virtual es como un edificio: hay una entrada, pisos y habitaciones.</p>
${kf(FIG.mapaF(),'De lo general a lo concreto.')}
<p><b>Ejemplo.</b> Para saber cuándo se entrega el cartel puedes ir por <b>Desarrollo Digital › Tareas › Cartel</b> (3 clics) o por <b>Calendario › Cartel</b> (2 clics). Las dos rutas son buenas.</p>
<h4>Para no perderte</h4>
<ul><li>Mira la <b>ruta</b> de arriba: dice dónde estás y permite volver.</li><li>Usa el <b>buscador</b> del aula si sabes una palabra del título.</li><li>Descarga lo que vayas a necesitar sin conexión y guárdalo con un nombre claro.</li></ul>
${tbl(['Recurso','Para qué sirve'],[['PDF','Leer e imprimir: se ve igual en todas partes'],['Documento editable','Completarlo o cambiarlo'],['Vídeo','Ver un proceso; activa los subtítulos'],['Enlace','Ir a otra página: mira la dirección antes de entrar'],['Cuestionario','Comprobar lo que sabes']])}
${tip('Antes de preguntar «¿qué hay que hacer?», mira el tablón, la tarea y el foro. Casi siempre está ahí.')}`,go:{tab:'aula',l:'Cumplir las misiones de la Simulación 2',quiz:'aula'}},
{id:'tareas',g:2,t:'Entregar una tarea',html:()=>`${sb(3,'actividades, tareas y otros recursos')}
<p>Entregar es algo más que subir un archivo.</p>
${kf(FIG.estadoF(),'Los estados por los que pasa una tarea.')}
<h4>Antes de pulsar «Enviar»</h4>
<ol><li>¿Es la tarea correcta y el archivo correcto? <b>Ábrelo</b>.</li><li>¿Está en el <b>formato</b> que piden?</li><li>¿Cabe en el <b>tamaño</b> máximo?</li><li>¿Da <b>tiempo</b> a subirlo?</li></ol>
${eq('segundos de subida = MB · 8 / (Mb/s)')}
<p><b>Ejemplo.</b> Un vídeo de 150 MB a 1 Mb/s tarda 150 · 8/1 = 1200 s = <b>20 minutos</b>. Si faltan 10 para el cierre, no llegas.</p>
${kf(FIG.entEj(),'Empezar a tiempo no basta: hay que terminar a tiempo.')}
<h4>Después de entregar</h4>
<ul><li>Comprueba que pone <b>«Entregada»</b>, con la fecha y la hora.</li><li>Cuando esté corregida, lee el <b>comentario</b>, no solo la nota. Dice qué mejorar en la siguiente.</li></ul>
${tbl(['Actividad','Qué se espera'],[['Tarea','Un archivo o un texto, antes de la fecha'],['Cuestionario','Respuestas, a veces con tiempo limitado'],['Foro','Participar y contestar a otras personas'],['Documento compartido','Escribir a la vez, sin borrar lo de los demás'],['Rúbrica','Leerla antes: explica cómo se valora']])}
${warn('Un <b>borrador</b> no está entregado. Es el despiste más frecuente.')}`,go:{tab:'aula',l:'Entregar en la Simulación 2',quiz:'aula'}},
{id:'ajustesT',g:2,t:'Perfil y lectura',html:()=>`${sb(2,'opciones básicas y avanzadas')}
<p>Las opciones <b>básicas</b> son el idioma, la foto o los avisos. Las <b>avanzadas</b> deciden quién ve tus datos y cómo se muestra la página.</p>
<h4>Quién ve qué</h4>
${kf(FIG.perfEj(),'Este perfil enseña el nombre y la fecha de nacimiento a cualquiera.')}
${kf(FIG.perfBien(),'Mejor así: solo lo ve quien trabaja contigo.')}
<p>Hazte una pregunta por cada dato: <b>¿quién lo necesita para trabajar conmigo?</b> Si la respuesta es «nadie», no lo publiques.</p>
<h4>Que se lea bien</h4>
${kf(FIG.lecF(),'El contraste compara la luz del texto con la del fondo.')}
${tbl(['Ajuste','Recomendación'],[['Contraste','4,5 o más; con letra grande (24 px), 3 o más'],['Tamaño de la letra','16 px o más'],['Interlineado','1,5 o más'],['Letras por línea','80 como máximo']])}
<p>La <b>accesibilidad</b> hace que cualquiera pueda usar el aula: subtítulos, lector de pantalla, manejo con el teclado. Tú también puedes ayudar: pon subtítulos a tus vídeos y describe las imágenes que subas.</p>
${warn('Para usar la foto de otra persona hay que pedirle permiso, también en el perfil o en un trabajo.')}`,go:{tab:'ajustes',l:'Ajustar el perfil en la Simulación 3',quiz:'ajustes'}},
{id:'agendaT',g:2,t:'Avisos y organización',html:()=>`${sb(3,'llegar a todo')}
<p>El calendario junta las fechas de todas las materias. Un aviso <b>con tiempo</b> es útil; un aviso la víspera solo da prisa.</p>
${kf(FIG.agMal(),'Aviso un día antes y 60 minutos diarios: no da tiempo a todo.')}
${kf(FIG.agEj(),'Con el mismo trabajo diario y tres días de aviso, se llega.')}
<h4>Cómo organizarte</h4>
<ol><li>Apunta la fecha <b>y cuánto vas a tardar</b>.</li><li>Empieza por lo que <b>vence antes</b>.</li><li>Divide lo grande en trozos: 150 minutos en 5 días son <b>30 minutos</b> al día.</li><li>Deja un día de <b>margen</b> por si algo falla.</li></ol>
${eq('minutos al día = trabajo total / días que quedan')}
${tip('Activa los avisos de tareas y de mensajes del profesorado. Los demás pueden esperar a que entres.')}`,go:{tab:'ajustes',l:'Planificar dos semanas en la Simulación 3',quiz:'ajustes'}},
{id:'comunica',g:3,t:'Comunicarse en el aula',html:()=>`${sb(4,'comunicaciones y mensajería')}
<h4>Primero, el canal</h4>
${kf(FIG.canalF(),'La pregunta clave: ¿a quién le sirve?')}
<h4>Después, el mensaje</h4>
${kf(FIG.mensF(),'Cinco partes. Se escribe en un minuto y ahorra tres mensajes.')}
<ul><li><b>Asunto</b> que diga de qué va.</li><li><b>Qué pasa</b>, con datos: qué has hecho y qué ha salido.</li><li><b>Qué pides</b>, con una pregunta concreta.</li></ul>
<p>No esperes respuesta inmediata: la otra persona también tiene su horario. Y antes de abrir un hilo nuevo, <b>busca</b> si ya está contestado.</p>
<h4>Participar bien en un foro</h4>
<ul><li>Aporta: un dato, un ejemplo o una pregunta. «Yo igual» no ayuda.</li><li>Critica la idea, no a la persona.</li><li>Las mayúsculas suenan a grito, y las bromas escritas se entienden mal.</li><li>Lee el mensaje antes de enviarlo. ¿Lo dirías a la cara?</li></ul>
${kf(FIG.hiMal(),'Contestar con otro ataque sube la temperatura.')}
${kf(FIG.hiBien(),'Contestar a los hechos la baja.')}
<h4>Cuando ya no es una discusión</h4>
<p>Si alguien recibe burlas una y otra vez, es <b>acoso</b>. No compartas nada, guarda pruebas y <b>cuéntalo</b> a tu tutora o a otra persona adulta de confianza. La culpa es de quien hace daño, <b>nunca de quien lo recibe</b>.</p>
<p><b>116 111</b> o <b>900 20 20 10</b> (ANAR, a cualquier hora) · <b>017</b> (INCIBE, de 8:00 a 23:00) · <b>112</b> (peligro inmediato).</p>
${warn('Lo que escribes en el aula queda guardado con tu nombre y la hora, aunque luego lo borres.')}`,go:{tab:'comunicar',l:'Escribir y contestar en la Simulación 4',quiz:'comunicar'}},
{id:'resueltos',g:4,t:'Cuestiones resueltas',html:()=>`
${det('1 · Tu contraseña es «M4dr1d2013». ¿Es segura?',`<p><b>No</b>. Es una palabra con cambios típicos y un año. Un programa prueba primero justo eso.</p>`)}
${det('2 · ¿Cuántas claves distintas hay con 6 cifras? ¿Cuánto se tarda en probarlas a 1000 por segundo?',`<div class="eqb">10 elevado a 6 = <b>1 000 000</b> · 1 000 000/1000 = 1000 s = <b>16,7 min</b></div>`)}
${det('3 · Una clave de matriculación y una contraseña, ¿son lo mismo?',`<p><b>No</b>. La primera la tiene toda la clase y sirve para apuntarse a un curso. La contraseña es solo tuya y sirve para entrar.</p>`)}
${det('4 · ¿Cuánto tarda en subir un archivo de 45 MB a 3 Mb/s?',`<div class="eqb">45 · 8/3 = 120 s = <b>2 min</b></div>`)}
${det('5 · Has subido el trabajo y pone «Borrador (sin enviar)». ¿Está entregado?',`<p><b>No</b>. Falta pulsar «Enviar» y comprobar que cambia a «Entregada».</p>`)}
${det('6 · Una columna de 640 px con letra de 16 px, ¿cuántas letras tiene por línea?',`<p>Cada letra ocupa más o menos la mitad de su tamaño: 8 px.</p><div class="eqb">640/8 = <b>80 letras</b>: justo el máximo recomendado</div>`)}
${det('7 · Tienes 120 minutos de trabajo y 4 días. ¿Cuánto toca al día? ¿Y si dejas pasar uno?',`<div class="eqb">120/4 = <b>30 min</b> · 120/3 = <b>40 min</b></div>`)}
${det('8 · Un compañero pregunta en el foro algo que ya está contestado. ¿Qué haces?',`<p>Le indicas dónde está la respuesta, con amabilidad: «Lo explicaron ayer, en el hilo del cartel». Ayudas a esa persona y a quien lo lea después.</p>`)}`},
{id:'banco',g:4,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:4,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Contraseña','larga, al azar y distinta'],
['Posibilidades','símbolos elevado a la longitud'],
['Segundo paso','dos pruebas de tipos distintos'],
['Recuperar','desde la página oficial o en el centro'],
['Equipo compartido','cerrar la sesión al terminar'],
['Buscar en el aula','tablón, temas, tareas, foro, notas; o calendario'],
['Entregar','archivo, formato, tamaño, tiempo y «Enviar»'],
['Tiempo de subida','s = MB · 8/(Mb/s)'],
['Perfil','solo lo que necesita quien trabaja contigo'],
['Lectura','contraste 4,5 · letra 16 px · interlineado 1,5 · 80 letras'],
['Agenda','minutos al día = total/días'],
['Canal','clase: foro · grupo: chat · personal: privado'],
['Mensaje','asunto, saludo, qué pasa, qué pides, despedida'],
['Foro','a las ideas, no a las personas'],
['Ayuda','persona adulta de confianza · 116 111 · 017 · 112']])}`}
];
return {GRP,SABERES,SEC};
};
