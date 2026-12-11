/* ===== Recorrido teórico F · Sistemas automáticos · contenido ===== */
LAB.theory=function(h){
const {eq,tip,warn,ev,tbl,fig,det}=h;
const fr=(n,d)=>`<span class="fr"><span>${n}</span><span>${d}</span></span>`;
const GRP=['Punto de partida','Sistemas de control','Función de transferencia','Diagramas de bloques','Estabilidad','Respuesta y regulación','Práctica y consulta'];
/* [saber, apartado, laboratorio, test, tipo] */
const SABERES=[
 ['Sistemas de control en lazo abierto: funcionamiento, diagrama, ventajas, inconvenientes y ejemplos','abierto','lazos','lazos','t'],
 ['Sistemas en lazo cerrado: realimentación, error y función de cada elemento','cerrado','lazos','lazos','t'],
 ['Sensores, transductores, actuadores y reguladores','componentes','lazos','teoria','t'],
 ['Concepto de función de transferencia; polos, ceros y ganancia estática','ft','bloques','bloques','t'],
 ['Álgebra de bloques: serie, paralelo y realimentación positiva y negativa','bloques','bloques','bloques','t'],
 ['Simplificación de diagramas de bloques (hasta 5 bloques)','simplificar','bloques','bloques','p'],
 ['Estabilidad a partir de las raíces de la ecuación característica o de la salida','estabilidad','estabilidad','estabilidad','t'],
 ['Estabilidad de sistemas de hasta tercer orden factorizado','criterios','estabilidad','estabilidad','p'],
 ['Rango de valores de un parámetro K para que el sistema sea estable','criterios','estabilidad','evau','p'],
 ['Respuesta temporal y error en régimen permanente','respuesta','reguladores','reguladores','t'],
 ['Reguladores todo-nada, P, PI y PID','reguladores','reguladores','reguladores','t'],
 ['Ejercicio de sistemas automáticos de la PAU: función de transferencia S/E y rango de K','metodo','bloques','evau','p']];
const SEC=[
/* ---------- 0 ---------- */
{id:'inicio',g:0,t:'Ficha de la materia y ruta de estudio',html:()=>`
<p>Este recorrido cubre el saber básico <b>«Sistemas automáticos»</b> del bloque F de <b>Tecnología e Ingeniería II</b> en Castilla-La Mancha: sistemas en lazo abierto y cerrado, función de transferencia, simplificación de diagramas de bloques y estabilidad. Se relaciona con el criterio de evaluación <b>5.1</b>: comprender y simular procesos basados en sistemas automáticos de lazo abierto y cerrado, aplicando técnicas de simplificación y analizando su estabilidad.</p>
<div class="evaubox evau2627"><b>📌 PAU 2026-27</b> (documento informativo de la UCLM para el curso 2026-27; más abajo, cómo era en 2025-26)
<ul>
<li><b>Bloque 7 · Sistemas automáticos (F.1):</b> peso orientativo de <b>9 sobre 100</b>.</li>
<li><b>Estructura del examen:</b> 4 ejercicios de 2,5 puntos. Dos tienen opción a o b, con las dos opciones del mismo bloque; los otros dos no tienen opciones y al menos uno es competencial. Los bloques cambian de un examen a otro y los de más peso salen más a menudo.</li>
<li><b>Ejercicios prácticos:</b> simplificar diagramas de bloques (serie, paralelo y realimentación, hasta cinco bloques); estabilidad por las raíces de la ecuación característica (hasta tres polos); estabilidad de una ecuación de segundo orden con un parámetro; función de transferencia de sistemas realimentados sencillos.</li><li><b>Solo teoría:</b> la función de transferencia, el concepto de estabilidad y los sistemas en lazo abierto y cerrado. Los reguladores no se mencionan.</li>
<li><b>Unidades:</b> el error de unidad incluye el prefijo (de pico a tera). La penalización global es la misma que en 2025-26.</li>
<li><b>Para practicar:</b> en el simulacro PAU elige la convocatoria «2026-27 · provisional». Sus bloques se sortean por su peso; no es un examen modelo oficial.</li>
</ul></div>
<div class="evaubox"><b>📌 Cómo se evalúa en la PAU de Castilla-La Mancha</b> (según el documento informativo y el modelo de examen de la UCLM, curso 2025-26)
<ul>
<li><b>Estructura:</b> 4 ejercicios de 2,5 puntos. En los ejercicios 1, 2 y 3 eliges la <b>opción a o la b</b>; el 4 es competencial, sin opciones. En el modelo, los sistemas automáticos son el <b>Ejercicio 2</b>. Peso orientativo del bloque: 9 sobre 100.</li>
<li><b>Opción a (modelo):</b> determinar el <b>rango de valores de K</b> para el que el sistema del diagrama es estable.</li>
<li><b>Opción b (modelo):</b> <b>averiguar la función de transferencia S/E</b> del sistema de control de la figura.</li>
<li><b>Simplificación:</b> bloques en serie, en paralelo y realimentación positiva y negativa, con un <b>máximo de 5 bloques</b>. Los puntos de suma y de bifurcación <b>no hace falta moverlos</b>.</li>
<li><b>Estabilidad:</b> por las raíces de la ecuación característica, con <b>hasta 3 polos</b> (el de tercer orden te lo dan factorizado como (s − a)(s² + bs + c), sin Ruffini), o con un parámetro en sistemas de <b>segundo orden como máximo</b>. No habrá polos en el origen ni en el eje imaginario.</li>
<li><b>Teoría:</b> concepto de función de transferencia; estabilidad (por las raíces o por la salida acotada o no); lazo abierto y lazo cerrado: funcionamiento, diagrama, ventajas e inconvenientes, función de cada elemento y ejemplos reales.</li>
<li>Escribe siempre las <b>fórmulas</b> y razona. Duración del examen: <b>1 h 30 min</b>. Si resuelves las dos opciones, solo se corrige la primera.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Entiende la diferencia entre <b>lazo abierto y lazo cerrado</b> con el horno y el depósito (Simulación 1).</li>
<li>Aprende la <b>función de transferencia</b> y las tres reglas del <b>álgebra de bloques</b>; practica la simplificación paso a paso (Simulación 2).</li>
<li>Domina la <b>estabilidad</b>: polos, coeficientes de la ecuación característica y rango de K (Simulación 3).</li>
<li>Como ampliación, mira cómo trabajan los <b>reguladores</b> (Simulación 4) y monta tus diagramas en el <b>editor</b>.</li>
<li>Termina con el <b>Simulacro PAU</b> y el banco de problemas.</li></ol>
${tip('Cada apartado tiene un botón para practicarlo en su simulación y otro para hacer el test del tema.')}`,go:{tab:'lazos',l:'Empezar por la Simulación 1',quiz:'teoria'}},
/* ---------- 1 ---------- */
{id:'conceptos',g:1,t:'Sistemas y señales: conceptos básicos',html:()=>`
<p>Un <b>sistema</b> es un conjunto de elementos que, a partir de unas <b>entradas</b>, produce unas <b>salidas</b>. Un <b>sistema de control</b> actúa sobre un proceso para que una magnitud (la salida) tome el valor que queremos, sin que nadie tenga que estar pendiente.</p>
${tbl(['Concepto','Qué es','Ejemplo (horno)'],[
['Entrada o referencia (consigna)','Valor que queremos que tenga la salida','180 °C fijados en el termostato'],
['Salida o variable controlada','Magnitud que queremos controlar','Temperatura del interior'],
['Variable manipulada','La que cambia el sistema para controlar la salida','Potencia de la resistencia'],
['Perturbación','Entrada no deseada que desvía la salida','Abrir la puerta, ambiente frío'],
['Proceso o planta','Lo que se controla','El horno con su contenido'],
['Error','Diferencia entre la referencia y la salida medida','e = T<sub>ref</sub> − T']])}
<p>Un <b>sistema automático</b> realiza la tarea sin intervención humana una vez fijada la referencia. Puede trabajar en <b>lazo abierto</b> o en <b>lazo cerrado</b>.</p>`,go:{tab:'lazos',l:'Simulación 1 · Lazo abierto y cerrado',quiz:'lazos'}},
/* ---------- 2 ---------- */
{id:'abierto',g:1,t:'Sistemas de control en lazo abierto',k:'Teoría PAU',html:()=>`
${fig(FIG.lazoAbierto(),'Diagrama de bloques de un sistema en lazo abierto.')}
<p>En <b>lazo abierto</b> la acción de control <b>no depende de la salida</b>: el sistema ejecuta una orden fija y no comprueba el resultado. La salida no se mide ni se compara con la referencia.</p>
<h4>Funcionamiento y elementos</h4>
<ul><li><b>Regulador o mando</b>: genera la orden a partir de la referencia (un temporizador, un dial, un programa fijo).</li>
<li><b>Actuador</b>: convierte la orden en una acción sobre el proceso (motor, resistencia, válvula).</li>
<li><b>Proceso</b>: lo que se controla.</li></ul>
<h4>Ejemplos reales</h4>
<p>Una <b>tostadora</b> con temporizador, una <b>lavadora</b> que sigue un programa por tiempos, un <b>semáforo</b> de tiempos fijos, un <b>riego por temporizador</b> (riega aunque llueva), el alumbrado que se enciende a una hora fija.</p>
${tbl(['Ventajas','Inconvenientes'],[['Sencillos y baratos','No corrigen las perturbaciones'],['Fáciles de diseñar y mantener','La precisión depende del calibrado'],['No pueden volverse inestables por la realimentación','No saben si han cumplido su objetivo']])}
${ev('para explicar un ejemplo, di <b>qué orden recibe</b> el actuador y por qué <b>no se mide la salida</b>: «la tostadora calienta durante un tiempo fijo; si el pan está más húmedo, sale menos tostado y el sistema no lo corrige».')}`,go:{tab:'lazos',l:'Prueba el lazo abierto con una perturbación',quiz:'lazos'}},
/* ---------- 3 ---------- */
{id:'cerrado',g:1,t:'Sistemas de control en lazo cerrado',k:'Teoría PAU',html:()=>`
${fig(FIG.lazoCerrado(),'Diagrama de bloques de un sistema en lazo cerrado (realimentación negativa).')}
<p>En <b>lazo cerrado</b> la salida se <b>mide</b> y se <b>compara</b> con la referencia. La diferencia es el <b>error</b>, y el regulador actúa para reducirlo. A esto se le llama <b>realimentación</b> (negativa, porque la medida se resta).</p>
${tbl(['Elemento','Función','Ejemplo (horno)','Ejemplo (cisterna)'],[
['Comparador (detector de error)','Resta la medida a la referencia: e = r − b','Dentro del termostato','La boya y su varilla'],
['Regulador (controlador)','Decide la acción a partir del error','Termostato, regulador PID','Mecanismo de la boya'],
['Actuador','Actúa sobre el proceso','Relé y resistencia','Válvula de entrada'],
['Proceso (planta)','Lo que se controla','Horno','Depósito'],
['Sensor o transductor','Mide la salida y la convierte en señal','Termopar','Boya']])}
<h4>Ejemplos reales</h4>
<p><b>Termostato</b> de la calefacción o del horno, <b>cisterna</b> del váter, <b>control de crucero</b> del coche, <b>piloto automático</b>, plancha con termostato, frigorífico, alumbrado que se enciende con una fotocélula según la luz ambiente, regulación de la velocidad de un motor.</p>
${tbl(['','Lazo abierto','Lazo cerrado'],[['¿Mide la salida?','No','Sí, con un sensor'],['Perturbaciones','No las corrige','Las corrige'],['Precisión','Depende del calibrado','Alta'],['Coste y complejidad','Bajos','Mayores'],['Estabilidad','No hay problema','Puede volverse inestable si se ajusta mal']])}
${ev('si te piden un ejemplo, dibuja su diagrama de bloques y pon <b>nombre real</b> a cada bloque (termopar, resistencia, horno…). Indica dónde entra la perturbación.')}`,go:{tab:'lazos',l:'Simulación 1 · Compara los dos lazos',quiz:'lazos'}},
/* ---------- 4 ---------- */
{id:'componentes',g:1,t:'Sensores, actuadores y reguladores',html:()=>`
<h4>Sensores y transductores</h4>
<p>Un <b>sensor</b> detecta una magnitud física; un <b>transductor</b> la convierte en una señal (normalmente eléctrica) que el regulador puede usar.</p>
${tbl(['Magnitud','Sensores'],[['Temperatura','Termopar, termorresistencia (Pt100), termistores NTC y PTC'],['Luz','LDR, fotodiodo, fototransistor'],['Posición y presencia','Final de carrera, sensor inductivo y capacitivo, óptico, ultrasonidos'],['Velocidad y giro','Encoder, dinamo tacométrica'],['Nivel','Boya, interruptores de nivel, ultrasonidos'],['Presión y fuerza','Presostato, galga extensiométrica, sensor piezoeléctrico']])}
<h4>Actuadores</h4><p>Motores eléctricos, resistencias calefactoras, electroválvulas, cilindros neumáticos e hidráulicos, relés y contactores.</p>
<h4>Reguladores</h4><p>Desde un termostato bimetálico (todo-nada) hasta un microcontrolador o un autómata programable que calcula una acción PID.</p>
${tip('Diferencia sensor-actuador: el sensor <b>mide</b> la salida (información hacia el regulador); el actuador <b>actúa</b> sobre el proceso (energía hacia el proceso).')}`,go:{tab:'lazos',l:'Pulsa cada elemento del diagrama',quiz:'teoria'}},
/* ---------- 5 ---------- */
{id:'ft',g:2,t:'La función de transferencia',k:'Teoría PAU',html:()=>`
<p>La <b>función de transferencia</b> de un sistema es el <b>cociente entre la transformada de Laplace de la salida y la de la entrada</b>, con condiciones iniciales nulas:</p>
${eq(`G(s) = ${fr('S(s)','E(s)')} &nbsp;⇒&nbsp; S(s) = G(s)·E(s)`)}
<p>En un diagrama de bloques, cada bloque <b>multiplica su señal de entrada por su función de transferencia</b>. La variable <b>s</b> procede de la transformada de Laplace: convierte las ecuaciones diferenciales del sistema en expresiones algebraicas (cocientes de polinomios), mucho más fáciles de manejar.</p>
<h4>Polos, ceros, orden y ganancia</h4>
<ul><li>G(s) = N(s)/D(s). Los <b>ceros</b> son las raíces de N(s); los <b>polos</b>, las raíces de D(s).</li>
<li>El <b>orden</b> del sistema es el grado de D(s).</li>
<li>La <b>ecuación característica</b> es D(s) = 0: sus raíces (los polos) deciden la estabilidad.</li>
<li>La <b>ganancia estática</b> G(0) es la relación salida/entrada en régimen permanente (si el sistema es estable).</li></ul>
${eq(`Ejemplo: G(s) = ${fr('10','s² + 3s + 2')} = ${fr('10','(s + 1)(s + 2)')} · polos s = −1 y s = −2 · segundo orden · G(0) = 5`)}
${ev('la definición que se pide: «cociente entre la salida y la entrada del sistema, expresadas en el dominio de Laplace (s), con condiciones iniciales nulas». Añade que es propia de cada sistema y no depende de la entrada.')}`,go:{tab:'bloques',l:'Simulación 2 · Álgebra de bloques',quiz:'bloques'}},
/* ---------- 6 ---------- */
{id:'bloques',g:3,t:'Diagramas de bloques: las tres reglas',k:'Ejercicio PAU',html:()=>`
<p>Un diagrama de bloques tiene tres elementos: <b>bloques</b> (multiplican por su función de transferencia), <b>puntos de suma</b> o comparadores (suman o restan señales, cada entrada con su signo) y <b>puntos de bifurcación</b> (una misma señal va a varios sitios sin cambiar).</p>
${fig(FIG.reglas(),'Reglas básicas de simplificación.')}
${eq(`Serie: G = G₁·G₂ · Paralelo: G = G₁ ± G₂<br>Realimentación negativa: M = ${fr('G','1 + G·H')} · positiva: M = ${fr('G','1 − G·H')} · unitaria (H = 1): M = ${fr('G','1 + G')}`)}
<p>De dónde sale la fórmula de la realimentación negativa: e = E − H·S y S = G·e ⇒ S = G·E − G·H·S ⇒ S·(1 + G·H) = G·E ⇒ S/E = G/(1 + G·H).</p>
${tip('<b>G</b> es la cadena directa (de la entrada del comparador a la salida) y <b>H</b> la realimentación. El signo del denominador es el <b>contrario</b> al signo de la realimentación en el comparador.')}`,go:{tab:'bloques',l:'Practica las reglas pulsando grupos',quiz:'bloques'}},
/* ---------- 7 ---------- */
{id:'simplificar',g:3,t:'Simplificar un diagrama paso a paso',k:'Ejercicio PAU',html:()=>`
<p>Método: <b>de dentro hacia fuera</b>. Busca primero grupos que se puedan reducir directamente (bloques en serie, en paralelo o un lazo con un solo bloque en cada rama), sustitúyelos por un bloque equivalente y repite hasta que quede uno solo.</p>
${fig(FIG.ejemplo(),'Ejemplo: un lazo interno dentro de un lazo externo.')}
<ol><li><b>Lazo interno</b> (G₂ con H₂): ${fr('G₂','1 + G₂·H₂')}</li>
<li><b>Serie</b> con G₁: ${fr('G₁·G₂','1 + G₂·H₂')}</li>
<li><b>Lazo externo</b> con H₁: M = ${fr('G₁·G₂/(1 + G₂H₂)','1 + G₁·G₂·H₁/(1 + G₂H₂)')} = ${fr('G₁·G₂','1 + G₂·H₂ + G₁·G₂·H₁')}</li></ol>
${det('Ver los pasos dibujados',FIG.ejemploSteps())}
${warn('Al cerrar un lazo cuya cadena directa es una fracción, <b>multiplica numerador y denominador por el denominador interno</b> para quitar las fracciones dentro de fracciones: es donde más errores se cometen.')}
${ev('en la UCLM los diagramas tienen como máximo <b>5 bloques</b> y no hace falta mover puntos de suma ni de bifurcación. Escribe cada paso con su regla («bloques en serie», «realimentación negativa»…).')}`,go:{tab:'bloques',l:'Simplifica diagramas aleatorios',quiz:'bloques'}},
/* ---------- 8 ---------- */
{id:'estabilidad',g:4,t:'Estabilidad: polos y salida acotada',k:'Teoría PAU',html:()=>`
<p>Un sistema es <b>estable</b> si, ante una entrada acotada (por ejemplo, un escalón), su <b>salida también está acotada</b>: tiende a un valor o, como mucho, oscila con amplitud que se va apagando. Si la salida crece sin límite, es <b>inestable</b>.</p>
${fig(FIG.respuestas(),'Respuestas al escalón: estables, en el límite e inestable.')}
<p>Se decide con los <b>polos</b> (raíces de la ecuación característica D(s) = 0):</p>
${eq('Estable ⇔ todos los polos tienen la parte real negativa (semiplano izquierdo del plano s)<br>Inestable ⇔ algún polo tiene la parte real positiva')}
${fig(FIG.plano(),'Plano s: polos en el semiplano izquierdo (verde, estables) y derecho (rojo, inestables).')}
<ul><li>Polos <b>reales negativos</b>: la salida se estabiliza sin oscilar.</li><li>Polos <b>complejos con parte real negativa</b>: oscila y se amortigua.</li><li>Polos sobre el eje imaginario: oscilación permanente (límite de estabilidad; no aparecen en la PAU de la UCLM).</li></ul>
${tip('En lazo cerrado, la ecuación característica es <b>1 + G(s)·H(s) = 0</b> (realimentación negativa): el denominador de M(s) igualado a cero.')}`,go:{tab:'estabilidad',l:'Simulación 3 · Estabilidad',quiz:'estabilidad'}},
/* ---------- 9 ---------- */
{id:'criterios',g:4,t:'Criterios de estabilidad y rango de K',k:'Ejercicio PAU',html:()=>`
<h4>Primer y segundo orden</h4>
<p>Para a₂s² + a₁s + a₀ = 0 (o a₁s + a₀ = 0), el sistema es estable si y solo si <b>todos los coeficientes tienen el mismo signo</b> y ninguno es cero.</p>
${eq('s² + 4s + 13 = 0 ⇒ estable (s = −2 ± 3j) · s² − s + 2 = 0 ⇒ inestable (coeficiente negativo)')}
<h4>Tercer orden factorizado</h4>
<p>Con (s − a)(s² + bs + c) = 0 no hace falta Ruffini: un polo es <b>s = a</b> y los otros dos salen de s² + bs + c = 0. Es estable si <b>a &lt; 0</b> y además <b>b &gt; 0 y c &gt; 0</b>.</p>
${eq('(s + 2)(s² + 2s + 5) = 0 ⇒ s = −2 y s = −1 ± 2j ⇒ estable')}
<h4>Rango de K (segundo orden)</h4>
<ol><li>Obtén M(s) y su ecuación característica 1 + G·H = 0.</li><li>Ordénala como a₂s² + a₁s + a₀ = 0 con los coeficientes en función de K.</li><li>Impón que todos tengan el mismo signo (normalmente, positivos) y resuelve las inecuaciones.</li><li>El rango es la intersección.</li></ol>
${eq('G = K/((s + 1)(s + 2)), realimentación unitaria negativa ⇒ s² + 3s + (2 + K) = 0 ⇒ 2 + K &gt; 0 ⇒ <b>K &gt; −2</b><br>s² + (3 − K)s + 2 = 0 ⇒ 3 − K &gt; 0 ⇒ <b>K &lt; 3</b><br>s² + (5 − K)s + (K + 2) = 0 ⇒ <b>−2 &lt; K &lt; 5</b>')}
${det('Ampliación: tercer orden con K (criterio de Routh)',`<p>Para a₃s³ + a₂s² + a₁s + a₀ = 0 con a₃ &gt; 0, es estable si todos los coeficientes son positivos y <b>a₂·a₁ &gt; a₃·a₀</b>.</p>${eq('s³ + 3s² + 2s + K = 0 ⇒ K &gt; 0 y 3·2 &gt; K ⇒ 0 &lt; K &lt; 6')}<p class="muted">La UCLM indica que en tercer orden los polos no dependerán de ningún parámetro.</p>`)}
${ev('expresa el resultado como un intervalo (por ejemplo, −2 &lt; K &lt; 5) y comprueba un valor de dentro: los coeficientes deben quedar positivos.')}`,go:{tab:'estabilidad',l:'Busca el rango de K moviendo la barra',quiz:'estabilidad'}},
/* ---------- 10 ---------- */
{id:'respuesta',g:5,t:'Respuesta temporal y error permanente',html:()=>`
<p>La <b>respuesta transitoria</b> es cómo llega la salida a su valor final; el <b>régimen permanente</b>, el valor en el que se queda.</p>
${tbl(['Característica','Significado'],[['Sobreoscilación (Mp)','Cuánto se pasa la salida del valor final, en %'],['Tiempo de subida','Lo que tarda en llegar por primera vez al valor final'],['Tiempo de establecimiento','Lo que tarda en quedarse dentro de una banda (2 % o 5 %)'],['Error en régimen permanente','Diferencia entre la referencia y la salida cuando todo se ha estabilizado']])}
${eq(`Primer orden G = ${fr('K','τs + 1')}: llega al 63 % en t = τ y prácticamente al final en 4τ – 5τ<br>Realimentación unitaria, entrada escalón: e<sub>ss</sub> = ${fr('1','1 + K<sub>p</sub>')} con K<sub>p</sub> = lím G(s) cuando s → 0<br>Si G(s) tiene un polo en s = 0 (integrador), K<sub>p</sub> → ∞ y e<sub>ss</sub> = 0`)}`,go:{tab:'reguladores',l:'Simulación 4 · Reguladores',quiz:'reguladores'}},
/* ---------- 11 ---------- */
{id:'reguladores',g:5,t:'Reguladores: todo-nada, P, PI y PID',html:()=>`
<h4>Todo-nada (on-off)</h4><p>El actuador solo tiene dos estados: encendido o apagado. Se usa una <b>histéresis</b> (dos umbrales) para no estar conectando y desconectando continuamente. La salida oscila alrededor de la referencia. Ejemplos: termostato de la calefacción, frigorífico, bomba de un depósito.</p>
${fig(FIG.onoff(),'Regulación todo-nada con histéresis.')}
<h4>Acciones proporcional, integral y derivativa</h4>
${eq('u(t) = K<sub>p</sub>·e(t) + K<sub>i</sub>·∫e(t)dt + K<sub>d</sub>·de(t)/dt')}
${tbl(['Acción','Qué hace','Efecto'],[['P (proporcional)','Actúa en proporción al error','Más rapidez; deja error permanente; con mucha K<sub>p</sub>, oscila'],['I (integral)','Acumula el error en el tiempo','Elimina el error permanente; puede aumentar la sobreoscilación'],['D (derivativa)','Reacciona a la velocidad de cambio del error','Amortigua y anticipa; sensible al ruido']])}
${fig(FIG.reguladores(),'El P deja error permanente; el PI lo elimina.')}`,go:{tab:'reguladores',l:'Ajusta un PID',quiz:'reguladores'}},
/* ---------- 12 ---------- */
{id:'metodo',g:6,t:'Cómo resolver el ejercicio de sistemas automáticos de la PAU',k:'Ejercicio PAU',html:()=>`
<h4>Opción b · Función de transferencia S/E</h4>
<ol><li>Identifica cada estructura: bloques en <b>serie</b>, en <b>paralelo</b> y <b>lazos</b> (con su signo en el comparador).</li>
<li>Reduce <b>de dentro hacia fuera</b>, escribiendo la regla en cada paso.</li>
<li>Quita las fracciones anidadas multiplicando por el denominador interno.</li>
<li>Da el resultado como un solo cociente y, si te dan valores numéricos, sustitúyelos al final.</li></ol>
<h4>Opción a · Rango de K estable</h4>
<ol><li>Calcula la función de transferencia en lazo cerrado M(s).</li>
<li>Escribe la <b>ecuación característica</b> (denominador = 0) ordenada en potencias de s.</li>
<li>Aplica el criterio: en segundo orden, todos los coeficientes del mismo signo.</li>
<li>Resuelve las inecuaciones y da el intervalo de K.</li></ol>
${det('Respuesta modelo · opción a',`<p>Sistema con realimentación unitaria negativa y cadena directa K·G(s), G(s) = (3 − s)/((s + 1)(s + 2)).</p>${eq('M = K·G/(1 + K·G) ⇒ 1 + K·(3 − s)/((s + 1)(s + 2)) = 0<br>(s + 1)(s + 2) + K(3 − s) = 0 ⇒ s² + (3 − K)s + (2 + 3K) = 0<br>3 − K &gt; 0 ⇒ K &lt; 3 · 2 + 3K &gt; 0 ⇒ K &gt; −2/3<br><b>−2/3 &lt; K &lt; 3</b>')}`)}
${ev('se valora la claridad, el razonamiento y las fórmulas. No basta con el resultado: escribe la ecuación característica y las condiciones.')}`,go:{tab:'retos',l:'Ir al Simulacro PAU',quiz:'evau'}},
/* ---------- 13 ---------- */
{id:'problemas',g:6,t:'Problemas resueltos tipo PAU',k:'Ejercicio PAU',html:()=>`
<p>Intenta resolver cada problema antes de abrir la solución.</p>
${det('Problema 1 · Función de transferencia S/E (2,5 p)',`<p>Halla S/E del diagrama de la figura (lazo interno G₂–H₂ dentro del lazo externo con H₁).</p>${FIG.ejemplo()}${eq('Lazo interno: G₂/(1 + G₂H₂) · Serie: G₁G₂/(1 + G₂H₂)<br>Lazo externo: S/E = <b>G₁·G₂/(1 + G₂·H₂ + G₁·G₂·H₁)</b>')}`)}
${det('Problema 2 · Rango de K (2,5 p)',`<p>Realimentación unitaria negativa de la cadena directa K·(s + 4)/(s² − 2s + 3). Determina el rango de K estable.</p>${eq('1 + K(s + 4)/(s² − 2s + 3) = 0 ⇒ s² + (K − 2)s + (3 + 4K) = 0<br>K − 2 &gt; 0 ⇒ K &gt; 2 · 3 + 4K &gt; 0 ⇒ K &gt; −0,75<br><b>K &gt; 2</b> (el proceso es inestable en lazo abierto y el lazo cerrado lo estabiliza)')}`)}
${det('Problema 3 · Estabilidad de tercer orden (2,5 p)',`<p>La ecuación característica de un sistema es (s − 1)(s² + 4s + 8) = 0. ¿Es estable? Halla sus polos.</p>${eq('s = 1 y s² + 4s + 8 = 0 ⇒ s = −2 ± 2j<br>Hay un polo con parte real positiva (s = 1) ⇒ <b>inestable</b>')}`)}
${det('Problema 4 · Lazo cerrado y estabilidad (2,5 p)',`<p>G(s) = 10/(s(s + 2)) con realimentación unitaria negativa. a) Calcula M(s). b) ¿Es estable? c) ¿Qué error permanente tiene ante un escalón?</p>${eq('a) M = G/(1 + G) = 10/(s² + 2s + 10)<br>b) s² + 2s + 10 = 0 ⇒ s = −1 ± 3j ⇒ estable (coeficientes positivos)<br>c) G tiene un polo en s = 0 ⇒ K<sub>p</sub> → ∞ ⇒ e<sub>ss</sub> = 0')}`)}
${det('Problema 5 · Teoría (2,5 p)',`<p>a) Define función de transferencia. b) Explica con un ejemplo la diferencia entre lazo abierto y lazo cerrado y dibuja sus diagramas.</p><p><b>a)</b> Cociente entre la transformada de Laplace de la salida y la de la entrada con condiciones iniciales nulas: G(s) = S(s)/E(s).</p><p><b>b)</b> Riego por temporizador (abierto: riega un tiempo fijo aunque llueva) frente a riego con sensor de humedad (cerrado: mide la humedad, la compara con la deseada y riega solo si hace falta). Diagramas como los de los apartados de lazo abierto y cerrado, con sensor de humedad, comparador, regulador, electroválvula y terreno.</p>`)}`,go:{tab:'retos',l:'Practica con el Simulacro PAU',quiz:'evau'}},
/* ---------- 14 ---------- */
{id:'banco',g:6,t:'Banco de problemas tipo PAU (3 por laboratorio)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'evau'}},
/* ---------- 15 ---------- */
{id:'formulario',g:6,t:'Formulario',html:()=>`
${tbl(['Tema','Fórmulas'],[
['Función de transferencia','G(s) = S(s)/E(s) · S(s) = G(s)·E(s)'],
['Serie · paralelo','G = G₁·G₂ · G = G₁ ± G₂'],
['Realimentación','Negativa: M = G/(1 + G·H) · positiva: M = G/(1 − G·H) · unitaria: M = G/(1 + G)'],
['Ecuación característica','1 + G(s)·H(s) = 0 (realimentación negativa)'],
['Estabilidad','Todos los polos con Re &lt; 0 · 2.º orden: coeficientes del mismo signo · (s − a)(s² + bs + c): a &lt; 0, b &gt; 0, c &gt; 0'],
['Routh, 3.er orden','a₃, a₂, a₁, a₀ &gt; 0 y a₂·a₁ &gt; a₃·a₀'],
['Segundo grado','s = [−b ± √(b² − 4ac)]/2a'],
['Error permanente (escalón)','e<sub>ss</sub> = 1/(1 + K<sub>p</sub>) · K<sub>p</sub> = lím G(s), s → 0'],
['PID','u = K<sub>p</sub>·e + K<sub>i</sub>·∫e dt + K<sub>d</sub>·de/dt']])}
<h4>Vocabulario</h4>
${tbl(['Término','Significado'],[['Referencia (consigna)','Valor deseado de la salida'],['Error','Referencia − salida medida'],['Perturbación','Entrada no deseada'],['Polo','Raíz del denominador de G(s)'],['Cero','Raíz del numerador de G(s)'],['Realimentación','Llevar la salida medida a la entrada para compararla']])}`}
];
return {GRP,SABERES,SEC};
};
