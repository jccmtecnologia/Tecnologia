/* ===== Ayuda didáctica · textos del laboratorio de programación ===== */
LAB.help=(function(){
const V={
 tpA:{n:'Primer operando',s:'a',u:'—',c:'p',t:'Valor de la variable a. Puede ser negativo, para ver cómo actúan // y % con signos.'},
 tpB:{n:'Segundo operando',s:'b',u:'—',c:'p',t:'Valor de la variable b. Con b = 0 las divisiones dan un error de ejecución.'},
 tpD:{n:'Tipo de los operandos',s:'—',u:'—',c:'n',t:'Con enteros (int) los resultados de +, − y × son enteros; con decimales (float) todos son decimales.'},
 tpE:{n:'Expresión',s:'—',u:'—',c:'n',t:'Texto de una expresión. Se evalúa respetando la precedencia de operadores.'},
 tpEj:{n:'Ejemplo',s:'—',u:'—',c:'n',t:'Expresiones preparadas para probar la precedencia, los tipos y los operadores lógicos.'},
 tzP:{n:'Programa',s:'—',u:'—',c:'n',t:'Programa de ejemplo cuya ejecución se sigue línea a línea.'},
 tzN:{n:'Dato de entrada',s:'N',u:'—',c:'p',t:'Valor inicial que sustituye a N en el programa; cambia el estado inicial y por tanto el final.'},
 tzV:{n:'Variable a predecir',s:'—',u:'—',c:'n',t:'Variable cuyo valor final tienes que predecir.'},
 tzPred:{n:'Predicción',s:'—',u:'—',c:'n',t:'Valor que crees que tendrá la variable al terminar el programa.'},
 dpC:{n:'Caso',s:'—',u:'—',c:'n',t:'Función con un error de sintaxis, de ejecución o lógico, o ya correcta.'},
 dpV:{n:'Versión',s:'—',u:'—',c:'n',t:'La versión con error falla algún caso de prueba; la corregida los supera todos.'},
 ioBd:{n:'Velocidad de transmisión',s:'baud',u:'baudios',c:'p',t:'Símbolos por segundo en la línea serie; en una línea binaria equivale a bits por segundo.'},
 ioDa:{n:'Bits de datos',s:'d',u:'bits',c:'p',t:'Número de bits de información por trama, normalmente 7 u 8.'},
 ioPa:{n:'Paridad',s:'P',u:'—',c:'n',t:'Bit opcional para detectar errores de un solo bit.'},
 ioPs:{n:'Bits de parada',s:'S',u:'bits',c:'p',t:'Marcan el final de la trama; suele ser 1.'},
 ioBy:{n:'Bytes a enviar',s:'N',u:'bytes',c:'p',t:'Cantidad de datos que se transmiten.'},
 ioPl:{n:'Carga útil',s:'—',u:'bytes',c:'p',t:'Bytes de la medida del sensor dentro de cada mensaje.'},
 ioCa:{n:'Cabeceras y protocolo',s:'—',u:'bytes',c:'p',t:'Bytes añadidos por los protocolos de red a cada mensaje: cuanto menor es la carga, mayor es su peso relativo.'},
 ioPe:{n:'Periodo de envío',s:'T',u:'s',c:'t',t:'Tiempo entre dos mensajes consecutivos.'},
 ioDi:{n:'Días',s:'—',u:'días',c:'t',t:'Duración del periodo para el que se calcula el volumen de datos.'},
 ioQ:{n:'Calidad de servicio MQTT',s:'QoS',u:'—',c:'n',t:'0: sin confirmación; 1: confirmado, puede repetirse; 2: entrega única con cuatro paquetes.'},
 adB:{n:'Bits del conversor',s:'n',u:'bits',c:'p',t:'El conversor distingue 2ⁿ niveles.'},
 adV:{n:'Tensión de referencia',s:'Vref',u:'V',c:'p',t:'Tensión máxima que se puede medir.'},
 adX:{n:'Tensión medida',s:'V',u:'V',c:'p',t:'Tensión de entrada que se convierte en un código.'},
 c1n:{n:'Número decimal',s:'N',u:'—',c:'p',t:'Entero positivo que se convierte a binario, octal y hexadecimal.'},
 c2b:{n:'Baudios',s:'baud',u:'baudios',c:'p',t:'Velocidad de la línea serie.'},
 c2d:{n:'Bits de datos',s:'d',u:'bits',c:'p',t:'Bits de información de cada trama.'},
 c2p:{n:'Bits extra',s:'—',u:'bits',c:'p',t:'Paridad más parada (el bit de inicio ya se cuenta).'},
 c2y:{n:'Bytes',s:'N',u:'bytes',c:'p',t:'Cantidad de bytes que se envían.'},
 c3p:{n:'Bytes por mensaje',s:'B',u:'bytes',c:'p',t:'Tamaño total del mensaje, carga útil y cabeceras.'},
 c3t:{n:'Periodo',s:'T',u:'s',c:'t',t:'Segundos entre mensajes.'},
 c3d:{n:'Días',s:'—',u:'días',c:'t',t:'Duración del cálculo.'},
 c4b:{n:'Bits',s:'n',u:'bits',c:'p',t:'Resolución en bits del conversor.'},
 c4v:{n:'Referencia',s:'Vref',u:'V',c:'p',t:'Tensión de fondo de escala.'},
 c4x:{n:'Tensión medida',s:'V',u:'V',c:'p',t:'Debe estar entre 0 y la referencia.'}};
const KPI={};
const THEO={tipos:'fundamentos',traza:'traza',depura:'depuracion',iot:'iot',calculos:'formulario'};
const H={
tipos:{icon:'🔤',title:'Simulación 1 · Variables, tipos y expresiones',intro:`<p>Una variable es un nombre asociado a un valor; el valor tiene un tipo (entero, decimal, texto o lógico). Aquí ves qué resultado y de qué tipo da cada operador con dos números, y puedes evaluar tus propias expresiones.</p>`,vars:['tpA','tpB','tpD','tpE','tpEj'],tech:`<div class="eqb">a = (a // b)·b + (a % b) · «/» da float · «**» antes que «*» · «*» y «//» antes que «+» y «−» · comparaciones antes que not, and y or</div>`},
traza:{icon:'👣',title:'Simulación 2 · Traza paso a paso',intro:`<p>Ejecuta un programa línea a línea. En cada paso se resalta la línea ejecutada y se muestra el estado de las variables. Antes de llegar al final, predice el valor de una variable.</p>`,vars:['tzP','tzN','tzV','tzPred'],tech:`<div class="eqb">estado = valor de todas las variables · cada instrucción transforma el estado · el estado final es el resultado del programa</div>`},
depura:{icon:'🐞',title:'Simulación 3 · Pruebas, depuración y funciones',intro:`<p>Cada función se prueba con casos cuyo resultado se conoce. Compara el resultado esperado con el obtenido, localiza el error y comprueba la versión corregida.</p>`,vars:['dpC','dpV'],tech:`<div class="eqb">error de sintaxis: no arranca · error de ejecución: se interrumpe · error lógico: acaba con un resultado erróneo · prueba superada si obtenido = esperado</div>`},
iot:{icon:'📡',title:'Simulación 4 · Internet de las cosas y protocolos',intro:`<p>Tres cálculos sobre un dispositivo conectado: el tiempo de una trama serie, el volumen de datos de un sensor con su coste en paquetes MQTT y la resolución de un conversor analógico-digital.</p>`,vars:['ioBd','ioDa','ioPa','ioPs','ioBy','ioPl','ioCa','ioPe','ioDi','ioQ','adB','adV','adX'],tech:`<div class="eqb">bits por trama = 1 + d + P + S · t = bits / baudios · mensajes al día = 86 400 / T · niveles = 2<sup>n</sup> · resolución = Vref / 2<sup>n</sup></div>`},
calculos:{icon:'🧮',title:'Calculadora',intro:`<p>Cuatro cálculos con su desarrollo: cambio de base, tiempo de una trama serie, volumen de datos y resolución de un conversor.</p>`,vars:['c1n','c2b','c2d','c2p','c2y','c3p','c3t','c3d','c4b','c4v','c4x'],tech:`<div class="eqb">N = Σ bᵢ·2ⁱ · t = (1 + d + extra)·N / baudios · bytes = (86 400/T)·B·días · resolución = Vref / 2ⁿ</div>`},
teoria:{icon:'📖',title:'Recorrido teórico E',intro:`<p>Teoría del bloque E de Tecnología e Ingeniería I: fundamentos de la programación textual, proceso de desarrollo, estructuras de control, funciones, pruebas y depuración, internet de las cosas y protocolos de comunicación.</p>`,vars:[],tech:''},
retos:{icon:'🏆',title:'Retos y test',intro:`<p>Tests de al menos 10 preguntas y retos con datos aleatorios por simulación, y una prueba general que mezcla todo.</p>`,vars:[],tech:''}};
return {V,KPI,THEO,H};
})();
