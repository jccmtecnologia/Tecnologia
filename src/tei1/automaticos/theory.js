/* ===== Recorrido teórico F · Sistemas automáticos ===== */
LAB.theory=function(h){
const {eq,tip,warn,ev,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const GRP=['Punto de partida','Control y modelización','Automatización y supervisión','Emergentes y robótica','Práctica y consulta'];
const SABERES=[
 ['Sistemas de control: conceptos y elementos','control','control','control','t'],
 ['Modelización de sistemas sencillos','modelizacion','control','control','p'],
 ['Controladores: todo o nada, proporcional e integral','regulacion','control','control','p'],
 ['Automatización programada: sensores, actuadores y lógica','automatizacion','automatizacion','automatizacion','p'],
 ['Diseño, programación y simulación de automatismos (GRAFCET)','programacion','automatizacion','automatizacion','p'],
 ['Sistemas de supervisión (SCADA). Telemetría y monitorización','scada','scada','scada','p'],
 ['Tecnologías emergentes aplicadas al control','emergentes','emergentes','emergentes','p'],
 ['Robótica: morfología y modelización de movimientos','robotica','robotica','robotica','p'],
 ['Accionamientos, robots móviles y algoritmos de movimiento','movimientos','robotica','robotica','p']];
const SEC=[
{id:'inicio',g:0,t:'Ficha de la materia y ruta de estudio',html:()=>`
<p>Este recorrido cubre el bloque F (<b>Sistemas automáticos</b>) de <b>Tecnología e Ingeniería I</b> en Castilla-La Mancha. Se relaciona con dos criterios de evaluación de la competencia específica 5:</p>
<ul><li><b>5.1</b>: controlar el funcionamiento de sistemas tecnológicos y robóticos con lenguajes de programación informática, aplicando las posibilidades de las tecnologías emergentes, como la inteligencia artificial, el internet de las cosas o el big data.</li>
<li><b>5.2</b>: automatizar, programar y evaluar movimientos de robots mediante la modelización, la aplicación de algoritmos sencillos y el uso de herramientas informáticas.</li></ul>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Es un laboratorio de <b>1.º de Bachillerato</b>: no hay prueba de acceso asociada, por lo que no incluye simulacro.</li>
<li>La función de transferencia, el álgebra de bloques y la estabilidad se estudian en Tecnología e Ingeniería II. Aquí se modeliza con ecuaciones sencillas y simulación, y se comparan controladores por sus resultados.</li>
<li>La programación textual (variables, traza, depuración, protocolos IoT) se trabaja en el laboratorio de Programación (bloque E, criterio 5.3). Aquí se aplica al control, la supervisión y la robótica.</li>
<li>Los parámetros de los modelos, los límites de alarma y los datos de los sensores son <b>orientativos o generados</b> para la simulación.</li>
<li>El laboratorio divide los saberes en unidades didácticas como propuesta de trabajo, no como división oficial.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Elementos de un sistema de control, lazo abierto y lazo cerrado.</li><li>Modelización de primer orden y controladores (simulación 1).</li><li>Automatización programada: lógica, GRAFCET y programa (simulación 2).</li><li>Supervisión, alarmas e indicadores (simulación 3).</li><li>Tecnologías emergentes: IoT, big data, inteligencia artificial (simulación 4).</li><li>Robótica: cinemática, accionamientos y robots móviles (simulación 5).</li><li>Cuestiones resueltas, banco de problemas y test.</li></ol>
<h4>Mapa de saberes</h4><!--MAPA-->`,go:{tab:'control',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'control',g:1,t:'Sistemas de control: conceptos y elementos',html:()=>`
<p>Un <b>sistema de control</b> gobierna una magnitud física (temperatura, nivel, velocidad, posición) para que tome el valor deseado sin intervención continua de una persona. Sus elementos son:</p>
${tbl(['Elemento','Función','Ejemplo en una calefacción'],[
['Consigna (referencia)','Valor deseado de la salida','21 °C fijados en el termostato'],
['Controlador','Compara y decide la acción','Termostato, autómata, placa Arduino'],
['Actuador','Convierte la orden en acción sobre el proceso','Relé y radiador, válvula, motor'],
['Proceso (planta)','Sistema que se quiere gobernar','El aire del aula'],
['Sensor (transductor)','Mide la salida y la convierte en señal','Sonda de temperatura NTC'],
['Perturbación','Entrada no deseada que altera la salida','Abrir una ventana, el sol']])}
${kf(FIG.lazos(),'Lazo abierto: la acción no depende del resultado. Lazo cerrado: un sensor mide la salida y el error e = ref − medida corrige la acción.')}
<h4>Lazo abierto y lazo cerrado</h4>
<ul><li><b>Lazo abierto</b>: la acción se fija de antemano (una tostadora con temporizador, un riego por horario). Es sencillo y barato, pero <b>no corrige las perturbaciones</b>.</li>
<li><b>Lazo cerrado</b> o realimentado: el sensor mide la salida, el comparador calcula el <b>error</b> y el controlador actúa para anularlo. Corrige perturbaciones y cambios del proceso, a cambio de un sensor y de un posible comportamiento oscilante.</li></ul>
${tip('Una pregunta para clasificar cualquier sistema: <b>¿la acción cambia si la salida cambia?</b> Si la respuesta es sí, hay realimentación.')}
<h4>Señales</h4>
<p>Las señales pueden ser <b>analógicas</b> (toman cualquier valor en un rango, como la tensión de una sonda) o <b>digitales</b>; entre estas, las <b>todo o nada</b> (0 o 1, como un final de carrera). Los controladores digitales leen las analógicas con un convertidor analógico-digital.</p>`,go:{tab:'control',l:'Comparar lazo abierto y cerrado en la Simulación 1',quiz:'control'},k:'F.01'},
{id:'modelizacion',g:1,t:'Modelización de sistemas sencillos',html:()=>`
<p><b>Modelizar</b> es describir con ecuaciones cómo responde un sistema a sus entradas. Un modelo sencillo permite predecir, simular y elegir el controlador antes de construir nada.</p>
<h4>El sistema de primer orden</h4>
<p>Muchos procesos con una sola «reserva» (calor en un local, agua en un depósito con salida libre, carga de un condensador) cambian a un ritmo proporcional a lo que les falta para llegar al equilibrio:</p>
${eq('dT/dt = (T<sub>final</sub> − T)/τ &nbsp;⇒&nbsp; T(t) = T₀ + ΔT·(1 − e<sup>−t/τ</sup>)')}
${kf(FIG.primerEj(),'Respuesta a un escalón de un local con Tₑ = 10 °C, salto de 11 °C y τ = 20 min.')}
<ul><li><b>Ganancia</b>: cuánto cambia la salida en régimen permanente por unidad de entrada. En el local, T<sub>final</sub> = Tₑ + G·u.</li>
<li><b>Constante de tiempo τ</b>: en t = τ se ha recorrido el <b>63,2 %</b> del salto; en 3τ, el 95 %; en 5τ, el 99,3 %.</li>
<li>El <b>régimen transitorio</b> es el cambio inicial; el <b>régimen permanente</b>, el valor al que se estabiliza.</li></ul>
<h4>Simular con un ordenador</h4>
<p>La ecuación se resuelve paso a paso con el <b>método de Euler</b>: T<sub>nueva</sub> = T + Δt·(T<sub>final</sub> − T)/τ. Es lo que hace la simulación 1 cada 0,1 min, y lo que haría un programa en cualquier lenguaje.</p>
${tip('Para identificar τ en un ensayo real basta con medir cuánto tarda la salida en recorrer el 63 % del salto.')}`,go:{tab:'control',l:'Ver la respuesta en lazo abierto en la Simulación 1',quiz:'control'},k:'F.01'},
{id:'regulacion',g:1,t:'Controladores: todo o nada, P y PI',html:()=>`
${tbl(['Controlador','Ley de control','Ventajas','Inconvenientes'],[
['Todo o nada con histéresis','Enciende por debajo de ref − h/2 y apaga por encima de ref + h/2','Muy sencillo y barato (termostato, presostato)','La salida oscila; muchas conmutaciones si h es pequeña'],
['Proporcional (P)','u = K<sub>p</sub>·e','Acción suave y rápida','Deja un error permanente'],
['Proporcional e integral (PI)','u = K<sub>p</sub>·(e + ∫e dt/T<sub>i</sub>)','Elimina el error permanente','Más lento y puede oscilar si T<sub>i</sub> es pequeño']])}
${kf(FIG.onoffEj(),'Control todo o nada de un local con consigna 21 °C y histéresis de 1 °C: la temperatura oscila dentro de la banda.')}
<h4>¿Por qué el control P deja error?</h4>
<p>El controlador P solo da potencia si hay error. En el local, en régimen permanente:</p>
${eq('T = (Tₑ + G·k·ref)/(1 + G·k) &nbsp;·&nbsp; e = (ref − Tₑ)/(1 + G·k) &nbsp;con k = K<sub>p</sub>/100')}
<p>Al subir K<sub>p</sub> el error disminuye, pero nunca se anula. La <b>acción integral</b> acumula el error y aumenta la potencia mientras quede error: en régimen permanente el error es cero.</p>
${warn('Los controladores reales tienen límites: un radiador no da más del 100 %. Cuando la salida está saturada, la integral no debe seguir acumulando error (<b>antisaturación</b>), o la temperatura se pasará mucho de la consigna.')}
<p>Un controlador PID añade una acción <b>derivada</b>, que se anticipa a la tendencia del error. Su ajuste se estudia en cursos posteriores.</p>`,go:{tab:'control',l:'Comparar controladores en la Simulación 1',quiz:'control'},k:'F.01'},
{id:'automatizacion',g:2,t:'Automatización programada: sensores, actuadores y lógica',html:()=>`
<p><b>Automatizar</b> un proceso es hacer que una máquina ejecute por sí sola una secuencia de operaciones. Un automatismo lee <b>sensores</b>, ejecuta un <b>programa</b> y gobierna <b>actuadores</b>.</p>
${tbl(['Tipo','Ejemplos'],[
['Sensores todo o nada','Pulsadores, finales de carrera, sensores inductivos y capacitivos, barreras fotoeléctricas, sondas de nivel, PIR de presencia'],
['Sensores analógicos','Temperatura (NTC, termopar), presión, distancia por ultrasonidos, luz (LDR), caudal, posición (potenciómetro, encóder)'],
['Actuadores','Relés y contactores, motores de corriente continua, servomotores y paso a paso, electroválvulas, cilindros neumáticos, lámparas y sirenas'],
['Controladores','Autómatas programables (PLC) en la industria; microcontroladores (Arduino, ESP32) y ordenadores de placa (Raspberry Pi) en prototipos y domótica']])}
<h4>Lógica combinacional</h4>
<p>Cuando la salida depende solo de las entradas de ese momento, el automatismo es <b>combinacional</b> y se describe con una función lógica: producto (Y, ·), suma (O, +), negación (NO, barra) y O exclusiva (⊕).</p>
${tbl(['Sistema','Función','Combinaciones con salida 1'],[
['Alarma: presencia P o ventana V, con la alarma conectada C','S = (P + V)·C','3 de 8'],
['Prensa con mando a dos manos y barrera óptica R','M = A·B·R̅','1 de 8'],
['Luz de escalera con dos interruptores X, Y y general G','L = (X ⊕ Y)·G','2 de 8']])}
${tip('El mando a dos manos es una medida de <b>seguridad</b>: obliga a tener las dos manos fuera de la zona de peligro. La barrera óptica se programa negada, para que su interrupción pare la máquina.')}
<h4>Lógica secuencial</h4>
<p>Si la salida depende también de lo que pasó antes, el automatismo necesita <b>memoria</b>: es <b>secuencial</b>. El depósito con dos sondas es el ejemplo típico: entre las dos sondas la bomba puede estar en marcha o parada según venga de llenar o de vaciar.</p>`,go:{tab:'automatizacion',l:'Probar las funciones lógicas en la Simulación 2',quiz:'automatizacion'},k:'F.02'},
{id:'programacion',g:2,t:'Diseño, programación y simulación de automatismos',html:()=>`
<p>Para diseñar un automatismo secuencial se describe primero su comportamiento con un <b>GRAFCET</b> (norma IEC 60848): un diagrama de <b>etapas</b>, cada una con sus <b>acciones</b>, unidas por <b>transiciones</b> con una condición (receptividad).</p>
${kf(FIG.grafcet(),'GRAFCET del depósito: en la etapa 0 la bomba está parada; al bajar del nivel mínimo pasa a la etapa 1 (bomba en marcha) hasta llegar al máximo.')}
<h4>Del GRAFCET al programa</h4>
<ol><li>Se identifican entradas (sondas Nmín y Nmáx, selector Auto) y salidas (bomba).</li>
<li>Cada etapa se convierte en un estado del programa y cada transición en una condición <b>si…</b>.</li>
<li>El programa se ejecuta en un <b>bucle</b> que lee las entradas, evalúa las condiciones y escribe las salidas, muchas veces por segundo.</li>
<li>Se <b>simula</b> o se prueba con entradas forzadas antes de conectar la máquina real.</li></ol>
${eq('ΔV = A·(h<sub>máx</sub> − h<sub>mín</sub>) · t<sub>llenado</sub> = ΔV/(Q<sub>b</sub> − Q<sub>c</sub>) · t<sub>vaciado</sub> = ΔV/Q<sub>c</sub> · ciclos por hora = 60/(t<sub>llenado</sub> + t<sub>vaciado</sub>)')}
${warn('Cada arranque desgasta un motor. Los fabricantes limitan los arranques por hora (a menudo a unos pocos): separar más las sondas o aumentar el depósito reduce los arranques.')}
<p>Los autómatas se programan con lenguajes normalizados (IEC 61131-3): diagrama de contactos (<b>Ladder</b>), diagrama de funciones, texto estructurado y SFC, que es el GRAFCET hecho programa. Los microcontroladores se programan en C/C++, MicroPython o con bloques.</p>`,go:{tab:'automatizacion',l:'Calcular el ciclo del depósito en la Simulación 2',quiz:'automatizacion'},k:'F.02'},
{id:'scada',g:2,t:'Supervisión (SCADA), telemetría y monitorización',html:()=>`
<p>Un <b>SCADA</b> (supervisión, control y adquisición de datos) es el software que permite a un operador <b>ver y gobernar</b> un proceso desde una pantalla: muestra el estado de las máquinas, registra los datos, avisa con alarmas y permite cambiar consignas.</p>
${kf(FIG.piramide(),'Pirámide de la automatización: los datos suben desde los sensores hasta la gestión, y las órdenes bajan.')}
<h4>Funciones de un SCADA</h4>
<ul><li><b>Adquisición de datos</b> de autómatas y sensores, a veces lejanos: es la <b>telemetría</b> (medida a distancia por cable, radio o internet).</li>
<li><b>Monitorización</b>: sinópticos con el estado del proceso y <b>tendencias</b> (gráficas de una variable en el tiempo).</li>
<li><b>Alarmas</b>: avisos cuando una variable sale de sus límites, con registro de cuándo se activan y quién las reconoce.</li>
<li><b>Históricos e informes</b>: datos guardados para analizar la producción y la calidad.</li>
<li><b>Control supervisor</b>: cambio de consignas, arranque y parada desde la pantalla.</li></ul>
<h4>Alarmas bien diseñadas</h4>
<p>Una alarma sin <b>banda muerta</b> (histéresis) se activa y se desactiva muchas veces cuando la variable ronda el límite por el ruido del sensor: es una <b>avalancha de alarmas</b> que el operador acaba ignorando. El <b>periodo de muestreo</b> debe ser lo bastante corto para no perder sucesos breves.</p>
<h4>Indicadores: la OEE</h4>
${eq('OEE = disponibilidad · rendimiento · calidad = (T<sub>funcionamiento</sub>/T<sub>planificado</sub>) · (n·t<sub>ciclo ideal</sub>/T<sub>funcionamiento</sub>) · (buenas/n)')}
<p>Una OEE del 85 % se suele citar como referencia de una línea muy eficiente. El factor más bajo indica dónde mejorar: averías y cambios (disponibilidad), microparadas y velocidad reducida (rendimiento) o defectos (calidad).</p>
${warn('Los SCADA conectados a redes son objetivo de ciberataques: se protegen separando redes, con contraseñas robustas y actualizaciones (guía NIST SP 800-82 de seguridad de los sistemas industriales).')}`,go:{tab:'scada',l:'Configurar alarmas en la Simulación 3',quiz:'scada'},k:'F.03'},
{id:'emergentes',g:3,t:'Tecnologías emergentes aplicadas al control',html:()=>`
${tbl(['Tecnología','Qué aporta al control','Ejemplo'],[
['Internet de las cosas (IoT)','Sensores y actuadores conectados que envían datos y reciben órdenes a distancia','Riego que consulta la previsión del tiempo; contador eléctrico inteligente'],
['Big data y analítica','Almacenar y analizar grandes series de datos para encontrar tendencias','Mantenimiento predictivo de una flota de motores'],
['Inteligencia artificial (IA)','Sistemas que aprenden de los datos a clasificar, predecir o decidir','Detección de piezas defectuosas por visión artificial; clasificación de averías'],
['Computación en la nube','Procesar y guardar datos en servidores remotos','Panel de control accesible desde el móvil'],
['Gemelo digital','Modelo virtual del sistema real, alimentado con sus datos','Probar un cambio de programa antes de aplicarlo a la línea']])}
<h4>Mantenimiento predictivo</h4>
<p>En lugar de reparar tras la avería (correctivo) o cada cierto tiempo (preventivo), se mide el estado de la máquina y se interviene <b>justo antes</b> de que falle. Con una recta de mínimos cuadrados se estima la tendencia y el día en que se alcanzará el límite:</p>
${eq('y = a + b·x &nbsp;·&nbsp; b = Σ(x − x̄)(y − ȳ)/Σ(x − x̄)² &nbsp;·&nbsp; a = ȳ − b·x̄ &nbsp;·&nbsp; día límite = (límite − a)/b')}
<h4>Aprender de los datos</h4>
<p>Un clasificador aprende una regla a partir de ejemplos conocidos (<b>entrenamiento</b>) y se evalúa con la <b>matriz de confusión</b>:</p>
${eq('exactitud = (VP + VN)/n &nbsp;·&nbsp; precisión = VP/(VP + FP) &nbsp;·&nbsp; sensibilidad = VP/(VP + FN)')}
${tip('En mantenimiento, un falso negativo (avería no detectada) suele costar mucho más que una falsa alarma: conviene una sensibilidad alta aunque baje la precisión.')}
${warn('Una regla ajustada a unos datos puede acertar mucho en ellos y poco en datos nuevos (<b>sobreajuste</b>). Siempre se comprueba con datos que no se usaron para entrenar. Además, los datos personales de los sensores están protegidos por la normativa de protección de datos, y las decisiones automáticas deben ser explicables y supervisadas por personas.')}`,go:{tab:'emergentes',l:'Predecir y clasificar en la Simulación 4',quiz:'emergentes'},k:'F.04'},
{id:'robotica',g:3,t:'Robótica: morfología y modelización de movimientos',html:()=>`
<p>Un <b>robot</b> es una máquina programable que actúa sobre su entorno con cierto grado de autonomía. Un robot industrial es un manipulador reprogramable con varios <b>grados de libertad</b>.</p>
${tbl(['Parte','Función'],[
['Estructura mecánica','Eslabones unidos por articulaciones de rotación (R) o prismáticas (P)'],
['Accionamientos','Motores eléctricos (paso a paso, servomotores), cilindros neumáticos o hidráulicos'],
['Sensores internos y externos','Encóderes de posición, finales de carrera, cámaras, sensores de fuerza y de distancia'],
['Elemento terminal','Pinza, ventosa, soldador, pistola de pintura'],
['Controlador','Ejecuta el programa de movimientos y coordina las articulaciones']])}
<p>Según la combinación de articulaciones hay robots <b>cartesianos</b> (PPP), <b>SCARA</b> (RRP), <b>articulados</b> o antropomórficos (RRR…) y <b>paralelos</b>. El conjunto de puntos que alcanza el elemento terminal es su <b>espacio de trabajo</b>.</p>
<h4>Cinemática de un brazo de dos articulaciones</h4>
${kf(FIG.brazoEj(),'Brazo 2R con L₁ = 20 cm, L₂ = 15 cm, θ₁ = 45° y θ₂ = 60°. El espacio de trabajo es la corona entre |L₁ − L₂| y L₁ + L₂.')}
${eq('Directa: x = L₁cos θ₁ + L₂cos(θ₁ + θ₂) · y = L₁sen θ₁ + L₂sen(θ₁ + θ₂)')}
${eq('Inversa: cos θ₂ = (x² + y² − L₁² − L₂²)/(2L₁L₂) · θ₁ = atan2(y, x) − atan2(L₂sen θ₂, L₁ + L₂cos θ₂)')}
<p>La cinemática directa tiene siempre una solución; la inversa tiene <b>dos</b> (codo arriba y codo abajo), una en el borde del espacio de trabajo y ninguna fuera de él.</p>
${tip('Los robots se programan por <b>guiado</b> (se lleva el brazo a mano y se graban los puntos) o <b>textualmente</b> (se escriben las coordenadas y las órdenes), y casi siempre se prueban antes en un simulador.')}`,go:{tab:'robotica',l:'Mover el brazo en la Simulación 5',quiz:'robotica'},k:'F.05'},
{id:'movimientos',g:3,t:'Accionamientos, robots móviles y algoritmos de movimiento',html:()=>`
<h4>Motores paso a paso</h4>
<p>Giran un ángulo fijo α por cada impulso que reciben: se controlan en <b>lazo abierto</b> contando pasos, sin necesidad de sensor de posición (si no pierden pasos por exceso de carga).</p>
${eq('resolución = α/(micropasos · i) · N = Δθ/resolución · t = N/f · error = |N·resolución − Δθ|')}
<p>Los <b>servomotores</b>, en cambio, llevan un sensor y su propio lazo cerrado de posición.</p>
<h4>Robots móviles de tracción diferencial</h4>
${kf(FIG.difEj(),'Robot con r = 3,3 cm y b = 14 cm, rueda izquierda a 40 rpm y derecha a 60 rpm durante 5 s.')}
${eq('v = (v<sub>D</sub> + v<sub>I</sub>)/2 · ω = (v<sub>D</sub> − v<sub>I</sub>)/b · R = v/ω · v<sub>rueda</sub> = r·2π·n/60')}
<ul><li>Ruedas iguales: línea recta. Ruedas opuestas: <b>giro sobre sí mismo</b>; cada rueda recorre un arco (b/2)·θ.</li>
<li>Con velocidades constantes, el robot describe un arco: x = R·sen θ, y = R·(1 − cos θ).</li></ul>
<h4>Algoritmos sencillos de movimiento</h4>
<ul><li><b>Secuencia</b>: avanzar, girar 90°, avanzar… (dibujar un cuadrado repitiendo 4 veces).</li>
<li><b>Condición</b>: si el sensor de ultrasonidos mide menos de 20 cm, girar.</li>
<li><b>Seguidor de línea</b>: si el sensor izquierdo ve la línea, frenar la rueda izquierda; si la ve el derecho, frenar la derecha.</li>
<li><b>Evaluar</b> el movimiento es medir el error entre la posición programada y la real, y el tiempo empleado.</li></ul>
${warn('La odometría (calcular la posición contando vueltas de rueda) acumula errores por deslizamiento: los robots reales la corrigen con otros sensores.')}`,go:{tab:'robotica',l:'Programar el robot móvil en la Simulación 5',quiz:'robotica'},k:'F.05'},
{id:'resueltos',g:4,t:'Cuestiones resueltas',html:()=>`
${det('1 · Un local a 10 °C se calienta con un salto final de 11 °C y τ = 20 min. ¿Qué temperatura tiene a los 20 y a los 60 minutos?',`<div class="eqb">T(20) = 10 + 11·(1 − e<sup>−1</sup>) = <b>16,95 °C</b> (63,2 %) · T(60) = 10 + 11·(1 − e<sup>−3</sup>) = <b>20,45 °C</b> (95 %)</div>`)}
${det('2 · Con Tₑ = 10 °C, G = 20 °C y consigna 21 °C, ¿qué error deja un control P con K<sub>p</sub> = 50 %/°C? ¿Y con 100 %/°C?',`<div class="eqb">k = 0,5: e = 11/(1 + 10) = <b>1 °C</b> (T = 20 °C) · k = 1: e = 11/(1 + 20) = <b>0,52 °C</b> (T = 20,48 °C). Nunca llega a cero: hace falta acción integral.</div>`)}
${det('3 · Un depósito de 2 m² con sondas a 0,5 y 1,5 m, bomba de 120 L/min y consumo de 40 L/min. Calcula el ciclo.',`<div class="eqb">ΔV = 2 · 1 · 1000 = <b>2000 L</b> · llenado = 2000/80 = <b>25 min</b> · vaciado = 2000/40 = <b>50 min</b> · ciclo = 75 min: <b>0,8 arranques por hora</b></div>`)}
${det('4 · Turno de 480 min con 45 min de paradas, ciclo ideal de 30 s, 700 piezas y 14 defectuosas. Calcula la OEE.',`<div class="eqb">D = 435/480 = <b>90,63 %</b> · R = 700·30/60/435 = <b>80,46 %</b> · C = 686/700 = <b>98 %</b> · OEE = <b>71,46 %</b></div>`)}
${det('5 · Vibraciones de los días 1 a 5: 2,0; 2,2; 2,3; 2,6 y 2,7 mm/s. ¿Qué día se prevé llegar a 7,1 mm/s?',`<div class="eqb">x̄ = 3 · ȳ = 2,36 · b = 1,8/10 = <b>0,18 mm/s/día</b> · a = 2,36 − 0,54 = <b>1,82 mm/s</b> · día = (7,1 − 1,82)/0,18 = <b>29,33</b></div>`)}
${det('6 · Brazo 2R con L₁ = 20 cm y L₂ = 15 cm, θ₁ = 30° y θ₂ = 45°. ¿Dónde está la pinza?',`<div class="eqb">x = 20·cos 30° + 15·cos 75° = <b>21,2 cm</b> · y = 20·sen 30° + 15·sen 75° = <b>24,49 cm</b></div>`)}
${det('7 · Motor de 1,8° con 8 micropasos y reductora 3:1 a 800 pasos/s. ¿Cuántos pasos y cuánto tiempo para girar 120°?',`<div class="eqb">resolución = 1,8/(8·3) = <b>0,075°</b> · N = 120/0,075 = <b>1600 pasos</b> · t = 1600/800 = <b>2 s</b></div>`)}
${det('8 · Un robot con ruedas de 3 cm de radio separadas 15 cm. ¿A qué velocidad avanza con las ruedas a 60 rpm? ¿Cuántas vueltas da cada rueda para girar 90° sobre sí mismo?',`<div class="eqb">v = 3 · 2π · 60/60 = <b>18,85 cm/s</b> · arco = 7,5 · π/2 = <b>11,78 cm</b> · vueltas = 11,78/(2π·3) = <b>0,625</b></div>`)}`},
{id:'banco',g:4,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:4,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Elementos del control','consigna → comparador → controlador → actuador → proceso → salida; sensor en la realimentación'],
['Primer orden','T(t) = T₀ + ΔT·(1 − e<sup>−t/τ</sup>) · 63,2 % en τ · 95 % en 3τ'],
['Todo o nada','enciende en ref − h/2 · apaga en ref + h/2'],
['Control P','u = K<sub>p</sub>·e · e<sub>permanente</sub> = (ref − Tₑ)/(1 + G·K<sub>p</sub>/100)'],
['Control PI','u = K<sub>p</sub>·(e + ∫e dt/T<sub>i</sub>) · error permanente nulo'],
['Depósito','ΔV = A·Δh · t<sub>ll</sub> = ΔV/(Q<sub>b</sub> − Q<sub>c</sub>) · t<sub>va</sub> = ΔV/Q<sub>c</sub>'],
['OEE','D·R·C = (T<sub>f</sub>/T<sub>p</sub>)·(n·t<sub>c</sub>/T<sub>f</sub>)·(buenas/n)'],
['Tendencia','b = Σ(x − x̄)(y − ȳ)/Σ(x − x̄)² · a = ȳ − b·x̄ · día = (lím − a)/b'],
['Clasificador','exactitud = (VP + VN)/n · precisión = VP/(VP + FP) · sensibilidad = VP/(VP + FN)'],
['Brazo 2R','x = L₁cos θ₁ + L₂cos(θ₁+θ₂) · y = L₁sen θ₁ + L₂sen(θ₁+θ₂) · |L₁ − L₂| ≤ r ≤ L₁ + L₂'],
['Paso a paso','resolución = α/(micropasos·i) · N = Δθ/resolución · t = N/f'],
['Robot diferencial','v = (v<sub>D</sub> + v<sub>I</sub>)/2 · ω = (v<sub>D</sub> − v<sub>I</sub>)/b · R = v/ω']])}`}
];
return {GRP,SABERES,SEC};
};
