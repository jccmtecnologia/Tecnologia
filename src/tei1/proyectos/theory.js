/* ===== Recorrido teórico A · Proyectos de investigación y desarrollo ===== */
LAB.theory=function(h){
const {eq,tip,warn,ev,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const GRP=['Punto de partida','Gestionar el proyecto','El producto','Representar y comunicar','Práctica y consulta'];
const SABERES=[
 ['Gestión de proyectos y diagrama de Gantt','gestion','planificacion','planificacion','p'],
 ['Metodologías ágiles y trabajo en equipo','agil','planificacion','teoria','t'],
 ['Investigación e ideación: Design Thinking','ideacion','ideacion','ideacion','p'],
 ['Emprendimiento y viabilidad','emprendimiento','ideacion','ideacion','p'],
 ['Ciclo de vida del producto y mejora continua','ciclo','producto','producto','p'],
 ['Diseño, comercialización y logística','logistica','producto','producto','p'],
 ['Metrología y normalización','normalizacion','normalizacion','normalizacion','p'],
 ['Expresión gráfica y aplicaciones CAD-CAE-CAM','grafica','digital','digital','p'],
 ['Documentación y presentación con herramientas digitales','comunicacion','digital','teoria','t']];
const SEC=[
{id:'inicio',g:0,t:'Ficha de la materia y ruta de estudio',html:()=>`
<p>Este recorrido cubre el bloque A (<b>Proyectos de investigación y desarrollo</b>) de <b>Tecnología e Ingeniería I</b> en Castilla-La Mancha y las herramientas digitales de la competencia específica 3. Se relaciona con estos criterios de evaluación:</p>
<ul><li><b>1.1</b>: investigar y diseñar proyectos que muestren de forma gráfica la creación y mejora de un producto, seleccionando, referenciando e interpretando información relacionada.</li>
<li><b>1.2</b>: participar en el desarrollo, gestión y coordinación de proyectos de creación y mejora continua de productos viables y socialmente responsables, identificando mejoras y creando prototipos mediante un proceso iterativo, con actitud crítica, creativa y emprendedora.</li>
<li><b>1.3</b>: colaborar en tareas tecnológicas, escuchando el razonamiento de los demás, aportando al equipo a través del rol asignado y fomentando el bienestar grupal y las relaciones saludables e inclusivas.</li>
<li><b>1.4</b>: elaborar documentación técnica con precisión y rigor, generando diagramas funcionales y utilizando medios manuales y aplicaciones digitales.</li>
<li><b>1.5</b>: comunicar de manera eficaz y organizada las ideas y soluciones tecnológicas, empleando el soporte, la terminología y el rigor apropiados.</li>
<li><b>3.1</b>: resolver tareas propuestas y funciones asignadas, mediante el uso y configuración de diferentes herramientas digitales de manera óptima y autónoma.</li>
<li><b>3.2</b>: realizar la presentación de proyectos empleando herramientas digitales adecuadas.</li></ul>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Es un laboratorio de <b>1.º de Bachillerato</b>: no hay prueba de acceso asociada, por lo que no incluye simulacro.</li>
<li>El <b>ciclo de vida ambiental</b> (huella de carbono por fases), el <b>control estadístico</b> de una serie y la lectura del <b>pie de rey</b> se trabajan en el laboratorio de Materiales y fabricación (bloque B). Aquí se estudian el ciclo de vida <b>comercial</b>, los <b>ajustes</b> y la <b>normalización</b> del dibujo.</li>
<li>Kanban, Scrum con gráfico de quemado, PERT y presupuestos de proyecto se amplían en el laboratorio de Proyectos de Tecnología e Ingeniería II.</li>
<li>Los criterios 1.3 y 1.5 (colaborar, comunicar) se evalúan sobre todo en el trabajo real del aula; el laboratorio da las técnicas y las herramientas para hacerlo bien.</li>
<li>Los <b>costes</b>, los <b>precios</b>, las <b>demandas</b> y las <b>velocidades</b> de los ejemplos son orientativos. El laboratorio divide los saberes en unidades didácticas como propuesta de trabajo, no como división oficial.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Gestión del proyecto: fases, Gantt y camino crítico; metodologías ágiles y equipo (simulación 1).</li><li>Investigación, ideación con Design Thinking y viabilidad (simulación 2).</li><li>El producto en el mercado: ciclo de vida, mejora continua y logística (simulación 3).</li><li>Metrología y normalización: ajustes, formatos y escalas (simulación 4).</li><li>Expresión gráfica, CAD y herramientas digitales para documentar y presentar (simulación 5).</li><li>Cuestiones resueltas, banco de problemas y test.</li></ol>
<h4>Mapa de saberes</h4><!--MAPA-->`,go:{tab:'planificacion',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'gestion',g:1,t:'Gestión de proyectos y diagrama de Gantt',html:()=>`
<p>Un <b>proyecto</b> es un esfuerzo temporal para crear un producto, un servicio o un resultado único. Se gestiona equilibrando tres restricciones: <b>alcance</b> (qué se hace), <b>plazo</b> y <b>coste</b>; si una cambia, las otras se resienten. La calidad queda en el centro.</p>
${tbl(['Fase','Qué se hace','Documento típico'],[
['1 · Identificación y análisis','Detectar la necesidad, investigar soluciones existentes, fijar requisitos','Informe de investigación, lista de requisitos'],
['2 · Diseño','Ideas, bocetos, elección de la solución, croquis y planos','Bocetos, planos, diagramas funcionales'],
['3 · Planificación','Tareas, duraciones, recursos, calendario y presupuesto','Diagrama de Gantt, presupuesto'],
['4 · Construcción','Fabricación del prototipo con seguridad','Hoja de procesos'],
['5 · Evaluación','Pruebas, comparación con los requisitos, mejoras','Informe de pruebas'],
['6 · Difusión','Memoria y presentación del proyecto','Memoria técnica, presentación']])}
<h4>El diagrama de Gantt</h4>
<p>Representa cada tarea como una barra sobre un eje de tiempo. Para dibujarlo hay que conocer la <b>duración</b> de cada tarea y sus <b>precedencias</b> (qué tareas deben terminar antes).</p>
${kf(FIG.ganttEj(),'Proyecto de la Simulación 1 con sus duraciones de ejemplo: el camino crítico es A → B → D → F → G → H (21 días).')}
<h4>Camino crítico y holguras</h4>
${eq('ES = máx(EF de las precedentes) &nbsp;·&nbsp; EF = ES + d &nbsp;·&nbsp; LF = mín(LS de las siguientes) &nbsp;·&nbsp; LS = LF − d &nbsp;·&nbsp; holgura = LS − ES')}
<ul><li><b>ES</b> y <b>EF</b>: comienzo y fin más tempranos (pasada hacia delante).</li><li><b>LS</b> y <b>LF</b>: comienzo y fin más tardíos sin retrasar el proyecto (pasada hacia atrás, desde la duración total).</li>
<li>Las tareas con <b>holgura 0</b> forman el <b>camino crítico</b>, la cadena más larga: su suma es la duración del proyecto.</li></ul>
${warn('Retrasar una tarea crítica retrasa todo el proyecto. Una tarea con holgura puede retrasarse hasta su holgura sin efecto, pero si la agota pasa a ser crítica.')}
${tip('Para acortar un proyecto solo sirve acortar tareas <b>críticas</b>: más personas, trabajo en paralelo o menos alcance. Acortar una tarea con holgura no adelanta el final.')}`,go:{tab:'planificacion',l:'Planificar en la Simulación 1',quiz:'planificacion'},k:'A.01'},
{id:'agil',g:1,t:'Metodologías ágiles y trabajo en equipo',html:()=>`
<p>En los proyectos con requisitos que cambian (software, productos nuevos) se usan <b>metodologías ágiles</b>: en lugar de planificarlo todo al principio, el trabajo se entrega en <b>iteraciones</b> cortas y se ajusta con lo que se aprende. El Manifiesto Ágil (2001) valora más:</p>
<ul><li>las personas y su interacción que los procesos y las herramientas;</li><li>el producto que funciona que la documentación exhaustiva;</li><li>la colaboración con el cliente que la negociación del contrato;</li><li>la respuesta al cambio que seguir un plan.</li></ul>
${tbl(['Elemento (Scrum)','Qué es'],[
['Pila del producto','Lista priorizada de historias de usuario («como…, quiero…, para…»)'],
['Sprint','Iteración de 1 a 4 semanas que termina con un incremento que funciona'],
['Puntos de historia','Estimación relativa del esfuerzo de cada historia'],
['Velocidad','Puntos terminados por sprint: la media de los últimos sprints sirve para prever'],
['Reuniones','Planificación del sprint, reunión diaria breve, revisión con el cliente y retrospectiva']])}
${eq('velocidad = media de los puntos terminados &nbsp;·&nbsp; sprints que faltan = ⌈puntos pendientes / velocidad⌉')}
${kf(FIG.agilEj(),'Velocidad de 20 puntos y 100 puntos pendientes: faltan 5 sprints.')}
<h4>Técnicas de trabajo en equipo</h4>
<ul><li><b>Roles</b> rotatorios y claros (coordinación, secretaría, responsable de materiales, de seguridad, de comunicación) y normas pactadas.</li>
<li><b>Lluvia de ideas</b>: primero cantidad y sin juzgar; después se agrupan y se valoran.</li>
<li><b>Escucha activa</b> y turnos de palabra; las decisiones se razonan con criterios (matriz de decisión) y quedan escritas en el acta.</li>
<li><b>Retrospectiva</b>: qué funcionó, qué no y qué cambiaremos. Se habla de los procesos, no de las personas.</li>
<li>Un equipo <b>inclusivo</b> reparte las tareas según capacidades e intereses y cuida el bienestar de todos (criterio 1.3).</li></ul>
${tip('Kanban, el gráfico de quemado y PERT se amplían en el laboratorio de Proyectos de Tecnología e Ingeniería II.')}`,go:{tab:'planificacion',l:'Prever sprints en la Simulación 1',quiz:'teoria'},k:'A.01'},
{id:'ideacion',g:1,t:'Investigación e ideación: Design Thinking',html:()=>`
<p>El <b>Design Thinking</b> es un método de innovación centrado en las personas. Alterna fases de abrir (muchas ideas) y de cerrar (elegir) y se repite tantas veces como haga falta.</p>
${kf(FIG.dt(),'Las cinco fases del Design Thinking.')}
<ul><li><b>Empatizar</b>: observar y entrevistar a los usuarios; mapa de empatía (qué dicen, hacen, piensan y sienten).</li>
<li><b>Definir</b>: convertir lo aprendido en un reto concreto: «¿Cómo podríamos…?».</li>
<li><b>Idear</b>: lluvia de ideas, SCAMPER (sustituir, combinar, adaptar, modificar, otros usos, eliminar, reordenar), analogías.</li>
<li><b>Prototipar</b>: modelos rápidos y baratos (cartón, impresión 3D, maqueta digital) para probar una idea.</li>
<li><b>Evaluar</b>: probar con usuarios, medir y volver atrás con lo aprendido.</li></ul>
<h4>Elegir con criterios: matriz de decisión ponderada</h4>
${eq('nota de una idea = Σ (peso del criterio · puntuación) / Σ pesos')}
<p>Los pesos reflejan lo que más importa en ese proyecto (cumplir la necesidad, coste, facilidad de fabricación, sostenibilidad…). Si dos ideas quedan casi empatadas, conviene prototipar las dos.</p>
<h4>Investigar y referenciar la información (criterio 1.1)</h4>
<ul><li>Buscar en fuentes <b>fiables</b>: normas, fabricantes, organismos públicos, revistas técnicas; contrastar al menos dos.</li>
<li>Analizar productos existentes (<b>análisis de objetos</b>) y patentes para no reinventar ni copiar.</li>
<li>Citar cada fuente: autor, título, año, editorial o web y fecha de consulta. Respetar las <b>licencias</b> (derechos de autor, Creative Commons).</li></ul>`,go:{tab:'ideacion',l:'Comparar ideas en la Simulación 2',quiz:'ideacion'},k:'A.01'},
{id:'emprendimiento',g:2,t:'Emprendimiento y viabilidad',html:()=>`
<p>Un producto es <b>viable</b> si se puede fabricar (técnicamente), se puede vender con beneficio (económicamente) y es aceptable para la sociedad y el medio ambiente. Emprender exige <b>iniciativa</b>, <b>creatividad</b>, <b>resiliencia</b> ante los fallos y <b>perseverancia</b>.</p>
<h4>Costes fijos, variables y punto muerto</h4>
${tbl(['Tipo','Depende de las unidades','Ejemplos'],[['Costes fijos (CF)','No','Moldes, licencias, alquiler, seguros, sueldos fijos'],['Costes variables (cv por unidad)','Sí, crecen con la producción','Materiales, componentes, embalaje, transporte por unidad']])}
${eq('Costes totales = CF + cv·Q &nbsp;·&nbsp; Ingresos = p·Q &nbsp;·&nbsp; Beneficio = Q·(p − cv) − CF')}
${eq('Punto muerto: Q* = CF / (p − cv) &nbsp;·&nbsp; margen de seguridad = (Q − Q*)/Q &nbsp;·&nbsp; precio mínimo con Q unidades = cv + CF/Q')}
${kf(FIG.pmEj(),'CF = 6000 €, cv = 12 € y p = 30 €: el punto muerto está en 333,33 unidades (hay que vender 334).')}
${warn('Si el precio no supera el coste variable (p ≤ cv), cada unidad vendida aumenta las pérdidas: no existe punto muerto.')}
<h4>Modelo de negocio</h4>
<p>Antes de lanzar un producto se describen su <b>propuesta de valor</b>, sus <b>clientes</b>, los <b>canales</b> de venta, los <b>recursos</b> y <b>socios</b> clave, la estructura de <b>costes</b> y las fuentes de <b>ingresos</b> (lienzo de modelo de negocio). Un producto <b>socialmente responsable</b> además respeta los derechos de las personas, es accesible y reduce su impacto ambiental.</p>`,go:{tab:'ideacion',l:'Calcular el punto muerto en la Simulación 2',quiz:'ideacion'},k:'A.04'},
{id:'ciclo',g:2,t:'Ciclo de vida del producto y mejora continua',html:()=>`
<p>El <b>ciclo de vida comercial</b> describe cómo evolucionan las ventas de un producto desde su lanzamiento hasta su retirada.</p>
${kf(FIG.cicloEj(),'Mercado de 50 000 unidades con k = 0,9 y punto de inflexión en el año 5.')}
${tbl(['Fase','Ventas','Estrategia habitual'],[
['Introducción','Pocas; costes altos de lanzamiento','Dar a conocer el producto y corregir fallos'],
['Crecimiento','Aumentan deprisa; llegan competidores','Asegurar la producción y la distribución'],
['Madurez','Máximas y estables','Abaratar costes, mejorar detalles, buscar nuevos usos'],
['Declive','Bajan','Renovar, relanzar una versión nueva o retirar']])}
${eq('Modelo logístico: N(t) = M / (1 + e<sup>−k·(t − t₀)</sup>) &nbsp;·&nbsp; ventas del año i = N(i) − N(i − 1)')}
<p>M es el tamaño del mercado, k la rapidez de adopción y t₀ el año en que se ha vendido la mitad del mercado (máximo de ventas anuales). En el laboratorio la fase se decide por la fracción vendida: menos del 10 %, introducción; hasta el 50 %, crecimiento; hasta el 90 %, madurez, y después, declive.</p>
<h4>Mejora continua</h4>
${kf(FIG.pdca(),'Ciclo PDCA (de Deming): planificar, hacer, verificar y actuar.')}
<p>La <b>mejora continua</b> (kaizen) busca pequeños avances constantes. Herramientas: ciclo PDCA, diagrama de causa-efecto (Ishikawa), los cinco porqués y el análisis de las quejas de los usuarios. Cada iteración de un prototipo es una vuelta del ciclo.</p>
${tip('El ciclo de vida <b>ambiental</b> (de la materia prima al fin de vida, con la huella de carbono de cada fase) se calcula en el laboratorio de Materiales y fabricación.')}`,go:{tab:'producto',l:'Seguir un producto en la Simulación 3',quiz:'producto'},k:'A.02'},
{id:'logistica',g:2,t:'Diseño, comercialización y logística',html:()=>`
<p>Planificar un producto incluye su <b>diseño</b> (requisitos, ergonomía, estética, materiales, normas) y su <b>comercialización</b>: estudio de mercado, precio, marca y embalaje, promoción y canales de venta.</p>
<h4>Logística, transporte y distribución</h4>
<p>La <b>logística</b> gestiona el flujo de materiales desde los proveedores hasta el cliente: compras, <b>almacén</b>, transporte y distribución. Un almacén cuesta (espacio, seguros, capital inmovilizado, obsolescencia) y pedir también cuesta (gestión, transporte, recepción).</p>
${eq('Lote económico (fórmula de Wilson): Q* = √(2·D·S / H)')}
${eq('Coste anual = (D/Q)·S + (Q/2 + SS)·H &nbsp;·&nbsp; punto de pedido = D/365 · plazo + SS')}
${kf(FIG.loteEj(),'D = 12 000 unidades, S = 60 € y H = 2,4 €: el coste total es mínimo con Q* = 774,6 unidades.')}
<ul><li><b>D</b>: demanda anual; <b>S</b>: coste de cada pedido; <b>H</b>: coste de almacenar una unidad un año.</li>
<li>Con Q* el coste de pedir es igual al de almacenar el stock que rota (Q/2·H).</li>
<li>El <b>stock de seguridad</b> (SS) protege frente a retrasos y picos de demanda.</li>
<li><b>Justo a tiempo</b> (just in time): pedir poco y muy a menudo para casi no tener almacén; exige proveedores fiables y cercanos.</li></ul>
${tbl(['Transporte','Ventajas','Inconvenientes'],[['Carretera','Puerta a puerta, flexible','Más emisiones por t·km'],['Ferrocarril','Grandes cargas, menos emisiones','Necesita terminales'],['Marítimo','Muy barato por t·km','Lento'],['Aéreo','Muy rápido','Caro y muy emisor']])}`,go:{tab:'producto',l:'Calcular el lote económico en la Simulación 3',quiz:'producto'},k:'A.02'},
{id:'normalizacion',g:3,t:'Metrología y normalización',html:()=>`
<p>La <b>normalización</b> establece reglas comunes para que las piezas sean intercambiables y los planos se entiendan en cualquier lugar. Organismos: <b>UNE</b> (España, publicadas por la Asociación Española de Normalización), <b>EN</b> (Europa) e <b>ISO</b> (mundo). La <b>metrología</b> es la ciencia de la medida: unidades del SI, instrumentos, calibración y trazabilidad.</p>
<h4>Tolerancias y ajustes</h4>
<p>En el plano se indica la medida <b>nominal</b> N y las <b>desviaciones</b> permitidas. En el agujero se escriben en mayúsculas (ES, EI) y en el eje en minúsculas (es, ei).</p>
${eq('D<sub>máx</sub> = N + ES &nbsp;·&nbsp; D<sub>mín</sub> = N + EI &nbsp;·&nbsp; d<sub>máx</sub> = N + es &nbsp;·&nbsp; d<sub>mín</sub> = N + ei &nbsp;·&nbsp; IT = desviación superior − inferior')}
${eq('Juego máximo = ES − ei &nbsp;·&nbsp; juego mínimo = EI − es (un juego negativo es un apriete)')}
${kf(FIG.ajEj(),'Ajuste H7/g6 de 25 mm: siempre hay juego, entre 7 y 41 µm.')}
${tbl(['Ajuste (Ø 18–30 mm)','Desviaciones (µm)','Tipo','Uso'],[['H7/g6','agujero +21/0 · eje −7/−20','Con juego','Piezas que giran o deslizan con precisión'],['H7/h6','+21/0 · 0/−13','Con juego (mínimo 0)','Piezas que deslizan y se centran'],['H7/k6','+21/0 · +15/+2','Indeterminado','Piezas fijas que se desmontan'],['H7/p6','+21/0 · +35/+22','Con apriete','Montaje a presión (rodamientos, casquillos)']])}
${tip('Sistema de <b>agujero único</b>: todos los agujeros se hacen H (EI = 0) y se cambia el eje. Es el más usado porque los agujeros se hacen con herramientas de medida fija (brocas, escariadores).')}
<h4>Formatos y escalas</h4>
${kf(FIG.formatos(),'Serie A de formatos (UNE-EN ISO 5457).')}
${eq('Escala = medida en el dibujo / medida real')}
<p>Escalas normalizadas (UNE-EN ISO 5455): de <b>ampliación</b> 2:1, 5:1, 10:1…; <b>natural</b> 1:1; de <b>reducción</b> 1:2, 1:5, 1:10, 1:20, 1:50, 1:100… Se elige la mayor que permita que la pieza quepa con claridad. Las cotas indican siempre la medida <b>real</b>.</p>
${tip('La lectura del pie de rey y el control estadístico de una serie (Cp, Cpk) están en el laboratorio de Materiales y fabricación.')}`,go:{tab:'normalizacion',l:'Ajustar un eje en la Simulación 4',quiz:'normalizacion'},k:'A.02'},
{id:'grafica',g:3,t:'Expresión gráfica y aplicaciones CAD-CAE-CAM',html:()=>`
<p>La expresión gráfica es el lenguaje del proyecto. Del boceto al plano, cada documento tiene su función:</p>
${tbl(['Documento','Cómo es','Para qué'],[['Boceto','A mano alzada, rápido, sin medidas','Generar y comunicar ideas'],['Croquis','A mano alzada, proporcionado y acotado','Tomar datos de una pieza o preparar el plano'],['Plano','Con instrumentos o CAD, a escala y normalizado','Fabricar la pieza sin dudas'],['Esquema','Símbolos normalizados unidos por líneas','Circuitos eléctricos, neumáticos, electrónicos'],['Diagrama funcional','Bloques con las funciones y flujos de energía, materia o información','Entender cómo funciona el sistema']])}
${kf(FIG.bloques(),'Diagrama funcional (de bloques) de un cargador solar.')}
<p>Las <b>vistas</b> de una pieza (alzado, planta y perfil, en el sistema europeo) y la <b>perspectiva</b> isométrica o caballera la describen por completo; la <b>acotación</b> indica sus medidas según la norma.</p>
<h4>CAD, CAE y CAM</h4>
<ul><li><b>CAD</b> (diseño asistido): dibujo 2D y modelado 3D paramétrico. Las piezas se dibujan con coordenadas y se extruyen o revolucionan.</li>
<li><b>CAE</b> (ingeniería asistida): simulación de esfuerzos, movimientos, temperaturas o flujos antes de fabricar.</li>
<li><b>CAM</b> (fabricación asistida): genera las trayectorias para una máquina CNC o el archivo para una impresora 3D o una cortadora láser.</li></ul>
<h4>Coordenadas en CAD</h4>
${tbl(['Tipo','Escritura','Significado'],[['Absolutas','x,y','Respecto al origen (0,0)'],['Relativas','@dx,dy','Desplazamiento desde el punto anterior'],['Polares relativas','@r&lt;α','Longitud r y ángulo α desde el eje X, en sentido antihorario']])}
${eq('Δx = r·cos α &nbsp;·&nbsp; Δy = r·sen α &nbsp;·&nbsp; longitud = √(Δx² + Δy²) &nbsp;·&nbsp; área (polígono) = ½·|Σ (xᵢ·yᵢ₊₁ − xᵢ₊₁·yᵢ)|')}
${tip('Los programas de CAD usan el punto como separador decimal y la coma para separar x e y: «@12.5,30».')}`,go:{tab:'digital',l:'Dibujar con coordenadas en la Simulación 5',quiz:'digital'},k:'A.03'},
{id:'comunicacion',g:3,t:'Documentación y presentación con herramientas digitales',html:()=>`
<p>La <b>memoria técnica</b> recoge el proyecto para que otros lo entiendan, lo evalúen o lo fabriquen: índice, necesidad y requisitos, investigación con referencias, ideas y solución elegida (con su matriz de decisión), planos y esquemas, lista de materiales y presupuesto, planificación, proceso de construcción, pruebas y mejoras, conclusiones y fuentes.</p>
<h4>Herramientas digitales (criterio 3.1)</h4>
${tbl(['Tarea','Herramientas'],[['Escribir la memoria','Procesador de textos con estilos, índice automático y referencias'],['Cálculos y presupuestos','Hoja de cálculo con fórmulas y gráficos'],['Planificación','Gestor de tareas, diagrama de Gantt, tablero Kanban'],['Diseño','CAD 2D y 3D, simuladores de circuitos, software de impresión 3D'],['Trabajo en equipo','Documentos compartidos en la nube, control de versiones, videollamada'],['Presentación','Diapositivas, vídeo, póster, página web']])}
<p>Configurar bien la herramienta forma parte de la tarea: plantillas y estilos, unidades, copias de seguridad, permisos de los archivos compartidos y formatos abiertos (PDF, ODF, PNG, SVG, STL) para que todos puedan abrirlos.</p>
<h4>Imagen digital</h4>
${eq('píxeles = cm / 2,54 · ppp &nbsp;·&nbsp; tamaño = ancho · alto · bits / 8 bytes &nbsp;·&nbsp; colores = 2<sup>bits</sup>')}
<ul><li>Las imágenes de <b>mapa de bits</b> (JPEG, PNG) pierden calidad al ampliarlas; las <b>vectoriales</b> (SVG, PDF de CAD) se escalan sin perderla.</li>
<li>JPEG comprime <b>con pérdida</b> (fotos); PNG, <b>sin pérdida</b> (capturas, planos, texto).</li>
<li>300 ppp para imprimir con calidad; 72–96 ppp bastan para pantalla.</li></ul>
<h4>Presentar el proyecto (criterios 1.5 y 3.2)</h4>
<ul><li>Pensar en el público y en el tiempo: una idea por diapositiva, poco texto, imágenes y gráficos legibles.</li>
<li>Terminología técnica correcta y unidades del SI; citar las fuentes de las imágenes.</li>
<li>Mostrar el prototipo funcionando o un vídeo; ensayar y repartir los turnos del equipo.</li>
<li>Accesibilidad: contraste suficiente, letra grande, subtítulos en los vídeos.</li></ul>
${warn('Antes de enviar o subir un archivo, comprueba su tamaño: muchas plataformas limitan los adjuntos y una imagen a 300 ppp sin comprimir puede ocupar decenas de MB.')}`,go:{tab:'digital',l:'Preparar una imagen en la Simulación 5',quiz:'teoria'},k:'A.03'},
{id:'resueltos',g:4,t:'Cuestiones resueltas',html:()=>`
${det('1 · Un proyecto tiene cuatro tareas: A (3 días), B (4 días, tras A), C (2 días, tras A) y D (3 días, tras B y C). ¿Cuánto dura y cuál es la holgura de C?',`<div class="eqb">A: 0–3 · B: 3–7 · C: 3–5 · D: 7–10 → duración = <b>10 días</b> · camino crítico A → B → D · C puede acabar el día 7: holgura = 7 − 5 = <b>2 días</b></div>`)}
${det('2 · Un equipo terminó 18, 24 y 21 puntos en sus tres últimos sprints de 2 semanas. Quedan 150 puntos. ¿Cuántos sprints y semanas faltan?',`<div class="eqb">velocidad = (18 + 24 + 21)/3 = <b>21 puntos</b> · 150/21 = 7,14 → <b>8 sprints</b> · 8 · 2 = <b>16 semanas</b></div>`)}
${det('3 · Con pesos 5, 3 y 2, una idea obtiene 4, 2 y 5 puntos. ¿Cuál es su nota ponderada?',`<div class="eqb">(5·4 + 3·2 + 2·5)/(5 + 3 + 2) = 36/10 = <b>3,6</b> sobre 5</div>`)}
${det('4 · Un producto tiene 4000 € de costes fijos, cuesta 9 € fabricar cada unidad y se vende a 25 €. ¿Cuál es su punto muerto?',`<div class="eqb">Q* = 4000/(25 − 9) = <b>250 unidades</b> · umbral de ventas = 250 · 25 = <b>6250 €</b></div>`)}
${det('5 · Una empresa gasta 8000 piezas al año; cada pedido cuesta 50 € y almacenar una pieza un año, 2 €. ¿Cuál es el lote económico?',`<div class="eqb">Q* = √(2 · 8000 · 50/2) = √400 000 = <b>632,46 piezas</b> · unos 12,65 pedidos al año</div>`)}
${det('6 · Un ajuste de 25 mm tiene el agujero +21/0 µm y el eje −7/−20 µm. Calcula los juegos.',`<div class="eqb">J<sub>máx</sub> = 21 − (−20) = <b>41 µm</b> · J<sub>mín</sub> = 0 − (−7) = <b>7 µm</b> → ajuste <b>con juego</b> (H7/g6)</div>`)}
${det('7 · Una pieza de 600 mm se dibuja a escala 1:5 y un tornillo de 8 mm, a 2:1. ¿Cuánto miden en el dibujo?',`<div class="eqb">600 · 1/5 = <b>120 mm</b> · 8 · 2 = <b>16 mm</b>. Las cotas siguen indicando 600 y 8 mm.</div>`)}
${det('8 · En CAD se escribe «@50&lt;30». ¿A qué desplazamiento relativo equivale?',`<div class="eqb">Δx = 50 · cos 30° = <b>43,3</b> · Δy = 50 · sen 30° = <b>25</b> → «@43.3,25»</div>`)}
${det('9 · Una foto de 10 × 15 cm se escanea a 300 ppp con 24 bits. ¿Cuántos píxeles tiene y cuánto ocupa sin comprimir?',`<div class="eqb">10/2,54 · 300 = 1181 px · 15/2,54 · 300 = 1772 px → <b>2,09 Mpx</b> · 1181 · 1772 · 3 bytes = <b>6,28 MB</b></div>`)}`},
{id:'banco',g:4,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:4,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Gantt','ES = máx(EF precedentes) · EF = ES + d · LS = LF − d · holgura = LS − ES · crítica: holgura 0'],
['Ágil','velocidad = media de puntos por sprint · sprints = ⌈pendientes/velocidad⌉'],
['Decisión','nota = Σ peso·puntuación / Σ pesos'],
['Punto muerto','Q* = CF/(p − cv) · beneficio = Q·(p − cv) − CF · margen de seguridad = (Q − Q*)/Q'],
['Ciclo de vida','N(t) = M/(1 + e<sup>−k(t − t₀)</sup>) · ventas del año i = N(i) − N(i − 1)'],
['Lote económico','Q* = √(2DS/H) · coste = (D/Q)·S + (Q/2 + SS)·H · punto de pedido = D/365·plazo + SS'],
['Ajustes','J<sub>máx</sub> = ES − ei · J<sub>mín</sub> = EI − es · IT = sup − inf · tolerancia del ajuste = IT<sub>agujero</sub> + IT<sub>eje</sub>'],
['Escalas','E = dibujo/real · ampliación 2:1, 5:1, 10:1 · reducción 1:2, 1:5, 1:10, 1:20…'],
['CAD','x,y · @dx,dy · @r&lt;α (Δx = r·cos α, Δy = r·sen α) · área = ½·|Σ(xᵢyᵢ₊₁ − xᵢ₊₁yᵢ)|'],
['Imagen','píxeles = cm/2,54·ppp · bytes = píxeles·bits/8 · colores = 2<sup>bits</sup>']])}`}
];
return {GRP,SABERES,SEC};
};
