/* ===== Recorrido teórico · Bloque C.1 · Textos y presentaciones ===== */
LAB.theory=function(h){
const {eq,tip,warn,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const sb=(s,t)=>`<p class="muted"><b>Saber C.0${s}</b> · ${t}</p>`;
const GRP=['Punto de partida','Textos','Presentaciones','Entregar','Práctica y consulta'];
const SABERES=[
 ['C.01 · El procesador de textos','procesador','estilos','estilos','p'],
 ['C.01 · Estilos e índice','estilosT','estilos','estilos','p'],
 ['C.01 · La página','pagina','maquetar','maquetar','p'],
 ['C.01 · Revisar antes de entregar','revisar','maquetar','maquetar','p'],
 ['C.02 · Una buena diapositiva','diapositiva','presentar','presentar','p'],
 ['C.02 · Que se lea desde el fondo','fondo','presentar','presentar','p'],
 ['C.02 · Contarlo','contar','presentar','presentar','p'],
 ['C.01 y C.02 · Formatos de archivo','formatosT','compartir','compartir','p'],
 ['C.01 y C.02 · Documentos para todo el mundo','accesible','compartir','compartir','p']];
const SEC=[
{id:'inicio',g:0,t:'Ficha del laboratorio y ruta de estudio',html:()=>`
<p>Este laboratorio trabaja la primera parte del <b>bloque C, Diseño y producción digital</b>, de Desarrollo Digital, materia de <b>2.º de ESO</b> en Castilla-La Mancha (Decreto 82/2022, modificado por el Decreto 31/2024).</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Saberes: <b>C.01</b> (procesadores de textos) y <b>C.02</b> (presentaciones). La imagen, el sonido y el vídeo, <b>C.03</b>, van en el laboratorio C.2.</li>
<li>Criterio que más se trabaja: <b>3.1</b> (herramientas para crear contenidos y presentaciones, y formatos más utilizados).</li>
<li>El Decreto no reparte los criterios entre los bloques: la relación es una propuesta de este laboratorio.</li></ul></div>
<h4>Ruta recomendada</h4>
<ol><li>Herramientas del procesador (simulación 1A).</li><li>Estilos, índice y tiempo (1B y 1C).</li><li>Maquetar una página y corregir un texto (2A y 2B).</li><li>Diapositivas, última fila y tiempo (3A, 3B y 3C).</li><li>Formatos y accesibilidad (4A, 4B y 4C).</li><li>Repaso con el banco de problemas y la prueba general.</li></ol>
<h4>Mapa del laboratorio</h4><!--MAPA-->`,go:{tab:'estilos',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'procesador',g:1,t:'El procesador de textos',html:()=>`${sb(1,'procesadores de textos')}
<p>Un <b>procesador de textos</b> sirve para escribir, ordenar, dar formato, revisar e imprimir documentos. Los hay instalados en el ordenador y los hay en línea, para escribir varias personas a la vez.</p>
${kf(FIG.capasF(),'Tres capas que conviene no mezclar.')}
<p>Lo habitual es empezar por el color del título. Funciona mejor al revés: primero <b>qué dices</b>, después <b>en qué orden</b> y, al final, <b>cómo se ve</b>.</p>
${tbl(['Quieres…','Usa…','No uses…'],[['Pasar a otra página','Salto de página','Muchos «Intro»'],['Hacer columnas de datos','Tabla','Espacios seguidos'],['Numerar pasos','Lista numerada','Números escritos a mano'],['Separar párrafos','Espacio después del párrafo','Líneas en blanco'],['Repetir el nombre del trabajo','Encabezado','Copiarlo en cada página']])}
<p>¿Y qué tienen de malo? Que en cuanto añades una frase, <b>todo se descoloca</b>. Para verlo, activa los caracteres ocultos con el botón <b>¶</b>.</p>
<h4>¿Lista, tabla o párrafo?</h4>
<ul><li><b>Lista con puntos</b>: varias cosas sin orden.</li><li><b>Lista numerada</b>: pasos que van en orden.</li><li><b>Tabla</b>: varias cosas con los mismos datos.</li><li><b>Párrafo</b>: una explicación en la que las ideas se unen.</li></ul>
${tip('Guarda pronto y ponle un buen nombre al archivo. <b>Ctrl + Z</b> deshace casi cualquier cosa, así que no tengas miedo de probar.')}`,go:{tab:'estilos',l:'Elegir herramienta en la Simulación 1',quiz:'estilos'}},
{id:'estilosT',g:1,t:'Estilos e índice automático',html:()=>`${sb(1,'dar estructura')}
<p>Un <b>estilo</b> es un formato con nombre: «Título 1», «Título 2», «Texto normal». Al aplicarlo haces dos cosas: cambias el aspecto y le dices al programa <b>qué es esa línea</b>.</p>
${kf(FIG.esNo(),'Todo es texto normal: para el programa no hay títulos, y el índice sale vacío.')}
${kf(FIG.esSi(),'Con estilos se ven los capítulos, y cada uno empieza en su página.')}
<ul><li><b>Título 1</b>: los capítulos.</li><li><b>Título 2</b>: los apartados de un capítulo. Siempre dentro de un Título 1.</li><li>Una frase importante <b>no es un título</b>: ponla en negrita o en un recuadro.</li></ul>
<h4>Lo que ganas</h4>
<ul><li>Un <b>índice automático</b>. Si el texto cambia, pulsa «Actualizar índice» y se corrigen los números.</li><li>Un panel para <b>saltar</b> de título en título.</li><li>Cambiar <b>todos los títulos</b> a la vez.</li></ul>
${kf(FIG.tiEj(),'Con 12 títulos, la distancia crece en cada cambio.')}
${eq('a mano = títulos · cambios · segundos')}
<p><b>Ejemplo.</b> 12 títulos, 4 cambios y 10 segundos cada vez: 12 · 4 · 10 = <b>480 s</b>, 8 minutos. Con estilos: 12 · 10 + 4 · 15 = <b>180 s</b>, 3 minutos.</p>
${warn('Poner la letra grande y en negrita <b>no crea un título</b>. Lo parece, pero el índice no lo recoge.')}`,go:{tab:'estilos',l:'Crear el índice en la Simulación 1',quiz:'estilos'}},
{id:'pagina',g:1,t:'Una página que se lea bien',html:()=>`${sb(1,'maquetar')}
<p><b>Maquetar</b> es repartir el texto y las imágenes en la página. Se nota cuando está mal; cuando está bien, solo se lee.</p>
${kf(FIG.hoMal(),'Cabe, pero nadie quiere leerla.')}
${kf(FIG.hoBien(),'El mismo texto, también en una página.')}
${tbl(['Qué','Buen punto de partida'],[['Tamaño del texto','11 o 12 puntos'],['Interlineado','Entre 1,1 y 1,5'],['Márgenes','De 2 a 3 cm'],['Alineación','A la izquierda. Justificado también vale, si no deja huecos'],['Tipos de letra','Uno para el texto y, si quieres, otro para los títulos'],['Destacar','Negrita, en pocas palabras']])}
<p>No son leyes: si tu centro o tu profesor piden otra cosa, sigue sus normas.</p>
<h4>El tamaño de la hoja</h4>
<p>Un <b>A4</b> mide 21 × 29,7 cm. Lo que queda para el texto:</p>
${eq('ancho útil = 21 − 2 · margen')}
<p><b>Ejemplo.</b> Con márgenes de 2,5 cm: 21 − 2 · 2,5 = <b>16 cm</b> de ancho y 29,7 − 5 = <b>24,7 cm</b> de alto.</p>
${warn('Subrayar en pantalla confunde: parece un enlace. Y ESCRIBIR TODO EN MAYÚSCULAS cansa, ocupa más y parece que gritas.')}
${tip('¿No cabe por dos líneas? Antes de encoger la letra, quita una frase que sobre.')}`,go:{tab:'maquetar',l:'Arreglar la página en la Simulación 2',quiz:'maquetar'}},
{id:'revisar',g:1,t:'Revisar antes de entregar',html:()=>`${sb(1,'corregir')}
<p>El corrector ortográfico compara cada palabra con una lista. Si está en la lista, suele darla por buena… <b>aunque no sea la que querías</b>.</p>
${kf(FIG.corrF(),'Ayuda, pero no lee por ti.')}
<p>Los correctores más modernos miran también las palabras de alrededor y descubren algunas de estas faltas, pero no todas.</p>
<h4>Cuatro repasos rápidos</h4>
<ol><li><b>El corrector</b>: mira cada aviso y decide. No aceptes todo.</li><li><b>En voz alta</b>: si te quedas sin aire, falta un punto.</li><li><b>De lejos</b>: con el zoom pequeño se ven los huecos y los títulos solos al final de una página.</li><li><b>Otra persona</b>: ve lo que tú ya no ves.</li></ol>
<h4>Revisar en equipo</h4>
<p>El <b>control de cambios</b> marca lo que cada persona añade o quita, y tú aceptas o rechazas. Los <b>comentarios</b> sirven para preguntar sin tocar el texto.</p>
${tip('Un asistente de inteligencia artificial puede señalar errores, pero también cambiar lo que querías decir. Lee cada cambio y sigue las normas de tu centro.')}`,go:{tab:'maquetar',l:'Buscar faltas en la Simulación 2',quiz:'maquetar'}},
{id:'diapositiva',g:2,t:'Una buena diapositiva',html:()=>`${sb(2,'presentaciones')}
<p>La gente no puede <b>leer y escucharte</b> a la vez. Si está todo escrito, sobras tú.</p>
${kf(FIG.diMal(),'El guion entero, en amarillo sobre blanco.')}
${kf(FIG.diBien(),'Las mismas ideas. El resto lo cuentas tú.')}
<ul><li><b>Una idea</b> por diapositiva.</li><li><b>Pocas palabras</b>: ideas sueltas, no párrafos. En este laboratorio, 40 como mucho.</li><li><b>Contraste</b>: letra oscura sobre fondo claro, o al revés.</li><li><b>Una imagen que explique</b>, no que rellene. Y con permiso de su autor.</li><li><b>El mismo diseño</b> en todas: para eso está el <b>patrón</b> de diapositivas, que es como los estilos.</li></ul>
<h4>¿Y las animaciones?</h4>
<p>Una animación ayuda si enseña un <b>orden</b>: primero esto, luego aquello. Si todo gira y rebota, solo se recuerda el movimiento.</p>
${warn('Evita los parpadeos y destellos rápidos: molestan a mucha gente y a algunas personas pueden provocarles una <b>crisis</b>.')}
${tip('Lo que quitas de la diapositiva no se pierde: ponlo en las <b>notas del orador</b>, que solo ves tú.')}`,go:{tab:'presentar',l:'Arreglar una diapositiva en la Simulación 3',quiz:'presentar'}},
{id:'fondo',g:2,t:'Que se lea desde el fondo',html:()=>`${sb(2,'presentaciones legibles')}
<p>Un texto de 18 puntos parece grande en tu ordenador. Proyectado, depende de lo que mida la pantalla y de lo lejos que esté la última fila.</p>
${kf(FIG.auEj(),'Con 18 puntos, desde la última fila no se lee.')}
${eq('altura mínima de la letra = distancia / 200')}
<p><b>Ejemplo.</b> A 8 metros: 800/200 = <b>4 cm</b> de alto para las mayúsculas. En una pantalla de 1,5 metros de alto, eso son unos <b>21 puntos</b>. Para leer con comodidad, unos <b>35</b>.</p>
<ul><li>Para no hacer cuentas: <b>24 puntos o más</b> en el texto, y más en los títulos.</li><li>Letra sencilla, sin adornos.</li><li>Cuidado con los <b>gráficos</b> y los mapas: sus letras suelen quedar diminutas.</li></ul>
<p class="muted">Es una regla orientativa. Depende de la luz de la sala, del proyector y de la vista de cada persona.</p>
${tip('Prueba rápida: proyecta una diapositiva y ponte tú en la última fila.')}`,go:{tab:'presentar',l:'Medir la letra en la Simulación 3',quiz:'presentar'}},
{id:'contar',g:2,t:'Contarlo',html:()=>`${sb(2,'exponer')}
<p>Una exposición tiene tres partes: <b>por qué</b> os interesa, <b>qué</b> hemos descubierto y <b>qué</b> os lleváis.</p>
${tbl(['Diapositiva','Para qué'],[['Portada','Título y quiénes sois'],['Pregunta o problema','Que quieran saber la respuesta'],['Ideas, de dos a cuatro','Una en cada diapositiva'],['Final','La idea que tienen que recordar'],['Fuentes','De dónde sale todo, con sus autores']])}
<h4>¿Da tiempo?</h4>
${eq('segundos = palabras / palabras por minuto · 60 + 5 · diapositivas')}
<p><b>Ejemplo.</b> Un guion de 450 palabras, a 120 por minuto, con 6 diapositivas: 450/120 · 60 + 5 · 6 = <b>255 s</b>, es decir, 4 min y 15 s.</p>
${kf(FIG.chEj(),'Cabe en cinco minutos, y queda un respiro para una pregunta.')}
<h4>¿Y los nervios?</h4>
<ul><li>Ensaya <b>en voz alta</b> y con reloj, al menos dos veces.</li><li>Lleva una <b>ficha con palabras clave</b>, no el texto entero.</li><li>Mira a la gente, no a la pantalla.</li><li>Si te pierdes, para, respira y sigue. Nadie sabe lo que ibas a decir.</li></ul>
${warn('Lleva la presentación en <b>dos sitios</b> y una copia en PDF. Los tipos de letra y los vídeos fallan justo cuando no toca.')}`,go:{tab:'presentar',l:'Ajustar el tiempo en la Simulación 3',quiz:'presentar'}},
{id:'formatosT',g:3,t:'Formatos de archivo',html:()=>`${sb(1,'formatos más utilizados')}
<p>El <b>formato</b> es la manera de guardar la información. Suele verse en la <b>extensión</b>, las letras tras el punto: <b>guia.odt</b>.</p>
${kf(FIG.famF(),'Los más habituales.')}
<h4>¿Editar o entregar?</h4>
${tbl(['','Para seguir trabajando','Para entregar'],[['Texto','ODT o DOCX','PDF'],['Presentación','ODP o PPTX','PDF, o MP4 si tiene movimiento']])}
<ul><li><b>ODT y ODP</b> son formatos abiertos: cualquiera puede hacer un programa que los use. <b>DOCX y PPTX</b> vienen de Microsoft Office y los abren casi todos.</li><li><b>PDF</b> conserva las páginas tal como las ves. No es cómodo de cambiar, y no suele mover las animaciones.</li><li><b>TXT</b> solo guarda letras. Se abre en todas partes.</li></ul>
${warn('Cambiar la extensión a mano <b>no convierte</b> el archivo. Usa «Guardar como» o «Exportar».')}
${tip('Guarda siempre el archivo <b>editable</b>. Del ODT sale un PDF en un segundo; volver del PDF al ODT da mucho trabajo.')}`,go:{tab:'compartir',l:'Elegir formato en la Simulación 4',quiz:'compartir'}},
{id:'accesible',g:3,t:'Documentos para todo el mundo',html:()=>`${sb(2,'accesibilidad')}
<p>Un documento es <b>accesible</b> cuando lo puede usar cualquiera: quien no ve, quien ve poco, quien no distingue colores o quien lo lee en un móvil al sol.</p>
${kf(FIG.lecF(),'Lo que oye quien usa un lector de pantalla.')}
${tbl(['Pon…','En lugar de…'],[['Estilos de título','Letra grande a mano'],['Texto alternativo que diga qué se ve','El nombre del archivo'],['Enlaces que digan adónde van','«Pulsa aquí»'],['Color y, además, una palabra o un signo','Solo color'],['Tablas de verdad, con encabezado','Fotos de tablas']])}
<h4>Un buen texto alternativo</h4>
<ul><li>Cuenta <b>qué se ve y por qué importa</b>, en una o dos frases.</li><li>No empieza por «imagen de»: eso ya lo dice el lector.</li><li>Si la imagen solo adorna, se marca como <b>decorativa</b>.</li></ul>
<p>Muchos programas tienen una opción llamada <b>«Comprobar accesibilidad»</b>, que señala lo que falta. No sabe si tu descripción es buena: eso lo decides tú.</p>
${tip('Lo accesible es mejor para todos: con títulos de verdad se hace el índice, y con buen contraste se lee al sol.')}`,go:{tab:'compartir',l:'Escuchar el documento en la Simulación 4',quiz:'compartir'}},
{id:'resueltos',g:4,t:'Cuestiones resueltas',html:()=>`
${det('1 · Has escrito los títulos en negrita y a 16 puntos, pero el índice sale vacío. ¿Por qué?',`<p>Porque les falta el <b>estilo de título</b>. Para el programa son texto normal con letra grande.</p>`)}
${det('2 · Un trabajo de 1500 palabras, a 400 por página. ¿Cuántas páginas ocupa?',`<div class="eqb">1500/400 = 3,75 → <b>4 páginas</b></div>`)}
${det('3 · Un A4 tiene márgenes de 3 cm. ¿Cuánto mide el ancho para el texto?',`<div class="eqb">21 − 2 · 3 = <b>15 cm</b></div>`)}
${det('4 · El corrector no subraya nada. ¿Está bien el texto?',`<p><b>No es seguro</b>. «Valla» y «echo» existen, pero quizá querías «vaya» y «hecho». Hay que leerlo.</p>`)}
${det('5 · La última fila está a 6 metros. ¿Qué altura mínima debe tener una mayúscula en la pantalla?',`<div class="eqb">600/200 = <b>3 cm</b></div>`)}
${det('6 · Un guion de 360 palabras, a 120 por minuto. ¿Cuánto dura sin contar pausas?',`<div class="eqb">360/120 = <b>3 minutos</b></div>`)}
${det('7 · Tu compañera tiene que seguir escribiendo la guía. ¿Le mandas el PDF?',`<p><b>No</b>: mándale el ODT o el DOCX. El PDF es para entregarla terminada.</p>`)}
${det('8 · En una foto se ve a tres alumnos midiendo una planta. ¿Qué texto alternativo le pones?',`<p>Por ejemplo: <b>«Tres alumnos miden la altura de una tomatera con una regla»</b>. Ni «foto», ni «IMG_204».</p>`)}`},
{id:'banco',g:4,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:4,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Orden de trabajo','contenido → estructura → aspecto'],
['Estilos','Título 1, capítulos; Título 2, apartados'],
['Índice','sale de los estilos; hay que actualizarlo'],
['A mano','títulos · cambios · segundos'],
['Página','11 o 12 pt · interlineado de 1,1 a 1,5 · márgenes de 2 a 3 cm'],
['Ancho útil de un A4','21 − 2 · margen'],
['Páginas','palabras/palabras por página, hacia arriba'],
['Corrector','no ve las palabras que existen pero no tocan'],
['Diapositiva','una idea, pocas palabras, buen contraste, 24 pt o más'],
['Letra proyectada','altura mínima = distancia/200'],
['Charla','palabras/ritmo · 60 + 5 · diapositivas'],
['Para editar','ODT, DOCX, ODP, PPTX'],
['Para entregar','PDF; MP4 si hay movimiento'],
['Accesible','títulos, texto alternativo, enlaces claros, no solo color']])}`}
];
return {GRP,SABERES,SEC};
};
