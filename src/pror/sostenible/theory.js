/* ===== Recorrido teórico · Bloque F · Desarrollo sostenible en la robótica ===== */
LAB.theory=function(h){
const {eq,tip,warn,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const sb=(l,t)=>`<p class="muted"><b>Saber F.${l}</b> · ${t}</p>`;
const GRP=['Punto de partida','Diseñar para que dure','Fabricar con menos','IA y sostenibilidad','Investigar','Práctica y consulta'];
const SABERES=[
 ['F.01 · Ciclo de vida y huella','ciclo','materiales','materiales','p'],
 ['F.01 · Elegir materiales','elegir','materiales','materiales','p'],
 ['F.01 · Las cinco erres','erres','materiales','materiales','p'],
 ['F.01 · Baterías y residuos electrónicos','residuos','materiales','materiales','t'],
 ['F.01 · Consumo y reposo','consumo','energia','energia','p'],
 ['F.01 · Automatismos que ahorran','automatismos','energia','energia','p'],
 ['F.02 · Menos material','aprovechar','fabrica','fabrica','p'],
 ['F.02 · Menos rechazos y energía','celda','fabrica','fabrica','p'],
 ['F.02 · Efecto rebote y empleo','rebote','fabrica','fabrica','t'],
 ['F.03 · IA y ODS','objetivos','ia','ia','p'],
 ['F.03 · Predecir para ahorrar','predecir','ia','ia','p'],
 ['F.03 · Lo que gasta la IA','coste','ia','ia','p'],
 ['F.01 a F.03 · Fuentes fiables','fuentes','investigar','investigar','p'],
 ['F.01 a F.03 · Pensamiento crítico','critica','investigar','investigar','p']];
const SEC=[
{id:'inicio',g:0,t:'Ficha del bloque F y ruta de estudio',html:()=>`
<p>Este laboratorio trabaja el <b>bloque F, Desarrollo sostenible en la robótica</b>, de Proyectos de Robótica, materia <b>optativa de 4.º de ESO</b> en Castilla-La Mancha (Decreto 82/2022).</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Tres saberes: sostenibilidad al elegir materiales y diseñar sistemas automáticos; fabricación sostenible con robots, con menos material y menos energía; y contribución de la inteligencia artificial al desarrollo sostenible.</li>
<li>Criterios que se trabajan: <b>5.1</b> (buscar información fiable y contrastada sobre tecnologías emergentes) y <b>5.2</b> (valorar con sentido crítico y ético sus alternativas y sus efectos en el entorno).</li>
<li>Los números son sencillos y orientativos. Sirven para comparar opciones, no para un informe oficial.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>La huella de un robot durante diez años (simulación 1).</li><li>Energía en reposo y riego automático (simulación 2).</li><li>Aprovechar planchas y reducir rechazos (simulación 3).</li><li>Rutas con predicción y balance de la IA (simulación 4).</li><li>Fuentes, datos y mensajes engañosos (simulación 5).</li><li>Cuestiones resueltas, banco de problemas y test.</li></ol>
<h4>Mapa del bloque F</h4><!--MAPA-->`,go:{tab:'materiales',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'ciclo',g:1,t:'Ciclo de vida y huella de carbono',html:()=>`${sb('01','sostenibilidad en el diseño de sistemas robóticos')}
<p>Un robot empieza a contaminar antes de encenderse. Su <b>ciclo de vida</b> va desde la mina hasta el contenedor:</p>
${kf(FIG.vida(),'Reparar y reciclar acortan el camino: devuelven piezas y materiales.')}
<p>La <b>huella de carbono</b> suma los gases de efecto invernadero de todas las fases. Se mide en kilogramos de <b>CO₂ equivalente</b>: cada gas se cuenta según lo que calienta comparado con el CO₂.</p>
${eq('huella = Σ (cantidad · factor de emisión)')}
${kf(FIG.ciEj(),'El mismo servicio durante diez años. Fabricar cuatro robots pesa más que enchufarlos.')}
${tip('Para comparar dos robots, compara el mismo <b>servicio</b>: diez años de trabajo, no un robot contra otro. A esa referencia se le llama unidad funcional.')}
<p>La huella de carbono no lo mide todo. También importan el agua, la contaminación del suelo, el ruido y las condiciones de trabajo de quienes extraen y fabrican.</p>`,go:{tab:'materiales',l:'Calcular la huella en la Simulación 1',quiz:'materiales'}},
{id:'elegir',g:1,t:'Elegir materiales con criterio',html:()=>`${sb('01','sostenibilidad en la selección de materiales')}
${tbl(['Material','kg de CO₂ por kg','Ten en cuenta'],[
['Aluminio nuevo','9','Ligero; fabricarlo exige muchísima electricidad'],['Aluminio reciclado','0,6','Las mismas propiedades para un chasis'],['Acero','2','Más denso: el chasis pesa casi el doble'],['Contrachapado','0,8','Mejor de bosques gestionados y sin barnices'],['PLA','2,5','De origen vegetal; solo se composta en plantas industriales'],['ABS','3,6','Procede del petróleo']])}
<p class="muted">Valores orientativos, redondeados para el laboratorio. Cambian mucho según el país, la fábrica y el método.</p>
<p>No compares <b>kilo a kilo</b>: compara <b>pieza a pieza</b>. Un chasis de acero necesita más kilos que uno de aluminio para aguantar lo mismo.</p>
${eq('huella de la pieza = masa necesaria · factor del material')}
<h4>Cuando hay varios criterios</h4>
<p>La <b>matriz de decisión</b> da una nota a cada material en cada criterio y un peso a cada criterio:</p>
${eq('nota final = Σ (nota · peso)/Σ pesos')}
${warn('Los pesos los eligen las personas. Decídelos <b>antes</b> de ver el resultado: cambiarlos después para que gane tu favorito es hacer trampa.')}`,go:{tab:'materiales',l:'Ordenar materiales en la Simulación 1',quiz:'materiales'}},
{id:'erres',g:1,t:'Las cinco erres, en orden',html:()=>`${sb('01','sostenibilidad en el diseño de procesos y sistemas')}
${kf(FIG.erres(),'De arriba abajo, de más a menos eficaz.')}
${tbl(['Erre','En un robot'],[
['Rechazar','No automatizar lo que se hace bien a mano en un segundo'],['Reducir','Vaciar las zonas del chasis que no trabajan'],['Reutilizar','Montar el motor de un robot viejo en uno nuevo'],['Reparar','Cambiar el conector, no la placa entera'],['Reciclar','Llevar la batería y la placa al punto limpio']])}
<h4>Diseñar para reparar</h4>
<ul><li><b>Tornillos</b> en lugar de pegamento, y todos del mismo tipo.</li><li>Batería, ruedas y sensores que se cambian <b>sin desmontar lo demás</b>.</li><li>Piezas <b>estándar</b>, fáciles de encontrar.</li><li>Conectores y cables <b>etiquetados</b>, y el esquema guardado con el robot.</li><li>Programas actualizables: un robot sano puede quedar inútil si se abandona su aplicación.</li></ul>
${tip('Reciclar está al final a propósito: gasta energía y casi siempre se pierde algo de material o de calidad.')}`,go:{tab:'materiales',l:'Clasificar decisiones en la Simulación 1',quiz:'materiales'}},
{id:'residuos',g:1,t:'Baterías y residuos electrónicos',html:()=>`${sb('01','materiales de los sistemas robóticos')}
<p>Dentro de un robot pequeño hay materiales muy repartidos por el mundo:</p>
${tbl(['Pieza','Contiene','Problema'],[
['Batería de litio','Litio y, a veces, cobalto y níquel','Extracción con gran impacto; riesgo de incendio si se golpea'],['Motor','Cobre e imanes de neodimio','Pocos países producen esos imanes'],['Placa electrónica','Cobre, estaño, algo de oro','Mucha huella en pocos gramos'],['Pantalla','Vidrio e indio','Difícil de separar']])}
<ul><li>Los aparatos eléctricos y electrónicos estropeados se llaman <b>RAEE</b>. Nunca van al contenedor de restos: se llevan al <b>punto limpio</b> o a la tienda al comprar otro.</li><li>Las <b>pilas y baterías</b>, a su contenedor propio.</li><li>El símbolo del cubo tachado lo recuerda.</li></ul>
<h4>Para que una batería dure más</h4>
<ul><li>No dejarla semanas al 0 % ni siempre al 100 %: a medias se conserva mejor.</li><li>Evitar el calor: ni al sol ni pegada al motor.</li><li>Usar el cargador adecuado.</li></ul>
${warn('Una batería de litio hinchada, golpeada o caliente no se carga ni se pincha. Se aparta en un lugar seguro y se avisa a una persona adulta.')}`,go:{tab:'materiales',l:'Probar una batería cambiable en la Simulación 1',quiz:'materiales'}},
{id:'consumo',g:1,t:'El consumo que no se ve: el reposo',html:()=>`${sb('01','sistemas automáticos que gastan menos')}
${eq('energía (Wh) = potencia (W) · tiempo (h)')}
<p>Un robot que trabaja 2 horas con 15 W gasta 30 Wh. Si las otras 22 horas espera con 3 W, gasta <b>66 Wh más</b>: más del doble, sin hacer nada.</p>
${kf(FIG.enEj(),'Más de dos tercios de la energía se van en reposo.')}
<h4>Cómo gastar menos</h4>
<ul><li><b>Dormir</b> la placa y despertarla con un reloj, un botón o un sensor.</li><li>Cortar la alimentación de sensores y luces que no se usan.</li><li>Aligerar el robot y moverlo con suavidad: los acelerones gastan.</li><li>Medir con menos frecuencia. ¿Cambia la temperatura del aula cada segundo?</li></ul>
<h4>¿Y con un panel solar?</h4>
${eq('energía del panel = potencia · horas de sol pleno · 0,75')}
<p>El 0,75 cuenta las pérdidas por calor, suciedad, cables y batería. Primero se <b>reduce</b> el consumo y después se calcula el panel: con 30 Wh al día y 4 horas de sol bastan 10 W; con 96 Wh hacen falta 32 W.</p>`,go:{tab:'energia',l:'Dormir al robot en la Simulación 2',quiz:'energia'}},
{id:'automatismos',g:1,t:'Automatismos que miden antes de actuar',html:()=>`${sb('01','diseño de procesos automáticos sostenibles')}
<p>Un temporizador actúa a ciegas: riega aunque esté lloviendo. Un sistema con <b>realimentación</b> mide, decide y vuelve a medir.</p>
${kf(FIG.lazo(),'Con la previsión, el sistema también evita regar antes de que llueva.')}
${tbl(['Estrategia','Ventaja','Inconveniente'],[['Reloj','Barata y sencilla','Gasta lo mismo en un mes seco que en uno lluvioso'],['Sensor','Actúa cuando hace falta','Hay que colocarlo bien y revisarlo'],['Sensor y previsión','Aprovecha la lluvia','Necesita conexión; la previsión puede fallar']])}
${kf(FIG.riEj(),'Un mes normal: riega 17 días con 6 L, en total 102 L. Con un reloj diario serían 180 L.')}
<p>La misma idea sirve para la luz de un pasillo (sensor de presencia), la calefacción (termostato) o la ventilación (sensor de CO₂).</p>
${warn('Ahorrar no es el único objetivo. Si el límite es demasiado bajo, las plantas pasan sed y se pierde la cosecha, con toda el agua que ya se había gastado.')}`,go:{tab:'energia',l:'Regar el huerto en la Simulación 2',quiz:'energia'}},
{id:'aprovechar',g:2,t:'Robots que gastan menos material',html:()=>`${sb('02','reducción de los materiales empleados')}
${kf(FIG.coEj(),'El programa gira parte de las piezas y saca 8 de una plancha en la que a mano salían 6.')}
${eq('aprovechamiento = superficie útil/superficie de la plancha · 100')}
<p>Colocar piezas como un puzle se llama <b>anidado</b> (en inglés, <i>nesting</i>). Un robot ayuda de tres maneras:</p>
<ul><li>corta con precisión y puede <b>juntar más</b> las piezas;</li><li>prueba miles de <b>combinaciones</b> en segundos;</li><li>repite igual la pieza 1 y la 1000.</li></ul>
<h4>No solo al cortar</h4>
<ul><li><b>Pintar:</b> apunta a la pieza y cae menos pintura fuera.</li><li><b>Pegar:</b> pone la cantidad justa de cola, siempre en el mismo sitio.</li><li><b>Imprimir en 3D:</b> añade material solo donde hace falta.</li></ul>
${tip('A veces basta con cambiar la medida de la pieza unos milímetros para que quepa una fila más. Pregunta si ese cambio es posible antes de comprar una máquina.')}`,go:{tab:'fabrica',l:'Resolver el puzle en la Simulación 3',quiz:'fabrica'}},
{id:'celda',g:2,t:'Menos rechazos y menos energía',html:()=>`${sb('02','reducción del consumo energético y de los rechazos')}
<p>Una pieza mala gasta el mismo material y la misma energía que una buena. Para entregar N piezas buenas hay que fabricar más:</p>
${eq('piezas fabricadas = N/(1 − rechazo)')}
<p>Con un 6 % de rechazo, 300 piezas buenas exigen fabricar <b>320</b>. Con un 2 %, bastan <b>307</b>.</p>
${eq('energía = P en marcha · horas de trabajo + P en espera · horas parado')}
<h4>Cómo gasta menos un robot industrial</h4>
<ul><li><b>Apagarlo</b> entre series: en espera sigue alimentando frenos, ventiladores y ordenador.</li><li><b>Recuperar</b> la energía al frenar.</li><li>Trayectorias <b>suaves</b>: la máxima velocidad solo hace falta si alguien espera la pieza.</li><li>Elegir el robot del <b>tamaño justo</b>: uno de 100 kg de carga para mover 2 kg derrocha.</li><li>Revisar las fugas de <b>aire comprimido</b> de las pinzas.</li></ul>
${warn('Más electricidad no siempre significa más huella. Si el robot tira menos material, puede salir ganando. Y al revés: con piezas muy ligeras, el material ahorrado no compensa. Haz las cuentas en cada caso.')}`,go:{tab:'fabrica',l:'Comparar mano y robot en la Simulación 3',quiz:'fabrica'}},
{id:'rebote',g:2,t:'Efecto rebote y empleo',html:()=>`${sb('02','fabricación sostenible: mirar el conjunto')}
<p>El <b>efecto rebote</b> aparece cuando algo se vuelve tan eficiente y barato que acabamos usándolo mucho más.</p>
<div class="eqb">Antes: 1000 piezas · 0,30 kg = 300 kg<br>Con robot: 2000 piezas · 0,20 kg = <b>400 kg</b><br>Cada pieza gasta un tercio menos, pero el total <b>sube</b>.</div>
<p>Por eso hay que mirar dos números: lo que gasta <b>cada unidad</b> y lo que gasta <b>todo</b>.</p>
<h4>La sostenibilidad tiene tres patas</h4>
${tbl(['Pata','Preguntas ante un robot nuevo'],[['Ambiental','¿Ahorra en todo su ciclo de vida?'],['Social','¿Qué tareas cambian? ¿Quita trabajos peligrosos? ¿Se forma a la plantilla?'],['Económica','¿Se puede pagar y mantener durante años?']])}
<p>Un robot puede evitar lesiones al levantar peso y, a la vez, eliminar puestos de trabajo. Las dos cosas son ciertas: lo justo es decirlo todo y preguntar a las personas afectadas.</p>`,go:{tab:'fabrica',l:'Distinguir ahorros en la Simulación 3',quiz:'fabrica'}},
{id:'objetivos',g:3,t:'La IA y los Objetivos de Desarrollo Sostenible',html:()=>`${sb('03','contribución de la IA al desarrollo sostenible')}
<p><b>Desarrollo sostenible</b> es cubrir las necesidades de hoy sin impedir que las generaciones futuras cubran las suyas. En 2015, los países de la ONU acordaron 17 objetivos (<b>ODS</b>) para 2030.</p>
${tbl(['Qué hace bien la IA','Ejemplo','ODS'],[
['Reconocer imágenes','Tratar solo la mala hierba','2'],['Detectar anomalías','Avisar de una fuga de agua','6'],['Predecir','Saber cuánta energía dará el sol mañana','7'],['Optimizar','Ajustar semáforos y autobuses','11'],['Clasificar','Separar envases mezclados','12'],['Reconocer sonidos','Seguir a un ave amenazada','15']])}
<p>La IA <b>no arregla nada por sí sola</b>. Avisar de una fuga solo ahorra agua si alguien la repara. Y muchas veces basta con un sensor y una regla.</p>
${tip('Pregunta clave: ¿qué haríamos de forma distinta con esa predicción? Si la respuesta es «nada», no hace falta la IA.')}`,go:{tab:'ia',l:'Unir usos y objetivos en la Simulación 4',quiz:'ia'}},
{id:'predecir',g:3,t:'Predecir para no malgastar',html:()=>`${sb('03','la IA ahorra energía y recursos')}
<p>Un camión que recoge todos los contenedores cada dos días hace muchos kilómetros para vaciar cubos casi vacíos. Con sensores se recogen solo los que lo necesitan.</p>
${kf(FIG.ruEj(),'Día 12: el programa solo visita cuatro contenedores.')}
${tbl(['Estrategia','14 días','Desbordes'],[['Todos, cada 2 días','266 km','0'],['Sensor: más del 85 %','215 km','4'],['Sensor (85 %) y predicción','227 km','0']])}
<p>El sensor solo mira el <b>presente</b>: si un contenedor está al 80 % y hoy se llena un 33 %, se desbordará. La predicción mira el <b>ritmo</b> de cada uno y llega a tiempo.</p>
<p>La segunda parte es elegir el <b>orden</b>: el camino más corto que pasa por todos y vuelve. Con 8 paradas hay 20 160 recorridos distintos; con 15, más de 650 000 millones. Por eso se usan programas.</p>`,go:{tab:'ia',l:'Planificar la recogida en la Simulación 4',quiz:'ia'}},
{id:'coste',g:3,t:'Lo que gasta la propia IA',html:()=>`${sb('03','balance completo de la IA')}
<p>La «nube» son edificios llenos de ordenadores. Gastan electricidad, agua para refrigerarse y materiales.</p>
<ul><li><b>Entrenar:</b> mucho gasto, una vez (y cada vez que se actualiza).</li><li><b>Usar:</b> poco gasto por consulta, pero multiplicado por todas las consultas.</li></ul>
${eq('días para compensar = energía de entrenar/(ahorro diario − gasto diario)')}
${kf(FIG.baEj(),'Entrenar: 500 kWh. Ahorra 6 kWh al día y gasta 0,4. Compensa a los 90 días.')}
<h4>IA con mesura</h4>
<ul><li>Primero, una <b>regla sencilla</b>. Si funciona, basta.</li><li>El modelo <b>más pequeño</b> que cumpla, si puede ser dentro del propio robot.</li><li>Aprovechar un modelo <b>ya entrenado</b> en lugar de empezar de cero.</li><li>No preguntar más veces de las necesarias.</li></ul>
${warn('También hay costes que no se miden en kWh: cámaras que graban a personas, datos que se comparten o decisiones injustas. Un proyecto sostenible también respeta la intimidad.')}`,go:{tab:'ia',l:'Hacer balance en la Simulación 4',quiz:'ia'}},
{id:'fuentes',g:4,t:'Buscar información fiable',html:()=>`${sb('01 a F.03','documentarse sobre tecnologías emergentes (criterio 5.1)')}
<p>Una tecnología <b>emergente</b> cambia deprisa: hay mucha publicidad y pocos datos. Cinco preguntas para cada fuente:</p>
${tbl(['Pregunta','Buena señal'],[['¿Quién lo dice?','Autor o entidad con nombre'],['¿Cuándo?','Fecha reciente para lo que buscas'],['¿Cómo lo sabe?','Explica el método y enlaza los datos'],['¿Qué gana?','Reconoce sus intereses'],['¿Alguien más lo confirma?','Otras fuentes <b>independientes</b> coinciden']])}
<h4>Contrastar un número</h4>
${kf(FIG.daEj(),'Cuatro fuentes independientes coinciden alrededor de 3,45 W.')}
<ul><li>Dos webs que copian el mismo folleto son <b>una</b> sola fuente.</li><li>Si un dato es diez veces mayor o menor, sospecha de una coma o de una unidad.</li><li>La <b>mediana</b> (el valor del centro) resiste mejor un dato raro que la media.</li></ul>
<h4>Buscar mejor</h4>
<ul><li>Escribe palabras concretas: «consumo aspirador robot reposo vatios», no «¿los robots son buenos?».</li><li>Busca también lo contrario: «problemas de…», «críticas a…».</li><li>Apunta <b>autor, título, año y dirección</b> en el momento.</li><li>Un asistente de IA sirve para orientarse. Puede inventar datos y citas: comprueba siempre en la fuente original.</li></ul>`,go:{tab:'investigar',l:'Valorar fuentes en la Simulación 5',quiz:'investigar'}},
{id:'critica',g:4,t:'Pensamiento crítico: ecopostureo y efectos',html:()=>`${sb('01 a F.03','valorar alternativas y repercusiones (criterio 5.2)')}
<p>El <b>ecopostureo</b> (en inglés, <i>greenwashing</i>) es parecer sostenible sin demostrarlo.</p>
${tbl(['Truco','Ejemplo','Pregunta que lo desmonta'],[['Esconder una fase','«Cero emisiones» durante el uso','¿Y fabricarlo?'],['Comparar sin decir con qué','«Un 40 % menos»','¿Menos que cuál?'],['Frase bonita','«Amigo del planeta»','¿Qué dato lo demuestra?'],['Comparación absurda','«Contamina menos que un camión»','¿Hacen el mismo trabajo?']])}
<h4>Para valorar una tecnología</h4>
<ol><li>¿Qué <b>problema</b> resuelve? ¿De quién?</li><li>¿Qué <b>alternativas</b> hay, incluida no hacer nada?</li><li>¿Qué efectos tiene en el <b>entorno</b>, el <b>empleo</b> y la <b>intimidad</b>?</li><li>¿Quién gana y quién pierde?</li><li>¿Qué <b>datos</b> faltan para decidir?</li></ol>
<div class="eqb"><b>Ejemplo.</b> Robots que desbrozan con cámara.<br>A favor: menos herbicida; trabajo menos duro.<br>En contra: precio; baterías; las explotaciones pequeñas pueden quedarse fuera.<br>Alternativas: acolchado con paja, desbroce mecánico, compartir un robot en cooperativa.</div>
${tip('Una buena conclusión no es «es bueno» o «es malo». Es «conviene si…, siempre que…».')}`,go:{tab:'investigar',l:'Preparar tu ficha en la Simulación 5',quiz:'investigar'}},
{id:'resueltos',g:5,t:'Cuestiones resueltas',html:()=>`
${det('1 · ¿Qué huella tiene un chasis de 0,6 kg de aluminio nuevo? ¿Y reciclado?',`<div class="eqb">0,6 · 9 = <b>5,4 kg</b> · 0,6 · 0,6 = <b>0,36 kg</b> de CO₂</div><p>Quince veces menos.</p>`)}
${det('2 · Un robot cuesta 32 kg de CO₂ fabricarlo y 1,4 kg cada año de uso. ¿Cuánto supone cada año si dura 4? ¿Y si dura 8?',`<div class="eqb">32/4 + 1,4 = <b>9,4 kg</b> · 32/8 + 1,4 = <b>5,4 kg</b></div><p>Alargar la vida es casi siempre la mejor mejora.</p>`)}
${det('3 · Una placa gasta 3 W en reposo. ¿Cuánto gasta en un año entero?',`<div class="eqb">3 · 8760/1000 = <b>26,28 kWh</b></div><p>Un año tiene 365 · 24 = 8760 horas.</p>`)}
${det('4 · ¿Qué panel hace falta para 60 Wh al día con 5 horas de sol pleno?',`<div class="eqb">60/(5 · 0,75) = <b>16 W</b></div>`)}
${det('5 · En una plancha de 800 × 450 mm salen 8 piezas de 230 × 150 mm. ¿Qué parte se aprovecha?',`<div class="eqb">8 · 230 · 150/(800 · 450) = 276 000/360 000 = <b>76,7 %</b></div>`)}
${det('6 · Se necesitan 450 piezas buenas y el 10 % sale mal. ¿Cuántas hay que fabricar?',`<div class="eqb">450/(1 − 0,1) = <b>500</b></div><p>Sumar un 10 % a 450 daría 495, y faltarían piezas.</p>`)}
${det('7 · Entrenar un modelo gasta 240 kWh. Ahorra 5 kWh al día y consume 0,2. ¿Cuándo compensa?',`<div class="eqb">240/(5 − 0,2) = <b>50 días</b></div>`)}
${det('8 · Cinco datos: 3,2; 3,4; 3,5; 3,6 y 35 W. ¿Cuánto valen la media y la mediana?',`<div class="eqb">Media: 48,7/5 = <b>9,74 W</b> · Mediana: <b>3,5 W</b></div><p>El valor raro arrastra la media, pero no la mediana.</p>`)}`},
{id:'banco',g:5,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:5,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Huella','Σ (cantidad · factor), en todas las fases'],['Comparar','el mismo servicio: misma tarea y mismos años'],['Matriz de decisión','Σ (nota · peso)/Σ pesos'],['Erres, en orden','rechazar, reducir, reutilizar, reparar y reciclar'],['Baterías y RAEE','a su contenedor o al punto limpio'],
['Energía','P · t; en kWh, entre 1000'],['Un año','8760 horas'],['Panel','energía/(horas de sol · 0,75)'],['Riego','medir, prever, decidir, regar y volver a medir'],['Aprovechamiento','superficie útil/total · 100'],['Rechazos','fabricadas = buenas/(1 − rechazo)'],['Efecto rebote','cada pieza gasta menos, pero el total sube'],
['Compensar la IA','entrenar/(ahorro − gasto diario)'],['Fuente fiable','quién, cuándo, cómo lo sabe, qué gana y quién lo confirma'],['Dato raro','mejor la mediana que la media'],['Ecopostureo','¿falta una fase?, ¿respecto a qué?, ¿dónde están los datos?']])}`}
];
return {GRP,SABERES,SEC};
};
