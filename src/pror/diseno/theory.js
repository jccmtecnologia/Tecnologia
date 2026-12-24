/* ===== Recorrido teórico · Bloque B · Diseño 3D y fabricación digital ===== */
LAB.theory=function(h){
const {eq,tip,warn,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const sb=(l,t)=>`<p class="muted"><b>Saber B.${l}</b> · ${t}</p>`;
const GRP=['Punto de partida','Diseñar en 3D','Imprimir','Cortar y encajar','Práctica y consulta'];
const SABERES=[
 ['B.01 · Programas CAD en 3D','cad','modelar','modelar','p'],
 ['B.01 · Formas y operaciones','operaciones','modelar','modelar','p'],
 ['B.01 · Vistas normalizadas','vistas','vistas','vistas','p'],
 ['B.01 · Escalas y cotas','cotas','vistas','vistas','p'],
 ['B.01 · Mallas y archivos STL','stl','modelar','modelar','t'],
 ['B.02 · Impresión 3D','impresion','imprimir','imprimir','p'],
 ['B.02 · Orientación y soportes','orientacion','imprimir','imprimir','p'],
 ['B.02 · Relleno, paredes y materiales','relleno','imprimir','imprimir','p'],
 ['B.02 · Corte láser, fresado y plóter','corte','cortar','cortar','p'],
 ['B.02 · Pestañas y ancho de corte','pestanas','cortar','cortar','p'],
 ['B.02 · Holguras y ajustes','ajustes','encajar','encajar','p'],
 ['B.02 · Fallos de impresión','fallos','encajar','encajar','p'],
 ['B.02 · Seguridad en el taller digital','seguridad','encajar','encajar','t']];
const SEC=[
{id:'inicio',g:0,t:'Ficha del bloque B y ruta de estudio',html:()=>`
<p>Este laboratorio trabaja el <b>bloque B, Diseño 3D y fabricación digital</b>, de Proyectos de Robótica, materia <b>optativa de 4.º de ESO</b> en Castilla-La Mancha (Decreto 82/2022).</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Dos saberes: uso de programas CAD en 3D para diseñar y fabricar piezas de un proyecto; y técnicas de fabricación digital, impresión 3D y corte.</li>
<li>Criterio que se trabaja: <b>2.2</b> (diseñar piezas que formen parte de una solución, fabricarlas con una impresora 3D e incorporarlas al sistema).</li>
<li>El modelador es sencillo a propósito. Para trabajar de verdad se usa un programa CAD; lo que aprendas aquí vale en cualquiera.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Modelar con formas sencillas (simulación 1).</li><li>Leer y reconocer vistas (simulación 2).</li><li>Preparar una impresión (simulación 3).</li><li>Diseñar una caja para corte láser (simulación 4).</li><li>Ajustes, fallos y elección de la técnica (simulación 5).</li><li>Cuestiones resueltas, banco de problemas y test.</li></ol>
<h4>Mapa del bloque B</h4><!--MAPA-->`,go:{tab:'modelar',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'cad',g:1,t:'De la idea a la pieza: programas CAD en 3D',html:()=>`${sb('01','uso de programas CAD en 3D para el diseño y la fabricación')}
<p><b>CAD</b> significa diseño asistido por ordenador. En un CAD 3D no se dibuja la pieza: se <b>construye</b> un modelo del que después salen los planos, el peso y el archivo para fabricarla.</p>
${kf(FIG.cadena(),'Cada paso lo hace un programa distinto.')}
${tbl(['Tipo de modelado','Cómo se trabaja','Va bien para'],[
['Con formas básicas','Se suman y restan cajas, cilindros…','Empezar, piezas sencillas'],['Paramétrico','Se dibuja un boceto con cotas y se le da volumen','Piezas técnicas que habrá que cambiar'],['De malla o escultura','Se estira y se empuja una superficie','Figuras y formas orgánicas'],['Con código','Se escribe un programa que crea la pieza','Familias de piezas parecidas']])}
<h4>Antes de abrir el programa</h4>
<ol><li><b>Mide</b> con un calibre lo que tiene que encajar.</li><li>Haz un <b>boceto</b> a mano con sus medidas.</li><li>Piensa <b>cómo se fabricará</b>: eso decide la forma.</li></ol>
${tip('Pon nombre a las medidas importantes (diámetro del eje, grosor de pared). En un programa paramétrico, cambiar una actualiza toda la pieza.')}`,go:{tab:'modelar',l:'Modelar en la Simulación 1',quiz:'modelar'}},
{id:'operaciones',g:1,t:'Formas básicas y operaciones',html:()=>`${sb('01','construir piezas a partir de formas sencillas')}
${kf(FIG.formas(),'Casi cualquier pieza técnica empieza con estas formas.')}
<p>Las formas se combinan con tres operaciones, las mismas que se usan con los conjuntos en matemáticas:</p>
${kf(FIG.opera(),'Una caja y un cilindro, combinados de tres maneras.')}
${tbl(['Operación','Qué queda','Para qué'],[['Sumar (unión)','Todo lo de las dos','Añadir un refuerzo'],['Restar (diferencia)','La primera, sin lo que ocupa la segunda','Hacer agujeros y vaciados'],['Intersecar','Solo lo que comparten','Redondear o recortar con un molde']])}
<p>El <b>orden importa</b>. Si primero haces el agujero y después sumas otra pieza encima, lo tapas.</p>
${tip('Para un agujero pasante, haz que la forma que resta sobresalga un poco por los dos lados. Si termina justo en la cara, puede quedar una piel finísima.')}
<p>El volumen se calcula igual: en la rueda de 40 mm de diámetro, 8 mm de grosor y agujero de 6 mm, π·(20² − 3²)·8 = 9827 mm³, es decir, 9,83 cm³.</p>`,go:{tab:'modelar',l:'Cumplir los encargos de la Simulación 1',quiz:'modelar'}},
{id:'vistas',g:1,t:'Vistas normalizadas',html:()=>`${sb('01','representar piezas para fabricarlas')}
<p>Un plano tiene que entenderse sin explicaciones. Por eso se dibujan <b>vistas</b>: lo que se ve mirando la pieza de frente, sin perspectiva.</p>
${kf(FIG.viEj(),'Soporte del sensor. A trazos, las aristas ocultas: los agujeros vistos de lado.')}
<ul><li><b>Alzado:</b> desde delante. Se elige la cara que más información da.</li><li><b>Planta:</b> desde arriba. En el sistema europeo se dibuja <b>debajo</b> del alzado.</li><li><b>Perfil izquierdo:</b> desde la izquierda. Se dibuja a la <b>derecha</b> del alzado.</li></ul>
<h4>Las vistas se corresponden</h4>
${tbl(['Comparten','Medida'],[['Alzado y planta','El ancho'],['Alzado y perfil','El alto'],['Planta y perfil','El fondo']])}
${tbl(['Línea','Significa'],[['Continua gruesa','Arista visible'],['De trazos','Arista oculta'],['Continua fina','Cotas'],['De trazo y punto','Eje de simetría']])}
${warn('Dos vistas no siempre bastan: piezas distintas pueden tener el mismo alzado y el mismo perfil. La planta deshace el empate.')}`,go:{tab:'vistas',l:'Jugar a «¿Qué pieza es?» en la Simulación 2',quiz:'vistas'}},
{id:'cotas',g:1,t:'Escalas y cotas',html:()=>`${sb('01','medidas de una pieza')}
<p>La <b>escala</b> compara el dibujo con la realidad: <b>dibujo : realidad</b>.</p>
${tbl(['Escala','Tipo','60 mm se dibujan con'],[['1:1','Natural','60 mm'],['1:2','Reducción','30 mm'],['2:1','Ampliación','120 mm']])}
${eq('medida en el dibujo = medida real · dibujo/realidad')}
<p>Las <b>cotas</b> indican las medidas. Reglas básicas:</p>
<ul><li>Se escribe la <b>medida real</b>, en milímetros y sin poner «mm».</li><li>Cada medida, <b>una sola vez</b>.</li><li>Nada que haya que calcular: si hace falta para fabricar, se acota.</li><li>Las cifras, encima de la línea de cota; la línea no cruza el dibujo.</li><li>⌀ para diámetros y R para radios.</li></ul>
${tip('Prueba de fuego: da el plano a alguien que no conozca la pieza. Si tiene que preguntar algo, falta una cota.')}`,go:{tab:'vistas',l:'Probar escalas en la Simulación 2',quiz:'vistas'}},
{id:'stl',g:1,t:'Mallas y archivos STL',html:()=>`${sb('01','del modelo al archivo de fabricación')}
<p>Para imprimir, el modelo se convierte en una <b>malla de triángulos</b>. Un archivo <b>STL</b> es solo eso: la lista de los triángulos, sin color, sin material y <b>sin unidades</b>.</p>
${kf(FIG.pzEj(),'Los cilindros se aproximan con caras planas: aquí, con 32.')}
<ul><li>Con <b>pocos</b> triángulos, las curvas se notan a tramos. Con demasiados, el archivo pesa mucho y la impresora no lo aprovecha.</li><li>La malla debe ser <b>cerrada</b>: sin agujeros ni caras sueltas, para que se sepa qué es dentro y qué es fuera.</li><li>El STL <b>no se puede editar</b> bien. Guarda siempre el archivo original del CAD.</li></ul>
${tbl(['Archivo','Guarda'],[['El del programa CAD','Todo el proceso: se puede cambiar'],['STEP','La forma exacta, para otros programas CAD'],['STL','Triángulos'],['3MF','Triángulos, unidades, colores y materiales'],['G-code','Órdenes para una máquina concreta'],['SVG o DXF','Líneas en 2D, para cortar']])}
${warn('Si la pieza aparece diminuta en el laminador, lo más probable es que esté en pulgadas: multiplica por 25,4.')}`,go:{tab:'modelar',l:'Descargar un STL en la Simulación 1',quiz:'modelar'}},
{id:'impresion',g:2,t:'Cómo funciona la impresión 3D',html:()=>`${sb('02','técnicas de fabricación digital: impresión 3D')}
<p>La más común en las aulas funde un <b>hilo de plástico</b> y lo deposita capa sobre capa (se llama FDM o FFF). Es fabricación <b>aditiva</b>: añade material. Cortar y fresar son técnicas <b>sustractivas</b>: lo quitan.</p>
<ol><li><b>Laminador</b> (slicer): corta el modelo en capas y calcula el recorrido.</li><li><b>G-code:</b> las órdenes, una a una: «ve a este punto, a esta velocidad, soltando este plástico».</li><li><b>Impresora:</b> calienta la boquilla y la cama, y las cumple.</li></ol>
${eq('capas = altura/grosor de capa &nbsp;·&nbsp; tiempo ≈ volumen depositado/(ancho · grosor · velocidad)')}
${tbl(['Grosor de capa','Aspecto','Tiempo'],[['0,1 mm','Muy fino','El doble que con 0,2'],['0,2 mm','Normal','—'],['0,3 mm','Se notan las capas','Un tercio menos']])}
${kf(FIG.capEj(),'Una capa de la rueda: paredes en naranja y relleno en azul.')}
${tip('¿Prisa? Antes de subir la velocidad, aumenta el grosor de capa: ahorra tiempo sin castigar tanto la calidad.')}`,go:{tab:'imprimir',l:'Laminar una pieza en la Simulación 3',quiz:'imprimir'}},
{id:'orientacion',g:2,t:'Orientación, voladizos y soportes',html:()=>`${sb('02','preparar una pieza para imprimirla')}
<p>La impresora no puede depositar plástico en el aire. Cada capa se apoya en la anterior y solo puede sobresalir un poco.</p>
<ul><li>Hasta unos <b>45°</b> de inclinación, se sostiene sola.</li><li>Más inclinada, se descuelga: hacen falta <b>soportes</b>, que gastan material y dejan marca.</li><li>Un <b>puente</b> corto entre dos apoyos puede salir bien.</li></ul>
${kf(FIG.orEj(),'La misma pieza: en rojo, la cara que quedaría en el aire.')}
<h4>Tres preguntas para elegir la posición</h4>
<ol><li>¿Qué cara plana y grande puede ir <b>sobre la cama</b>?</li><li>¿Cómo quedan <b>menos</b> zonas en el aire?</li><li>¿Hacia dónde va a recibir <b>fuerza</b>? Entre capa y capa la pieza es más débil.</li></ol>
${warn('Un gancho impreso de pie se parte por las capas al colgar peso. Tumbado, las líneas de plástico siguen su forma y aguanta mucho más.')}`,go:{tab:'imprimir',l:'Buscar la mejor posición en la Simulación 3',quiz:'imprimir'}},
{id:'relleno',g:2,t:'Paredes, relleno y materiales',html:()=>`${sb('02','impresión 3D: parámetros y materiales')}
<p>Las piezas casi nunca se imprimen macizas. Llevan <b>paredes</b> de varias vueltas y, dentro, una rejilla: el <b>relleno</b>.</p>
${tbl(['Relleno','Uso'],[['10 a 15 %','Figuras, maquetas'],['20 a 30 %','Soportes y carcasas'],['Más del 50 %','Piezas con mucho esfuerzo']])}
<p>Para que una pieza sea más fuerte suele dar mejor resultado añadir <b>paredes</b> que subir el relleno: el esfuerzo se concentra en la superficie.</p>
${tbl(['Material','Ventaja','Inconveniente','En el robot'],[
['PLA','El más fácil; de origen vegetal','Se ablanda a unos 60 °C','Soportes, carcasas'],['PETG','Más tenaz y aguanta más calor','Deja hilos','Piezas cerca del motor'],['TPU','Flexible','Hay que imprimir despacio','Neumáticos, juntas'],['ABS','Resistente al calor','Encoge y huele: necesita ventilación','Pocas veces en el aula']])}
${eq('masa = volumen · densidad &nbsp; (PLA: 1,24 g/cm³)')}
<p>El PLA es biodegradable solo en <b>compostaje industrial</b>. Tirado en el campo dura años: sus restos van a donde indique tu ayuntamiento, no al contenedor orgánico.</p>`,go:{tab:'imprimir',l:'Cambiar relleno y material en la Simulación 3',quiz:'imprimir'}},
{id:'corte',g:3,t:'Cortar: láser, fresadora y plóter',html:()=>`${sb('02','técnicas de fabricación digital: corte')}
${tbl(['Máquina','Cómo corta','Materiales','Límite'],[
['Cortadora láser','Un rayo quema o vaporiza','Contrachapado, cartón, metacrilato','Solo planchas finas'],['Fresadora CNC','Una herramienta que gira','Madera, plásticos, aluminio blando','Ruido, virutas; esquinas interiores redondeadas'],['Plóter de corte','Una cuchilla','Vinilo adhesivo, papel, tela','Solo láminas'],['Corte por agua','Un chorro a gran presión','Metal, piedra, vidrio','Uso industrial']])}
<p>Se trabaja con un dibujo <b>en 2D</b> (SVG o DXF). El color o la capa de cada línea indica qué hacer: cortar, marcar o grabar.</p>
<p>¿Láser o impresora? Para una pieza <b>plana</b>, el láser tarda segundos y la impresora, una hora. Para una forma con volumen, gana la impresora. Muchos robots combinan las dos: chasis cortado y soportes impresos.</p>
${warn('Con láser no se corta <b>PVC ni vinilo</b>: desprenden cloro, muy tóxico. Tampoco materiales sin identificar. Y nunca se deja la máquina sola: puede prender fuego.')}`,go:{tab:'cortar',l:'Diseñar una caja en la Simulación 4',quiz:'cortar'}},
{id:'pestanas',g:3,t:'Uniones con pestañas y ancho de corte',html:()=>`${sb('02','diseñar para corte')}
${kf(FIG.coEj(),'Seis caras que encajan como los dedos de dos manos.')}
<p>La profundidad de cada pestaña es igual al <b>grosor de la plancha</b>. Donde una cara tiene pestaña, la vecina tiene hueco.</p>
<h4>El rayo también ocupa</h4>
<p>El <b>ancho de corte</b> (en inglés, <i>kerf</i>) es el material que se pierde: entre 0,1 y 0,3 mm. Si el láser sigue la línea por el centro, se come la mitad a cada lado:</p>
<ul><li>la pestaña queda más <b>estrecha</b>;</li><li>el hueco queda más <b>ancho</b>.</li></ul>
${eq('juego sin compensar = 2 · ancho de corte')}
<p>Se compensa dibujando la pestaña un poco más ancha: medio ancho de corte por cada lado.</p>
${tip('Mide el ancho de corte de tu máquina: corta diez tiras de 10 mm, júntalas y mide el total. Si salen 98 mm, cada corte se come 0,2 mm.')}`,go:{tab:'cortar',l:'Compensar el corte en la Simulación 4',quiz:'cortar'}},
{id:'ajustes',g:3,t:'Holguras y ajustes',html:()=>`${sb('02','piezas que tienen que encajar')}
<p>Ninguna máquina es perfecta. Para que dos piezas encajen hay que dejar una <b>holgura</b>:</p>
${eq('holgura = diámetro del agujero − diámetro del eje')}
${kf(FIG.ajEj(),'Un agujero de 8,3 mm deja girar a un eje de 8 mm.')}
${tbl(['Se busca que…','Holgura orientativa'],[['Gire con libertad','0,2 a 0,5 mm'],['Entre a mano y no se mueva','0,05 a 0,25 mm'],['Entre a presión','de −0,1 a 0,05 mm']])}
<p>Los agujeros impresos salen <b>más pequeños</b> que en el dibujo: el plástico se contrae y las curvas se hacen con tramos rectos. Por eso se suma lo que encoge tu impresora.</p>
${tip('Imprime una <b>tarjeta de prueba</b> con agujeros de 8,0; 8,1; 8,2… Tarda diez minutos y sirve para todos tus diseños.')}
<p>Para unir piezas impresas hay otras opciones: tornillos con tuerca encajada, pestañas flexibles que hacen «clic» o insertos metálicos colocados con calor.</p>`,go:{tab:'encajar',l:'Ajustar un eje en la Simulación 5',quiz:'encajar'}},
{id:'fallos',g:3,t:'Fallos de impresión y cómo arreglarlos',html:()=>`${sb('02','impresión 3D: diagnóstico')}
${tbl(['Síntoma','Causa','Remedio'],[
['Se despega','Mala primera capa','Limpiar y nivelar la cama'],['Esquinas levantadas','Encoge al enfriarse','Cama caliente y borde alrededor'],['Hilos finos','Gotea al moverse','Más retracción, menos temperatura'],['Voladizo descolgado','Impreso en el aire','Girar la pieza o poner soportes'],['Huecos en las paredes','Sale poco plástico','Revisar boquilla e hilo'],['Se parte por las capas','Mala orientación','Tumbar la pieza'],['Techo con agujeros','Pocas capas arriba','Cuatro o cinco capas macizas']])}
<p>Vigila siempre la <b>primera capa</b>: si sale bien, la mayoría de las impresiones terminan bien. Si sale mal, para cuanto antes y ahorrarás plástico.</p>
${tip('Cambia un solo ajuste cada vez y apúntalo. Si cambias tres, no sabrás cuál funcionó.')}`,go:{tab:'encajar',l:'Diagnosticar fallos en la Simulación 5',quiz:'encajar'}},
{id:'seguridad',g:3,t:'Seguridad en el taller digital',html:()=>`${sb('02','uso seguro de las máquinas')}
${tbl(['Máquina','Riesgo','Qué se hace'],[
['Impresora 3D','Boquilla a más de 200 °C y cama caliente','No tocar hasta que se enfríe; pinzas para los restos'],['Impresora 3D','Vapores y partículas','Ventilar, sobre todo con ABS'],['Cortadora láser','Ojos y piel','Tapa cerrada siempre'],['Cortadora láser','Fuego y humo','Extracción encendida, extintor cerca y sin dejarla sola'],['Fresadora','Corte y proyecciones','Gafas, pelo recogido y pieza bien sujeta'],['Cúter y espátula','Cortes','Cortar hacia fuera del cuerpo']])}
<h4>Diseñar también es responsabilidad</h4>
<ul><li>Respeta la <b>licencia</b> de los modelos que descargas: no todos se pueden modificar o vender.</li><li>No fabriques piezas de las que dependa la seguridad de alguien (un casco, una pieza de freno) con una impresora de aula.</li><li>Antes de imprimir, pregúntate si hace falta: la pieza más sostenible es la que no se fabrica.</li></ul>`,go:{tab:'encajar',l:'Elegir la técnica en la Simulación 5',quiz:'encajar'}},
{id:'resueltos',g:4,t:'Cuestiones resueltas',html:()=>`
${det('1 · ¿Qué volumen tiene una caja de 40 × 30 × 20 mm con paredes y fondo de 2 mm, sin tapa?',`<div class="eqb">Fuera: 40·30·20 = 24 000 mm³ · Hueco: 36·26·18 = 16 848 mm³ → 7152 mm³ = <b>7,15 cm³</b></div>`)}
${det('2 · ¿Cuánto pesa maciza en PLA?',`<div class="eqb">7,152 · 1,24 = <b>8,87 g</b></div>`)}
${det('3 · Una pieza de 150 mm se dibuja a escala 1:2. ¿Cuánto mide en el papel? ¿Qué se escribe en la cota?',`<div class="eqb">150 · 1/2 = <b>75 mm</b> · En la cota: <b>150</b></div>`)}
${det('4 · Una pieza mide 24 mm de alto. ¿Cuántas capas tiene con 0,2 mm? ¿Y con 0,3?',`<div class="eqb">24/0,2 = <b>120</b> · 24/0,3 = <b>80</b></div><p>Un tercio menos de capas y, más o menos, un tercio menos de tiempo.</p>`)}
${det('5 · Si se duplican todas las medidas de una pieza, ¿cuánto material más hace falta?',`<div class="eqb">2³ = <b>8 veces</b> más volumen</div><p>La superficie solo crece 2² = 4 veces.</p>`)}
${det('6 · Un eje mide 5 mm, debe girar (0,3 mm de holgura) y los agujeros encogen 0,2 mm. ¿Qué diámetro se dibuja?',`<div class="eqb">5 + 0,3 + 0,2 = <b>5,5 mm</b></div>`)}
${det('7 · El láser tiene un ancho de corte de 0,15 mm. ¿Qué juego tiene una pestaña sin compensar?',`<div class="eqb">2 · 0,15 = <b>0,3 mm</b></div><p>La pestaña pierde 0,15 mm y el hueco gana otros 0,15.</p>`)}
${det('8 · Cortar 1800 mm a 12 mm/s, ¿cuánto tarda?',`<div class="eqb">1800/12 = 150 s = <b>2,5 min</b></div>`)}`},
{id:'banco',g:4,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:4,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Operaciones','sumar, restar e intersecar, en orden'],['Caja y cilindro','a · b · h; π · r² · h'],['Vistas','alzado, planta debajo y perfil izquierdo a la derecha'],['Escala','dibujo : realidad; en la cota, la medida real'],
['Al multiplicar el tamaño por f','superficie · f²; volumen · f³'],['STL','malla cerrada de triángulos, sin unidades'],['Masa','volumen · densidad'],['Capas','altura/grosor de capa'],['Tiempo de impresión','volumen/(0,4 · grosor · velocidad)'],
['Voladizos','hasta 45° sin soportes'],['Más resistencia','más paredes y buena orientación'],['Corte','juego sin compensar = 2 · ancho de corte'],['Pestaña','profundidad = grosor de la plancha'],['Holgura','agujero − eje'],['Agujero en el dibujo','eje + holgura + lo que encoge'],['Láser','nunca PVC ni vinilo']])}`}
];
return {GRP,SABERES,SEC};
};
