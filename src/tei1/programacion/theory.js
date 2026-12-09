/* ===== Recorrido teórico E · Sistemas informáticos. Programación ===== */
LAB.theory=function(h){
const {eq,tip,warn,ev,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const code=s=>`<pre class="code">${s}</pre>`;
const GRP=['Punto de partida','Fundamentos y desarrollo','Control, funciones y pruebas','Internet de las cosas','Práctica y consulta'];
const SABERES=[
 ['Fundamentos de la programación textual: características, elementos y lenguajes (E.01)','fundamentos','tipos','tipos','t'],
 ['Variables, tipos de datos y expresiones','tipos','tipos','tipos','p'],
 ['Proceso de desarrollo: edición, compilación o interpretación y ejecución (E.02)','desarrollo','traza','teoria','t'],
 ['Estructuras de control y traza paso a paso de un programa (criterio 5.3)','control','traza','traza','p'],
 ['Pruebas y depuración de programas (E.02)','depuracion','depura','depura','p'],
 ['Modularización: funciones (E.02)','funciones','depura','depura','p'],
 ['Tecnologías emergentes: internet de las cosas. Aplicación a proyectos (E.03)','iot','iot','iot','p'],
 ['Protocolos de comunicación de redes de dispositivos (E.04)','protocolos','iot','iot','p']];
const SEC=[
{id:'inicio',g:0,t:'Ficha de la materia y ruta de estudio',html:()=>`
<p>Este recorrido cubre el bloque E (<b>Sistemas informáticos. Programación</b>) de <b>Tecnología e Ingeniería I</b> en Castilla-La Mancha. Se relaciona con el criterio de evaluación <b>5.3</b>: conocer y comprender conceptos básicos de programación textual, mostrando el progreso paso a paso de la ejecución de un programa a partir de un estado inicial y prediciendo su estado final tras la ejecución.</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Es un laboratorio de <b>1.º de Bachillerato</b>: no hay prueba de acceso asociada, por lo que no incluye simulacro.</li>
<li>Los programas se escriben en un <b>subconjunto de Python</b> (variables, operadores, if, while, for, funciones y print) que ejecuta un intérprete propio con traza. No es un entorno de desarrollo completo ni sustituye a programar en un ordenador.</li>
<li>El currículo oficial recoge cuatro saberes en este bloque (E.01 a E.04). El laboratorio los desglosa en unidades didácticas; esa división es una propuesta de trabajo, no una división oficial.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Fundamentos, variables, tipos y expresiones (simulación 1).</li><li>Estructuras de control y traza (simulación 2).</li><li>Pruebas, depuración y funciones (simulación 3).</li><li>Internet de las cosas y protocolos (simulación 4).</li><li>Cuestiones resueltas, banco de problemas y test.</li></ol>
<h4>Mapa de saberes</h4><!--MAPA-->`,go:{tab:'tipos',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'fundamentos',g:1,t:'Fundamentos de la programación textual: elementos y lenguajes',k:'E.01',html:()=>`
<p>Un <b>programa</b> es una secuencia de instrucciones escritas en un <b>lenguaje de programación</b> para que las ejecute un ordenador. Un lenguaje <b>textual</b> usa palabras y símbolos escritos (Python, C, JavaScript) frente a los lenguajes de bloques o gráficos.</p>
${tbl(['Elemento','Qué es','Ejemplo'],[['Variable','Nombre asociado a un valor guardado en memoria','<code>n = 5</code>'],['Tipo de dato','Clase del valor: int, float, str, bool','<code>3</code>, <code>3.0</code>, <code>"tres"</code>, <code>True</code>'],['Operador','Símbolo que combina valores','<code>+  -  *  /  //  %  **</code>'],['Expresión','Combinación de valores, variables y operadores que da un valor','<code>2 * n + 1</code>'],['Entrada y salida','Leer datos y mostrar resultados','<code>print(n)</code>']])}
<p><b>Precedencia.</b> Se evalúa primero lo que está entre paréntesis, después <b>**</b>, luego <b>* / // %</b>, luego <b>+ −</b>, después las comparaciones y por último <b>not</b>, <b>and</b> y <b>or</b>. Con operandos enteros, <b>/</b> siempre da un decimal, mientras que <b>//</b> da el cociente entero y <b>%</b> el resto: a = (a // b)·b + a % b.</p>
${eq('7 // 2 = 3 · 7 % 2 = 1 · 7 / 2 = 3,5 (float)')}
${tip('Lenguajes interpretados y compilados','Un intérprete traduce y ejecuta el programa línea a línea (Python, JavaScript). Un compilador traduce todo el programa a código máquina antes de ejecutarlo (C, C++). El primero facilita probar; el segundo suele ejecutarse más deprisa.')}`,go:{tab:'tipos',l:'Probar tipos y expresiones',quiz:'tipos'}},
{id:'tipos',g:1,t:'Variables, tipos de datos y representación binaria',k:'E.01',html:()=>`
<p>Una variable es una caja de memoria con un nombre; el tipo del valor decide qué operaciones se pueden hacer. Sumar un entero con un texto da un <b>TypeError</b>. Los ordenadores guardan todo en <b>binario</b>: con n bits hay 2<sup>n</sup> valores distintos (de 0 a 2<sup>n</sup> − 1).</p>
${kf(FIG.memEj(),'Variables en memoria.')}
${tbl(['Decimal','Binario','Hexadecimal'],[['5','101','5'],['10','1010','A'],['181','10110101','B5'],['255','11111111','FF']])}
${warn('Con enteros y decimales no es lo mismo','<code>0.1 + 0.2</code> da 0,30000000000000004 porque los decimales se guardan en binario con una precisión limitada. Para comparar decimales conviene tolerar un pequeño error.')}`,go:{tab:'tipos',l:'Ir a la Simulación 1',quiz:'tipos'}},
{id:'desarrollo',g:1,t:'Proceso de desarrollo de un programa',k:'E.02',html:()=>`
<p>Crear un programa es un proceso con varias etapas que se repiten: <b>editar</b> el código, <b>traducirlo</b> (compilar o interpretar), <b>ejecutarlo</b>, <b>probarlo</b> y <b>depurarlo</b>. Antes de escribir código conviene entender el problema y diseñar un <b>algoritmo</b>: una secuencia finita de pasos que resuelve el problema.</p>
${kf(FIG.ciclo(),'Ciclo de desarrollo.')}
<ol><li><b>Analizar</b> el problema: datos de entrada y resultado esperado.</li><li><b>Diseñar</b> el algoritmo (lista de pasos o diagrama de flujo).</li><li><b>Codificar</b> el algoritmo en el lenguaje elegido.</li><li><b>Probar</b> con casos cuyo resultado se conoce.</li><li><b>Depurar</b> los errores y volver a probar.</li></ol>`,go:{tab:'traza',l:'Seguir un programa paso a paso',quiz:'teoria'}},
{id:'control',g:2,t:'Estructuras de control y traza de un programa',k:'E.02',html:()=>`
<p>Un programa combina tres estructuras: la <b>secuencia</b> (una instrucción tras otra), la <b>selección</b> (<code>if</code>, <code>elif</code>, <code>else</code>) y la <b>repetición</b> (<code>while</code> y <code>for</code>). En Python el bloque de cada estructura se marca con la <b>sangría</b>.</p>
${code('n = 5\nf = 1\nwhile n > 1:\n    f = f * n\n    n = n - 1\nprint(f)')}
<p>La <b>traza</b> muestra la ejecución paso a paso: partiendo de un <b>estado inicial</b> (n = 5, f = 1) cada vuelta cambia el estado hasta el <b>estado final</b> (n = 1, f = 120).</p>
${tbl(['Vuelta','n antes','f','n después'],[['1','5','5','4'],['2','4','20','3'],['3','3','60','2'],['4','2','120','1']])}
${tip('Cómo predecir el estado final','Haz una tabla con una columna por variable y una fila por vuelta. Anota la condición del bucle en cada vuelta: el bucle termina cuando la condición pasa a ser falsa. Si nunca se hace falsa, el programa no termina (bucle infinito).')}`,go:{tab:'traza',l:'Ir a la Simulación 2',quiz:'traza'}},
{id:'depuracion',g:2,t:'Pruebas y depuración',k:'E.02',html:()=>`
<p>Un programa solo es fiable si se ha <b>probado</b>. Una prueba es una llamada con unos datos y un resultado esperado que se compara con el obtenido. Hay que probar casos normales y también <b>casos límite</b> (cero, el mayor valor, una lista vacía).</p>
${tbl(['Tipo de error','Cuándo aparece','Ejemplo'],[['Sintaxis','Antes de ejecutar: el programa no arranca','Falta «:» tras <code>def f(x)</code>'],['Ejecución','Durante la ejecución: se interrumpe','<code>7 / 0</code> da ZeroDivisionError'],['Lógico','El programa acaba pero el resultado es erróneo','<code>range(1, n)</code> no llega a n']])}
<p>Para <b>depurar</b>: reproducir el fallo con un caso concreto, hacer la traza, localizar la primera línea en la que el estado deja de ser el esperado y corregir esa línea. Después se vuelven a pasar <b>todas</b> las pruebas.</p>`,go:{tab:'depura',l:'Ir a la Simulación 3',quiz:'depura'}},
{id:'funciones',g:2,t:'Modularización: funciones',k:'E.02',html:()=>`
<p>Una <b>función</b> es un bloque de código con nombre que recibe <b>parámetros</b> y devuelve un resultado con <code>return</code>. Permite <b>modularizar</b>: dividir un problema grande en partes pequeñas que se escriben, se prueban y se reutilizan por separado.</p>
${code('def cuadrado(x):\n    return x * x\n\ntotal = cuadrado(3) + cuadrado(4)\nprint(total)')}
<p>Al llamar a <code>cuadrado(3)</code> se crea un entorno propio donde <code>x = 3</code>; al volver, el resultado 9 sustituye a la llamada. El programa imprime 25. Las variables de una función son <b>locales</b>: no existen fuera de ella.</p>
${tip('Ventajas de modularizar','Menos código repetido, errores más fáciles de localizar, partes reutilizables y trabajo en equipo repartiendo funciones.')}`,go:{tab:'depura',l:'Probar funciones en la Simulación 3',quiz:'depura'}},
{id:'iot',g:3,t:'Internet de las cosas',k:'E.03',html:()=>`
<p>El <b>internet de las cosas</b> (IoT) conecta objetos cotidianos con sensores y actuadores a una red para medir, decidir y actuar a distancia. Un sistema IoT típico tiene cuatro partes: <b>sensores</b> que miden, un <b>dispositivo</b> con un programa que procesa, una <b>red</b> que transporta los datos y una <b>plataforma</b> que los almacena y muestra.</p>
${kf(FIG.mqttEj(),'Publicación y suscripción MQTT.')}
<p>Cada mensaje lleva una <b>carga útil</b> y unas <b>cabeceras</b> de los protocolos. Si el sensor envía cada T segundos, genera 86 400 / T mensajes al día; el volumen es mensajes · bytes por mensaje. Reducir la frecuencia o agrupar medidas ahorra datos y energía.</p>
${eq('mensajes al día = 86 400 / T · bytes al día = mensajes · (carga + cabeceras)')}
<p>Un <b>conversor analógico-digital</b> de n bits distingue 2<sup>n</sup> niveles: su resolución es V<sub>ref</sub> / 2<sup>n</sup>. Con 10 bits y 5 V cada código vale unos 4,9 mV.</p>
${warn('Seguridad y privacidad','Un dispositivo conectado puede ser atacado: contraseñas por defecto, firmware sin actualizar y datos sin cifrar son riesgos habituales.')}`,go:{tab:'iot',l:'Ir a la Simulación 4',quiz:'iot'}},
{id:'protocolos',g:3,t:'Protocolos de comunicación de redes de dispositivos',k:'E.04',html:()=>`
<p>Un <b>protocolo</b> es un conjunto de reglas que fijan cómo se intercambian los datos. Entre dispositivos cercanos se usan buses serie; hacia internet, protocolos de mensajería.</p>
${tbl(['Protocolo','Hilos de datos','Rasgos'],[['UART (serie asíncrono)','2 (TX y RX)','Sin reloj común: ambos acuerdan la velocidad en baudios; trama con inicio, datos, paridad opcional y parada'],['I2C','2 (SDA y SCL)','Bus compartido; cada dispositivo tiene una dirección de 7 bits'],['SPI','4 (MOSI, MISO, SCK, CS)','Muy rápido; una línea de selección por dispositivo'],['MQTT','Sobre TCP/IP','Publicación y suscripción a temas mediante un broker; QoS 0, 1 y 2']])}
${kf(FIG.tramaEj(),'Trama serie 8N1.')}
<p>Tiempo de una trama: <b>t = bits / baudios</b>. En 8N1 hay 10 bits por byte, de los cuales 8 son útiles (80 %). A 9600 baudios cada byte tarda 1,04 ms.</p>
${eq('bits por trama = 1 + d + P + S · t = (bits por trama · bytes) / baudios')}`,go:{tab:'iot',l:'Calcular tramas en la Simulación 4',quiz:'iot'}},
{id:'resueltos',g:4,t:'Cuestiones resueltas',html:()=>`
${det('1 · ¿Qué valen 47 // 6, 47 % 6 y 47 / 6?',`<div class="eqb">47 // 6 = <b>7</b> · 47 % 6 = <b>5</b> · 47 / 6 = <b>7,8333</b> (float)</div>`)}
${det('2 · Escribe 181 en binario y en hexadecimal.',`<div class="eqb">181 = 128 + 32 + 16 + 4 + 1 ⇒ <b>10110101</b> = 1011 0101 ⇒ <b>B5</b></div>`)}
${det('3 · ¿Cuántos bits hacen falta para representar de 0 a 1000?',`<div class="eqb">2⁹ = 512 &lt; 1001 ≤ 2¹⁰ = 1024 ⇒ <b>10 bits</b></div>`)}
${det('4 · Tras ejecutar <code>a = 100; k = 0; while a > 10: a = a // 2; k += 1</code>, ¿cuánto valen a y k?',`<div class="eqb">100 → 50 → 25 → 12 → 6 · 4 vueltas ⇒ <b>a = 6, k = 4</b></div>`)}
${det('5 · ¿Cuánto tarda en enviarse un byte a 9600 baudios en formato 8N1?',`<div class="eqb">Bits por trama = 1 + 8 + 0 + 1 = 10 · t = 10 / 9600 = <b>1,04 ms</b></div>`)}
${det('6 · Un sensor envía 64 bytes por mensaje cada minuto. ¿Cuántos bytes al día?',`<div class="eqb">Mensajes = 86 400 / 60 = 1440 · bytes = 1440 · 64 = <b>92 160 B</b></div>`)}`},
{id:'banco',g:4,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:4,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Operadores','/ da float · a = (a // b)·b + a % b · ** antes que * · and, or, not al final'],
['Tipos','int, float, str, bool · con n bits hay 2ⁿ valores'],
['Desarrollo','Analizar, diseñar, codificar, probar y depurar'],
['Estructuras','Secuencia, selección (if) y repetición (while, for)'],
['Traza','Estado inicial → instrucciones → estado final'],
['Errores','Sintaxis (no arranca), ejecución (se interrumpe) y lógico (resultado erróneo)'],
['Funciones','def nombre(parámetros): … return valor'],
['Serie UART','bits por trama = 1 + d + P + S · t = bits / baudios'],
['IoT','mensajes al día = 86 400 / T · bytes al día = mensajes · bytes por mensaje'],
['Conversor','niveles = 2ⁿ · resolución = Vref / 2ⁿ']])}`}
];
return {GRP,SABERES,SEC};
};
