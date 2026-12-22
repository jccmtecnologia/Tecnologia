/* ===== Recorrido teórico · Bloque D · Entorno digital personal ===== */
LAB.theory=function(h){
const {eq,tip,warn,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const N1='<span class="niv n1">Base · 1.º</span>',N3='<span class="niv n3">Ampliación · 3.º</span>';
const sb=(s,n,t)=>`<p class="muted"><b>Saber D.0${s}</b> · ${t} ${n===1?N1:N3}</p>`;
const GRP=['Punto de partida','Equipos y redes','Programas y archivos','Seguridad y bienestar','Práctica y consulta'];
const SABERES=[
 ['D.01 · Hardware y software (1.º)','equipo','equipos','equipos','p'],
 ['D.01 · Resolver averías (1.º)','averias','equipos','equipos','p'],
 ['D.01 · La memoria (3.º)','memoria','equipos','equipos','p'],
 ['D.02 · Conexiones sin cable (1.º)','inalambrico','conectar','conectar','p'],
 ['D.02 · Cobertura wifi (1.º)','cobertura','conectar','conectar','p'],
 ['D.02 · Transmisión de datos (3.º)','paquetesT','conectar','conectar','p'],
 ['D.03 · Plataformas: ajustes, avisos y permisos (1.º)','plataformas','herramientas','herramientas','p'],
 ['D.04 · Instalar programas y licencias (3.º)','instalar','herramientas','herramientas','p'],
 ['D.05 · Organizar la información (1.º)','organizar','guardar','guardar','p'],
 ['D.05 · Copias de seguridad (1.º)','copiasT','guardar','guardar','p'],
 ['D.05 · Tipos de copia (3.º)','tipos','guardar','guardar','p'],
 ['D.06 · Amenazas y claves (3.º)','amenazas','seguridad','seguridad','p'],
 ['D.06 · Bienestar digital (1.º)','bienestar','seguridad','seguridad','p']];
const SEC=[
{id:'inicio',g:0,t:'Ficha del laboratorio y ruta de estudio',html:()=>`
<p>Este laboratorio trabaja el <b>bloque D, Digitalización del entorno personal de aprendizaje</b>, de Tecnología y Digitalización, materia de <b>1.º y 3.º de ESO</b> en Castilla-La Mancha (Decreto 82/2022, modificado por el Decreto 31/2024).</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Saberes <b>D.01</b> (dispositivos y averías), <b>D.02</b> (comunicación digital), <b>D.03</b> (plataformas de aprendizaje), <b>D.04</b> (herramientas de creación y propiedad intelectual), <b>D.05</b> (organización y copias de seguridad) y <b>D.06</b> (seguridad y bienestar digital).</li>
<li>Criterios que más se trabajan: <b>1.3</b> (proteger los dispositivos, los datos y la salud), <b>6.1</b> (usar los dispositivos y resolver problemas sencillos), <b>6.2</b> (configurar las herramientas) y <b>6.3</b> (organizar y guardar la información).</li>
<li>El currículo es el mismo para los dos cursos. El reparto entre ${N1} y ${N3} es una propuesta de este laboratorio.</li></ul></div>
<h4>Ruta de 1.º</h4>
<ol><li>Hardware, software y averías (simulaciones 1A y 1B).</li><li>Conexiones y wifi (2A y 2B).</li><li>Permisos y avisos (3A y 3B).</li><li>Carpetas y regla 3-2-1 (4A y 4B).</li><li>Amenazas y a quién acudir (5A y 5B).</li></ol>
<h4>Ruta de 3.º</h4>
<ol><li>Repasar lo anterior con la prueba general.</li><li>Memoria (1C) y repetidor wifi (2B).</li><li>Paquetes (2C).</li><li>Licencias y precio (3C).</li><li>Tipos de copia (4C) y claves repetidas (5C).</li></ol>
<h4>Mapa del laboratorio</h4><!--MAPA-->`,go:{tab:'equipos',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'equipo',g:1,t:'Hardware y software',html:()=>`${sb(1,1,'qué hay dentro de un equipo')}
<p>Un ordenador, una tableta y un móvil son lo mismo por dentro: una máquina que <b>recibe datos, los procesa y da un resultado</b>.</p>
${kf(FIG.partesF(),'Cada pieza de hardware tiene una función.')}
${tbl(['Pieza','Qué hace'],[['Procesador (CPU)','Ejecuta las instrucciones'],['Memoria RAM','Guarda lo que se está usando; se vacía al apagar'],['Disco SSD','Guarda programas y archivos aunque se apague'],['Placa base','Une todas las piezas'],['Tarjeta de red','Conecta por wifi o por cable'],['Batería o fuente','Da la energía']])}
<h4>El software va por capas</h4>
${kf(FIG.capasF(),'La aplicación pide, el sistema operativo manda y el hardware trabaja.')}
<p>El <b>sistema operativo</b> maneja las piezas, los archivos y las ventanas. Las <b>aplicaciones</b> sirven para una tarea concreta. Los <b>controladores</b> son pequeños programas que enseñan al sistema a usar cada pieza.</p>
${warn('Memoria y almacenamiento no son lo mismo. Un móvil de «8 GB y 256 GB» tiene 8 GB de RAM para trabajar y 256 GB para guardar.')}`,go:{tab:'equipos',l:'Clasificar elementos en la Simulación 1',quiz:'equipos'}},
{id:'averias',g:1,t:'Resolver averías sin adivinar',html:()=>`${sb(1,1,'problemas técnicos sencillos')}
<p>Cambiar cosas al azar puede empeorarlo. Un buen diagnóstico <b>descarta causas</b> hasta que solo queda una.</p>
${kf(FIG.pasosF(),'El mismo método vale para un portátil, una lámpara o una bici.')}
<p><b>Ejemplo.</b> No se oye un vídeo. Otro vídeo sí se oye: los auriculares, el volumen y el navegador funcionan. La causa está en el <b>primer vídeo</b>. Una prueba de 1 minuto ha descartado casi todo.</p>
<h4>Por dónde empezar</h4>
<ol><li>¿Está enchufado, encendido y con batería?</li><li>¿Falla en un sitio o en todos? Prueba con otro programa, otro cable u otro equipo.</li><li>¿Qué ha cambiado desde que funcionaba?</li><li>Reinicia: soluciona muchos bloqueos.</li><li>Lee el mensaje de error y búscalo tal cual.</li></ol>
${warn('No abras un aparato enchufado ni un cargador, y no pinches ni dobles una batería. Si está <b>hinchada</b> o muy caliente, deja de usarla y avisa a una persona adulta.')}
${tip('Antes de una reparación importante, <b>copia tus archivos</b>.')}`,go:{tab:'equipos',l:'Hacer de servicio técnico en la Simulación 1',quiz:'equipos'}},
{id:'memoria',g:1,t:'La memoria y los programas abiertos',html:()=>`${sb(1,3,'por qué un equipo va lento')}
<p>La <b>RAM</b> es como la mesa de trabajo; el <b>disco</b>, como la estantería. Lo que usas tiene que estar en la mesa.</p>
${kf(FIG.ramF({M:8,on:[1,1,0,0,1,0,0],o:EDP.memoria({M:8,on:[1,1,0,0,1,0,0]})}),'No cabe todo: una parte se va al disco.')}
${eq('ocupación (%) = memoria pedida / memoria instalada · 100')}
<p><b>Ejemplo.</b> Sistema 3 GB, navegador 2 GB, videollamada 1 GB y editor de fotos 2,5 GB: <b>8,5 GB</b>. En un equipo de 8 GB es el 106 %. Los <b>0,5 GB</b> que faltan van al disco, que es mucho más lento.</p>
<h4>Qué hacer</h4>
<ul><li>Cierra las pestañas y los programas que no uses.</li><li>Mira en el <b>administrador de tareas</b> cuál gasta más.</li><li>Quita programas del arranque.</li><li>Si pasa siempre, amplía la memoria. Es más barato y más sostenible que comprar otro equipo.</li></ul>
${tip('Alarga la vida del equipo: actualiza, deja libre parte del disco y limpia el polvo de la ventilación.')}`,go:{tab:'equipos',l:'Llenar la memoria en la Simulación 1',quiz:'equipos'}},
{id:'inalambrico',g:1,t:'Conexiones con y sin cable',html:()=>`${sb(2,1,'cada tecnología, para lo suyo')}
<p>Sin cable, los datos viajan en <b>ondas de radio</b>. Cambian el alcance, la velocidad y el gasto de batería.</p>
${kf(FIG.alcanceF(),'Alcances aproximados. Dependen del aparato y de los obstáculos.')}
${tbl(['Tecnología','Para qué'],[['NFC','Pagar o leer una tarjeta, a unos centímetros'],['Bluetooth','Auriculares, teclados, pulseras'],['Wifi','Red de casa o del instituto'],['4G y 5G','Internet en la calle, con antenas de telefonía'],['GPS y Galileo','Saber dónde estás; solo recibe'],['Cable Ethernet','Equipos fijos: rápido y estable'],['Fibra óptica','Llevar internet a edificios, con pulsos de luz']])}
${warn('Wifi e internet no son lo mismo. El wifi une tu equipo con el router. Puedes tener <b>wifi sin internet</b> si falla la línea de la calle.')}
${tip('En una wifi pública no hagas compras ni gestiones. Y apaga el Bluetooth si no lo usas.')}`,go:{tab:'conectar',l:'Elegir la conexión en la Simulación 2',quiz:'conectar'}},
{id:'cobertura',g:1,t:'Que el wifi llegue a toda la casa',html:()=>`${sb(2,1,'dónde poner el router')}
<p>La señal se debilita con la <b>distancia</b> y, sobre todo, con las <b>paredes</b>.</p>
${kf(FIG.wifEj(),'Router en la cocina, banda de 2,4 GHz: buena señal en las seis habitaciones.')}
${tbl(['Señal','Nivel'],[['−60 dBm o más','Muy buena'],['Entre −70 y −60 dBm','Buena'],['Entre −80 y −70 dBm','Débil'],['Menos de −80 dBm','Sin señal útil']])}
<p>Son números negativos: <b>−50 es más que −70</b>.</p>
<h4>Dos bandas</h4>
<ul><li><b>2,4 GHz</b>: llega más lejos y atraviesa mejor, pero es más lenta.</li><li><b>5 GHz</b>: más rápida, pero se queda en las habitaciones cercanas.</li></ul>
<h4>Buenas ideas</h4>
<ul><li>Router en el <b>centro</b> de la casa, en alto y despejado.</li><li>Lejos del microondas y de muebles metálicos.</li><li>El repetidor, <b>a medio camino</b>: donde aún llega buena señal. ${N3}</li></ul>
${warn('Un repetidor colocado donde no hay señal no tiene nada que repetir.')}`,go:{tab:'conectar',l:'Colocar el router en la Simulación 2',quiz:'conectar'}},
{id:'paquetesT',g:1,t:'Cómo viaja un archivo',html:()=>`${sb(2,3,'transmisión de datos')}
<p>Un archivo se corta en <b>paquetes</b>. Cada uno viaja por su cuenta y puede ir por un camino distinto.</p>
${kf(FIG.cabF(),'La cabecera dice de quién es, para quién y qué número de trozo es.')}
${kf(FIG.paqEj(),'Se pierde uno de cada cinco. Se vuelven a pedir y se ordenan todos.')}
${eq('paquetes = tamaño del archivo / datos por paquete (se redondea hacia arriba)')}
${eq('tiempo (s) = bytes enviados · 8 / velocidad en bits por segundo')}
<p><b>Ejemplo.</b> Un archivo de 100 kB con 1400 bytes por paquete: 100 000/1400 = 71,4 → <b>72 paquetes</b>. Las cabeceras suman 72 · 40 = <b>2880 bytes</b>.</p>
<h4>¿Por qué en trozos?</h4>
<ul><li>Si algo falla, se repite <b>un trozo</b> y no todo.</li><li>Muchas personas comparten la misma línea a la vez.</li><li>Si un camino se corta, los paquetes van por otro.</li></ul>
${tip('En una videollamada no hay tiempo de repetir lo perdido: por eso la imagen se congela o la voz se corta.')}`,go:{tab:'conectar',l:'Enviar un archivo en la Simulación 2',quiz:'conectar'}},
{id:'plataformas',g:2,t:'Tu aula virtual, a tu medida',html:()=>`${sb(3,1,'configurar, mantener y usar con cabeza')}
<p>Aula virtual, correo, agenda y nube forman tu <b>entorno personal de aprendizaje</b>. Dedica diez minutos a configurarlo y te ahorrarás muchos más.</p>
<h4>Avisos: menos es más</h4>
${kf(FIG.avisosEj(),'Lo urgente, al momento. El resto, en un resumen.')}
<p><b>Ejemplo.</b> Si todo llega al momento, son 5 + 3 + 2 + 20 + 15 = <b>45 interrupciones</b> por semana. Con el reparto del dibujo quedan <b>8</b>.</p>
<h4>Permisos: solo los necesarios</h4>
${kf(FIG.permEj(),'Un mapa necesita tu ubicación. Tus contactos, no.')}
<ul><li>Pregúntate: <b>¿para qué lo quiere?</b></li><li>Mejor «solo mientras se usa» que «siempre».</li><li>Revisa los permisos de vez en cuando y borra lo que ya no uses.</li></ul>
<h4>Mantenimiento</h4>
<ul><li>Actualiza el sistema y las aplicaciones: las actualizaciones <b>cierran fallos de seguridad</b>.</li><li>Cierra la sesión en los equipos compartidos.</li><li>Ajusta el tamaño de letra, el contraste y los subtítulos a lo que necesites.</li></ul>
${warn('Las plataformas gratuitas también ganan dinero: con anuncios o con tus datos. Mira qué recogen antes de registrarte y pregunta en el instituto cuáles puedes usar.')}`,go:{tab:'herramientas',l:'Ajustar permisos y avisos en la Simulación 3',quiz:'herramientas'}},
{id:'instalar',g:2,t:'Instalar programas y respetar su licencia',html:()=>`${sb(4,3,'herramientas de creación y propiedad intelectual')}
<p>La <b>licencia</b> dice qué puedes hacer con un programa. Que sea gratis no significa que puedas hacer lo que quieras.</p>
${kf(FIG.licF(),'Libre y gratuito no son sinónimos.')}
<h4>Antes de instalar</h4>
<ol><li>¿Funciona en <b>mi sistema</b> y cabe en el disco?</li><li>¿Viene de la <b>página oficial</b> o de la tienda de aplicaciones?</li><li>¿Qué <b>permisos</b> pide?</li><li>¿Cuánto cuesta <b>en total</b>, y no solo al mes?</li><li>En un equipo del instituto, ¿tengo permiso?</li></ol>
${eq('coste de la suscripción = precio al mes · equipos · meses')}
<p><b>Ejemplo.</b> 12 € al mes, 5 equipos y 9 meses: 12 · 5 · 9 = <b>540 €</b>. Un programa de pago único de 40 € costaría 40 · 5 = <b>200 €</b>.</p>
<h4>Propiedad intelectual</h4>
<p>Un programa, una letra de imprenta, una plantilla o un dibujo tienen <b>autor o autora</b>. Copiar un programa de pago sin licencia es ilegal, y las versiones «gratis» de webs dudosas a menudo traen malware.</p>
${tip('Hay programas libres muy buenos: LibreOffice para documentos, GIMP y Krita para imágenes, Inkscape para dibujo vectorial y Audacity para sonido.')}
<p class="muted">Las licencias de las imágenes y los textos (Creative Commons) están en el laboratorio de Comunicación y difusión de ideas.</p>`,go:{tab:'herramientas',l:'Comparar programas en la Simulación 3',quiz:'herramientas'}},
{id:'organizar',g:2,t:'Organizar los archivos',html:()=>`${sb(5,1,'encontrar las cosas a la primera')}
${kf(FIG.arbolF(),'Pocas carpetas, con número delante, y nombres que se entienden.')}
<h4>Un buen nombre</h4>
<ul><li>Dice <b>qué es</b>: <i>casa_plano</i>, no <i>documento1</i>.</li><li>Lleva la <b>versión</b> (<i>v02</i>) o la <b>fecha</b> al revés: 2026-03-12. Así se ordena solo.</li><li>Sin tildes, espacios ni símbolos raros, que a veces dan problemas al compartir.</li></ul>
<h4>Unidades</h4>
${tbl(['Unidad','Equivale a','Ejemplo'],[['1 kB','1000 bytes','Un texto corto'],['1 MB','1000 kB','Un minuto de música'],['1 GB','1000 MB','Unas 250 fotos de 4 MB'],['1 TB','1000 GB','Un disco externo']])}
<p><b>Ejemplo.</b> 250 fotos de 4 MB: 250 · 4 = 1000 MB = <b>1 GB</b>.</p>
<p class="muted">Algunos sistemas cuentan de 1024 en 1024. Por eso un disco de 500 GB aparece como 465 GB.</p>
${tip('Vacía la carpeta de <b>Descargas</b> una vez por semana: cada archivo, a su carpeta o a la papelera.')}`,go:{tab:'guardar',l:'Ordenar archivos en la Simulación 4',quiz:'guardar'}},
{id:'copiasT',g:2,t:'Copias de seguridad: la regla 3-2-1',html:()=>`${sb(5,1,'almacenamiento seguro')}
<p>Un disco se rompe, un móvil se pierde, un dedo borra lo que no debe. La pregunta no es si pasará, sino <b>cuándo</b>.</p>
${kf(FIG.lugEj(),'Tres ejemplares, tres soportes y uno fuera de casa.')}
<ul><li><b>3</b> ejemplares: el original y dos copias.</li><li><b>2</b> tipos de soporte distintos.</li><li><b>1</b> en otro edificio.</li></ul>
<h4>Sincronizar no es copiar</h4>
<p>Una carpeta <b>sincronizada</b> repite en la nube todo lo que haces. Si borras un archivo, se borra también allí. Para volver atrás hace falta <b>historial de versiones</b>.</p>
${warn('Un disco siempre enchufado cae a la vez que el equipo si entra un <b>ransomware</b>. Conéctalo, copia y desconéctalo.')}
${tip('Una copia que nunca se ha probado no es de fiar. De vez en cuando, <b>recupera un archivo</b> para comprobar que funciona.')}`,go:{tab:'guardar',l:'Resistir cinco desastres en la Simulación 4',quiz:'guardar'}},
{id:'tipos',g:2,t:'Completa, diferencial e incremental',html:()=>`${sb(5,3,'copiar sin gastar de más')}
<p>Copiarlo todo cada noche ocupa mucho. Hay dos atajos.</p>
${tbl(['Tipo','Qué guarda','Para recuperar'],[['Completa','Todo','La última'],['Diferencial','Lo cambiado desde la completa','La completa y la última diferencial'],['Incremental','Lo cambiado desde la copia anterior','La completa y todas las incrementales']])}
${kf(FIG.difEj(),'Diferencial: cada noche es mayor, pero bastan dos piezas.')}
${kf(FIG.incEj(),'Incremental: todas pequeñas, y todas necesarias.')}
<p><b>Ejemplo.</b> Completa de 20 GB el domingo y 3 GB nuevos cada día. El viernes, 5 días después:</p>
<ul><li>Incremental: 20 + 5 · 3 = <b>35 GB</b>.</li><li>Diferencial: 20 + 3 + 6 + 9 + 12 + 15 = <b>65 GB</b>.</li><li>Completa cada noche: 6 · 20 = <b>120 GB</b>.</li></ul>
${eq('tiempo (s) = tamaño en GB · 1000 / velocidad en MB/s')}
${kf(FIG.incMal(),'Si se daña la del miércoles, la cadena incremental se queda en el martes.')}
${tip('Lo habitual es combinar: una completa por semana y copias pequeñas los demás días.')}`,go:{tab:'guardar',l:'Comparar copias en la Simulación 4',quiz:'guardar'}},
{id:'amenazas',g:3,t:'Amenazas y claves',html:()=>`${sb(6,3,'proteger las cuentas')}
<p>La mayoría de los ataques no rompen el ordenador: <b>engañan a la persona</b>. Juegan con la prisa, el miedo o un premio. ${N1}</p>
${tbl(['Amenaza','Qué hace'],[['Phishing','Se hace pasar por alguien de confianza para robar datos'],['Ransomware','Cifra tus archivos y pide un rescate'],['Troyano','Parece útil y esconde otra cosa'],['Gusano','Se propaga solo por la red'],['Programa espía','Vigila lo que haces'],['Denegación de servicio','Satura una web hasta que deja de responder']])}
${kf(FIG.urlF(),'Mira siempre quién es el dueño de la dirección.')}
<h4>Una buena clave ${N1}</h4>
<ul><li><b>Larga</b>: varias palabras sin relación son fáciles de recordar.</li><li><b>Distinta</b> en cada cuenta. Un gestor de contraseñas las recuerda por ti.</li><li><b>Secreta</b>: no se comparte ni con amistades ni con la pareja.</li></ul>
${eq('claves posibles = símbolos distintos elevado a la longitud')}
<p><b>Ejemplo.</b> Con 26 letras y 8 posiciones hay unas 209 000 millones de claves. A un millón de intentos por segundo se prueban todas en <b>2,4 días</b>. Con 12 posiciones harían falta unos <b>3000 años</b>. Eso sí, solo si la clave es al azar: «contraseña1» cae al instante.</p>
<h4>El efecto dominó</h4>
${kf(FIG.cuEj(),'Con la misma clave en tres cuentas, el robo en un juego acaba en todas.')}
<p>Si roban la del <b>correo</b>, pueden pedir «he olvidado mi contraseña» en las demás. Por eso el correo es la cuenta que más hay que proteger.</p>
${kf(FIG.dosF(),'El segundo paso frena a quien solo tiene la clave.')}
${warn('Nadie serio te pedirá una clave o un código por mensaje. Si te llega un código que <b>no has pedido</b>, no se lo des a nadie y cambia la clave.')}`,go:{tab:'seguridad',l:'Cortar el dominó en la Simulación 5',quiz:'seguridad'}},
{id:'bienestar',g:3,t:'Bienestar digital',html:()=>`${sb(6,1,'que la tecnología te siente bien')}
<p>Estar bien en internet también es una cuestión de seguridad.</p>
${kf(FIG.diaF(),'Un ejemplo. Lo importante es que las pantallas no se coman el sueño, el movimiento ni a tu gente.')}
<h4>Señales de que hay que parar</h4>
<ul><li>Duermes menos por estar conectado o conectada.</li><li>Te enfadas mucho si no puedes jugar o mirar el móvil.</li><li>Has dejado cosas que te gustaban.</li><li>Lo usas a escondidas.</li></ul>
<p>Pedir ayuda no es exagerar: algunas aplicaciones están diseñadas para que cueste dejarlas.</p>
<h4>Cuida el cuerpo</h4>
<ul><li>Pantalla a la altura de los ojos y espalda apoyada.</li><li>Cada 20 minutos, mira lejos un rato. Levántate cada hora.</li><li>El móvil, <b>fuera de la habitación</b> al dormir.</li></ul>
<h4>Situaciones que no hay que aguantar</h4>
${tbl(['Se llama','Qué es'],[['Ciberacoso','Molestar, insultar o dejar de lado a alguien una y otra vez por internet'],['Sextorsión','Amenazar con publicar una imagen íntima para conseguir algo'],['Uso de tu imagen sin permiso','Publicar o modificar fotos tuyas sin preguntarte'],['Engaño de un adulto (grooming)','Ganarse la confianza de un menor para abusar de ella'],['Contenido inadecuado','Violento, sexual o que anima a hacerse daño']])}
<h4>Qué hacer</h4>
<ol><li><b>Cuéntalo</b> a una persona adulta de confianza. No vas a tener problemas por pedir ayuda.</li><li><b>No contestes</b>, no pagues y no hagas lo que te pidan.</li><li><b>Guarda pruebas</b>: mensajes, nombres, fechas. No reenvíes imágenes íntimas a nadie, ni para enseñarlas.</li><li><b>Bloquea y denuncia</b> en la plataforma.</li></ol>
${kf(FIG.redF(),'Hay gente preparada para ayudarte.')}
${warn('La culpa es de quien hace daño, <b>nunca de quien lo recibe</b>. Aunque hayas enviado tú la imagen, nadie tiene derecho a difundirla.')}
<p><b>116 111</b> o <b>900 20 20 10</b> (ANAR, a cualquier hora) · <b>017</b> (INCIBE, de 8:00 a 23:00) · <b>112</b> (peligro inmediato). Para retirar imágenes íntimas o violentas publicadas sin permiso existe el <b>Canal prioritario</b> de la Agencia Española de Protección de Datos; si la persona tiene menos de 14 años, lo pide su familia.</p>
${tip('Si ves que le pasa a otra persona, no lo compartas ni te rías. <b>Acompáñala</b> y ayúdala a contarlo.')}`,go:{tab:'seguridad',l:'Practicar qué hacer en la Simulación 5',quiz:'seguridad'}},
{id:'resueltos',g:4,t:'Cuestiones resueltas',html:()=>`
${det('1 · Un móvil anuncia «6 GB + 128 GB». ¿Qué es cada cosa? (1.º)',`<p><b>6 GB</b> de memoria RAM, para lo que está abierto, y <b>128 GB</b> de almacenamiento, para guardar fotos y aplicaciones.</p>`)}
${det('2 · La impresora no imprime. Desde otro ordenador sí. ¿Qué descartas? (1.º)',`<p>La <b>impresora</b>, el papel y la tinta. El fallo está en el primer ordenador o en su conexión.</p>`)}
${det('3 · ¿Qué señal es mejor, −55 dBm o −75 dBm? (1.º)',`<p><b>−55 dBm</b>, porque está más cerca de 0.</p>`)}
${det('4 · ¿Cuántos paquetes de 1000 bytes de datos hacen falta para un archivo de 64,5 kB? (3.º)',`<div class="eqb">64 500/1000 = 64,5 → <b>65 paquetes</b></div>`)}
${det('5 · Sistema de 3 GB, CAD de 3,5 GB y navegador de 2 GB en un equipo de 8 GB. ¿Qué porcentaje de memoria se usa? (3.º)',`<div class="eqb">8,5/8 · 100 = <b>106,25 %</b>: no cabe</div>`)}
${det('6 · Tienes el trabajo en el portátil y en un pendrive, los dos en la mochila. ¿Cumples la regla 3-2-1? (1.º)',`<p><b>No</b>. Hay 2 ejemplares en vez de 3, y ninguno fuera. Si se pierde la mochila, se pierde todo.</p>`)}
${det('7 · Copia completa de 80 GB y 5 GB nuevos cada día. ¿Cuánto ocupan las copias tras 4 días de incrementales? ¿Y de diferenciales? (3.º)',`<div class="eqb">80 + 4 · 5 = <b>100 GB</b> · 80 + 5 + 10 + 15 + 20 = <b>130 GB</b></div>`)}
${det('8 · Usas la misma clave en el correo y en un juego, y al juego le roban los datos. ¿Qué haces primero? (3.º)',`<p>Cambiar la clave del <b>correo</b> y activar el segundo paso. Después, la del juego y las demás cuentas donde la uses.</p>`)}`},
{id:'banco',g:4,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:4,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Hardware y software','lo que se toca; los programas'],
['RAM y disco','lo que usas ahora; lo que guardas'],
['Averías','una prueba cada vez, de la más rápida a la más lenta'],
['Ocupación de la memoria','% = pedida/instalada · 100'],
['Señal wifi','buena desde −70 dBm; −50 es mejor que −70'],
['Bandas','2,4 GHz llega más lejos; 5 GHz va más deprisa'],
['Paquetes','tamaño/datos por paquete, hacia arriba'],
['Permisos','solo los que necesita para trabajar'],
['Suscripción','precio al mes · equipos · meses'],
['Nombre de archivo','qué es + versión o fecha'],
['Regla 3-2-1','3 ejemplares, 2 soportes, 1 fuera'],
['Diferencial','completa + la última'],
['Incremental','completa + todas'],
['Duración de la copia','s = GB · 1000/(MB/s)'],
['Claves','largas, distintas y con segundo paso'],
['Ayuda','persona adulta de confianza · 116 111 · 017 · 112']])}`}
];
return {GRP,SABERES,SEC};
};
