/* ===== Ayuda didáctica · textos del laboratorio de sistemas automáticos ===== */
LAB.help=(function(){
const V={
 lzRef:{n:'Referencia (consigna)',s:'r',u:'°C o cm',c:'q',t:'El valor que queremos que tenga la salida: la temperatura del horno o el nivel del depósito.'},
 lzKp:{n:'Ganancia proporcional',s:'Kp',u:'',c:'e',t:'Cuánto actúa el regulador por cada unidad de error. Más Kp, menos error permanente, pero más riesgo de oscilar.'},
 lzHy:{n:'Histéresis',s:'h',u:'°C o cm',c:'t',t:'Separación entre los umbrales de encendido y apagado del todo-nada. Con más histéresis, menos maniobras pero más oscilación.'},
 esPlant:{n:'Proceso G(s)',s:'G',u:'',c:'n',t:'Función de transferencia del proceso. Se cierra el lazo con realimentación unitaria negativa y una ganancia K en serie.'},
 esK:{n:'Ganancia K',s:'K',u:'',c:'e',t:'Parámetro del lazo. Al cambiarlo, los polos del lazo cerrado se mueven: busca el valor a partir del cual el sistema deja de ser estable.'},
 esA1:{n:'Coeficiente de s',s:'a₁',u:'',c:'p',t:'En s² + a₁s + a₀: con a₁ positivo y a₀ positivo, los dos polos tienen la parte real negativa.'},
 esA0:{n:'Término independiente',s:'a₀',u:'',c:'p',t:'En s² + a₁s + a₀. Si es negativo, hay un polo real positivo: inestable.'},
 esP:{n:'Raíz real',s:'a',u:'',c:'q',t:'En (s − a)(s² + bs + c), un polo es s = a. Tiene que ser negativo.'},
 esB:{n:'Coeficiente b',s:'b',u:'',c:'p',t:'Del factor de segundo grado s² + bs + c: b y c deben ser positivos.'},
 esC:{n:'Coeficiente c',s:'c',u:'',c:'p',t:'Del factor de segundo grado s² + bs + c: b y c deben ser positivos.'},
 rgPlant:{n:'Proceso',s:'G(s)',u:'',c:'n',t:'El sistema que se controla: horno (primer orden), motor (con integrador), tercer orden o segundo orden oscilante.'},
 rgKp:{n:'Ganancia proporcional',s:'Kp',u:'',c:'e',t:'Acción proporcional al error: hace el sistema más rápido y reduce el error, pero con exceso aumenta la oscilación.'},
 rgKi:{n:'Ganancia integral',s:'Ki',u:'1/s',c:'q',t:'Acumula el error con el tiempo: elimina el error permanente, aunque puede aumentar la sobreoscilación.'},
 rgKd:{n:'Ganancia derivativa',s:'Kd',u:'s',c:'p',t:'Reacciona a la velocidad con que cambia el error: amortigua las oscilaciones.'},
 rgHy:{n:'Histéresis',s:'h',u:'',c:'t',t:'Banda alrededor de la referencia en la que el todo-nada no cambia de estado.'}
};
const KPI={};
const THEO={lazos:'cerrado',bloques:'bloques',estabilidad:'estabilidad',reguladores:'reguladores',editor:'simplificar',calculos:'criterios'};
const H={
lazos:{icon:'🔁',title:'Simulación 1 · Lazo abierto y lazo cerrado',
 intro:`<p>Dos procesos reales: un <b>horno</b> (temperatura) y un <b>depósito</b> (nivel). En <b>lazo abierto</b> el actuador recibe una orden fija, calculada para las condiciones normales. En <b>lazo cerrado</b> un sensor mide la salida, el comparador calcula el error y el regulador corrige.</p>
 <h4>Cómo usarla</h4><ol><li>Deja que el proceso llegue a la referencia en lazo abierto y provoca una <b>perturbación</b>: la salida se desvía y nadie la corrige.</li><li>Pasa a lazo cerrado con todo-nada: la salida vuelve, oscilando alrededor de la referencia.</li><li>Prueba el proporcional: no oscila, pero deja un pequeño <b>error permanente</b> que baja al subir Kp.</li><li>Pulsa cada bloque del diagrama para ver su función.</li></ol>`,
 vars:['lzRef','lzKp','lzHy'],
 tech:`<h4>Modelos</h4><div class="eqb">Horno: C·dT/dt = P − (T − T<sub>amb</sub>)/R · τ = R·C = 10 min<br>Depósito: A·dh/dt = Q<sub>entrada</sub> − Q<sub>salida</sub> · Q<sub>salida</sub> ∝ √h</div><p>Lazo abierto: la potencia (o el caudal) se calcula una vez para las condiciones normales. Proporcional: u = Kp·e, limitada entre 0 y el máximo del actuador.</p>`},
bloques:{icon:'🧩',title:'Simulación 2 · Álgebra de bloques',
 intro:`<p>Diagramas aleatorios de hasta 5 bloques, como en la PAU. Los grupos que se pueden reducir aparecen <b>resaltados</b>: púlsalos para sustituirlos por un solo bloque. Cada paso queda anotado con su regla.</p><ol><li>Empieza por dentro: lazos internos y bloques en serie.</li><li>Antes de resolver, escribe tu respuesta en «Hazlo tú antes» y compruébala.</li><li>Con «Funciones de s» los bloques tienen números y verás también los polos.</li></ol>`,
 vars:[],
 tech:`<div class="eqb">Serie: G₁·G₂ · Paralelo: G₁ ± G₂ · Realimentación: G/(1 ∓ G·H)</div><p>La app trabaja con álgebra simbólica: multiplica numerador y denominador para quitar las fracciones anidadas y simplifica los factores comunes.</p>`},
estabilidad:{icon:'📍',title:'Simulación 3 · Estabilidad',
 intro:`<p>Los <b>polos</b> son las raíces de la ecuación característica. Si todos están a la izquierda del eje imaginario (parte real negativa), la respuesta al escalón se estabiliza; si alguno pasa a la derecha, crece sin límite.</p><ol><li>«Lazo cerrado con K»: mueve K y mira cómo se desplazan los polos; la barra verde marca el rango estable.</li><li>«Segundo orden»: comprueba que basta con que los coeficientes sean positivos.</li><li>«Tercer orden factorizado»: el caso de la PAU, sin Ruffini.</li></ol>`,
 vars:['esPlant','esK','esA1','esA0','esP','esB','esC'],
 tech:`<div class="eqb">Estable ⇔ Re(polos) &lt; 0 · 2.º orden: coeficientes del mismo signo<br>3.er orden (Routh): a₃, a₂, a₁, a₀ &gt; 0 y a₂·a₁ &gt; a₃·a₀</div><p>El rango de K se calcula buscando los valores de K que anulan algún coeficiente o el determinante de Hurwitz y comprobando la estabilidad entre ellos.</p>`},
reguladores:{icon:'🎛️',title:'Simulación 4 · Reguladores',
 intro:`<p>Compara reguladores sobre cuatro procesos. Se aplica un escalón en la referencia y, a mitad de la prueba, una perturbación de carga.</p><ol><li>Con el horno y un P, mira el error permanente; súbelo y mira cómo baja.</li><li>Añade la integral (PI): el error desaparece.</li><li>Con el tercer orden, sube Kp hasta que el lazo se vuelva inestable.</li><li>Con el segundo orden oscilante, añade derivativa.</li></ol>`,
 vars:['rgPlant','rgKp','rgKi','rgKd','rgHy'],
 tech:`<div class="eqb">u(t) = Kp·e + Ki·∫e dt + Kd·de/dt · e<sub>ss</sub> (P, escalón) = 1/(1 + Kp·G(0))</div><p>Simulación numérica en el tiempo (Runge-Kutta). La derivativa se filtra para evitar picos.</p>`},
editor:{icon:'🛠️',title:'Editor de diagramas de bloques',
 intro:`<p>Monta cualquier diagrama con una entrada, una salida, bloques y sumadores. Cada bloque acepta letras (G1, H2, K) o funciones de s (5/(s+2)). La app calcula Y(s)/R(s) con la <b>regla de Mason</b> y, si hay números, sus polos y su respuesta; si hay K, el rango estable.</p><ol><li>Pulsa una salida (círculo verde) y después una entrada (azul) para unirlas.</li><li>Una salida puede ir a varias entradas: así se hace un punto de bifurcación.</li><li>Los bloques de realimentación van de derecha a izquierda.</li></ol>`,
 vars:[],
 tech:`<h4>Regla de Mason</h4><div class="eqb">T = Σ P<sub>k</sub>·Δ<sub>k</sub> / Δ · Δ = 1 − ΣL<sub>i</sub> + ΣL<sub>i</sub>L<sub>j</sub> − …</div><p>P<sub>k</sub>: ganancias de los caminos directos; L<sub>i</sub>: ganancias de los lazos; Δ<sub>k</sub>: Δ quitando los lazos que tocan el camino k. Da el mismo resultado que simplificar a mano, sin mover nada.</p>`},
calculos:{icon:'🧮',title:'Calculadora técnica',
 intro:`<p>Escribe funciones con letras y números y obtén el resultado con el desarrollo: lazo cerrado, polos y estabilidad, rango de K y error en régimen permanente.</p><p>Sintaxis: <code>*</code> o nada para multiplicar, <code>/</code> para dividir, <code>^</code> para potencias: <code>K/(s(s+1))</code>, <code>(s+1)(s^2+2s+5)</code>.</p>`,
 vars:[],
 tech:`<p>Los polos se calculan numéricamente. El rango de K usa los coeficientes y el criterio de Routh-Hurwitz.</p>`},
teoria:{icon:'📖',title:'Recorrido teórico · Sistemas automáticos',
 intro:`<p>Teoría ordenada según los saberes básicos de Castilla-La Mancha, con la ficha del ejercicio de la PAU, problemas resueltos y formulario. Marca cada apartado como estudiado para ver tu progreso, y descarga los apuntes en PDF.</p>`,vars:[],tech:''},
retos:{icon:'🏆',title:'Retos y test',
 intro:`<p>Elige un laboratorio y haz su test (al menos 10 preguntas) y sus retos con datos aleatorios. El <b>Simulacro PAU</b> reproduce las dos opciones del ejercicio: la a (rango de K estable) y la b (función de transferencia S/E), con puntos por apartado.</p>`,vars:[],tech:''}
};
return {V,KPI,THEO,H};
})();
