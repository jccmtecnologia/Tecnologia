/* ===== Ayuda didáctica · textos del laboratorio de programación de dispositivos ===== */
LAB.help=(function(){
const V={
 edEj:{n:'Ejemplo',s:'—',u:'—',c:'n',t:'Carga un programa de ejemplo en el editor. Puedes modificarlo y volver a ejecutarlo.'},
 edSrc:{n:'Programa',s:'—',u:'—',c:'e',t:'Código en un subconjunto de Python. Los bloques (dentro de if, for, while o def) se sangran con 4 espacios.'},
 fjSel:{n:'Diagrama',s:'—',u:'—',c:'n',t:'Algoritmo representado con símbolos normalizados.'},
 alL:{n:'Lista de números',s:'—',u:'—',c:'e',t:'De 2 a 12 enteros separados por comas que se van a ordenar.'},
 alM:{n:'Método de ordenación',s:'—',u:'—',c:'n',t:'Burbuja compara e intercambia vecinos; selección busca el menor y lo coloca en su sitio.'},
 buN:{n:'Tamaño de la lista',s:'n',u:'—',c:'p',t:'Número de elementos de la lista ordenada 3, 6, 9…'},
 buX:{n:'Número que se busca',s:'x',u:'—',c:'e',t:'Valor que se busca en la lista. Puede no estar.'},
 dpC:{n:'Caso',s:'—',u:'—',c:'n',t:'Función con un error y sus casos de prueba.'},
 dpV:{n:'Versión',s:'—',u:'—',c:'n',t:'Muestra la versión con error o la corregida y ejecuta las pruebas con ella.'},
 dpT:{n:'Tipo de error',s:'—',u:'—',c:'q',t:'Sintaxis: no arranca. Ejecución: se interrumpe. Lógico: termina con un resultado erróneo.'},
 c1e:{n:'Expresión',s:'—',u:'—',c:'e',t:'Operaciones con números, cadenas y booleanos, como 2 ** 10 o 7 > 3 and 2 == 2.'},
 c2a:{n:'Inicio',s:'a',u:'—',c:'p',t:'Primer valor de range (incluido).'},c2b:{n:'Fin',s:'b',u:'—',c:'p',t:'Valor en el que se para (no incluido).'},c2c:{n:'Paso',s:'c',u:'—',c:'p',t:'Cuánto aumenta (o disminuye, si es negativo) en cada vuelta.'},
 c3n:{n:'Elementos',s:'n',u:'—',c:'p',t:'Tamaño de la lista en la que se busca.'},c4n:{n:'Elementos',s:'n',u:'—',c:'p',t:'Tamaño de la lista que se ordena.'},
 c5e:{n:'Expresión lógica',s:'—',u:'—',c:'e',t:'Expresión con las variables A y B y los operadores and, or y not.'},
 c6a:{n:'a',s:'a',u:'—',c:'p',t:'Primer número.'},c6b:{n:'b',s:'b',u:'—',c:'p',t:'Segundo número.'}};
const KPI={};
const THEO={editor:'datos',flujo:'flujo',alg:'algoritmos',depura:'depuracion',calculos:'formulario'};
const H={
editor:{icon:'⌨️',title:'Simulación 1 · Editor y ejecución paso a paso',intro:`<p>Escribe un programa o carga un ejemplo y ejecútalo. Después recórrelo paso a paso: verás la línea activa, el valor y el tipo de cada variable, y lo que el programa escribe. Si hay un error, aparece su tipo y la línea.</p>`,vars:['edEj','edSrc'],tech:`<div class="eqb">tipos: int, float, str, bool · operadores: + − * / // % ** · comparaciones · and, or, not · estructuras: if/elif/else, while, for … in range(), def/return</div>`},
flujo:{icon:'🔀',title:'Simulación 2 · Diagramas de flujo',intro:`<p>Elige un diagrama, escribe los datos de entrada y recórrelo símbolo a símbolo. Su programa equivalente en Python se ejecuta con los mismos datos para comprobar que la salida coincide.</p>`,vars:['fjSel'],tech:`<div class="eqb">óvalo: inicio y fin · paralelogramo: entrada y salida · rectángulo: proceso · rombo: decisión (sí / no) · flecha que vuelve: bucle</div>`},
alg:{icon:'📊',title:'Simulación 3 · Algoritmos',intro:`<p>Ordena una lista paso a paso con dos métodos y cuenta comparaciones e intercambios. Después compara la búsqueda lineal con la binaria en una lista ordenada.</p>`,vars:['alL','alM','buN','buX'],tech:`<div class="eqb">burbuja y selección: n(n − 1)/2 comparaciones · lineal: hasta n comparaciones · binaria: hasta ⌊log₂ n⌋ + 1</div>`},
depura:{icon:'🐞',title:'Simulación 4 · Pruebas y depuración',intro:`<p>Cada caso es una función con un error y unos casos de prueba. Compara las dos versiones y clasifica el error.</p>`,vars:['dpC','dpV','dpT'],tech:`<div class="eqb">prueba: resultado obtenido = resultado esperado · casos límite: 0, 1, negativos, el primero y el último</div>`},
calculos:{icon:'🧮',title:'Calculadora',intro:`<p>Seis cálculos: evaluar una expresión, valores de range, comparaciones de búsqueda y de ordenación, tabla de verdad y MCD por Euclides.</p>`,vars:['c1e','c2a','c2b','c2c','c3n','c4n','c5e','c6a','c6b'],tech:`<div class="eqb">range(a, b, c): a, a + c, a + 2c … sin llegar a b · MCD(a, b) = MCD(b, a % b)</div>`},
teoria:{icon:'📖',title:'Recorrido teórico D',intro:`<p>Teoría del bloque D de Desarrollo Digital: herramientas, estructuras de un lenguaje, datos y operadores, control de flujo, funciones, diagramas de flujo, pseudocódigo, algoritmos, diseño de aplicaciones y depuración.</p>`,vars:[],tech:''},
retos:{icon:'🏆',title:'Retos y test',intro:`<p>Tests de al menos 10 preguntas y retos con datos aleatorios por simulación, y una prueba general que mezcla todo.</p>`,vars:[],tech:''}};
return {V,KPI,THEO,H};
})();
