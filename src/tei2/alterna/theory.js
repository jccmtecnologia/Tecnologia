/* ===== Recorrido teórico D.1 · Corriente alterna · contenido ===== */
LAB.theory=function(h){
const {eq,tip,warn,ev,tbl,fig,det}=h;
const GRP=['Punto de partida','La onda senoidal','Receptores en alterna','Circuitos','Potencias','Ampliación','Práctica y consulta'];
/* [saber, apartado, laboratorio, test, tipo] */
const SABERES=[
 ['Generación de la corriente alterna y comparación con la continua','generacion','onda','onda','t'],
 ['Magnitudes de la onda senoidal: ciclo, periodo, frecuencia, fase y valores instantáneo, máximo, medio y eficaz, factor de forma','magnitudes','onda','onda','t'],
 ['Cálculo de las magnitudes de una onda senoidal y lectura en el osciloscopio','magnitudes','onda','onda','p'],
 ['Representación fasorial (diagrama de Fresnel) y números complejos','fasores','serie','teoria','t'],
 ['Resistencia, bobina y condensador en alterna: reactancias y desfases','bobina','receptores','receptores','p'],
 ['Circuitos de una malla y un generador (RL, RC y RLC en serie): impedancia, corriente y tensiones','serie','serie','serie','p'],
 ['Triángulos de impedancias, de tensiones y de intensidades','serie','serie','serie','p'],
 ['Resonancia en serie','resonancia','serie','serie','p'],
 ['Impedancias en paralelo y circuitos mixtos','paralelo','paralelo','paralelo','p'],
 ['Potencias activa, reactiva y aparente, triángulo de potencias y factor de potencia','potencias','potencias','potencias','p'],
 ['Mejora del factor de potencia con condensadores','correccion','potencias','potencias','p'],
 ['Sistemas trifásicos: estrella y triángulo (ampliación)','trifasica','trifasica','trifasica','t'],
 ['El ejercicio de alterna de la PAU con unidades correctas','metodo','calculos','evau','p']];
const sb=(a,b)=>`${a}<sub>${b}</sub>`;
const SEC=[
/* ---------- 0 ---------- */
{id:'inicio',g:0,t:'Ficha de la materia y ruta de estudio',html:()=>`
<p>Este recorrido cubre el saber básico <b>«Circuitos de corriente alterna. Triángulo de potencias. Cálculo, montaje o simulación»</b> del bloque D (Sistemas eléctricos y electrónicos) de <b>Tecnología e Ingeniería II</b> en Castilla-La Mancha. Se relaciona con el criterio de evaluación <b>4.4</b>: interpretar y resolver circuitos de corriente alterna, mediante montajes o simulaciones, identificando sus elementos y comprendiendo su funcionamiento.</p>
<div class="evaubox evau2627"><b>📌 PAU 2026-27</b> (documento informativo de la UCLM para el curso 2026-27; más abajo, cómo era en 2025-26)
<ul>
<li><b>Bloque 5 · Corriente alterna (D.1):</b> peso orientativo de <b>12 sobre 100</b>.</li>
<li><b>Estructura del examen:</b> 4 ejercicios de 2,5 puntos. Dos tienen opción a o b, con las dos opciones del mismo bloque; los otros dos no tienen opciones y al menos uno es competencial. Los bloques cambian de un examen a otro y los de más peso salen más a menudo.</li>
<li><b>Ejercicios prácticos:</b> magnitudes de una onda senoidal; impedancias R, L y C en serie y en paralelo; circuitos de una malla con un generador; triángulos de impedancias, tensiones e intensidades; potencias y factor de potencia.</li><li><b>Cambio respecto a 2025-26:</b> la alterna ya forma parte del modelo de examen. La trifásica no se menciona.</li>
<li><b>Unidades:</b> el error de unidad incluye el prefijo (de pico a tera). La penalización global es la misma que en 2025-26.</li>
<li><b>Para practicar:</b> en el simulacro PAU elige la convocatoria «2026-27 · provisional». Sus bloques se sortean por su peso; no es un examen modelo oficial.</li>
</ul></div>
<div class="evaubox"><b>📌 Cómo se evalúa en la PAU de Castilla-La Mancha</b> (según el documento informativo de la UCLM, curso 2025-26)
<ul>
<li><b>Peso:</b> los circuitos de corriente alterna forman el bloque 5 de la tabla de pesos, con <b>12 sobre 100</b>: más que sistemas automáticos (9). La electrónica digital tiene otros 14.</li>
<li><b>Estructura del examen:</b> 4 ejercicios de 2,5 puntos. Los ejercicios 1, 2 y 3 tienen opción a o b; el 4 es competencial y obligatorio. El modelo de 2025-26 no trae alterna, pero puede aparecer como opción de cualquiera de los tres primeros ejercicios.</li>
<li><b>Teoría:</b> magnitudes de una onda senoidal: ciclo, periodo, frecuencia, fase y valores instantáneo, máximo, medio y eficaz, factor de forma, con su representación gráfica.</li>
<li><b>Ejercicios prácticos:</b> cálculo de las magnitudes de una onda; cálculo de impedancias (R, L y C) en serie y en paralelo; circuitos de <b>una malla y un generador</b>; triángulos de impedancias, de tensiones y de intensidad; potencias activa, reactiva y aparente, triángulo de potencias y factor de potencia.</li>
<li><b>Ampliación en este laboratorio:</b> números complejos, circuitos mixtos, resonancia, corrección del factor de potencia y trifásica. Te ayudan a entender, pero el examen de la UCLM se centra en lo anterior.</li>
<li><b>Unidades:</b> los errores de unidades penalizan en todo el examen: 1 error, nada; 2 o 3, −0,25; 4 o 5, −0,5; 6 o más, −0,75. Ω, A, V, W, var y VA.</li>
</ul></div>
<h4>Mapa de saberes</h4><!--MAPA-->
<h4>Ruta recomendada</h4>
<ol><li>La onda: magnitudes y fasores (apartados 1 a 3) y Simulación 1.</li><li>R, L y C por separado (apartados 5 a 7) y Simulación 2.</li><li>Circuitos en serie y en paralelo (apartados 8 a 10) y Simulaciones 3 y 4.</li><li>Potencias y factor de potencia (apartados 11 y 12) y Simulación 5.</li><li>Método de la PAU, problemas resueltos y banco. Termina con el Simulacro PAU.</li></ol>`,go:{tab:'onda',l:'Empezar por la Simulación 1',quiz:'teoria'}},
/* ---------- 1 ---------- */
{id:'generacion',g:1,t:'Generación de la corriente alterna',k:'Teoría PAU',html:()=>`
<p>Un <b>alternador</b> hace girar una bobina dentro de un campo magnético (o un imán dentro de una bobina). El flujo que atraviesa la bobina cambia continuamente y, por la <b>ley de Faraday</b>, se induce una fuerza electromotriz que cambia de valor y de sentido: una <b>tensión alterna senoidal</b>.</p>
${fig(FIG.alternador(40),'Alternador elemental: la espira gira con velocidad angular ω en el campo de los polos N y S.')}
${eq('e(t) = N·B·S·ω·sen(ω·t) = E<sub>máx</sub>·sen(ω·t) · E<sub>máx</sub> = N·B·S·ω')}
<p>N es el número de espiras, B la inducción magnética (T), S la superficie de cada espira (m²) y ω la velocidad angular (rad/s). Con un par de polos, cada vuelta es un ciclo: <b>f = n/60</b> (n en rpm). Las centrales españolas giran sincronizadas para dar <b>50 Hz</b>.</p>
<h4>¿Por qué alterna y no continua?</h4>
${tbl(['','Corriente alterna (CA)','Corriente continua (CC)'],[
['Sentido','Cambia periódicamente','Siempre el mismo'],
['Transformación','Muy sencilla con transformadores','Necesita convertidores electrónicos'],
['Transporte','Se eleva la tensión (400 kV) para transportar con poca corriente y pocas pérdidas (P = I²·R)','Solo en líneas especiales de muy alta tensión (HVDC)'],
['Generación','Alternadores robustos','Pilas, baterías, placas solares, dinamos'],
['Usos','Red eléctrica, motores, electrodomésticos','Electrónica, baterías, vehículos eléctricos, electrólisis']])}
${tip('Las placas solares y las baterías dan continua: un <b>inversor</b> la convierte en alterna para conectarla a la red. Al revés, el cargador del móvil rectifica la alterna para obtener continua.')}`,go:{tab:'onda',l:'Simulación 1 · Gira el alternador',quiz:'onda'}},
/* ---------- 2 ---------- */
{id:'magnitudes',g:1,t:'Magnitudes de la onda senoidal',k:'Teoría PAU',html:()=>`
${fig(FIG.onda(),'Tensión de la red: 230 V eficaces, 325 V de valor máximo y 20 ms de periodo.')}
${eq('v(t) = V<sub>máx</sub>·sen(ω·t + φ₀)')}
${tbl(['Magnitud','Definición','Fórmula y unidad'],[
['<b>Ciclo</b>','Conjunto de valores que se repite: una oscilación completa','—'],
['<b>Periodo</b> T','Tiempo que dura un ciclo','T = 1/f (s)'],
['<b>Frecuencia</b> f','Número de ciclos por segundo','f = 1/T (Hz)'],
['<b>Pulsación</b> ω','Velocidad angular del fasor','ω = 2π·f (rad/s)'],
['<b>Fase</b> ω·t + φ₀','Ángulo que indica en qué punto del ciclo está la onda; φ₀ es la fase inicial','rad o °'],
['<b>Valor instantáneo</b> v(t)','El valor en cada momento','V'],
['<b>Valor máximo</b> (de pico, amplitud)','El mayor valor que alcanza','V<sub>máx</sub> (V)'],
['<b>Valor pico a pico</b>','Distancia entre el máximo positivo y el negativo','V<sub>pp</sub> = 2·V<sub>máx</sub>'],
['<b>Valor medio</b>','Media en un semiperiodo (en un periodo completo es 0)','V<sub>med</sub> = 2·V<sub>máx</sub>/π ≈ 0,637·V<sub>máx</sub>'],
['<b>Valor eficaz</b>','El valor de una continua que daría el mismo calor en una resistencia','V<sub>ef</sub> = V<sub>máx</sub>/√2 ≈ 0,707·V<sub>máx</sub>'],
['<b>Factor de forma</b>','Cociente entre el valor eficaz y el medio','F<sub>f</sub> = V<sub>ef</sub>/V<sub>med</sub> = π/(2√2) ≈ 1,11'],
['<b>Factor de pico</b> (de amplitud)','Cociente entre el máximo y el eficaz','F<sub>p</sub> = V<sub>máx</sub>/V<sub>ef</sub> = √2 ≈ 1,414']])}
<p>Los voltímetros, amperímetros y placas de características indican siempre <b>valores eficaces</b>. Si no se dice nada, un valor de tensión o de corriente en alterna es eficaz.</p>
<h4>Lectura en el osciloscopio</h4>
<p>El osciloscopio dibuja la tensión frente al tiempo sobre una cuadrícula. Con la <b>escala vertical</b> (V/div) y la <b>base de tiempos</b> (ms/div):</p>
${eq('V<sub>máx</sub> = divisiones del eje al pico × V/div · T = divisiones de un periodo × ms/div')}
${ev('el seno de ω·t se calcula con el ángulo en <b>radianes</b> (o pasándolo a grados: ω·t·180/π). Es el error más habitual al calcular un valor instantáneo.')}
${det('Ejemplo · La red doméstica',`<p>230 V y 50 Hz: V<sub>máx</sub> = 230·√2 = <b>325,27 V</b> · T = 1/50 = <b>20 ms</b> · ω = 2π·50 = <b>314,16 rad/s</b> · V<sub>med</sub> = 2·325,27/π = <b>207,07 V</b> · v(t) = 325,27·sen(314,16·t) V. A los 2,5 ms: ω·t = 0,785 rad = 45° ⇒ v = 325,27·sen 45° = <b>230 V</b>.</p>`)}`,go:{tab:'onda',l:'Simulación 1 · Osciloscopio',quiz:'onda'}},
/* ---------- 3 ---------- */
{id:'fasores',g:1,t:'Fasores y diagrama de Fresnel',k:'Teoría PAU',html:()=>`
<p>Dibujar senoides y sumarlas punto a punto es muy laborioso. Por eso cada magnitud senoidal se representa con un <b>fasor</b>: un vector de longitud igual a su valor (máximo o, más habitualmente, eficaz) que gira a la velocidad ω. Su proyección sobre el eje vertical es el valor instantáneo.</p>
${fig(FIG.fresnel(),'Diagrama de Fresnel: el fasor gira y su proyección dibuja la senoide.')}
<ul><li>Todas las magnitudes de un circuito tienen la misma frecuencia: sus fasores giran juntos y se dibujan «congelados» en un instante, con sus ángulos relativos.</li>
<li><b>Desfase</b> φ: ángulo entre dos fasores. Se dice que una magnitud <b>adelanta</b> a otra si su fasor va por delante en el sentido de giro (antihorario).</li>
<li>Las tensiones en serie y las corrientes en paralelo se suman <b>como vectores</b>: regla del polígono o del paralelogramo.</li>
<li>Se elige una magnitud como <b>referencia</b> (ángulo 0°): la corriente en serie (es común) y la tensión en paralelo (es común).</li></ul>
${tip('En la PAU basta con dibujar los fasores con sus ángulos y calcular con trigonometría (Pitágoras, seno, coseno y tangente). Los números complejos (siguiente apartado) son otra forma de hacer lo mismo.')}`,go:{tab:'serie',l:'Simulación 3 · Fasores del RLC',quiz:'teoria'}},
/* ---------- 4 ---------- */
{id:'complejos',g:1,t:'Números complejos para alterna',ext:true,html:()=>`
<p>Un fasor es un vector del plano: se puede escribir como un <b>número complejo</b>. Así las sumas, productos y cocientes de fasores se hacen con reglas algebraicas. En electricidad la unidad imaginaria se llama <b>j</b> (j² = −1), porque la i se reserva para la corriente.</p>
${fig(FIG.complejo(),'Un número complejo en forma binómica (a + jb) y en forma polar (r∠φ).')}
${tbl(['Forma','Expresión','Cuándo usarla'],[['Binómica','z = a + jb','Sumas y restas: se suman las partes reales y las imaginarias'],['Polar','z = r∠φ','Productos y cocientes: los módulos se multiplican o dividen y los ángulos se suman o restan']])}
${eq('Binómica → polar: r = √(a² + b²) · φ = arctg(b/a) (comprueba el cuadrante)<br>Polar → binómica: a = r·cos φ · b = r·sen φ')}
<h4>Impedancias y ley de Ohm con complejos</h4>
${tbl(['Receptor','Impedancia'],[['Resistencia','Z̄ = R = R∠0°'],['Bobina','Z̄ = jX<sub>L</sub> = X<sub>L</sub>∠90°'],['Condensador','Z̄ = −jX<sub>C</sub> = X<sub>C</sub>∠−90°'],['R, L y C en serie','Z̄ = R + j(X<sub>L</sub> − X<sub>C</sub>)']])}
${eq('Ī = V̄/Z̄ · serie: Z̄ = Z̄₁ + Z̄₂ + … · paralelo: 1/Z̄ = 1/Z̄₁ + 1/Z̄₂ + … (dos: Z̄₁·Z̄₂/(Z̄₁ + Z̄₂))<br>Potencia compleja: S̄ = V̄·Ī* = P + jQ (Ī* es el conjugado de Ī)')}
${det('Ejemplo · Dividir dos complejos',`<p>Ī = V̄/Z̄ con V̄ = 230∠0° V y Z̄ = 30 + j40 Ω = 50∠53,13° Ω ⇒ Ī = (230/50)∠(0° − 53,13°) = <b>4,6∠−53,13° A</b> = 2,76 − j3,68 A.</p>`)}
${tip('La calculadora de este laboratorio (tarjeta 5) convierte y opera números complejos: úsala para comprobar tus cuentas.')}`,go:{tab:'calculos',l:'Calculadora · Números complejos',quiz:'teoria'}},
/* ---------- 5 ---------- */
{id:'resistencia',g:2,t:'Circuito con resistencia',k:'Ejercicio PAU',html:()=>`
<p>En una <b>resistencia pura</b> (estufas, hornos, lámparas de incandescencia) la corriente sigue a la tensión en cada instante: están <b>en fase</b> (φ = 0°).</p>
${fig(FIG.elementos(),'Desfase entre la tensión y la corriente en R, L y C ideales.')}
${eq('I = V/R · φ = 0° · P = V·I = I²·R = V²/R · Q = 0 · cos φ = 1')}
<p>Toda la energía se convierte en calor (efecto Joule). La potencia instantánea p = v·i es siempre positiva.</p>`,go:{tab:'receptores',l:'Simulación 2 · Resistencia',quiz:'receptores'}},
/* ---------- 6 ---------- */
{id:'bobina',g:2,t:'Circuito con bobina',k:'Ejercicio PAU',html:()=>`
<p>Una bobina se opone a los cambios de corriente (autoinducción). En alterna esa oposición es la <b>reactancia inductiva</b> X<sub>L</sub>, que crece con la frecuencia.</p>
${eq('X<sub>L</sub> = ω·L = 2π·f·L (Ω) · I = V/X<sub>L</sub> · la corriente se <b>retrasa 90°</b> respecto a la tensión')}
<ul><li>L es el coeficiente de autoinducción, en henrios (H). Ojo: 1 mH = 10⁻³ H.</li>
<li>En continua (f = 0) X<sub>L</sub> = 0: una bobina ideal es un <b>cortocircuito</b>. A frecuencia alta casi no deja pasar la corriente.</li>
<li>Una bobina ideal no consume energía (P = 0): la guarda en su campo magnético durante un cuarto de periodo y la devuelve en el siguiente. Intercambia <b>potencia reactiva</b> Q = V·I (var).</li>
<li>Una <b>bobina real</b> tiene además la resistencia de su hilo: se comporta como R y L en serie.</li></ul>
${tip('Regla para recordar los desfases: en la bobina la tensión va primero (la corriente se retrasa); en el condensador, la corriente va primero (se adelanta).')}`,go:{tab:'receptores',l:'Simulación 2 · Bobina',quiz:'receptores'}},
/* ---------- 7 ---------- */
{id:'condensador',g:2,t:'Circuito con condensador',k:'Ejercicio PAU',html:()=>`
<p>Un condensador se carga y se descarga en cada semiperiodo: por el circuito circula corriente aunque entre sus placas haya un aislante. Su oposición es la <b>reactancia capacitiva</b> X<sub>C</sub>, que baja con la frecuencia.</p>
${eq('X<sub>C</sub> = 1/(ω·C) = 1/(2π·f·C) (Ω) · I = V/X<sub>C</sub> · la corriente se <b>adelanta 90°</b> respecto a la tensión')}
<ul><li>C es la capacidad, en faradios (F). Los condensadores reales son de µF (10⁻⁶ F) o nF (10⁻⁹ F).</li>
<li>En continua (f = 0) X<sub>C</sub> → ∞: el condensador es un <b>circuito abierto</b>, una vez cargado.</li>
<li>No consume energía (P = 0): la guarda en su campo eléctrico. Su potencia reactiva es capacitiva y se toma <b>negativa</b>: Q = −V·I.</li></ul>
${tbl(['','R','L','C'],[['Oposición','R','X<sub>L</sub> = ω·L','X<sub>C</sub> = 1/(ω·C)'],['Con la frecuencia','No cambia','Crece','Baja'],['Desfase de I','En fase','Retrasada 90°','Adelantada 90°'],['Potencia','P = V·I','Q = +V·I','Q = −V·I']])}`,go:{tab:'receptores',l:'Simulación 2 · Condensador',quiz:'receptores'}},
/* ---------- 8 ---------- */
{id:'serie',g:3,t:'Circuitos en serie: una malla y un generador',k:'Ejercicio PAU',html:()=>`
${fig(FIG.serieFig(),'Circuito RLC en serie: la misma corriente atraviesa los tres elementos.')}
<p>En serie la <b>corriente es común</b>: se toma como referencia. La tensión de cada elemento tiene su propio desfase con la corriente, así que la tensión total es la <b>suma fasorial</b>.</p>
${fig(FIG.serieFas(),'Diagrama fasorial: V<sub>R</sub> en fase con I, V<sub>L</sub> adelantada 90° y V<sub>C</sub> retrasada 90°.')}
${eq('Z = √(R² + (X<sub>L</sub> − X<sub>C</sub>)²) · I = V/Z<br>cos φ = R/Z · sen φ = (X<sub>L</sub> − X<sub>C</sub>)/Z · tg φ = (X<sub>L</sub> − X<sub>C</sub>)/R<br>V<sub>R</sub> = I·R · V<sub>L</sub> = I·X<sub>L</sub> · V<sub>C</sub> = I·X<sub>C</sub> · V = √(V<sub>R</sub>² + (V<sub>L</sub> − V<sub>C</sub>)²)')}
${fig(FIG.triZ(),'Triángulo de impedancias. Multiplicando cada lado por I sale el de tensiones, y por I², el de potencias.')}
<ul><li>Si X<sub>L</sub> &gt; X<sub>C</sub>, el circuito es <b>inductivo</b> (φ &gt; 0, la corriente se retrasa); si X<sub>C</sub> &gt; X<sub>L</sub>, es <b>capacitivo</b> (φ &lt; 0).</li>
<li>Casos particulares: <b>RL</b> (X<sub>C</sub> = 0): Z = √(R² + X<sub>L</sub>²). <b>RC</b> (X<sub>L</sub> = 0): Z = √(R² + X<sub>C</sub>²).</li>
<li>V<sub>L</sub> o V<sub>C</sub> pueden ser <b>mayores que la tensión del generador</b>: se compensan porque están en oposición.</li></ul>
${ev('nunca sumes las tensiones de los elementos ni las impedancias como si fueran números: hay que usar Pitágoras (o complejos). Y escribe cada resultado con su unidad: Ω, A, V.')}`,go:{tab:'serie',l:'Simulación 3 · RLC en serie',quiz:'serie'}},
/* ---------- 9 ---------- */
{id:'resonancia',g:3,t:'Resonancia en serie',k:'Ejercicio PAU',html:()=>`
<p>Como X<sub>L</sub> crece y X<sub>C</sub> baja con la frecuencia, hay una frecuencia en la que son iguales: la <b>frecuencia de resonancia</b> f₀.</p>
${eq('X<sub>L</sub> = X<sub>C</sub> ⇒ ω₀·L = 1/(ω₀·C) ⇒ <b>f₀ = 1/(2π·√(L·C))</b>')}
${fig(FIG.resonancia(),'La corriente es máxima en la resonancia (R = 10 Ω, L = 50 mH, C = 200 µF).')}
<ul><li>En resonancia Z = R (mínima), la corriente es máxima (I = V/R), cos φ = 1 y el circuito se comporta como resistivo.</li>
<li>Las tensiones V<sub>L</sub> = V<sub>C</sub> pueden ser muchas veces mayores que la del generador: <b>sobretensiones</b> que pueden dañar los aislamientos.</li>
<li>Aplicaciones: sintonizar una emisora en una radio (se elige la f₀ cambiando C), filtros y circuitos de carga inalámbrica.</li></ul>`,go:{tab:'serie',l:'Simulación 3 · Llevar a la resonancia',quiz:'serie'}},
/* ---------- 10 ---------- */
{id:'paralelo',g:3,t:'Circuitos en paralelo y mixtos',k:'Ejercicio PAU',html:()=>`
${fig(FIG.paraleloFig(),'Receptores en paralelo: la tensión es común.')}
<p>En paralelo la <b>tensión es común</b>: se toma como referencia. Cada rama tiene su corriente, con su desfase, y la corriente total es su <b>suma fasorial</b> (primera ley de Kirchhoff con vectores).</p>
${fig(FIG.paraleloFas(),'Corrientes de una R, una L y una C en paralelo y su suma.')}
${eq('I<sub>k</sub> = V/Z<sub>k</sub> · R ∥ X: I = √(I<sub>R</sub>² + (I<sub>L</sub> − I<sub>C</sub>)²) · cos φ = I<sub>R</sub>/I · Z = V/I')}
<h4>Tres formas de resolverlo</h4>
<ol><li><b>Triángulo de intensidades</b> (ramas puras R, L y C): se suman las corrientes activas (en fase) y las reactivas (a 90°) por separado.</li>
<li><b>Por potencias</b> (teorema de Boucherot): en cada rama P<sub>k</sub> = I<sub>k</sub>²·R<sub>k</sub> y Q<sub>k</sub> = I<sub>k</sub>²·X<sub>k</sub>; se suman las P y las Q; S = √(P² + Q²), I = S/V y Z = V/I.</li>
<li><b>Con números complejos</b>: Ī<sub>k</sub> = V̄/Z̄<sub>k</sub> y Ī = ΣĪ<sub>k</sub>, o 1/Z̄ = Σ 1/Z̄<sub>k</sub>.</li></ol>
<h4>Circuitos mixtos (ampliación)</h4>
<p>Si un tramo en serie va delante de un grupo en paralelo, se calcula la impedancia equivalente del paralelo, se suma la del tramo serie, se obtiene la corriente total y, con ella, la tensión del paralelo y las corrientes de cada rama. Aquí los complejos son casi imprescindibles.</p>
${warn('La suma de los módulos de las corrientes de las ramas es mayor que la corriente total: están desfasadas.')}`,go:{tab:'paralelo',l:'Simulación 4 · Paralelo y mixtos',quiz:'paralelo'}},
/* ---------- 11 ---------- */
{id:'potencias',g:4,t:'Potencias y triángulo de potencias',k:'Ejercicio PAU',html:()=>`
<p>La potencia instantánea p = v·i cambia en cada momento. Si hay desfase, en parte del periodo es negativa: el receptor <b>devuelve</b> energía a la red.</p>
${fig(FIG.potInst(),'Con desfase, la potencia instantánea es a veces negativa; su valor medio es P.')}
${tbl(['Potencia','Significado','Fórmula','Unidad'],[
['<b>Activa</b> P','La que se transforma en trabajo, luz o calor (valor medio de p)','P = V·I·cos φ = I²·R','W (vatio)'],
['<b>Reactiva</b> Q','La que intercambian bobinas y condensadores con la red, sin consumirse','Q = V·I·sen φ = I²·X','var (voltamperio reactivo)'],
['<b>Aparente</b> S','La que tiene que suministrar la red (fija la corriente y el tamaño de las instalaciones)','S = V·I = √(P² + Q²)','VA (voltamperio)']])}
${fig(FIG.triP(),'Triángulo de potencias de un circuito inductivo.')}
${eq('<b>Factor de potencia</b>: cos φ = P/S = R/Z · tg φ = Q/P<br>Teorema de Boucherot: P = ΣP<sub>i</sub> · Q = ΣQ<sub>i</sub> (inductivas +, capacitivas −) · S ≠ ΣS<sub>i</sub>')}
<ul><li>El factor de potencia va de 0 a 1 y se indica si es inductivo o capacitivo. Un motor típico: 0,8 inductivo.</li>
<li>Con un vatímetro se mide P; con un voltímetro y un amperímetro, S = V·I; de ahí cos φ = P/(V·I).</li></ul>
${ev('P en W, Q en var y S en VA. Poner W en una potencia reactiva o aparente cuenta como error de unidades.')}`,go:{tab:'potencias',l:'Simulación 5 · Potencias del taller',quiz:'potencias'}},
/* ---------- 12 ---------- */
{id:'correccion',g:4,t:'Mejora del factor de potencia',k:'Ejercicio PAU',html:()=>`
<p>Los motores y los transformadores necesitan potencia reactiva para crear su campo magnético. Esa reactiva circula por las líneas: <b>aumenta la corriente</b> sin hacer trabajo útil. Con un factor de potencia bajo:</p>
<ul><li>hay más <b>pérdidas por efecto Joule</b> en los cables (∝ I²) y más caída de tensión;</li><li>hacen falta cables, transformadores y protecciones más grandes;</li><li>la compañía eléctrica <b>penaliza</b> la energía reactiva en la factura.</li></ul>
<p>Se corrige con una <b>batería de condensadores en paralelo</b> con la instalación: aporta la reactiva que piden los motores, de modo que no circula por la línea. La potencia activa no cambia.</p>
${fig(FIG.correccionFig(),'Al conectar los condensadores, Q baja de Q₁ a Q₂ y S, de S₁ a S₂, con la misma P.')}
${eq('Q<sub>C</sub> = Q₁ − Q₂ = P·(tg φ₁ − tg φ₂) · C = Q<sub>C</sub>/(ω·V²) = Q<sub>C</sub>/(2π·f·V²)')}
${det('Ejemplo · Nave de 10 kW con cos φ = 0,7 a 230 V',`<p>φ₁ = 45,57°, φ₂ = arccos 0,95 = 18,19° ⇒ Q<sub>C</sub> = 10 000·(1,0202 − 0,3287) = <b>6915 var</b> ⇒ C = 6915/(2π·50·230²) = <b>416 µF</b>. La corriente baja de 62,1 A a 45,8 A (−26 %) y las pérdidas en la línea, un 46 %.</p>`)}
${tip('No se corrige hasta cos φ = 1: haría falta una batería mucho mayor para ganar muy poco, y se correría el riesgo de pasar a capacitivo.')}`,go:{tab:'potencias',l:'Simulación 5 · Batería de condensadores',quiz:'potencias'}},
/* ---------- 13 ---------- */
{id:'trifasica',g:5,t:'Sistemas trifásicos',ext:true,html:()=>`
<p>Las centrales generan y las redes transportan <b>tres tensiones</b> de la misma frecuencia y valor, desfasadas 120° (un tercio de periodo). Con tres hilos se transporta el triple de potencia que con una sola fase y dos hilos, y los motores trifásicos crean un campo giratorio que arranca solo.</p>
${fig(FIG.trifasica(),'Las tres tensiones de fase, en fasores y frente al tiempo.')}
${fig(FIG.estrella(),'Carga equilibrada en estrella y en triángulo.')}
${tbl(['','Estrella (Y)','Triángulo (Δ)'],[['Tensión de cada fase de la carga','V<sub>f</sub> = V<sub>L</sub>/√3','V<sub>f</sub> = V<sub>L</sub>'],['Corriente de línea','I<sub>L</sub> = I<sub>f</sub>','I<sub>L</sub> = √3·I<sub>f</sub>'],['Neutro','Puede tenerlo','No tiene']])}
${eq('P = √3·V<sub>L</sub>·I<sub>L</sub>·cos φ = 3·V<sub>f</sub>·I<sub>f</sub>·cos φ · Q = √3·V<sub>L</sub>·I<sub>L</sub>·sen φ · S = √3·V<sub>L</sub>·I<sub>L</sub>')}
<p>En España la red de baja tensión es de <b>400 V entre fases</b> y <b>230 V entre fase y neutro</b> (400/√3 = 230,9 V). Las viviendas reciben una fase y el neutro; los talleres y las fábricas, las tres fases.</p>
${tip('La misma carga consume el triple conectada en triángulo que en estrella. Por eso los motores grandes arrancan en estrella y pasan a triángulo: el <b>arranque estrella-triángulo</b> reduce la corriente de arranque.')}`,go:{tab:'trifasica',l:'Simulación 6 · Trifásica',quiz:'trifasica'}},
/* ---------- 14 ---------- */
{id:'metodo',g:6,t:'El ejercicio de alterna en la PAU: método y errores típicos',k:'Ejercicio PAU',html:()=>`
<ol><li><b>Esquema y datos.</b> Dibuja el circuito, anota los datos con sus unidades y pasa los mH a H y los µF a F.</li>
<li><b>Reactancias.</b> X<sub>L</sub> = 2π·f·L y X<sub>C</sub> = 1/(2π·f·C).</li>
<li><b>Impedancia.</b> En serie, Z = √(R² + (X<sub>L</sub> − X<sub>C</sub>)²). En paralelo, por corrientes, por potencias o con complejos.</li>
<li><b>Corriente y tensiones.</b> I = V/Z; V<sub>k</sub> = I·Z<sub>k</sub>.</li>
<li><b>Factor de potencia.</b> cos φ = R/Z = P/S, indicando si es inductivo o capacitivo.</li>
<li><b>Potencias.</b> P = V·I·cos φ, Q = V·I·sen φ, S = V·I, y el triángulo dibujado.</li>
<li><b>Comprueba.</b> S² = P² + Q²; P = I²·R; en serie V² = V<sub>R</sub>² + (V<sub>L</sub> − V<sub>C</sub>)².</li></ol>
${tbl(['Error típico','Cómo evitarlo'],[
['Calcular el seno con ω·t en grados','ω·t está en radianes: modo RAD o ×180/π'],
['Mezclar valores máximos y eficaces','Si no se dice otra cosa, los datos son eficaces'],
['Sumar tensiones o impedancias como números','Se suman como vectores (Pitágoras o complejos)'],
['Olvidar pasar mH y µF','1 mH = 10⁻³ H; 1 µF = 10⁻⁶ F'],
['Unidades de potencia','P en W, Q en var, S en VA'],
['Signo de la reactiva','Inductiva positiva, capacitiva negativa; indica siempre el carácter']])}
${ev('se valora el planteamiento, las fórmulas, el resultado con su unidad y la interpretación (por ejemplo, decir si el circuito es inductivo o capacitivo). Un resultado erróneo arrastrado de un apartado anterior no se penaliza dos veces si el planteamiento es correcto.')}`,go:{tab:'calculos',l:'Calculadora técnica',quiz:'evau'}},
/* ---------- 15 ---------- */
{id:'resueltos',g:6,t:'Problemas resueltos paso a paso',k:'Ejercicio PAU',html:()=>`
${det('Problema 1 · Circuito RC en serie (2,5 p)',`<p>Una resistencia de 60 Ω y un condensador de 40 µF en serie se conectan a 230 V y 50 Hz. Calcula: a) la impedancia; b) la corriente y las tensiones en R y en C; c) las potencias y el factor de potencia.</p>
${eq('a) X<sub>C</sub> = 1/(2π·50·40·10⁻⁶) = 79,58 Ω · Z = √(60² + 79,58²) = <b>99,66 Ω</b><br>b) I = 230/99,66 = <b>2,308 A</b> · V<sub>R</sub> = 2,308·60 = <b>138,47 V</b> · V<sub>C</sub> = 2,308·79,58 = <b>183,65 V</b><br>c) cos φ = 60/99,66 = <b>0,602</b> (capacitivo) · P = I²·R = <b>319,6 W</b> · Q = −I²·X<sub>C</sub> = <b>−423,8 var</b> · S = V·I = <b>530,8 VA</b>')}`)}
${det('Problema 2 · Bobina real y condensador en paralelo (2,5 p)',`<p>Una bobina con R = 30 Ω y X<sub>L</sub> = 40 Ω está en paralelo con un condensador de X<sub>C</sub> = 100 Ω, a 200 V. Calcula: a) la corriente de cada rama; b) las potencias totales; c) la corriente total y el factor de potencia.</p>
${eq('a) Z₁ = √(30² + 40²) = 50 Ω ⇒ I₁ = 200/50 = <b>4 A</b> (cos φ₁ = 0,6) · I₂ = 200/100 = <b>2 A</b> (adelantada 90°)<br>b) P = I₁²·R = 16·30 = <b>480 W</b> · Q = I₁²·X<sub>L</sub> − I₂²·X<sub>C</sub> = 640 − 400 = <b>240 var</b><br>c) S = √(480² + 240²) = 536,66 VA ⇒ I = S/V = <b>2,683 A</b> · cos φ = 480/536,66 = <b>0,894</b> (inductivo)')}
<p class="muted">Con complejos: Ī₁ = 200/(30 + j40) = 2,4 − j3,2 A; Ī₂ = 200/(−j100) = j2 A; Ī = 2,4 − j1,2 A = 2,683∠−26,57° A.</p>`)}
${det('Problema 3 · Corregir el factor de potencia de un motor (2,5 p)',`<p>Un motor monofásico de 3 kW con cos φ = 0,75 funciona a 230 V y 50 Hz. Calcula: a) la corriente y la potencia reactiva; b) el condensador para llegar a cos φ = 0,95; c) la nueva corriente.</p>
${eq('a) I = P/(V·cos φ) = 3000/(230·0,75) = <b>17,39 A</b> · Q = P·tg(arccos 0,75) = <b>2645,8 var</b><br>b) Q<sub>C</sub> = 3000·(0,8819 − 0,3287) = <b>1659,7 var</b> · C = 1659,7/(2π·50·230²) = <b>99,9 µF</b><br>c) I₂ = 3000/(230·0,95) = <b>13,73 A</b>')}`)}`,go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
/* ---------- 16 ---------- */
{id:'banco',g:6,t:'Banco de problemas tipo PAU (3 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'evau'}},
/* ---------- 17 ---------- */
{id:'formulario',g:6,t:'Formulario',html:()=>`
${tbl(['Tema','Fórmulas'],[
['Onda','v = V<sub>máx</sub>·sen(ω·t + φ₀) · ω = 2π·f · T = 1/f · V<sub>ef</sub> = V<sub>máx</sub>/√2 · V<sub>med</sub> = 2·V<sub>máx</sub>/π · V<sub>pp</sub> = 2·V<sub>máx</sub>'],
['Alternador','E<sub>máx</sub> = N·B·S·ω · f = n/60 (un par de polos)'],
['Receptores','X<sub>L</sub> = ω·L (I retrasada 90°) · X<sub>C</sub> = 1/(ω·C) (I adelantada 90°)'],
['Serie','Z = √(R² + (X<sub>L</sub> − X<sub>C</sub>)²) · I = V/Z · cos φ = R/Z · V<sub>k</sub> = I·Z<sub>k</sub>'],
['Resonancia','f₀ = 1/(2π·√(L·C)) · Z = R · I = V/R'],
['Paralelo','I<sub>k</sub> = V/Z<sub>k</sub> · Ī = ΣĪ<sub>k</sub> · 1/Z̄ = Σ1/Z̄<sub>k</sub> · Z = V/I'],
['Potencias','P = V·I·cos φ (W) · Q = V·I·sen φ (var) · S = V·I = √(P² + Q²) (VA) · cos φ = P/S'],
['Corrección','Q<sub>C</sub> = P·(tg φ₁ − tg φ₂) · C = Q<sub>C</sub>/(ω·V²)'],
['Trifásica','Y: V<sub>L</sub> = √3·V<sub>f</sub>, I<sub>L</sub> = I<sub>f</sub> · Δ: V<sub>L</sub> = V<sub>f</sub>, I<sub>L</sub> = √3·I<sub>f</sub> · P = √3·V<sub>L</sub>·I<sub>L</sub>·cos φ'],
['Complejos','a + jb = r∠φ · r = √(a² + b²) · φ = arctg(b/a) · S̄ = V̄·Ī* = P + jQ']])}
<h4>Unidades</h4>
${tbl(['Magnitud','Unidad'],[['Impedancia, resistencia, reactancia','ohmio (Ω)'],['Inductancia','henrio (H) · 1 mH = 10⁻³ H'],['Capacidad','faradio (F) · 1 µF = 10⁻⁶ F · 1 nF = 10⁻⁹ F'],['Frecuencia · pulsación','hercio (Hz) · rad/s'],['Potencias activa · reactiva · aparente','W · var · VA']])}`}
];
return {GRP,SABERES,SEC};
};
