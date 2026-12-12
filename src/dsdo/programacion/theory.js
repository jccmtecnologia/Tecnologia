/* ===== Recorrido teórico D · Programación de dispositivos ===== */
LAB.theory=function(h){
const {eq,tip,warn,ev,tbl,fig,det}=h;
const ej=(t,b)=>`<div class="tip">📝 <b>${t}.</b> ${b}</div>`;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const code=s=>`<pre class="code">${s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</pre>`;
const GRP=['Punto de partida','Herramientas y lenguaje','Elementos de un programa','Diagramas y algoritmos','Diseño y depuración','Práctica y consulta'];
const SABERES=[
 ['Herramientas para crear programas y aplicaciones','herramientas','editor','teoria','t'],
 ['Estructuras básicas de un lenguaje de programación','lenguaje','editor','editor','t'],
 ['Datos, variables y operaciones aritméticas y lógicas','datos','editor','editor','p'],
 ['Condicionales y bucles','control','editor','editor','p'],
 ['Funciones','funciones','depura','depura','p'],
 ['Diagramas de flujo','flujo','flujo','flujo','p'],
 ['Pseudocódigo y traducción a un lenguaje','pseudocodigo','flujo','flujo','t'],
 ['Algoritmos para la resolución de problemas: búsqueda y ordenación','algoritmos','alg','alg','p'],
 ['Diseño de aplicaciones','diseno','alg','teoria','t'],
 ['Pruebas y depuración','depuracion','depura','depura','p']];
const SEC=[
{id:'inicio',g:0,t:'Ficha de la materia y ruta de estudio',html:()=>`
<p>Este recorrido cubre el bloque D, <b>Programación de dispositivos</b>, de <b>Desarrollo Digital</b>, materia optativa de 1.º de Bachillerato en Castilla-La Mancha (Decreto 83/2022). Se relaciona con los criterios <b>4.1</b> (seleccionar el entorno de programación adecuado para desarrollar y depurar programas) y <b>4.2</b> (diseñar programas sencillos que resuelvan necesidades concretas, creando algoritmos específicos).</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Saberes del bloque D: <b>D.01</b> herramientas para crear programas o aplicaciones; <b>D.02</b> estructuras básicas de un lenguaje; <b>D.03</b> elementos de un programa: datos, variables, operaciones aritméticas y lógicas, funciones, bucles y condicionales; <b>D.04</b> diagramas de flujo; <b>D.05</b> algoritmos, diseño de aplicaciones y depuración.</li>
<li>Los programas se ejecutan en un intérprete propio de un subconjunto de Python (sin listas ni input). Es una copia independiente del que usa Tecnología e Ingeniería I.</li>
<li>Materia sin prueba de acceso asociada: el laboratorio no incluye simulacro.</li>
<li>El catálogo curricular de la materia está en <b>borrador</b>, pendiente de la conformidad docente. El laboratorio no depende de él.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Herramientas y estructura de un programa.</li><li>Datos, operadores, condicionales, bucles y funciones (simulación 1).</li><li>Diagramas de flujo y pseudocódigo (simulación 2).</li><li>Algoritmos de búsqueda y ordenación (simulación 3).</li><li>Diseño de aplicaciones, pruebas y depuración (simulación 4).</li><li>Calculadora, cuestiones resueltas, banco de problemas y test.</li></ol>
<h4>Mapa de saberes</h4><!--MAPA-->`,go:{tab:'editor',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'herramientas',g:1,t:'Herramientas para programar',html:()=>`
${kf(FIG.bloques(),'El mismo programa con bloques y con texto.')}
${tbl(['Herramienta','Para qué sirve','Ejemplos'],[
['Entornos de bloques','Aprender la lógica sin errores de escritura; programar robots y placas','Scratch, MakeCode, mBlock'],
['Editores e IDE','Escribir, ejecutar y depurar código con ayudas (colores, autocompletado, depurador)','Thonny, Visual Studio Code, IDLE'],
['Entornos en línea','Programar desde el navegador, sin instalar nada','Notebooks, editores web de Python'],
['Creadores de aplicaciones','Apps para móvil con bloques o con poco código','App Inventor, Thunkable'],
['Control de versiones','Guardar el historial de cambios y colaborar','Git, GitHub']])}
<p>Un lenguaje <b>interpretado</b> (Python, JavaScript) se ejecuta línea a línea con un intérprete; uno <b>compilado</b> (C, C++) se traduce antes a código máquina. Para elegir el entorno se tiene en cuenta el dispositivo de destino (ordenador, móvil, placa), la experiencia y la comunidad que hay detrás.</p>`,go:{tab:'editor',l:'Abrir el editor',quiz:'teoria'},k:'D.01'},
{id:'lenguaje',g:1,t:'Estructura de un programa',html:()=>`
<p>Un lenguaje tiene una <b>sintaxis</b> (cómo se escribe) y una <b>semántica</b> (qué hace cada instrucción). En Python:</p>
<ul><li>Cada instrucción va en una línea; los <b>bloques</b> (lo que está dentro de un if, un bucle o una función) se marcan con la <b>sangría</b> (4 espacios) tras una línea que termina en «:».</li>
<li>Los <b>comentarios</b> empiezan por # y el intérprete los ignora.</li>
<li>Las <b>palabras reservadas</b> (if, else, while, for, def, return, True, False…) no se pueden usar como nombres.</li>
<li>Los nombres distinguen mayúsculas: <i>Total</i> y <i>total</i> son variables distintas.</li></ul>
${code('# Programa: saludo\nnombre = "Ada"          # asignación\nif len(nombre) > 2:     # selección\n    print("Hola,", nombre)')}
<p>Cualquier algoritmo se puede escribir con tres estructuras: <b>secuencia</b>, <b>selección</b> y <b>repetición</b>.</p>`,go:{tab:'editor',l:'Probar en la Simulación 1',quiz:'editor'},k:'D.02'},
{id:'datos',g:2,t:'Datos, variables y operadores',html:()=>`
${tbl(['Tipo','Ejemplos','Uso'],[['int (entero)','7, −3, 2026','contar, índices'],['float (decimal)','3.14, 0.5','medidas'],['str (cadena)','"Hola", \'42\'','texto'],['bool (lógico)','True, False','condiciones']])}
<p>Una <b>variable</b> es un nombre que guarda un valor; la <b>asignación</b> (=) le da un valor nuevo. No confundas = (asignar) con == (comparar).</p>
${tbl(['Operadores','Ejemplo','Resultado'],[['+ − * /','7 / 2','3.5'],['// (división entera) y % (resto)','17 // 5 · 17 % 5','3 · 2'],['** (potencia)','2 ** 10','1024'],['== != < <= > >=','7 > 3','True'],['and · or · not','True and not False','True']])}
${eq('precedencia: ( ) → ** → * / // % → + − → comparaciones → not → and → or')}
${ej('17 // 5 + 17 % 5 * 2','= 3 + 2 · 2 = <b>7</b>: primero // y %, luego *, y al final +.')}
<p>Las funciones <b>int()</b>, <b>float()</b> y <b>str()</b> convierten de un tipo a otro: int("42") vale 42 y str(42) vale "42".</p>`,go:{tab:'editor',l:'Evaluar en la Simulación 1',quiz:'editor'},k:'D.03'},
{id:'control',g:2,t:'Condicionales y bucles',html:()=>`
${code('if nota >= 5:\n    print("Aprobado")\nelif nota >= 4.5:\n    print("Casi")\nelse:\n    print("Suspenso")')}
${kf(FIG.flujo(ALG.FLUJOS[4],null),'Una cadena if / elif / else en diagrama: cada «no» lleva a la siguiente condición.')}
<p><b>for</b> repite un número conocido de veces; <b>range(a, b, c)</b> da a, a + c, a + 2c… sin llegar a b. <b>while</b> repite mientras se cumpla una condición: algo dentro del bucle debe hacer que deje de cumplirse o será un <b>bucle infinito</b>.</p>
${code('suma = 0                 # acumulador\nfor i in range(1, 11):\n    suma = suma + i\n\nx = 1\nveces = 0                # contador\nwhile x <= 1000:\n    x = x * 2\n    veces += 1')}
${tip('Un <b>contador</b> suma 1 en cada vuelta; un <b>acumulador</b> va sumando valores. Ambos se inicializan antes del bucle.')}`,go:{tab:'editor',l:'Ejecutar bucles en la Simulación 1',quiz:'editor'},k:'D.03'},
{id:'funciones',g:2,t:'Funciones',html:()=>`
<p>Una <b>función</b> agrupa instrucciones con un nombre, recibe <b>parámetros</b> y devuelve un resultado con <b>return</b>. Sirve para no repetir código, dividir el problema en partes y probar cada parte por separado.</p>
${code('def area(base, altura):\n    return base * altura\n\nprint(area(4, 2.5))   # 10.0')}
<p>Las variables creadas dentro de una función son <b>locales</b>: no existen fuera de ella. Python trae funciones predefinidas (print, len, abs, max, min, round…) y muchas más en sus <b>módulos</b> (math, random…).</p>`,go:{tab:'depura',l:'Probar funciones en la Simulación 4',quiz:'depura'},k:'D.03'},
{id:'flujo',g:3,t:'Diagramas de flujo',html:()=>`
${kf(FIG.simbolos(),'Símbolos normalizados.')}
<p>Reglas: un solo inicio y un solo fin, flechas de arriba abajo y de izquierda a derecha, cada decisión con dos salidas (sí y no) y textos breves dentro de cada símbolo.</p>
${kf(FIG.flujoEj(),'Suma de 1 a n: la flecha que vuelve a la decisión forma el bucle.')}
${tbl(['En el diagrama','En Python'],[['Proceso','asignación o cálculo'],['Decisión sin vuelta atrás','if / else'],['Decisión con una flecha que vuelve','while'],['Entrada / salida','datos de entrada / print']])}`,go:{tab:'flujo',l:'Recorrer diagramas en la Simulación 2',quiz:'flujo'},k:'D.04'},
{id:'pseudocodigo',g:3,t:'Pseudocódigo',html:()=>`
<p>El <b>pseudocódigo</b> describe un algoritmo con palabras, sin la sintaxis estricta de un lenguaje. Es un paso intermedio entre la idea y el programa.</p>
<div class="vrow">${code('Algoritmo Factorial\n  Leer n\n  f ← 1\n  Mientras n > 1 hacer\n    f ← f · n\n    n ← n − 1\n  FinMientras\n  Escribir f\nFinAlgoritmo')}${code('n = 5\nf = 1\nwhile n > 1:\n    f = f * n\n    n = n - 1\nprint(f)')}</div>`,go:{tab:'flujo',l:'Ver el factorial en la Simulación 2',quiz:'flujo'},k:'D.04'},
{id:'algoritmos',g:3,t:'Algoritmos: búsqueda y ordenación',html:()=>`
<p>Un <b>algoritmo</b> es finito (termina), preciso (cada paso está claro) y tiene entradas y salidas. Para un mismo problema hay algoritmos más y menos <b>eficientes</b>: se comparan contando las operaciones que hacen según el tamaño n de los datos.</p>
${kf(FIG.pasadasEj(),'Burbuja: tras la primera pasada, el mayor (9) ya está al final.')}
${kf(FIG.binariaEj(),'Búsqueda binaria de 52: cada paso descarta la mitad.')}
${tbl(['Algoritmo','Idea','Comparaciones (peor caso)'],[['Búsqueda lineal','Mirar uno a uno','n'],['Búsqueda binaria','Comparar con el centro y descartar la mitad (lista ordenada)','⌊log₂ n⌋ + 1'],['Burbuja','Intercambiar vecinos desordenados en n − 1 pasadas','n(n − 1)/2'],['Selección','Buscar el menor y colocarlo','n(n − 1)/2']])}
${ej('Mil elementos','Lineal: hasta 1000 comparaciones; binaria: hasta 10. Ordenar 1000 elementos por burbuja: 499 500 comparaciones.')}`,go:{tab:'alg',l:'Comparar en la Simulación 3',quiz:'alg'},k:'D.05'},
{id:'diseno',g:4,t:'Diseño de aplicaciones',html:()=>`
${kf(FIG.ciclo(),'Ciclo de desarrollo.')}
<ul><li><b>Análisis:</b> qué problema se resuelve, para quién, con qué datos de entrada y qué salida se espera.</li>
<li><b>Diseño:</b> descomponer el problema en partes (funciones), elegir el algoritmo y dibujar la interfaz (bocetos y prototipos).</li>
<li><b>Codificación:</b> nombres claros, comentarios y funciones cortas.</li>
<li><b>Pruebas y mantenimiento:</b> comprobar con casos variados, corregir y mejorar con lo que piden los usuarios.</li></ul>
${tip('Divide y vencerás: un problema grande se resuelve como varios pequeños. Cada función se prueba sola antes de unirla al resto.')}`,go:{tab:'depura',l:'Probar funciones en la Simulación 4',quiz:'teoria'},k:'D.05'},
{id:'depuracion',g:4,t:'Pruebas y depuración',html:()=>`
${tbl(['Tipo de error','Qué pasa','Ejemplo'],[['De sintaxis','El programa no arranca','falta «:» o un paréntesis'],['De ejecución','Se interrumpe al llegar a la línea','división entre 0, variable sin definir, bucle sin fin'],['Lógico','Termina, pero el resultado es incorrecto','range(1, n) en vez de range(1, n + 1)']])}
<p>Técnicas: hacer una <b>traza</b> (ejecutar paso a paso anotando las variables), añadir <b>print</b> para ver valores intermedios, usar el <b>depurador</b> del entorno con puntos de ruptura y preparar <b>casos de prueba</b> con el resultado esperado.</p>
${warn('Prueba los casos límite: 0, 1, números negativos, el primer y el último valor de un rango, y datos que no deberían aceptarse.')}`,go:{tab:'depura',l:'Depurar en la Simulación 4',quiz:'depura'},k:'D.05'},
{id:'resueltos',g:5,t:'Cuestiones resueltas',html:()=>`
${det('1 · ¿Cuánto vale 17 // 5 + 17 % 5 * 2?',`<div class="eqb">17 // 5 = 3 · 17 % 5 = 2 · 3 + 2 · 2 = <b>7</b></div>`)}
${det('2 · ¿Qué valores da range(2, 20, 3) y cuánto suman?',`<div class="eqb">2, 5, 8, 11, 14, 17: <b>6 valores</b> que suman <b>57</b></div>`)}
${det('3 · ¿Cuántas vueltas da «x = 1; while x <= 1000: x = x * 2»? ¿Con qué valor termina x?',`<div class="eqb">x pasa por 2, 4 … 512, 1024: <b>10 vueltas</b> y termina en <b>1024</b></div>`)}
${det('4 · ¿Cuántas comparaciones hace, como máximo, una búsqueda binaria en 1000 elementos?',`<div class="eqb">⌊log₂ 1000⌋ + 1 = 9 + 1 = <b>10</b></div>`)}
${det('5 · ¿Cuántas comparaciones hace el método de la burbuja con 10 elementos?',`<div class="eqb">10 · 9 / 2 = <b>45</b> en 9 pasadas</div>`)}
${det('6 · Calcula el MCD de 252 y 105 por Euclides.',`<div class="eqb">252 = 2 · 105 + 42 · 105 = 2 · 42 + 21 · 42 = 2 · 21 + 0 ⇒ MCD = <b>21</b></div>`)}`},
{id:'banco',g:5,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:5,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Tipos','int, float, str, bool · int(), float(), str() convierten'],
['Operadores','+ − * / // % ** · == != &lt; &lt;= &gt; &gt;= · and or not'],
['Estructuras','secuencia · selección (if/elif/else) · repetición (for, while)'],
['range(a, b, c)','a, a + c… sin llegar a b'],
['Funciones','def nombre(parámetros): … return resultado'],
['Diagramas','óvalo, paralelogramo, rectángulo, rombo y flechas'],
['Búsqueda','lineal ≤ n · binaria ≤ ⌊log₂ n⌋ + 1 (lista ordenada)'],
['Ordenación','burbuja y selección: n(n − 1)/2 comparaciones'],
['Errores','sintaxis · ejecución · lógico'],
['Euclides','MCD(a, b) = MCD(b, a % b) hasta que b = 0']])}`}
];
return {GRP,SABERES,SEC};
};
