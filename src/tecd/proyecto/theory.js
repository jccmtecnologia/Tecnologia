/* ===== Recorrido teórico · Bloque A · Proyecto (integrador) ===== */
LAB.theory=function(h){
const {eq,tip,warn,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const N1='<span class="niv n1">Base · 1.º</span>',N3='<span class="niv n3">Ampliación · 3.º</span>';
const sb=(s,n,t)=>`<p class="muted"><b>Saber A.0${s}</b> · ${t} ${n===1?N1:N3}</p>`;
const GRP=['Punto de partida','Plantear el problema','Buscar información','Analizar productos','Diseñar y organizar','Probar y emprender','Práctica y consulta'];
const SABERES=[
 ['A.01 · Fases de un proyecto (1.º)','fases','problema','problema','p'],
 ['A.01 · Estrategias (1.º)','estrategias','problema','problema','p'],
 ['A.01 · Elegir el problema con datos (3.º)','prioridad','problema','problema','p'],
 ['A.02 · Fuentes fiables y pertinentes (1.º)','fuentesT','investigar','investigar','p'],
 ['A.02 · Buscar en internet (1.º)','buscar','investigar','investigar','p'],
 ['A.02 · Contrastar (3.º)','contrastar','investigar','investigar','p'],
 ['A.03 · Enfoques de análisis (1.º)','enfoques','analizar','analizar','p'],
 ['A.03 · Desmontar para entender (1.º)','desmontar','analizar','analizar','p'],
 ['A.03 · Sistemas por bloques (3.º)','bloques','analizar','analizar','p'],
 ['A.01 · Idear y elegir (1.º)','elegirT','idear','idear','p'],
 ['A.01 · Planificar el taller (1.º)','planT','idear','idear','p'],
 ['A.01 · Trabajo en cadena (3.º)','cadenaT','idear','idear','p'],
 ['A.09 · Actitudes (1.º)','actitudes','emprender','emprender','p'],
 ['A.09 · Prototipos por versiones (1.º)','versionesT','emprender','emprender','p'],
 ['A.09 · Emprender (3.º)','emprenderT','emprender','emprender','p']];
const SEC=[
{id:'inicio',g:0,t:'Ficha del laboratorio y ruta de estudio',html:()=>`
<p>Este laboratorio cierra el <b>bloque A, Proceso de resolución de problemas</b>, de Tecnología y Digitalización, materia de <b>1.º y 3.º de ESO</b> en Castilla-La Mancha (Decreto 82/2022, modificado por el Decreto 31/2024). Es <b>integrador</b>: usa lo aprendido en los demás.</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Saberes <b>A.01</b> (estrategias, técnicas y marcos de resolución de problemas y sus fases), <b>A.02</b> (búsqueda crítica de información), <b>A.03</b> (análisis de productos y sistemas tecnológicos) y <b>A.09</b> (emprendimiento, resiliencia, perseverancia y creatividad, con mirada interdisciplinar).</li>
<li>Criterios que más se trabajan: <b>1.1</b> (definir problemas buscando y contrastando información), <b>1.2</b> (examinar productos con el método científico y simuladores), <b>2.1</b> (idear soluciones eficaces, innovadoras y sostenibles) y <b>2.2</b> (seleccionar y organizar materiales, herramientas y tareas).</li>
<li>El currículo es el mismo para los dos cursos. El reparto entre ${N1} y ${N3} es una propuesta de este laboratorio.</li></ul></div>
<h4>Ruta de 1.º</h4>
<ol><li>Fases y estrategias (simulaciones 1A y 1B).</li><li>Fuentes y buscador (2A y 2B).</li><li>Análisis de la linterna (3A y 3B).</li><li>La casa y el plan de taller (4A y 4B).</li><li>Actitudes y paracaídas (5A y 5B).</li></ol>
<h4>Ruta de 3.º</h4>
<ol><li>Repasar lo anterior con la prueba general.</li><li>Elegir el problema con datos (1C) y contrastar (2C).</li><li>La linterna por bloques (3C).</li><li>Fabricar en cadena (4C).</li><li>El puesto del mercadillo (5C).</li></ol>
<p class="muted">Los circuitos, los mecanismos, los materiales, los planos, los programas y el impacto ambiental están en los otros siete laboratorios de la asignatura.</p>
<h4>Mapa del laboratorio</h4><!--MAPA-->`,go:{tab:'problema',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'fases',g:1,t:'Las fases de un proyecto',html:()=>`${sb(1,1,'un camino con vuelta atrás')}
<p>Un <b>proyecto</b> es un trabajo con principio y final para resolver un problema. Se divide en fases para no olvidar nada.</p>
${kf(FIG.fasesF(),'Las fases no son una línea recta: si una prueba falla, se vuelve atrás.')}
${tbl(['Fase','Pregunta','Qué queda hecho'],[['Definir','¿Qué falla y a quién le importa?','Una frase y una lista de condiciones'],['Investigar','¿Cómo lo resuelven otros?','Apuntes con sus fuentes'],['Idear','¿Qué podríamos hacer?','Bocetos y una idea elegida'],['Planificar','¿Quién, cuándo y con qué?','Materiales, presupuesto y calendario'],['Construir','¿Cómo se hace?','Un prototipo'],['Probar','¿Cumple las condiciones?','Medidas y mejoras'],['Difundir','¿Qué hemos aprendido?','Memoria, plano y presentación']])}
<h4>Una buena definición</h4>
<p>«La puerta va mal» no ayuda. «La puerta de la maqueta se atasca una de cada cuatro veces y tiene que abrirse siempre en menos de 4 segundos» dice <b>qué pasa, cuánto y qué se quiere conseguir</b>.</p>
<h4>Qué lleva la memoria</h4>
<ul><li>El problema y las condiciones.</li><li>Las fuentes consultadas.</li><li>Bocetos, planos y lista de materiales con precios.</li><li>El plan previsto y el real.</li><li>Pruebas, fallos y mejoras.</li></ul>
${tip('Hay otros marcos con nombres distintos, como el <b>pensamiento de diseño</b> o el <b>método científico</b>. Todos comparten la idea: entender, probar y corregir.')}`,go:{tab:'problema',l:'Reconocer las fases en la Simulación 1',quiz:'problema'}},
{id:'estrategias',g:1,t:'Estrategias para resolver problemas',html:()=>`${sb(1,1,'cuando no sabes por dónde empezar')}
${tbl(['Estrategia','Cuándo va bien','Ejemplo'],[['Dividir','El problema es grande','Casa: paredes, luz, puerta y tejado'],['Buscar algo parecido','Alguien lo resolvió ya','La puerta del autobús'],['Empezar por el final','Sabes adónde llegar','Contar sesiones desde la entrega'],['Hacer un modelo','Es caro o peligroso probar','Maqueta o simulador'],['Probar y corregir','Cuesta poco equivocarse','Ajustar una goma'],['Partir por la mitad','Hay un fallo en una lista ordenada','Una guirnalda de luces']])}
<h4>Partir por la mitad</h4>
<p>En una fila de luces con un solo contacto suelto, mide en el centro. Si hasta ahí está bien, el fallo está en la otra mitad. Repite.</p>
${kf(FIG.mitadF(),'Cada medida descarta la mitad: con 16 luces bastan 4 medidas.')}
${eq('2 · 2 · 2 · 2 = 16 → 4 medidas')}
<p><b>Ejemplo.</b> Con <b>16 luces</b>, una a una puedes necesitar <b>15 medidas</b>. Por la mitad, <b>4</b>. Con 32 luces, una a una serían 31; por la mitad, solo <b>5</b>.</p>
${kf(FIG.guirEj(),'El comprobador pitó en la 8: el fallo está entre la 9 y la 16. Lo siguiente es medir en la 12.')}
${warn('Esta estrategia necesita que la lista tenga orden y que haya un solo fallo.')}`,go:{tab:'problema',l:'Buscar la avería en la Simulación 1',quiz:'problema'}},
{id:'prioridad',g:1,t:'Qué problema va primero',html:()=>`${sb(1,3,'decidir con datos')}
<p>No se puede arreglar todo a la vez. Para elegir, <b>apunta</b> durante unos días cuántas veces pasa cada cosa y cuánto cuesta.</p>
${eq('tiempo perdido = veces · minutos cada vez')}
${kf(FIG.paretoEj(),'Un diagrama de Pareto: barras de mayor a menor. En verde, los dos problemas más grandes.')}
<p><b>Ejemplo.</b> La puerta del armario chirría 15 veces a la semana: 15 · 0,2 = <b>3 minutos</b>. La cola del taladro solo ocurre 4 veces: 4 · 11 = <b>44 minutos</b>.</p>
<p>Entre los seis problemas se pierden <b>126 minutos</b>. La cola y buscar herramientas suman 44 + 36 = 80: el 80/126 · 100 = <b>63,5 %</b>. Con dos arreglos se ataca casi dos tercios.</p>
<h4>El tiempo no lo es todo</h4>
<ul><li>Lo <b>peligroso</b> va siempre primero, aunque pase una vez.</li><li>Mira a <b>quién</b> afecta: quizá siempre es a la misma persona.</li><li>Compara lo que ganas con lo que cuesta arreglarlo.</li></ul>
${tip('Lo que más molesta se recuerda más. Por eso conviene contar en vez de fiarse de la memoria.')}`,go:{tab:'problema',l:'Elegir con datos en la Simulación 1',quiz:'problema'}},
{id:'fuentesT',g:2,t:'Fuentes: ¿es fiable?, ¿viene al caso?',html:()=>`${sb(2,1,'dos preguntas distintas')}
<p>Una fuente es <b>fiable</b> si puedes confiar en lo que dice. Es <b>pertinente</b> si responde a tu pregunta. Hacen falta las dos cosas.</p>
${kf(FIG.matrizF(),'Qué hacer con cada fuente.')}
<h4>Cinco comprobaciones de fiabilidad</h4>
<ol><li><b>Quién</b> lo firma y qué sabe del tema.</li><li><b>Cuándo</b> se publicó.</li><li><b>Cómo</b> lo sabe: ¿explica la medida o cita sus fuentes?</li><li><b>Para qué</b>: ¿informar o vender?</li><li>¿Lo dice <b>alguien más</b>, sin copiarlo?</li></ol>
<p><b>Ejemplo.</b> Para elegir el aislante de la maqueta, el trabajo de otra clase con su tabla de temperaturas <b>sirve</b>. La lluvia del mes es un dato fiable, pero <b>no viene al caso</b>.</p>
<h4>¿Y una inteligencia artificial?</h4>
<p>Puede darte ideas y palabras para buscar. También puede <b>inventar</b> datos con mucha seguridad. Comprueba en otra fuente lo que vayas a usar.</p>
${tip('Apunta la fuente en el momento: autor, título, dirección y fecha. Buscarla después cuesta el doble.')}`,go:{tab:'investigar',l:'Clasificar fuentes en la Simulación 2',quiz:'investigar'}},
{id:'buscar',g:2,t:'Buscar en internet con cabeza',html:()=>`${sb(2,1,'pocas palabras, bien elegidas')}
<p>Un buscador no entiende tu proyecto: busca <b>palabras</b>. Elegirlas bien es media investigación.</p>
<div class="eqb">precisión (%) = útiles que salen / resultados · 100</div>
${kf(FIG.buscaMal(),'Buscar solo «puerta»: salen 13 páginas y 5 sirven.')}
<p><b>Ejemplo.</b> Con «puerta» salen 13 resultados y 5 son útiles: 5/13 · 100 = <b>38,5 %</b>. Con «puerta automática», sin garajes ni ventas, salen 6 y 5 son útiles: 5/6 · 100 = <b>83,3 %</b>.</p>
${kf(FIG.buscaBien(),'Con dos palabras y dos filtros casi todo sirve, y no se escapa ninguna.')}
<h4>Trucos</h4>
${tbl(['Quieres…','Escribe…'],[['Una frase exacta','"puerta corredera"'],['Quitar un tema','puerta automática -garaje'],['Buscar en una sola web','puerta site:edu.es'],['Más resultados','Quita palabras o usa sinónimos'],['Menos ruido','Añade una palabra concreta']])}
<p class="muted">Estos signos funcionan en los buscadores más usados, pero pueden cambiar.</p>
${warn('Los primeros resultados pueden ser <b>anuncios</b>. Estar arriba no significa ser mejor.')}`,go:{tab:'investigar',l:'Probar el buscador en la Simulación 2',quiz:'investigar'}},
{id:'contrastar',g:2,t:'Contrastar: que no se copien',html:()=>`${sb(2,3,'cuántas fuentes de verdad')}
<p>Diez páginas con el mismo dato pueden ser <b>una sola fuente</b> copiada nueve veces. Lo que cuenta son los <b>orígenes</b> distintos.</p>
${kf(FIG.contraEj(),'Corriente de un led: cuatro fuentes marcadas y solo tres orígenes.')}
<h4>El valor central</h4>
<p>Ordena los datos y quédate con el del medio: es la <b>mediana</b>. Un disparate aislado apenas la mueve; a la media, sí.</p>
<div class="eqb">diferencia (%) = (mayor − menor) / mediana · 100</div>
<p><b>Ejemplo.</b> Tres orígenes dicen 18, 20 y 21 mA. La mediana es <b>20 mA</b> y la diferencia, (21 − 18)/20 · 100 = <b>15 %</b>: coinciden bastante. Si añades un comentario que dice 200 mA, la media sube a <b>64,8 mA</b>, un valor que no dice nadie. La mediana solo pasa a <b>20,5 mA</b>.</p>
<h4>Cuando no coinciden</h4>
<ul><li>¿Miden lo mismo, con las mismas unidades?</li><li>¿Alguno es muy antiguo?</li><li>¿Cuál explica <b>cómo</b> lo ha medido?</li><li>¿Puedes medirlo tú?</li></ul>
${tip('No se borra un dato porque no te guste. Se descarta con una razón, y la razón se escribe.')}`,go:{tab:'investigar',l:'Contrastar datos en la Simulación 2',quiz:'investigar'}},
{id:'enfoques',g:3,t:'Analizar un objeto: seis enfoques',html:()=>`${sb(3,1,'mirar lo mismo de seis maneras')}
<p>Un objeto cotidiano esconde muchas decisiones. Para descubrirlas se mira desde varios <b>enfoques</b>.</p>
${kf(FIG.enfoF(),'Las seis preguntas de un análisis completo.')}
${tbl(['Enfoque','Preguntas','En una silla de clase'],[['De la forma','¿Forma, medidas, color?','Asiento curvo, a 46 cm del suelo'],['Técnico','¿Piezas, materiales, uniones?','Tubo de acero y tablero, con remaches'],['De la función','¿Para qué? ¿Es cómoda, segura?','Sentarse seis horas; se apila'],['Económico','¿Cuánto cuesta y cuánto dura?','Unos 30 € y muchos cursos'],['Social','¿Quién la usa? ¿Cómo era antes?','Antes había bancos corridos'],['Ambiental','¿De dónde sale y dónde acaba?','El acero se recicla; el tablero, peor']])}
<h4>Para qué sirve analizar</h4>
<ul><li>Aprender soluciones que ya funcionan.</li><li>Encontrar defectos que tú puedes mejorar.</li><li>Comparar antes de comprar.</li></ul>
${tip('Pregunta siempre «¿por qué está hecho así?». Las estrías de una linterna no son un adorno: evitan que resbale.')}`,go:{tab:'analizar',l:'Practicar los enfoques en la Simulación 3',quiz:'analizar'}},
{id:'desmontar',g:3,t:'Desmontar para entender',html:()=>`${sb(3,1,'ingeniería inversa')}
<p>Desmontar un producto para averiguar cómo funciona se llama <b>ingeniería inversa</b>. Cada pieza está ahí por algo.</p>
${kf(FIG.linEj(),'Linterna despiezada. En rojo, la pieza que hay que cambiar.')}
${tbl(['Pieza','Para qué sirve'],[['Tapa trasera y muelle','Cierran el circuito y aprietan las pilas'],['Pilas','Dan la energía'],['Interruptor','Abre y cierra el circuito'],['Led con su placa','Convierte electricidad en luz'],['Reflector','Manda la luz hacia delante'],['Lente y aro','Protegen y sujetan']])}
<p><b>Ejemplo.</b> Para llegar al led hay que quitar el aro, la lente y el reflector, y antes la tapa y las pilas, para que no haya corriente. Con el led son <b>6 piezas</b>; el muelle y el interruptor no hace falta tocarlos.</p>
<h4>Método</h4>
<ol><li>Quita la <b>energía</b>: pilas fuera.</li><li>Haz una foto antes de cada paso.</li><li>Deja las piezas en fila, en el orden en que salen.</li><li>Dibuja y anota la función de cada una.</li><li>Monta en el <b>orden contrario</b>.</li></ol>
${warn('Solo objetos de pilas y con permiso. Nunca enchufados, ni cargadores, ni baterías, ni pantallas viejas: algunos guardan electricidad peligrosa aunque estén apagados.')}`,go:{tab:'analizar',l:'Desmontar en la Simulación 3',quiz:'analizar'}},
{id:'bloques',g:3,t:'Un producto visto por bloques',html:()=>`${sb(3,3,'analizar un sistema')}
<p>Un <b>sistema</b> es un conjunto de partes que trabajan juntas. Al dibujarlo por bloques se ve qué entra, qué sale y dónde se pierde.</p>
${kf(FIG.bloqF(),'La linterna de manivela.')}
${eq('energía (J) = potencia (W) · tiempo (s)')}
${eq('rendimiento total = r₁ · r₂ · r₃')}
<p><b>Ejemplo.</b> Una mano da 4 W durante 5 minutos: 4 · 300 = <b>1200 J</b>. Los bloques rinden el 80, el 50 y el 70 %: 0,8 · 0,5 · 0,7 = <b>0,28</b>, el 28 %. Al led llegan 1200 · 0,28 = <b>336 J</b>. Si gasta 0,5 W, luce 336/0,5 = 672 s, unos <b>11,2 minutos</b>.</p>
${kf(FIG.dinEj(),'La energía que queda tras cada bloque.')}
<h4>¿Qué bloque conviene mejorar?</h4>
<p>El más flojo. Subir 10 puntos el generador (del 50 al 60 %) lleva el total al <b>33,6 %</b>. Subir 10 puntos los engranajes (del 80 al 90 %), solo al <b>31,5 %</b>.</p>
${warn('Los rendimientos se <b>multiplican</b>, no se suman ni se promedian. Tres bloques del 90 % dan un 72,9 %.')}`,go:{tab:'analizar',l:'Mover los bloques en la Simulación 3',quiz:'analizar'}},
{id:'elegirT',g:4,t:'De muchas ideas a una solución',html:()=>`${sb(1,1,'idear y elegir con condiciones')}
<ol><li><b>Muchas ideas</b>, cada persona por su cuenta, sin criticar.</li><li>Se ponen en común y se <b>mezclan</b>.</li><li>Se comparan con la <b>lista de condiciones</b>.</li><li>Se dibuja la elegida con medidas.</li></ol>
<h4>Condiciones obligatorias y deseos</h4>
<p>«Cuesta 20 € o menos» es una <b>condición</b>: si falla, la idea no vale. «Que sea bonita» es un <b>deseo</b>: sirve para desempatar.</p>
${kf(FIG.casaEj(),'Una casa que cumple las seis condiciones.')}
<p><b>Ejemplo.</b> Contrachapado (9 €, 3 sesiones), sensor de luz (6 €, 2), bisagra de tela (1 €, 1) y tejado con imanes (4 €, 2). Coste: 9 + 6 + 1 + 4 = <b>20 €</b>. Trabajo: 3 + 2 + 1 + 2 = <b>8 sesiones</b>. Aguanta 12 kg, la luz es automática, la bisagra aprovecha tela usada y el tejado se abre.</p>
<h4>Un truco para no probarlo todo</h4>
<p>Hay 3 · 3 · 3 · 3 = <b>81 casas</b> posibles. Empieza por la condición que <b>menos</b> opciones deja: solo un tejado se abre, así que ese ya está decidido y quedan 27.</p>
${tip('Una solución sostenible también cuenta con el después: que se pueda reparar, desmontar y aprovechar.')}`,go:{tab:'idear',l:'Diseñar la casa en la Simulación 4',quiz:'idear'}},
{id:'planT',g:4,t:'El plan de taller',html:()=>`${sb(1,1,'quién, cuándo y con qué')}
<p>Un plan reparte las tareas en el tiempo. Para cada una hay que saber cuánto <b>dura</b>, qué va <b>antes</b> y qué <b>herramienta</b> usa.</p>
${kf(FIG.planEj(),'Siete tareas para dos parejas con una sola sierra. Termina en la sesión 7.')}
<h4>Tres choques que hay que evitar</h4>
<ul><li><b>De orden</b>: montar las paredes antes de cortarlas.</li><li><b>De herramienta</b>: dos tareas con la misma sierra a la vez.</li><li><b>De personas</b>: tres tareas para dos parejas.</li></ul>
<p><b>Ejemplo.</b> Cortar paredes (2 sesiones), montarlas (2), colocar luces (1), poner el tejado (1) y probar (1) van una detrás de otra: 2 + 2 + 1 + 1 + 1 = <b>7 sesiones</b>. Aunque hubiera más gente, no se puede terminar antes.</p>
<h4>Hoja de materiales</h4>
${tbl(['Material','Cantidad','Precio','Total'],[['Contrachapado','2 tableros','4,50 €','9,00 €'],['Imanes','8','0,40 €','3,20 €'],['Cola blanca','1 bote','1,80 €','1,80 €'],['Suma','','','14,00 €'],['Imprevistos (10 %)','','','1,40 €'],['Total','','','15,40 €']])}
${tip('Deja una sesión libre antes de la entrega. Casi siempre hace falta.')}`,go:{tab:'idear',l:'Colocar las tareas en la Simulación 4',quiz:'idear'}},
{id:'cadenaT',g:4,t:'Fabricar en cadena',html:()=>`${sb(1,3,'organizar un encargo grande')}
<p>Para hacer una casa basta un buen equipo. Para hacer treinta conviene <b>repartir las operaciones</b> en estaciones.</p>
${eq('ritmo de una estación = minutos por pieza / personas')}
${kf(FIG.cadEj(),'Ocho personas repartidas 2, 1, 3 y 2.')}
<p>La estación más lenta es el <b>cuello de botella</b>. Ninguna cadena va más rápido que ella.</p>
<p><b>Ejemplo.</b> Con una persona en cada estación, montar tarda 8 minutos y sale una casa cada <b>8 minutos</b>: 30 casas, <b>253 minutos</b>. Con ocho personas repartidas 2, 1, 3 y 2, los ritmos son 6/2 = 3, 3/1 = 3, 8/3 = 2,67 y 4/2 = 2. Sale una cada <b>3 minutos</b> y se acaba en <b>108</b>.</p>
<h4>Ventajas e inconvenientes</h4>
<ul><li>Cada persona coge práctica y basta con un juego de herramientas por estación.</li><li>El trabajo es repetitivo: conviene <b>rotar</b>.</li><li>Si una estación se para, se paran las siguientes.</li><li>Un error al cortar llega a todas las piezas: hay que <b>revisar</b> en cada paso.</li></ul>
${warn('Añadir gente donde no está el cuello de botella no acelera nada: solo aumenta la espera.')}`,go:{tab:'idear',l:'Equilibrar la cadena en la Simulación 4',quiz:'idear'}},
{id:'actitudes',g:5,t:'Creatividad, perseverancia y resiliencia',html:()=>`${sb(9,1,'cómo te lo tomas')}
${kf(FIG.actF(),'Actitudes que se entrenan, no con las que se nace.')}
${tbl(['Actitud','No es…','Sí es…'],[['Creatividad','Inventar de la nada','Unir cosas que ya existen de otra manera'],['Perseverancia','Repetir lo mismo muchas veces','Volver a intentarlo cambiando algo'],['Resiliencia','No ponerse triste','Reponerse y hacer un plan nuevo'],['Iniciativa','Hacerlo todo tú','Dar el primer paso y animar a otros']])}
<h4>Mirada interdisciplinar</h4>
<p>Un paracaídas necesita <b>física</b> (caída), <b>matemáticas</b> (superficie), <b>plástica</b> (diseño), <b>lengua</b> (explicarlo) y <b>tecnología</b> (construirlo). Los problemas reales no vienen separados por asignaturas.</p>
<h4>Cuando algo sale mal</h4>
<ol><li>Para un momento. Enfadarse es normal.</li><li>Escribe qué ha pasado, sin buscar culpables.</li><li>Cambia <b>una cosa</b> y vuelve a probar.</li><li>Si no avanzas, pide ayuda. También es una estrategia.</li></ol>
${tip('Saber parar también es inteligente: si tres mejoras seguidas no sirven, quizá hay que cambiar de idea.')}`,go:{tab:'emprender',l:'Reconocer actitudes en la Simulación 5',quiz:'emprender'}},
{id:'versionesT',g:5,t:'Prototipos: versión a versión',html:()=>`${sb(9,1,'mejorar con medidas')}
<p>Un <b>prototipo</b> es una primera versión para aprender. No tiene que ser bonito: tiene que <b>contestar una pregunta</b>.</p>
${kf(FIG.paraEj(),'Tela de 55 cm con 50 g de carga: baja a 2,28 m/s.')}
<p>El reto tiene <b>dos límites</b>. Si baja a más de 2,5 m/s, la carga se golpea. Si baja a menos de 2 m/s, el viento se lo lleva.</p>
<h4>De qué depende</h4>
<ul><li><b>Más superficie</b>: baja más despacio.</li><li><b>Más peso</b>: baja más deprisa.</li><li>El doble de diámetro tiene <b>cuatro veces</b> más superficie.</li></ul>
${eq('tiempo = altura / velocidad')}
${eq('desvío = velocidad del viento · tiempo')}
<p><b>Ejemplo.</b> Desde 6 m, a 2,5 m/s tarda 6/2,5 = <b>2,4 s</b>. A 2 m/s tarda 6/2 = <b>3 s</b>, y un viento de 1 m/s lo desvía 1 · 3 = <b>3 m</b>.</p>
<h4>Cuaderno de pruebas</h4>
${tbl(['Versión','Qué cambio','Qué mido','Qué decido'],[['1','—','Cae a 4 m/s','Más tela'],['2','Diámetro mayor','Cae a 1,6 m/s','Me he pasado'],['3','Diámetro intermedio','Cae a 2,3 m/s','Conseguido']])}
${warn('Pruébalo en un sitio despejado y con una persona adulta. No te asomes a ventanas ni barandillas.')}`,go:{tab:'emprender',l:'Lanzar en la Simulación 5',quiz:'emprender'}},
{id:'emprenderT',g:5,t:'Emprender: del invento al puesto',html:()=>`${sb(9,3,'que la idea se sostenga')}
<p><b>Emprender</b> es poner en marcha una idea y hacerse responsable de ella. Puede ser un negocio, una campaña o un servicio para el barrio.</p>
${eq('ganancia = unidades · (precio − coste) − gastos fijos')}
${kf(FIG.puestoEj(),'A 7 € comprarían 44 familias de cada 100.')}
<p><b>Ejemplo.</b> Cada casa cuesta 3 € y montar el puesto, 30 €. A 7 € se venden 44: 44 · (7 − 3) − 30 = <b>146 €</b>. A 4 € se venden 76, pero se gana menos: 76 · 1 − 30 = <b>46 €</b>. A 10 €, 15 · 7 − 30 = <b>75 €</b>.</p>
<h4>¿Cuántas hay que vender para no perder?</h4>
${eq('unidades mínimas = gastos fijos / (precio − coste)')}
<p>A 7 €: 30/4 = 7,5, así que hacen falta <b>8 casas</b>.</p>
<h4>No todo es ganar dinero</h4>
<ul><li>¿Resuelve algo a alguien?</li><li>¿El precio es justo para quien compra y para quien fabrica?</li><li>¿Qué pasa con lo que sobra?</li><li>¿A qué se dedica la ganancia?</li></ul>
${tip('Antes de fabricar mucho, vende poco y escucha. Una encuesta dice lo que la gente cree que haría.')}`,go:{tab:'emprender',l:'Montar el puesto en la Simulación 5',quiz:'emprender'}},
{id:'resueltos',g:6,t:'Cuestiones resueltas',html:()=>`
${det('1 · Una cañería tiene 64 tramos y uno está atascado. ¿Cuántas medidas bastan partiendo por la mitad? (1.º)',`<div class="eqb">2 · 2 · 2 · 2 · 2 · 2 = 64 → <b>6 medidas</b></div>`)}
${det('2 · Una página fiable habla de otro tema. ¿La usas? (1.º)',`<p><b>No</b>: es fiable, pero no es pertinente. No responde a tu pregunta.</p>`)}
${det('3 · Una búsqueda da 20 resultados y 8 sirven. ¿Cuál es su precisión? (1.º)',`<div class="eqb">8/20 · 100 = <b>40 %</b></div>`)}
${det('4 · «Pesa 120 g y es de plástico amarillo.» ¿Qué enfoques hay en la frase? (1.º)',`<p>El <b>de la forma</b> (color y medidas) y el <b>técnico</b> (material).</p>`)}
${det('5 · Cuatro fuentes dan 48, 50, 50 y 52 g, y las dos de 50 se copian. ¿Cuántos orígenes hay? ¿Cuál es la mediana? (3.º)',`<div class="eqb"><b>3 orígenes</b>: 48, 50 y 52 · mediana = <b>50 g</b></div>`)}
${det('6 · Dos bloques rinden el 60 % y el 90 %. ¿Cuál es el rendimiento total? (3.º)',`<div class="eqb">0,6 · 0,9 = 0,54 = <b>54 %</b></div>`)}
${det('7 · Una estación tarda 10 minutos por pieza. ¿Cuántas personas hacen falta para que salga una cada 2,5 minutos? (3.º)',`<div class="eqb">10/2,5 = <b>4 personas</b></div>`)}
${det('8 · Se venden 30 pulseras a 4 €. Cada una cuesta 1,50 € y el puesto, 20 €. ¿Cuánto se gana? (3.º)',`<div class="eqb">30 · (4 − 1,5) − 20 = <b>55 €</b></div>`)}`},
{id:'banco',g:6,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:6,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Fases','definir, investigar, idear, planificar, construir, probar y difundir'],
['Buena definición','qué pasa, cuánto y qué se quiere conseguir'],
['Partir por la mitad','n medidas para 2ⁿ elementos'],
['Tiempo perdido','veces · minutos cada vez'],
['Fuente útil','fiable y pertinente'],
['Precisión de una búsqueda','útiles que salen/resultados · 100'],
['Contrastar','orígenes distintos, mediana y diferencia'],
['Enfoques','forma, técnico, función, económico, social, ambiental'],
['Desmontar','sin energía, en orden y con fotos; se monta al revés'],
['Energía','J = W · s'],
['Rendimiento total','producto de los rendimientos'],
['Condición o deseo','obligatoria o para desempatar'],
['Choques de un plan','orden, herramienta y personas'],
['Ritmo de una estación','minutos por pieza/personas'],
['Cuello de botella','la estación más lenta'],
['Desvío del paracaídas','viento · altura/velocidad'],
['Ganancia','unidades · (precio − coste) − fijos'],
['Unidades mínimas','fijos/(precio − coste), hacia arriba']])}`}
];
return {GRP,SABERES,SEC};
};
