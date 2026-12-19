/* ===== Recorrido teórico · Bloque D · Programación de robots ===== */
LAB.theory=function(h){
const {eq,tip,warn,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const sb=(l,t)=>`<p class="muted"><b>Saber D.${l}</b> · ${t}</p>`;
const cod=s=>`<pre class="code">${s.trim().replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}</pre>`;
const BANCO='https://jccmtecnologia.github.io/Tecnologia/poc/tin1-electronics/?montaje=',lk=(m,t)=>`<a href="${BANCO}${m}" target="_blank" rel="noopener noreferrer">${t}</a>`;
const GRP=['Punto de partida','Pensar antes de programar','Elementos de un programa','La placa y el móvil','Práctica y consulta'];
const SABERES=[
 ['D.01 · Pensamiento computacional','pensar','bloques','bloques','t'],
 ['D.01 · Bloques y código','bloques','bloques','bloques','p'],
 ['D.02 · Algoritmos','algoritmo','flujo','flujo','p'],
 ['D.02 · Diagramas de flujo','flujo','flujo','flujo','p'],
 ['D.03 · Variables y tipos','variables','datos','datos','p'],
 ['D.03 · Operadores','operadores','datos','datos','p'],
 ['D.03 · Condicionales','condicionales','datos','datos','p'],
 ['D.03 · Bucles','bucles','bloques','bloques','p'],
 ['D.03 · Funciones','funciones','bloques','bloques','p'],
 ['D.04 · La placa de control','placa','placa','placa','p'],
 ['D.04 · El tiempo: delay y millis','tiempo','placa','placa','p'],
 ['D.04 · Probar y depurar','depurar','placa','placa','p'],
 ['D.05 · Aplicaciones móviles','movil','movil','movil','p'],
 ['D.05 · Mensajes entre la app y el robot','mensajes','movil','movil','p']];
const SEC=[
{id:'inicio',g:0,t:'Ficha del bloque D y ruta de estudio',html:()=>`
<p>Este laboratorio trabaja el <b>bloque D, Pensamiento computacional: programación de sistemas técnicos</b>, de Proyectos de Robótica, materia <b>optativa de 4.º de ESO</b> en Castilla-La Mancha (Decreto 82/2022).</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Cinco saberes: bloques y código; algoritmos y diagramas; elementos básicos de programación; plataformas de control; y aplicaciones en dispositivos móviles.</li>
<li>Criterios que más se trabajan: <b>2.4</b> (pensamiento computacional en la robótica), <b>3.1</b> (entornos de programación) y <b>3.2</b> (resolver problemas con control programado).</li>
<li>El código es de <b>Arduino</b>, que usa C++. La placa es virtual y no se ha comparado con una física.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Cuatro misiones con bloques (simulación 1).</li><li>Seguir un diagrama de flujo (simulación 2).</li><li>Tipos de datos y condiciones (simulación 3).</li><li>Programas de verdad en la placa (simulación 4).</li><li>Una app que da órdenes (simulación 5).</li><li>Cuestiones resueltas, banco de problemas y test.</li></ol>
<h4>Mapa del bloque D</h4><!--MAPA-->`,go:{tab:'bloques',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'pensar',g:1,t:'Pensamiento computacional',html:()=>`${sb('01','pensar un problema para que lo resuelva una máquina')}
<p>No consiste en pensar como un ordenador, sino en <b>ordenar un problema</b> hasta que cualquiera, incluso una máquina, pueda resolverlo siguiendo tus pasos.</p>
${tbl(['Idea','Pregunta clave','Rocinante reparte cajas'],[
['Descomponer','¿En qué partes se divide?','Salir, seguir la línea, frenar, dejar la caja'],
['Buscar patrones','¿Qué se repite?','Cada pasillo se recorre igual'],
['Abstraer','¿Qué puedo olvidar?','El color de la caja no importa; su peso, sí'],
['Crear un algoritmo','¿Qué pasos, y en qué orden?','El plan completo, sin huecos']])}
<p>Después se <b>prueba</b> y se mejora. Un plan que falla enseña dónde estaba la duda.</p>
${tip('Prueba a explicar a alguien cómo se hace un nudo sin usar las manos. Cada vez que pregunte «¿cómo?», ahí faltaba un paso.')}
<p>Programar también tiene consecuencias. Antes de automatizar una tarea conviene preguntarse a quién ayuda, qué pasa si falla y quién puede pararla.</p>`,go:{tab:'bloques',l:'Resolver misiones en la Simulación 1',quiz:'bloques'}},
{id:'bloques',g:1,t:'Programar con bloques y con código',html:()=>`${sb('01','programación por bloques y con código')}
<p>Con <b>bloques</b> se encajan piezas; con <b>código</b> se escribe. El programa es el mismo: cambia la forma de contarlo.</p>
${kf(FIG.blEj(),'Dos bucles, uno dentro de otro: cuatro lados de tres casillas.')}
${tbl(['','Bloques','Código'],[
['Errores de escritura','Casi imposibles','Frecuentes: un punto y coma, una mayúscula'],
['Programas largos','Se vuelven incómodos','Se leen y se buscan mejor'],
['Posibilidades','Las piezas que haya','Todas las del lenguaje'],
['Ejemplos','Scratch, MakeCode, mBlock','Arduino (C++), Python']])}
<p>En los dos casos hay reglas. En Arduino, cada orden acaba en <b>;</b> y los grupos van entre <b>{ }</b>.</p>
${tip('Muchos entornos de bloques enseñan el código equivalente. Míralo: es la forma más rápida de pasar de uno a otro.')}`,go:{tab:'bloques',l:'Comparar bloques y código en la Simulación 1',quiz:'bloques'}},
{id:'algoritmo',g:1,t:'Algoritmos',html:()=>`${sb('02','algoritmos')}
<p>Un <b>algoritmo</b> es una lista de pasos que resuelve un problema. Para que sirva tiene que ser:</p>
<ul><li><b>Preciso:</b> cada paso se entiende de una sola manera. «Gira un poco» no vale; «gira 90°», sí.</li>
<li><b>Finito:</b> termina alguna vez.</li>
<li><b>Correcto:</b> da el resultado en todos los casos previstos, no solo en el que has probado.</li></ul>
<p>Todos los algoritmos se construyen con tres estructuras:</p>
${kf(FIG.estructuras(),'Secuencia, condicional y bucle: con ellas se escribe cualquier programa.')}
<p>Antes de programarlo se puede escribir en <b>pseudocódigo</b>, es decir, en tu idioma y con orden:</p>
${cod(`
mientras no haya llegado a la meta:
    si hay pared delante:
        gira a la derecha
    si no:
        avanza
`)}
${warn('Un robot de verdad suele repetir su programa siempre, dentro de loop( ). Ahí «finito» se aplica a cada vuelta: cada una tiene que acabar, y pronto.')}`,go:{tab:'flujo',l:'Seguir algoritmos en la Simulación 2',quiz:'flujo'}},
{id:'flujo',g:1,t:'Diagramas de flujo',html:()=>`${sb('02','diagramas de flujo')}
<p>Es el dibujo de un algoritmo. La forma de cada caja indica su función y las flechas marcan el orden.</p>
${kf(FIG.simbolosF(),'Cuatro formas bastan para casi todo.')}
<p>De un rombo salen siempre <b>dos</b> caminos, con su «sí» y su «no». Si un camino vuelve hacia arriba, hay un bucle.</p>
${kf(FIG.diaEj(),'Cargar cajas sin pasarse: el camino del «sí» vuelve a la pregunta.')}
<h4>La traza</h4>
<p>Para comprobarlo se sigue con el dedo y se apunta el valor de cada variable en cada paso. Esa tabla se llama <b>traza</b>. Con cajas de 4 kg y un máximo de 15 kg:</p>
${tbl(['Pregunta','total','cajas'],[['0 + 4 ≤ 15: sí','4','1'],['4 + 4 ≤ 15: sí','8','2'],['8 + 4 ≤ 15: sí','12','3'],['12 + 4 ≤ 15: no','12','3']])}
${tip('Prueba siempre los casos límite: una caja que pesa justo el máximo, una que pesa más y ninguna caja.')}`,go:{tab:'flujo',l:'Hacer trazas en la Simulación 2',quiz:'flujo'}},
{id:'variables',g:2,t:'Variables y tipos de datos',html:()=>`${sb('03','variables: tipos')}
<p>Una <b>variable</b> es un cajón con nombre que guarda un dato. Antes de usarla se declara: tipo, nombre y, casi siempre, un primer valor.</p>
${cod(`
int cajas = 0;           // se puede cambiar
const int AVISO = 11;    // constante: no cambia nunca
cajas = cajas + 1;       // toma lo que hay, suma 1 y lo guarda
`)}
${tbl(['Tipo','Ocupa','Guarda','Para qué'],[
['<code>bool</code>','1 byte','true o false','Sí o no'],
['<code>byte</code>','1 byte','0 a 255','Valores de PWM'],
['<code>int</code>','2 bytes','−32 768 a 32 767','Contar, lecturas'],
['<code>unsigned int</code>','2 bytes','0 a 65 535','Contar sin negativos'],
['<code>long</code>','4 bytes','unos ±2 147 millones','Números grandes'],
['<code>unsigned long</code>','4 bytes','0 a unos 4 295 millones','El reloj millis( )'],
['<code>float</code>','4 bytes','decimales, unas 7 cifras','Distancias, voltios'],
['<code>String</code>','lo que haga falta','texto','Mensajes']])}
<p>Esos tamaños son los de un Arduino Uno. En una placa ESP32, por ejemplo, un <code>int</code> ocupa 4 bytes.</p>
${kf(FIG.ruedaEj(),'30 000 + 10 000 en un int: al pasar de 32 767 se sigue contando desde −32 768.')}
${warn('El <b>desbordamiento</b> no da error: el programa sigue con un número absurdo. Si una cuenta puede crecer mucho, elige <code>long</code>.')}`,go:{tab:'datos',l:'Desbordar cajones en la Simulación 3',quiz:'datos'}},
{id:'operadores',g:2,t:'Operadores aritméticos y lógicos',html:()=>`${sb('03','operadores aritméticos y lógicos')}
${tbl(['Tipo','Operadores','Ejemplo'],[
['Aritméticos','+ &nbsp; − &nbsp; * &nbsp; / &nbsp; %','17 / 5 da 3 y 17 % 5 da 2'],
['De comparación','== &nbsp; != &nbsp; &lt; &nbsp; &gt; &nbsp; &lt;= &nbsp; &gt;=','distancia &lt; 20'],
['Lógicos','&amp;&amp; (Y) &nbsp; || (O) &nbsp; ! (NO)','marcha &amp;&amp; !obstaculo'],
['De asignación','= &nbsp; += &nbsp; ++','cajas += 2']])}
<h4>Dos trampas muy habituales</h4>
<ul><li><b>La división entre enteros corta los decimales:</b> 7 / 2 vale 3. Para obtener 3,5 hace falta un decimal: <code>7.0 / 2</code>.</li>
<li><b>= guarda y == compara.</b> <code>if (x = 5)</code> no pregunta nada: mete un 5 en x y siempre se cumple.</li></ul>
<p>El <b>resto</b> (%) es más útil de lo que parece: sirve para saber si un número es par (<code>n % 2 == 0</code>), para hacer algo cada cinco vueltas o para pasar segundos a minutos y segundos.</p>
<h4>Y, O, NO</h4>
${tbl(['a','b','a &amp;&amp; b','a || b','!a'],[['0','0','0','0','1'],['0','1','0','1','1'],['1','0','0','1','0'],['1','1','1','1','0']])}
${tip('¿Entre 20 y 30? Hay que comparar dos veces: <code>t &gt;= 20 &amp;&amp; t &lt;= 30</code>. Escribir <code>20 &lt;= t &lt;= 30</code> no da error, pero siempre es verdadero.')}`,go:{tab:'datos',l:'Construir condiciones en la Simulación 3',quiz:'datos'}},
{id:'condicionales',g:2,t:'Decidir: if, else y switch',html:()=>`${sb('03','estructuras de decisión: condicionales')}
<p>Un <b>condicional</b> elige qué parte del programa se ejecuta.</p>
${cod(`
if (distancia < 20) {
  frena();
} else if (distancia < 50) {
  despacio();
} else {
  rapido();
}
`)}
<p>Se mira de arriba abajo y solo se ejecuta <b>el primer</b> caso que se cumple. Por eso importa el orden: si se preguntara antes por «&lt; 50», con 10 cm nunca frenaría.</p>
<p>Cuando hay que comparar una misma variable con varios valores exactos, <code>switch</code> es más claro:</p>
${cod(`
switch (orden) {
  case 'A': avanza(); break;
  case 'P': para();   break;
  default:  avisa();
}
`)}
${warn('Sin <code>break</code>, el programa sigue con el caso siguiente. Es un olvido clásico.')}`,go:{tab:'datos',l:'De la frase a la condición, en la Simulación 3',quiz:'datos'}},
{id:'bucles',g:2,t:'Repetir: for y while',html:()=>`${sb('03','estructuras de decisión: bucles')}
${tbl(['Bucle','Úsalo cuando…','Ejemplo'],[
['<code>for</code>','sabes cuántas veces','Dar cuatro destellos'],
['<code>while</code>','depende de lo que pase','Avanzar mientras no haya pared'],
['<code>do … while</code>','hay que hacerlo al menos una vez','Pedir un dato hasta que sea válido']])}
${cod(`
for (int i = 0; i < 4; i++) {   // i vale 0, 1, 2 y 3
  avanza();
}
while (!paredDelante()) {
  avanza();
}
`)}
<p>En un <code>for</code> hay tres partes: dónde empieza, hasta cuándo sigue y cuánto cambia. Con <code>i &lt; 4</code> da 4 vueltas; con <code>i &lt;= 4</code>, cinco. Ese error de uno es el más frecuente de la programación.</p>
${eq('vueltas totales de dos bucles anidados = vueltas del de fuera · vueltas del de dentro')}
${kf(FIG.rejEj(),'En este almacén no hace falta contar casillas: basta con mirar delante.')}
${warn('Si dentro de un <code>while</code> nada cambia la condición, el programa se queda ahí para siempre. Es un <b>bucle sin fin</b>.')}`,go:{tab:'bloques',l:'Usar bucles en la Simulación 1',quiz:'bloques'}},
{id:'funciones',g:2,t:'Funciones',html:()=>`${sb('03','funciones')}
<p>Una <b>función</b> es un trozo de programa con nombre. Se escribe una vez y se llama cuando hace falta.</p>
${cod(`
void destello(int pin, int ms) {     // no devuelve nada
  digitalWrite(pin, HIGH);
  delay(ms);
  digitalWrite(pin, LOW);
  delay(ms);
}

float voltios(int lectura) {         // devuelve un decimal
  return lectura * 5.0 / 1024;
}
`)}
<p>Los datos que recibe se llaman <b>parámetros</b>. Delante del nombre va el tipo de lo que devuelve, o <code>void</code> si no devuelve nada.</p>
<h4>Para qué sirven</h4>
<ul><li><b>No repetir.</b> Si hay que corregir algo, se corrige en un solo sitio.</li><li><b>Leer mejor.</b> <code>gira(90)</code> se entiende sin mirar dentro.</li><li><b>Repartir el trabajo.</b> Cada persona del equipo escribe y prueba la suya.</li></ul>
<p>Una variable creada dentro de una función es <b>local</b>: fuera no existe. Las que se declaran arriba del todo son <b>globales</b> y conservan su valor entre vueltas de <code>loop( )</code>.</p>
${tip('Si copias y pegas el mismo trozo dos veces, ahí hay una función esperando.')}`,go:{tab:'bloques',l:'Subir la escalera con una función, en la Simulación 1',quiz:'bloques'}},
{id:'placa',g:3,t:'La placa de control',html:()=>`${sb('04','plataformas de control y prototipos')}
<p>Una placa como Arduino Uno, micro:bit o ESP32 lleva un <b>microcontrolador</b>: un ordenador diminuto que ejecuta un solo programa, una y otra vez, desde que recibe corriente.</p>
${kf(FIG.placaEj(),'La placa lee entradas, decide y cambia salidas.')}
${cod(`
void setup() {             // una vez, al arrancar
  pinMode(11, OUTPUT);
}
void loop() {              // siempre, sin parar
  digitalWrite(11, HIGH);
}
`)}
${tbl(['Para…','Instrucción','Valores'],[
['Configurar un pin','<code>pinMode(pin, modo)</code>','INPUT, OUTPUT, INPUT_PULLUP'],
['Leer un pulsador','<code>digitalRead(pin)</code>','LOW o HIGH'],
['Encender o apagar','<code>digitalWrite(pin, valor)</code>','LOW o HIGH'],
['Leer un sensor analógico','<code>analogRead(A0)</code>','0 a 1023'],
['Regular luz o velocidad','<code>analogWrite(pin, valor)</code>','0 a 255'],
['Cambiar de escala','<code>map(x, a, b, c, d)</code>','enteros, sin decimales'],
['Poner límites','<code>constrain(x, min, max)</code>','entre min y max'],
['Enviar un dato al ordenador','<code>Serial.println(x)</code>','texto']])}
<p>Con <code>INPUT_PULLUP</code>, un pulsador conectado a masa lee <b>HIGH suelto y LOW apretado</b>: al revés de lo que se espera.</p>
<p>Practica con el circuito completo en el banco virtual: ${lk('arduino-parpadeo','parpadeo')}, ${lk('arduino-semaforo','semáforo')}, ${lk('arduino-pulsador','pulsador')} y ${lk('arduino-potenciometro','potenciómetro')} (necesita internet).</p>`,go:{tab:'placa',l:'Programar la placa en la Simulación 4',quiz:'placa'}},
{id:'tiempo',g:3,t:'El tiempo: delay y millis',html:()=>`${sb('04','hacer varias cosas a la vez')}
<p><code>delay(500)</code> es cómodo, pero durante ese medio segundo la placa <b>no mira nada</b>: ni pulsadores, ni sensores, ni mensajes. Un robot así choca.</p>
${kf(FIG.tpEj(),'Con delay, el botón se mira una vez por segundo y se pierden dos pulsaciones de tres.')}
<p>La alternativa es <code>millis( )</code>, que dice cuántos milisegundos lleva la placa encendida. Es como mirar el reloj de la cocina en vez de quedarse delante del horno:</p>
${cod(`
if (millis() - cambio >= 500) {   // ¿ya ha pasado medio segundo?
  cambio = cambio + 500;
  luz = !luz;
  digitalWrite(LED, luz);
}
mira();                           // mientras tanto, se sigue mirando
`)}
<p><code>millis( )</code> crece muy deprisa: supera el límite de un <code>int</code> en 33 segundos. Se guarda en <code>unsigned long</code>.</p>
${tip('Un <code>delay(10)</code> en loop( ) no hace daño y evita contar dos veces un pulsador que rebota. El problema son las esperas largas.')}
<p>Pruébalo con su circuito: ${lk('arduino-millis','parpadeo y pulsador a la vez')}.</p>`,go:{tab:'placa',l:'Comparar delay y millis en la Simulación 4',quiz:'placa'}},
{id:'depurar',g:3,t:'Probar y depurar',html:()=>`${sb('04','experimentar con prototipos')}
${tbl(['Error','Quién lo detecta','Ejemplo'],[
['De escritura','El entorno, antes de ejecutar','Falta un <b>;</b> o <code>digitalwrite</code> en minúscula'],
['Al ejecutar','La placa, en marcha','Dividir entre cero, salirse de una tabla'],
['De lógica','Solo tú','Encender con «&gt;» en vez de «&lt;»']])}
<p>Los de lógica son los difíciles: el programa funciona, pero hace otra cosa.</p>
<h4>Método</h4>
<ol><li><b>Repite</b> el fallo: ¿cuándo aparece?</li><li><b>Mira</b> los datos con <code>Serial.println( )</code>. No supongas cuánto vale una variable.</li><li>Cambia <b>una sola cosa</b> y vuelve a probar.</li><li>Corrige el <b>primer</b> error de la lista: a veces arrastra a los demás.</li><li>Prueba los casos límite, no solo el normal.</li></ol>
${warn('En un robot físico, la primera prueba se hace con las ruedas en el aire. Un error de lógica a toda velocidad acaba contra la pared, o contra alguien.')}
${tip('Explica tu programa en voz alta, línea por línea, a un compañero o a un muñeco. Al llegar al error sueles oírte decir: «ah».')}`,go:{tab:'placa',l:'Arreglar el programa con errores, en la Simulación 4',quiz:'placa'}},
{id:'movil',g:3,t:'Programar aplicaciones para móviles',html:()=>`${sb('05','programación de aplicaciones en dispositivos móviles')}
<p>Una app tiene dos partes: el <b>diseño</b> (qué se ve) y el <b>comportamiento</b> (qué ocurre). En entornos como App Inventor, el diseño se arrastra y el comportamiento se hace con bloques.</p>
<p>La gran diferencia con un programa de consola es que la app <b>no sigue un orden fijo</b>: espera a que pase algo. A eso se le llama programación por <b>eventos</b>.</p>
${tbl(['Componente','Evento','Qué hace en el mando'],[
['Botón','Al hacer clic','Envía «avanza»'],['Deslizador','Al cambiar de posición','Elige la velocidad'],['Etiqueta','—','Muestra la respuesta del robot'],['Temporizador','Cada cierto tiempo','Pide la temperatura'],['Acelerómetro','Al inclinar el móvil','Dirige el robot'],['Cliente Bluetooth','Al recibir datos','Habla con la placa']])}
<h4>Antes de publicar una app</h4>
<ul><li><b>Permisos:</b> pide solo los que necesites. Un mando no necesita tus contactos.</li><li><b>Accesibilidad:</b> botones grandes, texto legible y que no todo dependa del color.</li><li><b>Desconexión:</b> decide qué hace el robot si se corta la conexión. Lo prudente es <b>parar</b>.</li></ul>`,go:{tab:'movil',l:'Elegir componentes en la Simulación 5',quiz:'movil'}},
{id:'mensajes',g:3,t:'Mensajes entre la app y el robot',html:()=>`${sb('05','comunicar una app con la placa')}
<p>La app y el robot tienen que ponerse de acuerdo en cómo son los mensajes. Ese acuerdo es un <b>protocolo</b>. El nuestro: una letra, un número y un punto y coma.</p>
${kf(FIG.enEj(),'«A120;» significa: adelante, velocidad 120, fin.')}
<p>El robot recibe <b>carácter a carácter</b>. Sin una marca de final no sabe si «A12» está completo o si falta un 0. Por eso guarda lo que llega y solo obedece al leer <b>;</b>.</p>
<h4>¿Cuánto tarda?</h4>
<p>Por el puerto serie, cada carácter viaja con 10 bits: uno de inicio, ocho de datos y uno de parada.</p>
${eq('tiempo = caracteres · 10/baudios')}
<p>«A120;» a 9600 baudios tarda 5 · 10/9600 = 5,2 ms. Si se envían más mensajes de los que el robot atiende, se forma una <b>cola</b> y obedece tarde.</p>
${kf(FIG.colaEj(),'20 mensajes por segundo para un robot que atiende 10: la cola no deja de crecer.')}
${tip('No mandes la velocidad sin parar: manda un mensaje solo cuando cambie. Y añade uno cada segundo para que el robot sepa que sigues ahí.')}
<p>Mira cómo lee órdenes la placa en ${lk('arduino-ordenes','motor con órdenes por el puerto serie')}.</p>`,go:{tab:'movil',l:'Enviar órdenes en la Simulación 5',quiz:'movil'}},
{id:'resueltos',g:4,t:'Cuestiones resueltas',html:()=>`
${det('1 · ¿Cuántas veces avanza el robot? <code>for (int i = 0; i &lt; 4; i++) { for (int j = 0; j &lt; 3; j++) avanza(); }</code>',`<div class="eqb">4 · 3 = <b>12 veces</b></div><p>El bucle de dentro se hace entero en cada vuelta del de fuera.</p>`)}
${det('2 · En un Arduino Uno, ¿qué guarda <code>int r = 30000 + 10000;</code>?',`<div class="eqb">40 000 − 65 536 = <b>−25 536</b></div><p>Un int tiene 16 bits, es decir, 65 536 valores. Al pasarse, se resta esa cantidad.</p>`)}
${det('3 · ¿Cuánto valen <code>17 / 5</code>, <code>17 % 5</code> y <code>17 / 5.0</code>?',`<div class="eqb"><b>3</b>, <b>2</b> y <b>3,4</b></div><p>Basta un decimal en la operación para que el resultado lo sea.</p>`)}
${det('4 · Un sensor da 700 (de 0 a 1023). ¿Qué devuelve <code>map(700, 0, 1023, 0, 255)</code>?',`<div class="eqb">700 · 255/1023 = 174,49 → <b>174</b></div><p>map( ) trabaja con enteros y corta los decimales.</p>`)}
${det('5 · Escribe la condición: «enciende el faro si la luz es menor que 300 y la marcha está puesta».',`<div class="eqb"><code>if (luz &lt; 300 &amp;&amp; marcha)</code></div>`)}
${det('6 · Un LED está 200 ms encendido y 300 ms apagado. ¿Cuántos destellos da en un minuto?',`<div class="eqb">Periodo: 500 ms → 2 destellos por segundo → <b>120 por minuto</b></div>`)}
${det('7 · Un programa parpadea con dos <code>delay(1000)</code> y luego mira un botón. Si la pulsación dura 0,2 s, ¿qué probabilidad hay de detectarla?',`<div class="eqb">Mira una vez cada 2 s: 0,2/2 = <b>10 %</b></div><p>Con millis( ) y una mirada cada 10 ms, se detecta siempre.</p>`)}
${det('8 · La app envía «A120;» cada 4 ms a 9600 baudios. ¿Llegarán a tiempo?',`<div class="eqb">5 · 10/9600 = 5,21 ms &gt; 4 ms → <b>no</b></div><p>El canal se satura: cada mensaje tarda más en viajar que el tiempo entre envíos.</p>`)}`},
{id:'banco',g:4,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:4,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Pensamiento computacional','descomponer, buscar patrones, abstraer y crear el algoritmo'],
['Algoritmo','preciso, finito y correcto; secuencia, condicional y bucle'],
['Símbolos','óvalo: inicio o fin; paralelogramo: datos; rectángulo: proceso; rombo: decisión'],
['Tipos en Arduino Uno','byte 0 a 255; int ±32 767; long ±2 147 millones; float, 7 cifras'],
['n bits','2ⁿ valores; sin signo, de 0 a 2ⁿ − 1'],
['Enteros','7 / 2 = 3 y 7 % 2 = 1'],
['Comparar y guardar','== compara; = guarda'],
['Lógicos','&amp;&amp; las dos; || alguna; ! lo contrario'],
['for','vueltas = (fin − inicio)/paso, redondeando hacia arriba, con «&lt;»'],
['map( )','(x − a) · (d − c)/(b − a) + c, sin decimales'],
['Tiempo','delay detiene; millis( ) solo mira el reloj'],
['Parpadeo','periodo = encendido + apagado; frecuencia = 1000/periodo en ms'],
['Puerto serie','tiempo = caracteres · 10/baudios'],
['Mensaje','letra, número y marca de final']])}`}
];
return {GRP,SABERES,SEC};
};
