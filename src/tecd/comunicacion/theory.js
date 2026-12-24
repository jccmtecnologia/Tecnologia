/* ===== Recorrido teórico · Bloque B · Comunicación y difusión de ideas ===== */
LAB.theory=function(h){
const {eq,tip,warn,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const N1='<span class="niv n1">Base · 1.º</span>',N3='<span class="niv n3">Ampliación · 3.º</span>';
const sb=(s,n,t)=>`<p class="muted"><b>Saber B.0${s}</b> · ${t} ${n===1?N1:N3}</p>`;
const GRP=['Punto de partida','Con palabras','Con dibujos','Con el ordenador','Práctica y consulta'];
const SABERES=[
 ['B.01 · Comunicar una idea técnica (1.º)','comunicar','mensajes','mensajes','p'],
 ['B.01 · Etiqueta digital (1.º)','etiqueta','mensajes','mensajes','p'],
 ['B.01 · Trabajar en equipo a distancia (3.º)','remoto','mensajes','mensajes','p'],
 ['B.02 · Boceto, croquis y plano (1.º)','boceto','vistas','vistas','t'],
 ['B.02 · Vistas (1.º)','vistasT','vistas','vistas','p'],
 ['B.02 · Perspectivas (3.º)','perspectiva','vistas','vistas','p'],
 ['B.02 · Escalas (1.º)','escala','escalas','escalas','p'],
 ['B.02 · Acotación (3.º)','acotacion','escalas','escalas','p'],
 ['B.03 · CAD en 2D (1.º)','cad2','cad','cad','p'],
 ['B.03 · CAD en 3D (3.º)','cad3','cad','cad','p'],
 ['B.03 · Esquemas y circuitos (1.º)','esquemas','cad','cad','t'],
 ['B.04 · Documentación y formatos (1.º)','documentos','publicar','publicar','p'],
 ['B.04 · Publicar: derechos (1.º) y resolución (3.º)','difundir','publicar','publicar','p']];
const SEC=[
{id:'inicio',g:0,t:'Ficha del laboratorio y ruta de estudio',html:()=>`
<p>Este laboratorio trabaja el <b>bloque B, Comunicación y difusión de ideas</b>, de Tecnología y Digitalización, materia de <b>1.º y 3.º de ESO</b> en Castilla-La Mancha (Decreto 82/2022, modificado por el Decreto 31/2024).</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Saberes <b>B.01</b> (comunicación, vocabulario técnico y etiqueta digital), <b>B.02</b> (boceto, croquis, acotación y escalas), <b>B.03</b> (CAD en dos y tres dimensiones) y <b>B.04</b> (herramientas para elaborar, publicar y difundir).</li>
<li>Criterios que más se trabajan: <b>4.1</b> (representar y comunicar el proceso de creación de un producto) y <b>6.2</b> (crear contenidos y difundirlos respetando los derechos de autor y la etiqueta digital).</li>
<li>El currículo es el mismo para los dos cursos. El reparto entre ${N1} y ${N3} es una propuesta de este laboratorio.</li></ul></div>
<h4>Ruta de 1.º</h4>
<ol><li>Vocabulario y mensajes (simulación 1A y 1B).</li><li>Las tres vistas (simulación 2A).</li><li>Elegir la escala (simulación 3A).</li><li>Dibujar por coordenadas (simulación 4A).</li><li>Formatos y licencias (simulación 5A y 5B).</li></ol>
<h4>Ruta de 3.º</h4>
<ol><li>Repasar lo anterior con la prueba general.</li><li>Dos personas, un documento (simulación 1C).</li><li>De las vistas a la pieza (simulación 2B).</li><li>Acotar (simulación 3B) y pasar al 3D (simulación 4B).</li><li>Resolución y subida (simulación 5C).</li></ol>
<h4>Mapa del laboratorio</h4><!--MAPA-->`,go:{tab:'mensajes',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'comunicar',g:1,t:'Comunicar una idea técnica',html:()=>`${sb(1,1,'vocabulario técnico')}
<p>Un proyecto no termina cuando la maqueta funciona. Termina cuando otra persona puede <b>entenderla, repetirla y mejorarla</b>.</p>
${kf(FIG.proceso(),'Cada fase tiene su propio documento.')}
<p>Antes de escribir o dibujar, responde a tres preguntas:</p>
<ol><li><b>¿Quién</b> lo va a leer? No le hablas igual a tu grupo que a una familia que visita la exposición.</li><li><b>¿Para qué</b> lo necesita? ¿Para construir, para decidir o para enterarse?</li><li><b>¿Dónde</b> lo verá? ¿En papel, en el móvil o proyectado?</li></ol>
<h4>La palabra exacta</h4>
${tbl(['En lugar de…','Di…'],[['El palo de pie','Pilar'],['El palo tumbado','Viga'],['La rueda con dientes','Engranaje'],['Lo de la luz','Interruptor'],['Pegar con calor los cables','Soldar con estaño'],['Que no se mueva','Que sea estable o que sea rígido']])}
${warn('<b>Estable</b> y <b>rígido</b> no significan lo mismo: estable es que no vuelca; rígido, que no se deforma. Una palabra equivocada cambia la solución.')}
${tip('Una buena frase técnica dice <b>qué pieza</b>, <b>qué medida</b> y <b>en qué unidad</b>: «El pilar mide 120 mm de alto y tiene una sección de 10 × 10 mm».')}`,go:{tab:'mensajes',l:'Traducir a vocabulario técnico en la Simulación 1',quiz:'mensajes'}},
{id:'etiqueta',g:1,t:'Etiqueta digital',html:()=>`${sb(1,1,'cómo tratarse en internet')}
<p>La <b>etiqueta digital</b> o <b>netiqueta</b> son las normas de cortesía al comunicarse por internet. La primera: al otro lado hay <b>una persona</b>.</p>
${kf(FIG.mensF(),'El mismo aviso. Solo con el de la derecha se puede trabajar.')}
${tbl(['Canal','Úsalo para…','Recuerda'],[['Correo','Asuntos formales o que conviene guardar','Asunto claro, saludo y despedida'],['Chat del grupo','Avisos breves que afectan a todo el equipo','Sin mensajes de madrugada ni cadenas de «ok»'],['Foro de la clase','Dudas que pueden tener más personas','Mira antes si ya está respondida'],['Mensaje privado','Asuntos de una sola persona','Lo personal no se cuenta en el grupo'],['Videollamada','Decidir entre varios','Puntualidad, turnos y micrófono apagado si no hablas']])}
<ul><li>Escribir <b>EN MAYÚSCULAS</b> equivale a gritar.</li><li>Por escrito no se ven los gestos: una broma puede sonar a insulto.</li><li>Critica el <b>trabajo</b>, no a la persona, y propón una mejora.</li><li>No reenvíes un mensaje privado sin permiso.</li></ul>
${warn('Si alguien te insulta, te amenaza o te hace sentir mal, no contestes en caliente: <b>guarda el mensaje</b> y cuéntaselo a una persona adulta de confianza.')}`,go:{tab:'mensajes',l:'Escribir mensajes en la Simulación 1',quiz:'mensajes'}},
{id:'remoto',g:1,t:'Trabajar en equipo a distancia',html:()=>`${sb(1,3,'colaborar sin pisarse')}
<p>Si cada persona trabaja en <b>su copia</b> del archivo, la última que se envía borra lo que hicieron las demás.</p>
${kf(FIG.equipoC(),'Con copias: la de Leo llega la última y se pierden los dos cambios de Ana.')}
<p>En un <b>documento compartido</b> todo el mundo edita el mismo archivo. El <b>historial</b> guarda quién cambió cada cosa y permite volver atrás.</p>
${kf(FIG.equipoD(),'Compartido: no se pierde nada, pero hay que decidir el largo.')}
<p><b>Ejemplo.</b> Ana cambia 2 datos y Leo cambia 2; uno es el mismo. Con copias se pierden <b>2 cambios</b>. Con el documento compartido no se pierde ninguno y queda <b>1 dato por decidir</b>.</p>
<h4>Organizar el equipo</h4>
<ul><li><b>Permisos</b>: ver, comentar o editar. Da solo el necesario.</li><li><b>Tareas</b>: cada una, con una persona responsable y una fecha.</li><li><b>Acta</b>: tres líneas con lo que se ha decidido en cada reunión.</li><li><b>Nombres de archivo</b> que se ordenen solos: <i>casa_plano_v03.pdf</i>, y no <i>plano definitivo bueno 2.pdf</i>.</li></ul>
${tip('Si hace falta mandar copias, poned un <b>número de versión</b> y que solo una persona junte los cambios.')}`,go:{tab:'mensajes',l:'Comparar las dos formas en la Simulación 1',quiz:'mensajes'}},
{id:'boceto',g:2,t:'Boceto, croquis y plano',html:()=>`${sb(2,1,'del primer trazo al plano')}
${kf(FIG.tresDib(),'La misma fachada, cada vez con más información.')}
${tbl(['Dibujo','Cómo se hace','Para qué'],[['Boceto','A mano alzada, rápido y sin medidas','Buscar y comparar ideas'],['Croquis','A mano alzada, proporcionado y con cotas','Tomar medidas y ponerse de acuerdo'],['Plano','Con regla o con CAD, a escala y con normas','Fabricar']])}
<h4>El lápiz</h4>
<p>Las minas se marcan con letras. <b>H</b> es dura y clara; <b>B</b>, blanda y oscura; <b>HB</b> está en medio. Traza primero suave con una 2H y repasa el resultado con una HB.</p>
<h4>Cada línea dice algo</h4>
${kf(FIG.lineas(),'Si cambias el tipo de línea, cambias el mensaje.')}
${tip('Para que un croquis salga proporcionado, encaja primero la pieza en un <b>rectángulo</b> y divídelo en mitades y cuartos.')}`,go:{tab:'vistas',l:'Ir a la Simulación 2',quiz:'vistas'}},
{id:'vistasT',g:2,t:'Las vistas de una pieza',html:()=>`${sb(2,1,'alzado, planta y perfil')}
<p>Una <b>vista</b> es lo que se ve de la pieza mirando de frente a una de sus caras, sin perspectiva.</p>
<ul><li><b>Alzado</b>: desde delante. Se elige la cara que da más información.</li><li><b>Planta</b>: desde arriba. Se dibuja <b>debajo</b> del alzado.</li><li><b>Perfil izquierdo</b>: desde la izquierda. Se dibuja a la <b>derecha</b> del alzado.</li></ul>
${kf(FIG.vistasEj(),'Una escalera: solo el perfil enseña los escalones.')}
<p>Esta colocación es la del <b>sistema europeo</b>. En el americano, cada vista se dibuja en el lado desde el que se mira.</p>
<h4>Las vistas encajan</h4>
${tbl(['Dos vistas','Comparten'],[['Alzado y planta','El ancho'],['Alzado y perfil','El alto'],['Planta y perfil','El fondo']])}
${warn('En el perfil izquierdo, lo que está <b>delante</b> queda a la <b>derecha</b>. Es el fallo más habitual.')}
${tip('Las aristas que no se ven se dibujan con <b>línea discontinua</b>. En la simulación no aparecen, porque allí solo se dibuja el contorno.')}`,go:{tab:'vistas',l:'Dibujar vistas en la Simulación 2',quiz:'vistas'}},
{id:'perspectiva',g:2,t:'Perspectivas y piezas desde sus vistas',html:()=>`${sb(2,3,'ver el volumen')}
<p>Las vistas sirven para medir. La <b>perspectiva</b> sirve para <b>imaginar</b> la pieza de un vistazo.</p>
${kf(FIG.persp(),'Un cubo en las dos perspectivas más usadas.')}
${tbl(['','Isométrica','Caballera'],[['Cara de delante','Deformada','Con su forma real'],['Ejes','Tres ejes a 120°','Dos en ángulo recto y el fondo, normalmente a 45°'],['Medidas','Iguales en los tres ejes','El fondo se reduce, a menudo a la mitad'],['Va bien para','Ver las tres caras por igual','Dibujar deprisa piezas con una cara complicada']])}
<p><b>Ejemplo.</b> Una caja de 80 × 40 × 60 mm (ancho, alto y fondo) en caballera con reducción 0,5: el fondo se dibuja con 60 · 0,5 = <b>30 mm</b>.</p>
<h4>De las vistas a la pieza</h4>
<ol><li>Mira la <b>planta</b>: dice dónde hay material.</li><li>El <b>alzado</b> da la altura máxima de cada columna.</li><li>El <b>perfil</b> da la altura máxima de cada fila.</li><li>Ninguna casilla puede superar <b>la menor</b> de esas dos alturas.</li></ol>
${warn('Tres vistas no siempre bastan: piezas distintas pueden tener el mismo contorno. Entonces se añade otra vista, un <b>corte</b> o una perspectiva.')}`,go:{tab:'vistas',l:'Construir desde las vistas en la Simulación 2',quiz:'vistas'}},
{id:'escala',g:2,t:'Escalas',html:()=>`${sb(2,1,'dibujar más grande o más pequeño')}
<p>La <b>escala</b> compara la medida del dibujo con la real, en las <b>mismas unidades</b>:</p>
${eq('escala = medida en el dibujo : medida real')}
${kf(FIG.tresEsc(),'La misma llave a tres escalas.')}
<ul><li><b>Reducción</b>, 1 : 50. 1 mm del papel son 50 mm reales. Para casas, muebles y mapas.</li><li><b>Natural</b>, 1 : 1.</li><li><b>Ampliación</b>, 5 : 1. 5 mm del papel son 1 mm real. Para piezas pequeñas.</li></ul>
<p>Se usan escalas <b>normalizadas</b>: 1 : 2, 1 : 5, 1 : 10, 1 : 20, 1 : 50, 1 : 100… y 2 : 1, 5 : 1, 10 : 1…</p>
${eq('en el papel = medida real / n (escala 1 : n)')}
<p><b>Ejemplo.</b> Un aula de 9 × 6 m a escala 1 : 50: 9000/50 = <b>180 mm</b> y 6000/50 = <b>120 mm</b>. Cabe en un A4.</p>
${kf(FIG.hojaEj(),'A 1 : 20 mediría 450 mm: no cabría.')}
${warn('Las cotas llevan siempre la medida <b>real</b>, sea cual sea la escala. Un aula de 9 m se acota con 9000, no con 180.')}
${tip('No midas con la regla sobre un plano fotocopiado o impreso «ajustado a la página»: puede haber cambiado de escala. Fíate de las cotas.')}`,go:{tab:'escalas',l:'Elegir escalas en la Simulación 3',quiz:'escalas'}},
{id:'acotacion',g:2,t:'Acotación',html:()=>`${sb(2,3,'poner medidas')}
<p><b>Acotar</b> es escribir en el dibujo las medidas reales.</p>
${kf(FIG.partes(),'Las cuatro partes de una cota.')}
<h4>Reglas básicas</h4>
<ol><li>En <b>milímetros</b> y sin escribir la unidad.</li><li>Cada medida, <b>una sola vez</b> y en la vista donde mejor se vea.</li><li>La cifra, <b>encima</b> de la línea; en las cotas verticales, a su <b>izquierda</b>, para leerla girando la hoja.</li><li>Las cotas pequeñas, cerca de la pieza; las grandes, más lejos. Así <b>no se cruzan</b>.</li><li>Los diámetros llevan <b>ø</b> delante; los radios, <b>R</b>.</li><li>Un agujero se sitúa por su <b>centro</b>.</li></ol>
${kf(FIG.placaEj(),'Siete cotas y se puede fabricar.')}
<h4>¿Cuántas hacen falta?</h4>
<p>En horizontal hay cuatro posiciones: los dos bordes, el escalón y el centro del agujero. Para enlazar <b>4</b> posiciones bastan <b>3</b> cotas. En vertical pasa lo mismo. Con el diámetro, 3 + 3 + 1 = <b>7</b>.</p>
${kf(FIG.placaMal(),'Aquí sobra una cota y faltan tres.')}
<p>En horizontal, 80 − 30 = 50: esa cota <b>sobra</b>. En cambio, no se sabe la altura del agujero, ni la del lado derecho, ni el diámetro.</p>
${warn('Repetir una medida parece inofensivo. Pero si luego se corrige en un sitio y no en el otro, el plano <b>se contradice</b>.')}`,go:{tab:'escalas',l:'Acotar la placa en la Simulación 3',quiz:'escalas'}},
{id:'cad2',g:3,t:'CAD en dos dimensiones',html:()=>`${sb(3,1,'dibujo asistido por ordenador')}
<p><b>CAD</b> significa diseño asistido por ordenador. En 2D sirve para planos, esquemas y piezas que se cortarán con láser.</p>
<p>Cada figura se guarda con <b>coordenadas</b>: primero la horizontal, <b>x</b>, y después la vertical, <b>y</b>.</p>
${kf(FIG.planoEj(),'Una placa y cuatro agujeros: cinco órdenes.')}
<p><b>Ejemplo.</b> <i>rect 30 25 140 100</i> empieza en (30, 25). Acaba en (30 + 140, 25 + 100) = <b>(170, 125)</b>.</p>
<h4>Por qué gana al lápiz</h4>
<ul><li>Las medidas son <b>exactas</b>: se escriben, no se calculan a ojo.</li><li>Se <b>copia</b>, se gira y se hace la simetría de lo ya dibujado.</li><li>Se corrige sin borrar y se imprime a cualquier escala.</li><li>Se organiza en <b>capas</b> que se ocultan o se bloquean.</li></ul>
${kf(FIG.capas(),'Quien monta la instalación solo enciende las capas que necesita.')}
${tip('Activa el <b>ajuste a la rejilla</b> y a los puntos finales: dos líneas que «casi» se tocan dejan un hueco, y el láser no cerrará la pieza.')}
<p class="muted">Programas: LibreCAD, QCAD, FreeCAD y AutoCAD. Inkscape no es de CAD, sino de dibujo vectorial, pero también sirve para preparar piezas para el láser.</p>`,go:{tab:'cad',l:'Dibujar en la Simulación 4',quiz:'cad'}},
{id:'cad3',g:3,t:'CAD en tres dimensiones',html:()=>`${sb(3,3,'del perfil al sólido')}
<p>Muchas piezas se hacen en dos pasos: un <b>perfil</b> plano y una <b>operación</b>.</p>
${kf(FIG.extEj(),'Extruir: el perfil se estira en línea recta.')}
${eq('V = área del perfil · longitud')}
${kf(FIG.revEj(),'Revolucionar: el perfil da una vuelta alrededor del eje.')}
${eq('V = área del perfil · 2 · π · r')}
<p>r es la distancia del eje al <b>centro de gravedad</b> del perfil. En un rectángulo está a media base; en un triángulo rectángulo, a un tercio, contando desde el lado vertical.</p>
<p><b>Ejemplo.</b> Un perfil de 10 × 40 mm situado a 15 mm del eje: área 400 mm² y r = 15 + 5 = 20 mm. V = 400 · 2 · π · 20 = 50 265 mm³ = <b>50,27 cm³</b>.</p>
<h4>Sumar y restar piezas</h4>
${kf(FIG.boole(),'Un taladro es una resta: pieza menos cilindro.')}
<h4>Qué ganas</h4>
<ul><li>Del modelo salen solas las <b>vistas</b> y las cotas.</li><li>Se ve si dos piezas <b>chocan</b> antes de fabricarlas.</li><li>Se exporta en <b>STL</b> para la impresora 3D.</li></ul>
<p class="muted">Programas: Tinkercad (sencillo y en el navegador), FreeCAD (libre), Onshape y Fusion.</p>`,go:{tab:'cad',l:'Extruir y girar en la Simulación 4',quiz:'cad'}},
{id:'esquemas',g:3,t:'Esquemas y circuitos',html:()=>`${sb(3,1,'representar cómo funciona')}
<p>Un <b>esquema</b> no enseña cómo es un objeto, sino <b>cómo se conecta o cómo funciona</b>. Por eso usa símbolos.</p>
${kf(FIG.esquema(),'A la derecha importan las conexiones, no la forma ni la distancia.')}
${tbl(['Tipo','Qué cuenta','Ejemplo'],[['Esquema eléctrico','Qué se conecta con qué','La luz de la casa de maqueta'],['Diagrama de flujo','El orden de los pasos y las decisiones','El programa de la alarma'],['Diagrama de bloques','Las partes de un sistema','Sensor → placa → motor'],['Despiece','Las piezas y cómo encajan','Las instrucciones de un mueble'],['Plano de planta','La distribución de un lugar','El aula-taller']])}
<ul><li>Líneas <b>horizontales y verticales</b>, con los menos cruces posibles.</li><li>Un <b>punto</b> en el cruce indica que los cables están unidos.</li><li>Cada componente, con su nombre: R1, L1, S1.</li></ul>
${tip('Un simulador de circuitos dibuja el esquema y además lo <b>prueba</b>. Es más barato quemar una bombilla virtual.')}`,go:{tab:'cad',l:'Volver a la Simulación 4',quiz:'cad'}},
{id:'documentos',g:3,t:'Documentación y formatos',html:()=>`${sb(4,1,'elaborar la documentación')}
<p>La <b>memoria técnica</b> reúne todo lo que hace falta para entender y repetir el proyecto.</p>
${kf(FIG.memoF(),'Partes habituales de una memoria.')}
<h4>Un archivo para cada cosa</h4>
${tbl(['Formato','Para qué'],[['ODT, DOCX','Texto que se sigue editando'],['PDF','Entregar o imprimir: se ve igual en todas partes'],['ODS, XLSX','Presupuestos y tablas con fórmulas'],['ODP, PPTX','Presentaciones'],['JPG','Fotos'],['PNG','Capturas, dibujos planos y fondos transparentes'],['SVG, DXF','Dibujos vectoriales; DXF, sobre todo planos'],['STL','Piezas para la impresora 3D'],['MP4','Vídeo']])}
${kf(FIG.vecpix(),'Al ampliar, solo uno enseña los cuadraditos.')}
<h4>Una presentación que se escucha</h4>
<ul><li>Una idea por diapositiva y <b>pocas palabras</b>: si la gente lee, no te escucha.</li><li>Letra grande y mucho contraste.</li><li>Enseña la maqueta o un vídeo corto.</li><li>Ensaya con reloj. Hablando con calma se dicen unas <b>120 palabras por minuto</b>.</li></ul>
${tip('Pon <b>texto alternativo</b> a las imágenes y subtítulos a los vídeos. Así también llega a quien no ve o no oye bien.')}`,go:{tab:'publicar',l:'Elegir formatos en la Simulación 5',quiz:'publicar'}},
{id:'difundir',g:3,t:'Publicar: derechos y resolución',html:()=>`${sb(4,3,'difundir bien y sin problemas')}
<p>Toda foto, texto, dibujo o canción tiene <b>autor o autora</b>, y sus derechos existen aunque no aparezca el símbolo ©. «Estaba en internet» no es un permiso.</p>
<h4>Licencias Creative Commons ${N1}</h4>
${tbl(['Sigla','Significa'],[['BY','Di quién lo ha hecho'],['NC','Sin fines comerciales'],['ND','Sin publicar versiones modificadas'],['SA','Si lo cambias, comparte con la misma licencia']])}
${kf(FIG.licEj(),'Las siglas se combinan. CC0 no pone condiciones.')}
<p>Para citar una imagen: <b>título, autoría, enlace y licencia</b>.</p>
${warn('Si en la foto o en el vídeo sale una persona, hace falta <b>su permiso</b>. Si es menor, normalmente también el de su familia. Pregunta en el centro antes de publicar.')}
<h4>¿Dará de sí la foto?</h4>
<p>La <b>resolución de impresión</b> se mide en píxeles por pulgada (ppp). Una pulgada son 2,54 cm.</p>
${eq('ppp = píxeles de ancho / (cm de ancho / 2,54)')}
${kf(FIG.fotoEj(),'1600 píxeles en 40 cm de papel: se notan.')}
<p><b>Ejemplo.</b> 1600 píxeles en 40 cm: 1600/(40/2,54) = <b>102 ppp</b>. Con 300 ppp solo da para 1600/300 · 2,54 = <b>13,5 cm</b>.</p>
<h4>¿Cuánto tardará en subir?</h4>
${eq('tamaño sin comprimir = ancho · alto · 3 bytes')}
${eq('tiempo = tamaño en MB · 8 / velocidad en Mb/s')}
<p><b>Ejemplo.</b> 1600 × 1200 píxeles son 5,76 MB sin comprimir. En JPG, dividido entre 10, <b>0,58 MB</b>.</p>
${tip('<b>MB</b> son megabytes y <b>Mb</b>, megabits: 1 byte = 8 bits. Por eso se multiplica por 8.')}`,go:{tab:'publicar',l:'Comprobar una foto en la Simulación 5',quiz:'publicar'}},
{id:'resueltos',g:4,t:'Cuestiones resueltas',html:()=>`
${det('1 · Mejora esta frase: «Haz el palo ese un poco más largo». (1.º)',`<p>Por ejemplo: «Haz el <b>pilar</b> de la esquina <b>20 mm</b> más largo: pasa de <b>100 a 120 mm</b>». Tiene pieza, lugar, medida y unidad.</p>`)}
${det('2 · Una pieza mide 80 mm de ancho, 50 de alto y 30 de fondo. ¿Qué medidas tienen su alzado y su planta? (1.º)',`<p>Alzado: ancho × alto = <b>80 × 50 mm</b>. Planta: ancho × fondo = <b>80 × 30 mm</b>.</p>`)}
${det('3 · Una puerta de 2 m se dibuja a escala 1 : 20. ¿Cuánto mide en el plano? (1.º)',`<div class="eqb">2000/20 = <b>100 mm</b></div>`)}
${det('4 · En un plano a escala 1 : 50, una pared mide 84 mm. ¿Cuánto mide de verdad? (1.º)',`<div class="eqb">84 · 50 = 4200 mm = <b>4,2 m</b></div>`)}
${det('5 · Una placa lleva las cotas 30, 40 y 70 en la misma dirección, y 30 + 40 = 70. ¿Qué pasa? (3.º)',`<p>Sobra <b>una</b>. Lo habitual es dejar la total, 70, y una de las parciales.</p>`)}
${det('6 · Se extruye 50 mm un perfil en L formado por dos rectángulos, de 40 × 10 y de 20 × 10 mm. ¿Qué volumen tiene? (3.º)',`<div class="eqb">Área = 400 + 200 = 600 mm² · 600 · 50 = 30 000 mm³ = <b>30 cm³</b></div>`)}
${det('7 · Has cambiado los colores de una imagen CC BY-SA para tu cartel. ¿Qué debes hacer? (1.º)',`<p>Decir <b>quién la hizo</b> y su licencia, avisar de que la has cambiado y publicar el cartel <b>también con CC BY-SA</b>.</p>`)}
${det('8 · ¿Cuántos píxeles de ancho hacen falta para imprimir a 25 cm con 300 ppp? (3.º)',`<div class="eqb">25/2,54 · 300 = <b>2953 píxeles</b></div>`)}`},
{id:'banco',g:4,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:4,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Mensaje claro','qué, cuánto, dónde y para cuándo'],
['Canal','correo: formal; chat: grupo; foro: toda la clase; privado: una persona'],
['En equipo','un solo documento compartido, con historial'],
['Dibujos','boceto: idea; croquis: a mano con cotas; plano: a escala'],
['Vistas','planta debajo del alzado; perfil izquierdo a su derecha'],
['Caballera','cara real y fondo reducido, a menudo a la mitad'],
['Escala 1 : n','papel = real/n; real = papel · n'],
['Cotas','medida real en mm, una sola vez, sin cruzarse'],
['Cuántas cotas','una menos que las posiciones, en cada dirección'],
['Rectángulo en CAD','de (x, y) a (x + ancho, y + alto)'],
['Extruir','V = área · longitud'],
['Revolucionar','V = área · 2 · π · distancia del eje al centro'],
['Formatos','PDF para entregar, JPG fotos, PNG dibujos, SVG vectorial, STL impresión 3D'],
['Licencias','BY autoría, NC sin negocio, ND sin cambios, SA misma licencia'],
['Resolución','ppp = píxeles/(cm/2,54)'],
['Subida','s = MB · 8/(Mb/s)']])}`}
];
return {GRP,SABERES,SEC};
};
