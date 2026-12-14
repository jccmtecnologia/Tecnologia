/* ===== Recorrido teórico C.3 · Neumática e hidráulica · contenido ===== */
LAB.theory=function(h){
const {eq,tip,warn,ev,tbl,fig,det}=h;
const GRP=['Punto de partida','Fundamentos','Producción y actuadores','Válvulas','Circuitos','Hidráulica','Práctica y consulta'];
/* [saber, apartado, laboratorio, test, tipo] */
const SABERES=[
 ['Principios físicos: presión, principio de Pascal y ley de Boyle-Mariotte; presión absoluta y relativa','principios','principios','principios','t'],
 ['Producción y preparación del aire comprimido: compresor, depósito, presostato y unidad de mantenimiento','produccion','aire','aire','t'],
 ['Actuadores: cilindros de simple y doble efecto, partes y funcionamiento','actuadores','cilindros','cilindros','t'],
 ['Válvulas distribuidoras: vías, posiciones, numeración y designación','valvulas','valvulas','valvulas','t'],
 ['Accionamientos y retornos; válvulas monoestables y biestables','accionamientos','valvulas','valvulas','t'],
 ['Válvulas de bloqueo y de caudal: antirretorno, selectora, simultaneidad y estranguladoras','otras','valvulas','valvulas','t'],
 ['Esquemas característicos: mando directo e indirecto, desde dos puntos, a dos manos y regulación de velocidad, retroceso automático, ciclo continuo y parada intermedia','circuitos','circuitos','circuitos','t'],
 ['Secuencias de movimientos, finales de carrera y diagrama espacio-fase','secuencias','circuitos','circuitos','t'],
 ['Hidráulica: bomba, limitadora, distribuidor 4/3; caudal, velocidad y potencia','hidraulica','hidraulica','hidraulica','t'],
 ['Cálculo de cilindros: fuerza teórica y efectiva, pérdidas y consumo de aire','calculo','cilindros','cilindros','p'],
 ['Prensa hidráulica y ley de Boyle aplicadas a problemas','principios','calculos','calculos','p'],
 ['Ejercicio de neumática de la PAU: identificar los elementos de un esquema y explicar su funcionamiento','metodo','circuitos','evau','p']];
const SEC=[
/* ---------- 0 ---------- */
{id:'inicio',g:0,t:'Ficha de la materia y ruta de estudio',html:()=>`
<p>Este recorrido cubre el saber básico <b>«Neumática e hidráulica: componentes y principios físicos. Descripción y análisis»</b> y los <b>esquemas característicos de aplicación</b> del bloque C (Sistemas mecánicos) de <b>Tecnología e Ingeniería II</b>. Corresponde al <b>criterio 4.3</b> del currículo de Castilla-La Mancha: interpretar y solucionar circuitos neumáticos e hidráulicos mediante montajes o simulaciones, documentar el funcionamiento de cada elemento y del sistema, y calcular sus parámetros.</p>
<div class="evaubox evau2627"><b>📌 PAU 2026-27</b> (documento informativo de la UCLM para el curso 2026-27; más abajo, cómo era en 2025-26)
<ul>
<li><b>Bloque 4 · Neumática e hidráulica (C.3 y C.4):</b> peso orientativo de <b>14 sobre 100</b>.</li>
<li><b>Estructura del examen:</b> 4 ejercicios de 2,5 puntos. Dos tienen opción a o b, con las dos opciones del mismo bloque; los otros dos no tienen opciones y al menos uno es competencial. Los bloques cambian de un examen a otro y los de más peso salen más a menudo.</li>
<li><b>Ejercicios prácticos:</b> caudal de aire; fuerza y consumo de cilindros; análisis o diseño de circuitos neumáticos con mando mecánico o neumático y válvulas Y y O, con una secuencia de dos cilindros como máximo y finales de carrera.</li><li><b>Solo teoría:</b> el tratamiento del aire, las válvulas y sus símbolos, los actuadores y, en hidráulica, sus ventajas e inconvenientes frente a la neumática. No hay cálculos de hidráulica.</li>
<li><b>Unidades:</b> el error de unidad incluye el prefijo (de pico a tera). La penalización global es la misma que en 2025-26.</li>
<li><b>Para practicar:</b> en el simulacro PAU elige la convocatoria «2026-27 · provisional». Sus bloques se sortean por su peso; no es un examen modelo oficial.</li>
</ul></div>
<div class="evaubox"><b>📌 Cómo se evalúa en la PAU de Castilla-La Mancha</b> (según el modelo de examen y la información de la materia de la UCLM, curso 2025-26)
<ul>
<li><b>Estructura:</b> 4 ejercicios de 2,5 puntos. En los ejercicios 1, 2 y 3 eliges la <b>opción a o la b</b>; el 4 es competencial. En el modelo, la neumática es el <b>Ejercicio 3</b>.</li>
<li><b>Opción a (esquema):</b> te dan un circuito y piden <b>nombrar los elementos y sus accionamientos</b> (1 punto) y <b>explicar el funcionamiento</b> (1,5 puntos).</li>
<li><b>Opción b (cálculo):</b> un cilindro de simple efecto con su carrera, presión y consumo. Piden el <b>consumo</b> para un número de ciclos por minuto (0,5 puntos), el <b>diámetro</b> (1 punto) y la <b>fuerza efectiva</b> descontando las pérdidas por muelle y rozamiento (1 punto).</li>
<li>El modelo indica que se considera <b>1 bar = 1 atm</b>. En este laboratorio usamos esa convención.</li>
<li>Escribe siempre las <b>fórmulas</b>, razona y pon <b>unidades</b>: se penalizan las fórmulas omitidas, los errores y la ausencia de unidades. Un resultado encadenado se da por bueno si el planteamiento es correcto.</li>
<li>Duración: <b>1 h 30 min</b>. Calculadora de tipo 1 o 2. Si resuelves las dos opciones, solo se corrige la primera.</li></ul>
<span class="muted">Comprueba siempre el documento vigente de tu convocatoria: estos datos pueden cambiar de un curso a otro.</span></div>
<h4>Mapa de saberes</h4>
<p class="muted">Marca los que ya dominas. Se guarda en este dispositivo.</p>
${'<!--MAPA-->'}
<h4>Ruta recomendada</h4>
<ol><li><b>Fundamentos</b> (1–3): presión y unidades, Pascal, Boyle y por qué usar aire o aceite.</li><li><b>Producción y actuadores</b> (4–6): de dónde sale el aire, los cilindros y su cálculo (la opción b del examen).</li><li><b>Válvulas</b> (7–9): símbolos, numeración, accionamientos y válvulas especiales.</li><li><b>Circuitos</b> (10–11): los esquemas característicos (la opción a del examen) y las secuencias.</li><li><b>Hidráulica</b> (12) y <b>práctica</b> (13–16): método del Ejercicio 3, problemas resueltos, banco de problemas y formulario.</li></ol>
${tip('Método para la opción b: <b>datos con unidades → área → fuerza teórica → pérdidas → fuerza efectiva → volumen por ciclo → condiciones normales → consumo</b>.')}`},
/* ---------- 1 ---------- */
{id:'magnitudes',g:1,t:'Presión, caudal y unidades',k:'Principios físicos',html:()=>`
<p>La magnitud central de la neumática es la <b>presión</b>: la fuerza que un fluido ejerce por unidad de superficie.</p>
${eq('p = F / A      [Pa = N/m²]<br>1 bar = 10⁵ Pa = 10 N/cm²      1 atm = 101 325 Pa ≈ 1,013 bar<br>1 kp/cm² ≈ 0,981 bar      1 psi ≈ 0,069 bar')}
<h4>Presión absoluta y relativa</h4>
<p>Los manómetros marcan la <b>presión relativa</b> (o manométrica): lo que hay por encima de la atmosférica. La <b>presión absoluta</b> se mide desde el vacío:</p>
${eq('p<sub>abs</sub> = p<sub>rel</sub> + p<sub>atm</sub>      con el convenio del examen: p<sub>atm</sub> = 1 bar')}
<p>Cuando un enunciado dice «presión de trabajo de 6 bar» se refiere a la relativa. En la fuerza de un cilindro se usa la relativa (la atmosférica empuja por los dos lados del émbolo). En la ley de Boyle hay que usar la absoluta.</p>
<h4>Caudal</h4>
<p>El <b>caudal</b> es el volumen que pasa por unidad de tiempo: Q = V/t. En neumática se expresa en <b>L/min</b> o <b>m³/h</b> de aire en <b>condiciones normales</b>, es decir, medido a presión atmosférica (aire libre). Así se comparan consumos y compresores aunque trabajen a presiones distintas.</p>
${tbl(['Magnitud','Unidad SI','Unidades habituales'],[['Presión','Pa','bar, atm, kp/cm², psi'],['Fuerza','N','kN, kp (1 kp = 9,81 N)'],['Superficie','m²','cm², mm²'],['Volumen','m³','L, cm³ (1 L = 1000 cm³)'],['Caudal','m³/s','L/min, m³/h'],['Potencia','W','kW, CV (1 CV = 735,5 W)']])}
${ev('pasar mal de mm a m o de cm² a m² es el error de unidades más frecuente. Con p en bar y A en cm², la fuerza en newtons es <b>F = 10·p·A</b>.')}`,go:{tab:'calculos',l:'Calculadora técnica',quiz:'teoria'}},
/* ---------- 2 ---------- */
{id:'principios',g:1,t:'Principios físicos: Pascal y Boyle-Mariotte',k:'Principios físicos',html:()=>`
<h4>Principio de Pascal</h4>
<p>La presión aplicada a un fluido encerrado se transmite <b>con la misma intensidad</b> a todos sus puntos y a las paredes del recipiente. Es la base de la <b>prensa hidráulica</b>: con una fuerza pequeña sobre un émbolo pequeño se obtiene una fuerza grande en un émbolo grande.</p>
${fig(FIG.pascal(),'Prensa hidráulica: la presión es la misma en los dos émbolos.')}
${eq('p = F₁/A₁ = F₂/A₂   ⇒   F₂ = F₁·A₂/A₁ = F₁·(D₂/D₁)²<br>Volumen desplazado: x₁·A₁ = x₂·A₂   ⇒   W₁ = F₁·x₁ = F₂·x₂')}
<p>La fuerza se multiplica, pero el recorrido se divide en la misma proporción: <b>la prensa no crea energía</b>, la transforma (sin contar pérdidas).</p>
<h4>Ley de Boyle-Mariotte</h4>
<p>A <b>temperatura constante</b>, el volumen de una masa de gas es inversamente proporcional a su presión <b>absoluta</b>:</p>
${eq('p₁·V₁ = p₂·V₂      (T constante, presiones absolutas)')}
${fig(FIG.boyle(),'Compresión isoterma: con 6 bar relativos (7 absolutos) el aire ocupa 7 veces menos.')}
<p>Aplicación clave: el aire que gasta un cilindro se mide en <b>condiciones normales</b>. Si un volumen V está a la presión relativa p, en condiciones normales ocupa:</p>
${eq('V<sub>cn</sub> = V·(p + p<sub>atm</sub>)/p<sub>atm</sub> = V·(p + 1)/1   (p en bar)')}
<p>Al factor (p + 1)/1 se le llama <b>relación de compresión</b>.</p>
<h4>Ley general de los gases (ampliación)</h4>
<p>Si además cambia la temperatura: p₁·V₁/T₁ = p₂·V₂/T₂, con T en kelvin. Al comprimir rápido, el aire se calienta; por eso los compresores necesitan refrigeración.</p>
${ev('en Boyle, si usas la presión relativa el resultado sale mal. Con 6 bar de manómetro, el volumen se divide entre <b>7</b>, no entre 6.')}`,go:{tab:'principios',l:'Simulación 1 · Principios físicos',quiz:'principios'}},
/* ---------- 3 ---------- */
{id:'ventajas',g:1,t:'Neumática, hidráulica y sus aplicaciones',k:'Principios físicos',html:()=>`
<p>La <b>neumática</b> usa aire comprimido (de 6 a 8 bar en la industria). La <b>oleohidráulica</b> usa aceite a presiones mucho mayores (de 50 a 300 bar o más). La diferencia básica: el aire es <b>compresible</b> y el aceite prácticamente no.</p>
${tbl(['','Neumática','Hidráulica'],[
['Fluido','Aire (abundante, gratuito, limpio)','Aceite (hay que recogerlo y filtrarlo)'],
['Presiones','6–8 bar habituales','50–300 bar o más'],
['Fuerzas','Pequeñas y medianas (hasta unos 30 kN)','Muy grandes (prensas, excavadoras)'],
['Velocidad','Alta, movimientos rápidos','Menor, pero muy precisa y regulable'],
['Precisión y posicionamiento','Peor: el aire se comprime','Muy buena: el aceite es incompresible'],
['Retorno del fluido','Escape a la atmósfera','Retorno al depósito (circuito cerrado)'],
['Riesgos e inconvenientes','Ruido de escapes; coste de producir el aire','Fugas de aceite, contaminación, incendio'],
['Seguridad ante sobrecargas','Se detiene sin dañarse','Necesita válvula limitadora']])}
<h4>Aplicaciones</h4>
<ul><li><b>Neumática:</b> robots de montaje y manipulación (pinzas, ventosas), puertas de autobús, envasadoras, herramientas (taladros, atornilladores, pistolas de pintura), frenos de camiones y trenes.</li>
<li><b>Hidráulica:</b> prensas, maquinaria de obra pública, elevadores de taller, dirección y frenos de automóviles, trenes de aterrizaje, plataformas elevadoras.</li></ul>
${tip('Una idea de sostenibilidad: el aire comprimido es una forma cara de energía (el compresor pierde mucho calor). Las fugas en las instalaciones pueden suponer una parte importante del consumo eléctrico de una fábrica.')}`,go:{tab:'principios',l:'Simulación 1 · Principios físicos',quiz:'teoria'}},
/* ---------- 4 ---------- */
{id:'produccion',g:2,t:'Producción y preparación del aire comprimido',k:'Componentes neumáticos',html:()=>`
<p>Una instalación neumática tiene una parte de <b>producción y preparación</b> del aire, una de <b>mando</b> (válvulas) y una de <b>trabajo</b> (actuadores).</p>
${fig(FIG.produccion(),'Del aire de la atmósfera al aire preparado para los consumidores.')}
<h4>Compresor</h4><p>Aspira aire a presión atmosférica y lo comprime. Tipos: <b>alternativos</b> de émbolo (de una o dos etapas, para presiones altas), <b>rotativos</b> de paletas o de tornillo (caudal continuo y menos ruido) y <b>turbocompresores</b> (grandes caudales). Su caudal se da en aire libre (L/min o m³/h en condiciones normales).</p>
<h4>Depósito o acumulador</h4><p>Almacena el aire comprimido, compensa las variaciones de consumo, estabiliza la presión y permite que el compresor no funcione continuamente. Al enfriarse el aire, el vapor de agua condensa: se <b>purga</b> por la parte inferior. Lleva manómetro y válvula de seguridad.</p>
<h4>Secador y red de distribución</h4><p>El secador elimina la humedad. La red se instala con una ligera <b>pendiente</b> (1–2 %) y las tomas salen por arriba, para que el agua no llegue a los equipos.</p>
<h4>Unidad de mantenimiento (FRL)</h4><p>Antes de cada máquina se coloca una unidad con <b>filtro</b> (retiene partículas y agua), <b>regulador de presión</b> con manómetro (fija la presión de trabajo aunque varíe la de la red) y <b>lubricador</b> (añade niebla de aceite para las juntas, aunque muchos equipos modernos no lo necesitan).</p>
<h4>Presostato y ciclo del compresor</h4><p>Un <b>presostato</b> arranca el compresor cuando la presión del depósito baja a la de <b>arranque</b> y lo para al llegar a la de <b>parada</b>. Entre ambas, el depósito guarda un aire útil que se consume mientras el compresor está parado.</p>
${eq('Aire libre en el depósito: V<sub>cn</sub> = V·(p + 1)      (1 bar = 1 atm)<br>Aire útil: ΔV = V·(p<sub>parada</sub> − p<sub>arranque</sub>)<br>En marcha: t<sub>on</sub> = ΔV/(Q<sub>c</sub> − Q<sub>u</sub>)      Parado: t<sub>off</sub> = ΔV/Q<sub>u</sub><br>Fracción de trabajo del compresor = Q<sub>u</sub>/Q<sub>c</sub>')}
<p>Un depósito mayor no cambia el porcentaje de trabajo, pero alarga los ciclos y reduce los <b>arranques por hora</b>, que son los que más desgastan el motor.</p>
${ev('si te piden los elementos de un esquema, la fuente de presión y la unidad de mantenimiento también cuentan como elementos. Nómbralos con su función.')}`,go:{tab:'aire',l:'Simulación 2 · Aire comprimido',quiz:'aire'}},
/* ---------- 5 ---------- */
{id:'actuadores',g:2,t:'Actuadores: cilindros y motores',k:'Componentes neumáticos',html:()=>`
<p>Los <b>actuadores</b> transforman la energía del aire en trabajo mecánico. Los más usados son los <b>cilindros</b>, que producen un movimiento lineal.</p>
${fig(FIG.cilindros(),'Partes de los cilindros de simple y doble efecto.')}
<h4>Cilindro de simple efecto</h4><p>Tiene una sola toma de aire. El aire empuja el émbolo en un sentido (normalmente, el avance) y un <b>muelle</b> lo devuelve cuando se descarga el aire. Consume aire solo en una carrera, pero parte de la fuerza se gasta en comprimir el muelle y su carrera es corta (el muelle no puede ser muy largo). Se usa para sujetar, expulsar piezas o marcar.</p>
<h4>Cilindro de doble efecto</h4><p>Tiene dos tomas: el aire hace el avance y el retroceso. Da fuerza en los dos sentidos y admite carreras largas. Al retroceder, el aire empuja sobre la <b>sección anular</b> (la del émbolo menos la del vástago), así que la fuerza de retroceso es menor que la de avance.</p>
<h4>Otras variantes</h4><ul><li><b>Con amortiguación</b> al final de la carrera, para evitar golpes.</li><li><b>De doble vástago</b>: misma fuerza en los dos sentidos.</li><li><b>Tándem</b>: dos cilindros en serie para sumar fuerza.</li><li><b>Sin vástago</b> y <b>de giro</b> (actuadores rotativos de ángulo limitado).</li></ul>
<h4>Motores neumáticos</h4><p>Producen un giro continuo (de paletas, de engranajes, de turbina). Se usan en herramientas: taladros, amoladoras, atornilladores.</p>
${tip('En los esquemas, los cilindros se numeran 1.0, 2.0… o con letras A, B… La cifra o letra identifica la cadena de mando de cada cilindro.')}`,go:{tab:'cilindros',l:'Simulación 3 · Cilindros',quiz:'cilindros'}},
/* ---------- 6 ---------- */
{id:'calculo',g:2,t:'Cálculo de cilindros: fuerza y consumo de aire',k:'Cálculo de cilindros',html:()=>`
<p>Es el contenido de la <b>opción b</b> del ejercicio de neumática de la PAU.</p>
<h4>Fuerza teórica</h4>
${eq('A = π·D²/4      (área del émbolo)<br>F<sub>teórica</sub> = p·A      (p relativa en Pa, A en m² ⇒ F en N)')}
<h4>Fuerza efectiva</h4>
<p>La fuerza real es menor por el <b>rozamiento</b> de las juntas y, en el simple efecto, por el <b>muelle</b> que se comprime al avanzar. En los ejercicios se suelen dar como porcentajes de la fuerza teórica:</p>
${eq('Simple efecto: F<sub>ef</sub> = F<sub>teórica</sub> − F<sub>rozamiento</sub> − F<sub>muelle</sub><br>Doble efecto, avance: F<sub>av</sub> = p·A − F<sub>roz</sub><br>Doble efecto, retroceso: F<sub>ret</sub> = p·(A − a) − F<sub>roz</sub>      con a = π·d²/4 (vástago)')}
${tbl(['Pérdidas','Fuerza efectiva'],[['Rozamiento 10 %','0,90·F'],['Rozamiento 12 % y muelle 6 %','0,82·F'],['Rozamiento 10 % y muelle 8 %','0,82·F']])}
<h4>Consumo de aire</h4>
<p>En cada carrera, el cilindro se llena de aire a la presión de trabajo. Para expresar ese aire en <b>condiciones normales</b> se multiplica por la relación de compresión:</p>
${eq('Simple efecto: V<sub>ciclo</sub> = A·L·(p + 1)/1<br>Doble efecto: V<sub>ciclo</sub> = [A·L + (A − a)·L]·(p + 1)/1<br>Consumo: Q = V<sub>ciclo</sub>·n      (n = ciclos por minuto)')}
<p>Si te dan el consumo y te piden el diámetro, despeja: A = V<sub>ciclo</sub>/(L·(p + 1)) y D = √(4A/π).</p>
${ev('Tres errores típicos: usar la presión absoluta en la fuerza (se usa la relativa), olvidar el +1 en el consumo y olvidar que en el doble efecto el retroceso usa el área anular.')}
${det('Ejemplo · cilindro de simple efecto',`<p>D = 40 mm, L = 100 mm, p = 6 bar, rozamiento 10 %, muelle 8 %, 20 ciclos/min.</p>${eq('A = π·4²/4 = 12,57 cm² = 12,57·10⁻⁴ m²<br>F = 6·10⁵ · 12,57·10⁻⁴ = 753,98 N<br>F<sub>ef</sub> = 753,98 − 75,40 − 60,32 = 618,27 N   (0,82·F)<br>V<sub>ciclo</sub> = 12,57·10·(6 + 1) = 879,65 cm³<br>Q = 879,65·20 = 17 592,9 cm³/min ≈ 17,59 L/min')}`)}`,go:{tab:'cilindros',l:'Simulación 3 · Cilindros',quiz:'cilindros'}},
/* ---------- 7 ---------- */
{id:'valvulas',g:3,t:'Válvulas distribuidoras: símbolo y designación',k:'Válvulas',html:()=>`
<p>Las <b>válvulas distribuidoras</b> (o vías) abren, cierran y dirigen el paso del aire. Se representan con un símbolo normalizado (norma ISO 1219).</p>
${fig(FIG.valvula(),'Cómo se lee el símbolo de una válvula.')}
<h4>Reglas del símbolo</h4><ul>
<li>Cada <b>posición</b> es una casilla. Dentro, las flechas indican el paso y su sentido; una «T» indica una vía bloqueada.</li>
<li>Las <b>vías</b> (conexiones exteriores) se dibujan unidas a la casilla de <b>reposo</b>, que es la que está junto al retorno (el muelle).</li>
<li>Al accionarla, imagina que el símbolo se desplaza hasta que la otra casilla queda frente a las vías.</li></ul>
<h4>Designación</h4><p>Se nombra con dos números: <b>vías/posiciones</b>. Una 3/2 tiene 3 vías y 2 posiciones. Después se indica si es <b>normalmente cerrada</b> (NC: en reposo no pasa aire) o <b>normalmente abierta</b> (NA), el <b>accionamiento</b> y el <b>retorno</b>.</p>
${tbl(['Válvula','Uso típico'],[['2/2','Abrir o cerrar un paso (llave)'],['3/2 NC','Mandar un cilindro de simple efecto; dar señales de pilotaje'],['3/2 NA','Igual, pero con salida en reposo'],['4/2 y 5/2','Mandar un cilindro de doble efecto'],['5/3','Doble efecto con parada intermedia (centro cerrado, abierto o a escape)']])}
<h4>Numeración de las vías (ISO 5599)</h4>
${tbl(['Número','Letra (norma antigua)','Función'],[['1','P','Alimentación de presión'],['2 y 4','A y B','Utilización (salidas a los cilindros)'],['3 y 5','R y S','Escape'],['12 y 14','Y y Z','Pilotaje: la señal 12 comunica 1 con 2; la 14, 1 con 4']])}
${ev('la designación completa vale puntos: «válvula 3/2 normalmente cerrada, accionada por pulsador y con retorno por muelle». No basta con «válvula 3/2».')}`,go:{tab:'valvulas',l:'Simulación 4 · Válvulas',quiz:'valvulas'}},
/* ---------- 8 ---------- */
{id:'accionamientos',g:3,t:'Accionamientos y retornos',k:'Válvulas',html:()=>`
<p>El <b>accionamiento</b> es lo que cambia la válvula de posición. Se dibuja junto a la casilla que activa. El <b>retorno</b> se dibuja en el lado contrario.</p>
${fig(FIG.accionamientos(),'Símbolos de accionamiento.')}
${tbl(['Tipo','Ejemplos','Cuándo se usa'],[['Manual','Pulsador, palanca, pedal','Lo acciona una persona'],['Mecánico','Rodillo, rodillo abatible, leva','Final de carrera: lo pisa el vástago de un cilindro'],['Neumático','Pilotaje (aumento o caída de presión)','Lo manda otra válvula: mando indirecto'],['Eléctrico','Electroimán (electroválvula)','Lo manda un circuito eléctrico, un PLC o un sensor']])}
<h4>Monoestables y biestables</h4>
<ul><li><b>Monoestable</b>: con retorno por muelle. Solo tiene una posición estable: al dejar de accionarla, vuelve al reposo.</li>
<li><b>Biestable</b>: con accionamiento en los dos lados (por ejemplo, pilotaje 14 y 12). Se queda en la última posición aunque desaparezca la señal: funciona como una <b>memoria</b>.</li></ul>
<p>Las válvulas de 3 posiciones (5/3) suelen estar <b>centradas por muelles</b>: sin señal vuelven a la posición central.</p>
${tip('En la simulación de válvulas, elige un retorno por pilotaje y comprueba que la válvula «recuerda» la última señal.')}`,go:{tab:'valvulas',l:'Simulación 4 · Válvulas',quiz:'valvulas'}},
/* ---------- 9 ---------- */
{id:'otras',g:3,t:'Válvulas de bloqueo, caudal y presión',k:'Válvulas',html:()=>`
<h4>Válvulas de bloqueo</h4><ul>
<li><b>Antirretorno</b>: deja pasar el aire en un sentido y lo bloquea en el contrario (una bola o un disco cierra contra su asiento).</li>
<li><b>Selectora o de simultaneidad «O»</b> (válvula OR): tiene dos entradas y una salida; da salida si llega presión por <b>cualquiera</b> de las entradas. La bola cierra la entrada sin presión, para que el aire no escape por ella.</li>
<li><b>De simultaneidad «Y»</b> (válvula AND, de dos presiones): solo da salida si llega presión por <b>las dos</b> entradas.</li>
<li><b>De escape rápido</b>: descarga el aire del cilindro directamente a la atmósfera junto a él, para que retroceda más deprisa.</li></ul>
${tbl(['X','Y','Selectora (O)','Simultaneidad (Y)'],[['0','0','0','0'],['0','1','1','0'],['1','0','1','0'],['1','1','1','1']])}
<h4>Válvulas de caudal</h4><ul>
<li><b>Estranguladora</b>: reduce la sección de paso. Regulable si lleva flecha.</li>
<li><b>Estranguladora unidireccional</b> (reguladora de caudal): estranguladora con un antirretorno en paralelo. Estrangula en un sentido y deja paso libre en el otro. Sirve para <b>regular la velocidad</b> de un cilindro.</li></ul>
<h4>Válvulas de presión</h4><ul>
<li><b>Reguladora</b>: mantiene constante la presión de salida (está en la unidad FRL).</li>
<li><b>Limitadora o de seguridad</b>: abre a escape si la presión supera un valor.</li>
<li><b>De secuencia</b> (ampliación): da salida cuando la presión llega a un valor.</li></ul>
<h4>Temporizador (ampliación)</h4><p>Estranguladora + depósito pequeño + válvula 3/2 pilotada: la señal de salida llega con un retraso que depende de lo abierta que esté la estranguladora.</p>`,go:{tab:'valvulas',l:'Funciones lógicas O e Y',quiz:'valvulas'}},
/* ---------- 10 ---------- */
{id:'circuitos',g:4,t:'Esquemas característicos',k:'Esquemas característicos',html:()=>`
<p>Estos circuitos aparecen una y otra vez en los ejercicios. Aprende a reconocerlos y a explicarlos paso a paso.</p>
<h4>1 · Mando directo de un cilindro de simple efecto</h4>
${fig(FIG.c1(),'Mando directo de un simple efecto con una 3/2 NC.')}
<h4>2 · Mando directo de un cilindro de doble efecto</h4>
${fig(FIG.c2(),'Mando directo de un doble efecto con una 5/2.')}
<h4>3 · Mando indirecto</h4>
<p>La válvula que manda el cilindro (1.1) no se acciona a mano: la pilotan otras válvulas pequeñas. Se usa cuando el cilindro es grande (la válvula de potencia está lejos del operario) o para hacer automatismos. Con una 5/2 biestable, un pulso en 1.2 hace avanzar el cilindro y se queda fuera hasta que llega un pulso de 1.3.</p>
${fig(FIG.c3(),'Mando indirecto de un doble efecto con una 5/2 biestable pilotada.')}
<h4>4 · Mando desde dos puntos (función O)</h4>
${fig(FIG.cOr(),'Mando desde dos puntos con una válvula selectora.')}
<h4>5 · Mando de seguridad a dos manos (función Y)</h4>
<p>Obliga al operario a tener las dos manos en los pulsadores, lejos de la zona de peligro (prensas, cizallas).</p>
${fig(FIG.cAnd(),'Mando a dos manos con una válvula de simultaneidad.')}
<h4>6 · Regulación de velocidad</h4>
<p>Lo más habitual es <b>estrangular el escape</b>: el aire que sale del cilindro pasa por la estrangulación y el que entra lo hace libre por el antirretorno. El movimiento es más suave y estable que si se estrangula la entrada.</p>
${fig(FIG.c6(),'Regulación de la velocidad de avance estrangulando el escape.')}
<h4>7 · Retroceso automático con final de carrera</h4>
<p>Un pulso en 1.2 pilota la 5/2 biestable y el cilindro sale; al final de la carrera pisa el rodillo <b>a1</b>, que pilota la válvula en sentido contrario y el cilindro vuelve solo. Si 1.2 sigue pulsado cuando el vástago llega a a1, la válvula recibe dos señales contrarias y no cambia: es el problema de las <b>señales permanentes</b>.</p>
${typeof NCIRC!=='undefined'?fig(NCIRC.make(NCIRC.CATALOG[7]).svg({static:true}),'Avance por pulsador y retroceso automático con el final de carrera a1.'):''}
<h4>8 · Ciclo continuo A+ A−</h4><p>Una palanca de marcha y el final de carrera <b>a0</b> llegan a una válvula de simultaneidad: un ciclo solo empieza con el cilindro dentro. Mientras la marcha esté puesta, el cilindro sale y entra sin parar; al quitarla, termina el ciclo y se para dentro.</p>
<h4>9 · Parada intermedia con válvula 5/3</h4><p>Con la válvula de <b>centro cerrado</b> en reposo, el aire queda encerrado en las dos cámaras y el cilindro se para donde esté. Por la compresibilidad del aire la parada no es muy precisa; para posicionar con precisión se usa la hidráulica.</p>
${typeof NCIRC!=='undefined'?fig(NCIRC.make(NCIRC.CATALOG[9]).svg({static:true}),'Parada intermedia con una válvula 5/3 de centro cerrado accionada por palanca.'):''}
${tip('En la Simulación 5 puedes accionar los diez esquemas y leer su funcionamiento paso a paso; en el Editor puedes montar los tuyos y resolver retos de montaje. En el Simulacro PAU hay una opción a con esquemas aleatorios.')}
${ev('en la opción a, explica el circuito en orden: <b>estado de reposo</b> → qué pasa al <b>accionar</b> cada elemento (qué vías se comunican, qué cámara recibe aire y cuál escapa) → qué pasa al <b>soltar</b>.')}`,go:{tab:'circuitos',l:'Simulación 5 · Circuitos',quiz:'circuitos'}},
/* ---------- 11 ---------- */
{id:'secuencias',g:4,t:'Secuencias y diagrama espacio-fase',k:'Esquemas característicos',html:()=>`
<p>En los automatismos los cilindros siguen una secuencia. Se nombran con letras mayúsculas y un signo: <b>A+</b> (el vástago de A sale) y <b>A−</b> (entra). La secuencia «A+ B+ A− B−» indica el orden de los movimientos.</p>
<p>Los <b>finales de carrera</b> se nombran con minúscula y un número: <b>a0</b> detecta que A está dentro y <b>a1</b> que está fuera. Suelen ser válvulas 3/2 con accionamiento por rodillo.</p>
${fig(FIG.espacio(),'Diagrama espacio-fase de un ciclo A+ A−.')}
<h4>Ciclo automático A+ A−</h4><ol><li>Con A dentro (a0 pisado), el pulsador de marcha pilota la 5/2 biestable: A sale (A+).</li><li>Al llegar al final, A pisa <b>a1</b>, que pilota la 5/2 en sentido contrario: A vuelve (A−).</li><li>Al llegar atrás pisa a0. Si la marcha sigue pulsada (o hay un selector de ciclo continuo), empieza otro ciclo.</li></ol>
${tip('El diagrama espacio-fase representa en vertical la posición de cada cilindro (0 dentro, 1 fuera) y en horizontal las fases. Sirve para diseñar y comprobar la secuencia antes de montar el circuito.')}`,go:{tab:'circuitos',l:'Simulación 5 · Circuitos',quiz:'circuitos'}},
/* ---------- 12 ---------- */
{id:'hidraulica',g:5,t:'Hidráulica: componentes y cálculos',k:'Hidráulica',html:()=>`
<p>Un circuito oleohidráulico usa <b>aceite</b> en un circuito cerrado: el aceite sale del depósito, lo impulsa la bomba, trabaja en los actuadores y vuelve al depósito.</p>
${fig(FIG.hidraulico(),'Circuito hidráulico básico.')}
<h4>Componentes</h4><ul>
<li><b>Depósito</b>: almacena, enfría y decanta el aceite.</li>
<li><b>Bomba</b> (de engranajes, de paletas o de pistones): da un <b>caudal</b>. La presión aparece cuando el aceite encuentra resistencia (la carga). En los símbolos, los triángulos de energía hidráulica van rellenos y los neumáticos, huecos.</li>
<li><b>Válvula limitadora de presión</b>: protege el circuito. Si la presión supera el valor de tarado, desvía el aceite al depósito.</li>
<li><b>Válvulas distribuidoras</b> (4/2, 4/3), <b>reguladoras de caudal</b> y <b>actuadores</b> (cilindros y motores hidráulicos).</li>
<li><b>Filtros</b>, tuberías y <b>acumuladores</b>.</li></ul>
<h4>Cálculos básicos</h4>
${eq('Fuerza: F = p·A<br>Velocidad del vástago: v = Q/A      (Q en m³/s, A en m² ⇒ v en m/s)<br>Potencia hidráulica: P = p·Q      (Pa · m³/s = W)<br>Rendimiento: η = P<sub>útil</sub>/P<sub>absorbida</sub>')}
${det('Ejemplo · cilindro hidráulico',`<p>D = 80 mm, p = 100 bar, Q = 20 L/min.</p>${eq('A = π·0,08²/4 = 5,027·10⁻³ m²<br>F = 100·10⁵ · 5,027·10⁻³ = 50 265 N ≈ 50,3 kN<br>Q = 20/60 000 = 3,333·10⁻⁴ m³/s ⇒ v = Q/A = 0,0663 m/s ≈ 6,6 cm/s<br>P = p·Q = 10⁷ · 3,333·10⁻⁴ = 3333 W ≈ 3,3 kW')}`)}
<h4>Presión, velocidad y limitadora</h4><p>La bomba da un caudal casi constante: la <b>velocidad</b> la fija el caudal (v = Q/A) y la <b>presión</b> la fija la carga (p = F/A). Si la carga exige más presión que el tarado de la limitadora, esta abre, el aceite vuelve al depósito y el cilindro se para: la fuerza máxima es F<sub>máx</sub> = p<sub>tarado</sub>·A.</p>
${eq('Retroceso de un doble efecto: v<sub>ret</sub> = Q/(A − a) > v<sub>av</sub><br>Potencia del motor de la bomba: P<sub>motor</sub> = p·Q/η')}
<p>Con una distribuidora <b>4/3 de centro cerrado</b> en el centro, el cilindro queda bloqueado y todo el caudal sale por la limitadora a la presión de tarado: esa energía se convierte en calor.</p>
${ev('en hidráulica no hay condiciones normales: el aceite no se comprime, así que el volumen es el mismo a cualquier presión.')}`,go:{tab:'hidraulica',l:'Simulación 6 · Hidráulica',quiz:'hidraulica'}},
/* ---------- 13 ---------- */
{id:'metodo',g:6,t:'Cómo resolver el ejercicio de neumática de la PAU',k:'Ejercicio PAU',html:()=>`
<h4>Opción a · Identificar y explicar un esquema</h4>
<ol><li><b>Numera</b> los elementos si no lo están (1.0 cilindro, 1.1 válvula principal, 1.2, 1.3… válvulas de señal).</li>
<li><b>Nombra cada elemento</b> con su designación completa: tipo de cilindro; válvulas con vías/posiciones, NC/NA, accionamiento y retorno; válvulas auxiliares (selectora, simultaneidad, estranguladora unidireccional…); fuente de presión, unidad de mantenimiento y escapes.</li>
<li><b>Explica el funcionamiento</b> por estados: reposo, qué ocurre al accionar cada mando y qué ocurre al soltarlo. Indica qué vías se comunican y qué cámaras reciben aire o se descargan.</li>
<li>Termina con <b>para qué sirve</b> el circuito (mando a dos manos, regulación de velocidad…).</li></ol>
${det('Respuesta modelo · mando a dos manos',`<p><b>Elementos:</b> 1.0 cilindro de simple efecto con retorno por muelle. 1.2 y 1.4 válvulas 3/2 normalmente cerradas, accionadas por pulsador y con retorno por muelle. 1.6 válvula de simultaneidad (función Y). Fuentes de presión en la vía 1 de cada válvula.</p><p><b>Funcionamiento:</b> en reposo, 1.2 y 1.4 comunican 2 con 3, la válvula de simultaneidad no tiene salida y el cilindro está dentro (muelle). Si se pulsa solo 1.2, llega aire a una entrada de 1.6, pero no sale: el cilindro no se mueve; igual con 1.4. Si se pulsan las dos a la vez, 1.6 da salida, el aire llega a la cámara trasera y el cilindro avanza. Al soltar cualquiera de los pulsadores, 1.6 corta la salida, la cámara se descarga por la vía 3 de la válvula soltada y el muelle hace volver el vástago.</p><p><b>Aplicación:</b> mando de seguridad; el operario necesita las dos manos para accionar la máquina.</p>`)}
<h4>Opción b · Cálculo de un cilindro</h4>
<ol><li>Copia los datos y pásalos a unidades coherentes (Pa y m², o bar y cm² con F = 10·p·A).</li><li>Consumo por ciclo en condiciones normales: V = A·L·(p + 1). Para n ciclos/min: Q = V·n.</li><li>Si te dan el consumo, despeja el área y el diámetro.</li><li>Fuerza teórica F = p·A. Resta las pérdidas para obtener la efectiva.</li><li>Pon la unidad en cada resultado y comprueba si es razonable (un cilindro industrial mide entre 8 y 320 mm de diámetro).</li></ol>
${ev('si un apartado depende de otro y arrastras un error, se puntúa igual si el planteamiento es correcto. No dejes un apartado en blanco porque no te salió el anterior: usa tu resultado.')}`,go:{tab:'retos',l:'Ir a Retos y test',quiz:'evau'}},
/* ---------- 14 ---------- */
{id:'problemas',g:6,t:'Problemas resueltos tipo PAU',k:'Ejercicio PAU',html:()=>`
<p>Intenta resolver cada problema antes de abrir la solución.</p>
${det('Problema 1 · Modelo UCLM 2025-26, Ejercicio 3 b (2,5 p)',`<p>Un cilindro neumático de simple efecto tiene una carrera de 25 cm y una presión de operación de 8 bar. Consume un volumen de 9,5 cm³ de aire en condiciones normales (1 bar = 1 atm). Calcula: a) el consumo de aire en condiciones normales a 12 ciclos por minuto (0,5 p); b) el diámetro del cilindro (1 p); c) la fuerza efectiva de avance si las pérdidas por el muelle y el rozamiento son el 6 % y el 12 % de la fuerza teórica (1 p). <span class="muted">Enunciado reformulado.</span></p>
${eq('a) Q = V·n = 9,5 · 12 = 114 cm³/min = 0,114 L/min<br>b) V = A·L·(p + 1)/1 ⇒ A = 9,5/(25 · 9) = 0,04222 cm²<br>   D = √(4A/π) = 0,2319 cm = 2,32 mm<br>c) F = p·A = 8·10⁵ Pa · 0,04222·10⁻⁴ m² = 3,378 N<br>   F<sub>ef</sub> = F − 0,06·F − 0,12·F = 0,82 · 3,378 = 2,77 N')}
${warn('<b>Una duda sobre el dato.</b> Con 9,5 cm³ sale un cilindro de 2,3 mm de diámetro y menos de 3 N de fuerza, algo que no existe en la industria. Si el dato fuera <b>9,5 L</b>: a) 114 L/min; b) A = 9500/225 = 42,22 cm² ⇒ D = 7,33 cm = 73,3 mm; c) F = 3377,8 N ⇒ F<sub>ef</sub> = 2769,8 N. El planteamiento es el mismo; en el examen, resuelve con el dato del enunciado y, si quieres, comenta si el resultado es razonable.')}`)}
${det('Problema 2 · Prensa hidráulica (2,5 p)',`<p>En una prensa hidráulica se aplican 150 N sobre un émbolo de 2 cm de diámetro. El émbolo grande mide 20 cm. Calcula: a) la presión en el aceite (0,75 p); b) la fuerza en el émbolo grande (1 p); c) cuánto sube el émbolo grande si el pequeño baja 10 cm (0,75 p).</p>
${eq('a) A₁ = π·2²/4 = 3,142 cm² ⇒ p = 150/3,142·10⁻⁴ = 477 465 Pa ≈ 4,77 bar<br>b) F₂ = F₁·(D₂/D₁)² = 150 · 100 = 15 000 N<br>c) x₂ = x₁·A₁/A₂ = 10/100 = 0,1 cm = 1 mm')}`)}
${det('Problema 3 · Depósito y compresor (2,5 p)',`<p>Un depósito de 200 L se llena de aire hasta 7 bar (relativos). Calcula: a) el volumen de aire libre que contiene (1 p); b) el aire que ha tenido que aspirar el compresor si al principio estaba a presión atmosférica (0,75 p); c) el tiempo de llenado con un compresor de 250 L/min de aire libre (0,75 p).</p>
${eq('a) V<sub>cn</sub> = V·(p + 1)/1 = 200 · 8 = 1600 L<br>b) Ya había 200 L de aire a 1 bar ⇒ aspira 1600 − 200 = 1400 L<br>c) t = 1400/250 = 5,6 min')}`)}
${det('Problema 4 · Cilindro de doble efecto (2,5 p)',`<p>Un cilindro de doble efecto tiene D = 63 mm, d = 20 mm y L = 300 mm. Trabaja a 6 bar con un 10 % de pérdidas por rozamiento y hace 10 ciclos por minuto. Calcula: a) la fuerza efectiva de avance y de retroceso (1,5 p); b) el consumo de aire en condiciones normales (1 p).</p>
${eq('a) A = π·6,3²/4 = 31,17 cm² ; a = π·2²/4 = 3,14 cm² ; A − a = 28,03 cm²<br>   F<sub>av</sub> = 0,9 · 6·10⁵ · 31,17·10⁻⁴ = 1683,3 N<br>   F<sub>ret</sub> = 0,9 · 6·10⁵ · 28,03·10⁻⁴ = 1513,7 N<br>b) V<sub>ciclo</sub> = (31,17 + 28,03) · 30 · 7 = 12 432,7 cm³ ≈ 12,43 L<br>   Q = 12,43 · 10 = 124,3 L/min')}`)}
${det('Problema 5 · Identificación de un esquema (opción a, 2,5 p)',`<p>Para el circuito de regulación de velocidad del apartado 10 (figura 6): a) nombra los elementos (1 p); b) explica su funcionamiento (1,5 p).</p>
<p><b>a)</b> 1.0 cilindro de doble efecto. 1.1 válvula 5/2 accionada por palanca y con retorno por muelle. 1.01 válvula estranguladora unidireccional (reguladora de caudal) en la toma delantera. Fuente de presión en la vía 1 y escapes en 3 y 5.</p>
<p><b>b)</b> En reposo, 1.1 comunica 1 con 2: el aire entra libre por el antirretorno de 1.01 a la cámara delantera y el cilindro se mantiene dentro; la cámara trasera escapa por 4 → 5. Al accionar la palanca, 1.1 comunica 1 con 4 y 2 con 3: entra aire en la cámara trasera y el cilindro avanza. El aire de la cámara delantera tiene que salir, pero el antirretorno se cierra y pasa por la estrangulación: el avance es lento y regulable. Al soltar, el muelle devuelve 1.1 al reposo y el cilindro retrocede a velocidad normal, porque el aire entra libre por el antirretorno.</p>`)}`,go:{tab:'retos',l:'Ir a Retos y test',quiz:'evau'}},
/* ---------- 15 ---------- */
{id:'banco',g:6,t:'Banco de problemas tipo PAU (3 por laboratorio)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'evau'}},
/* ---------- 16 ---------- */
{id:'formulario',g:6,t:'Formulario y símbolos',html:()=>`
<p>Resumen de fórmulas. Convención: <b>1 bar = 1 atm = 10⁵ Pa</b>.</p>
${tbl(['Tema','Fórmulas'],[
['Presión','p = F/A · 1 bar = 10⁵ Pa = 10 N/cm² · p<sub>abs</sub> = p<sub>rel</sub> + 1'],
['Pascal (prensa)','p = F₁/A₁ = F₂/A₂ · F₂ = F₁·(D₂/D₁)² · x₁·A₁ = x₂·A₂'],
['Boyle-Mariotte','p₁·V₁ = p₂·V₂ (absolutas, T constante) · V<sub>cn</sub> = V·(p + 1)/1'],
['Áreas','A = π·D²/4 · a = π·d²/4 · área anular A − a = π·(D² − d²)/4'],
['Fuerza de un cilindro','F = p·A · F<sub>ef</sub> = F − F<sub>roz</sub> − F<sub>muelle</sub> · F<sub>ret</sub> = p·(A − a) − F<sub>roz</sub>'],
['Consumo, simple efecto','V<sub>ciclo</sub> = A·L·(p + 1) · Q = V<sub>ciclo</sub>·n'],
['Consumo, doble efecto','V<sub>ciclo</sub> = [A·L + (A − a)·L]·(p + 1) · Q = V<sub>ciclo</sub>·n'],
['Diámetro a partir del consumo','A = V<sub>ciclo</sub>/(L·(p + 1)) · D = √(4A/π)'],
['Hidráulica','v = Q/A · P = p·Q · η = P<sub>útil</sub>/P<sub>absorbida</sub>']])}
<h4>Vías de las válvulas</h4>
${tbl(['Vía','Función'],[['1 (P)','Alimentación'],['2, 4 (A, B)','Utilización'],['3, 5 (R, S)','Escape'],['12, 14 (Y, Z)','Pilotaje']])}
<h4>Símbolos</h4>
${tbl(['Símbolo','Significado','Unidad'],[['p','Presión de trabajo (relativa)','bar, Pa'],['D, d','Diámetro del émbolo y del vástago','mm, m'],['A, a','Área del émbolo y del vástago','cm², m²'],['L','Carrera','mm, cm'],['n','Ciclos por minuto','1/min'],['V<sub>cn</sub>','Volumen de aire en condiciones normales','L'],['Q','Caudal o consumo','L/min'],['F<sub>ef</sub>','Fuerza efectiva','N']])}`}
];
return {GRP,SABERES,SEC};
};
