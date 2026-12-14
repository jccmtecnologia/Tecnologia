/* ===== Recorrido teórico D.3 · Electrónica digital secuencial · contenido ===== */
LAB.theory=function(h){
const {eq,tip,warn,ev,tbl,fig,det}=h;
const ov=s=>`<span class="ov">${s}</span>`,sub=s=>`<sub>${s}</sub>`,X=SQ.X;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
/* cronograma de ejemplo con su solución */
const cronoEj=(type,mode,ins,q0,showQ)=>{const N=ins[Object.keys(ins)[0]].length,n=4*N+2,ch=mode==='bajada'?2:0,rows=[{n:'CLK',clk:1,v:[...Array(n).keys()].map(SQ.clk)}],sig={};
 Object.entries(ins).forEach(([k,v])=>{sig[k]=[...Array(n).keys()].map(t=>mode==='subida'?v[Math.min(N-1,Math.floor(t/4))]:v[Math.min(N-1,Math.max(0,Math.floor((t+2)/4)-1))]);rows.push({n:k,v:sig[k]})});
 const Q=SQ.sim(type,mode,sig,n,q0);if(showQ)rows.push({n:'Q',v:Q,c:KC.g,w:3});return FIG.crono(rows,{W:640,edges:SQ.edges(mode,n),edgeType:mode,nums:true,lbl:'Cronograma de ejemplo'})};
const GRP=['Punto de partida','Biestables','Cronogramas','Contadores','Registros','Diseño secuencial','Práctica y consulta'];
/* [saber, apartado, laboratorio, test, tipo] */
const SABERES=[
 ['Diferencia entre circuitos combinacionales y secuenciales','combsec','biestables','teoria','t'],
 ['Señal de reloj; circuitos síncronos y asíncronos; disparo por nivel y por flanco','reloj','biestables','biestables','t'],
 ['Biestable RS asíncrono con puertas NOR y NAND','rs','biestables','biestables','t'],
 ['Biestable D (por nivel y por flanco)','dff','biestables','biestables','t'],
 ['Biestables JK y T','jk','biestables','biestables','t'],
 ['Entradas asíncronas de puesta a 1 y a 0','asincr','biestables','biestables','t'],
 ['Cronogramas de biestables','cronos','cronogramas','cronogramas','p'],
 ['Contadores asíncronos de módulo 2ⁿ y de módulo N','contasinc','contadores','contadores','p'],
 ['Contadores síncronos y su diseño (ampliación)','contsinc','contadores','contadores','p'],
 ['Divisores de frecuencia','divisor','contadores','contadores','p'],
 ['Registros de almacenamiento y de desplazamiento','registros','registros','registros','t'],
 ['Contadores en anillo y Johnson; multiplicar y dividir por 2','anillo','registros','registros','p'],
 ['Máquinas de estados de Moore y Mealy (ampliación)','maquinas','maquinas','maquinas','p'],
 ['Experimentación en simuladores: montaje de circuitos con reloj','editor','editor','editor','p']];
const SEC=[
/* ---------- 0 ---------- */
{id:'inicio',g:0,t:'Ficha de la materia y ruta de estudio',html:()=>`
<p>Este recorrido cubre la parte <b>secuencial</b> del saber básico de electrónica digital del bloque D (Sistemas eléctricos y electrónicos) de <b>Tecnología e Ingeniería II</b> en Castilla-La Mancha. Se relaciona con el criterio de evaluación <b>4.5</b>: experimentar y diseñar circuitos combinacionales y <b>secuenciales</b> físicos y simulados aplicando fundamentos de la electrónica digital, comprendiendo su funcionamiento en el diseño de soluciones tecnológicas.</p>
<div class="evaubox evau2627"><b>📌 PAU 2026-27</b> (documento informativo de la UCLM para el curso 2026-27; más abajo, cómo era en 2025-26)
<ul>
<li><b>Bloque 6 · Electrónica digital (D.2 y D.3):</b> peso orientativo de <b>14 sobre 100</b>.</li>
<li><b>Solo teoría (D.3):</b> la diferencia entre circuitos combinacionales y secuenciales. No hay ejercicios prácticos de secuencial: los problemas del bloque 6 son de combinacional.</li>
<li><b>En el simulacro:</b> este bloque no entra en el sorteo de la convocatoria 2026-27; se practica en este laboratorio.</li>
</ul></div>
<div class="evaubox"><b>📌 Cómo se evalúa en la PAU de Castilla-La Mancha</b> (según el documento informativo de la UCLM, curso 2025-26)
<ul>
<li><b>Peso:</b> la electrónica digital combinacional y la secuencial forman juntas el bloque 6 de la tabla de pesos, con <b>14 sobre 100</b>.</li>
<li><b>Qué se pregunta de la parte secuencial:</b> solo teoría, la <b>diferencia entre circuitos combinacionales y secuenciales</b>. No hay ejercicios de cálculo de biestables, contadores o registros.</li>
<li><b>Estructura del examen:</b> 4 ejercicios de 2,5 puntos; la electrónica digital puede salir como opción a o b de los ejercicios 1 a 3.</li>
<li><b>Para qué sirve el resto del laboratorio:</b> biestables, cronogramas, contadores y registros explican de dónde sale la memoria de un circuito y por qué un secuencial depende de su historia. Son contenidos habituales del currículo y de las pruebas de otras comunidades, y se trabajan en el aula con simuladores. Las máquinas de estados son de ampliación.</li>
</ul></div>
<h4>Mapa de saberes</h4><!--MAPA-->
<h4>Ruta recomendada</h4>
<ol><li>Combinacional y secuencial (apartado 1): la pregunta de la PAU.</li><li>Reloj y biestables (2 a 6) con la Simulación 1.</li><li>Cronogramas (7) con la Simulación 2.</li><li>Contadores y divisores (8 a 10) con la Simulación 3.</li><li>Registros (11 y 12) con la Simulación 4 y los retos del editor.</li><li>Ampliación: máquinas de estados (13) con la Simulación 5.</li><li>Cómo responder en la PAU, problemas resueltos, banco y Simulacro PAU.</li></ol>`,go:{tab:'biestables',l:'Empezar por la Simulación 1',quiz:'teoria'}},
/* ---------- 1 ---------- */
{id:'combsec',g:0,t:'Circuitos combinacionales y secuenciales',k:'Teoría PAU',html:()=>`
${fig(FIG.combSec(),'Un circuito secuencial tiene memoria: parte de su estado se realimenta a la lógica.')}
<ul><li>En un circuito <b>combinacional</b> las salidas dependen <b>solo de las entradas en ese instante</b>: con las mismas entradas, siempre las mismas salidas. No tiene memoria ni realimentación. Ejemplos: puertas, decodificadores, multiplexores, sumadores, comparadores.</li>
<li>En un circuito <b>secuencial</b> las salidas dependen de las entradas y del <b>estado</b> del circuito, es decir, de lo que ha ocurrido antes: tiene <b>memoria</b>. La memoria se consigue <b>realimentando</b> salidas a las entradas; su elemento básico es el <b>biestable</b>. Ejemplos: biestables, contadores, registros, memorias, el control de un semáforo o de un ascensor.</li></ul>
${tbl(['','Combinacional','Secuencial'],[['Las salidas dependen de','Las entradas actuales','Las entradas y el estado (la historia)'],['Memoria','No','Sí (biestables)'],['Realimentación','No','Sí'],['Reloj','No','Normalmente sí (síncronos); hay asíncronos'],['Se describe con','Tabla de verdad o función lógica','Tabla de estados, cronograma o diagrama de estados'],['Ejemplos','Decodificador, multiplexor, sumador','Biestable, contador, registro, memoria']])}
<p>Los secuenciales se clasifican en <b>asíncronos</b>, que cambian en cuanto cambian sus entradas, y <b>síncronos</b>, que solo cambian al ritmo de una señal de <b>reloj</b>. Casi todos los sistemas digitales (microprocesadores, memorias) son síncronos.</p>
${tip('Un ejemplo cotidiano: el pulsador de un timbre es combinacional (suena mientras lo pulsas); el de la luz de una escalera que se enciende con una pulsación y se apaga con la siguiente es secuencial: recuerda si estaba encendida.')}
${ev('Es la pregunta de teoría que pide la UCLM de la parte secuencial. Una respuesta completa define los dos tipos (de qué dependen las salidas), nombra la memoria y la realimentación, y da ejemplos de cada uno.')}`,go:{tab:'biestables',l:'Simulación 1 · Biestables',quiz:'teoria'}},
/* ---------- 2 ---------- */
{id:'reloj',g:1,t:'Señal de reloj: síncronos y asíncronos, nivel y flanco',k:'Teoría PAU',html:()=>`
${fig(FIG.relojFig(),'Señal de reloj: las flechas marcan los flancos de subida.')}
<p>El <b>reloj</b> (CLK) es una señal cuadrada periódica que marca el ritmo de un circuito síncrono. Su <b>frecuencia</b> f es el número de periodos por segundo (Hz) y su periodo, T = 1/f.</p>
${tbl(['Disparo','Cuándo responde el biestable','Símbolo de la entrada de reloj'],[['Por nivel alto (latch)','Mientras CLK = 1: es «transparente»','C, sin triángulo'],['Por flanco de subida','En el instante en que CLK pasa de 0 a 1','Triángulo ▷'],['Por flanco de bajada','En el instante en que CLK pasa de 1 a 0','Triángulo con círculo de negación']])}
<p>En los biestables <b>por flanco</b> (flip-flops) las entradas solo cuentan en ese instante: lo que pase entre dos flancos no afecta. Por eso son los más usados: todo el circuito cambia a la vez, una vez por periodo.</p>
${tip('En un flanco se toma el valor que tienen las entradas justo antes. En los cronogramas de examen, las entradas cambian lejos de los flancos activos para que no haya dudas.')}`,go:{tab:'biestables',l:'Simulación 1 · Biestables',quiz:'biestables'}},
/* ---------- 3 ---------- */
{id:'rs',g:1,t:'Biestable RS asíncrono',k:'Teoría PAU',html:()=>`
<div class="figrow">${fig(FIG.latch('NOR',{W:420,H:210}),'RS con dos NOR: S y R activas a nivel alto.')}${fig(FIG.latch('NAND',{W:420,H:210}),'RS con dos NAND: S̅ y R̅ activas a nivel bajo.')}</div>
<p>El biestable más sencillo son <b>dos puertas realimentadas</b>: la salida de cada una entra en la otra. Así el circuito se «sostiene» solo en uno de sus dos estados: es la memoria de 1 bit. Tiene dos salidas complementarias, Q y ${ov('Q')}.</p>
${tbl(['S','R','Q(t+1)','Acción'],[['0','0','Q','Mantiene (memoria)'],['0','1','0','Reset (puesta a 0)'],['1','0','1','Set (puesta a 1)'],['1','1','—','Prohibida']])}
<p>Con S = R = 1 las dos NOR dan 0: Q y ${ov('Q')} dejan de ser complementarias y, si después S y R vuelven a la vez a 0, el estado final es imprevisible. Por eso esa combinación está <b>prohibida</b>. Con puertas NAND las entradas son activas a nivel bajo (${ov('S')} y ${ov('R')}) y la prohibida es ${ov('S')} = ${ov('R')} = 0.</p>
${tip('Un RS sirve, por ejemplo, para eliminar los rebotes de un pulsador o como memoria de una alarma: se activa con un sensor (S) y solo se apaga con la llave (R).')}`,go:{tab:'biestables',l:'Simulación 1 · RS',quiz:'biestables'}},
/* ---------- 4 ---------- */
{id:'dff',g:1,t:'Biestable D',k:'Teoría PAU',html:()=>`
<div class="figrow">${fig(FIG.ffFig('D',{mode:'subida',W:280,H:160}),'Biestable D por flanco de subida.')}${fig(FIG.ffFig('D',{mode:'nivel',W:280,H:160}),'Latch D por nivel (C sin triángulo).')}</div>
<p>El biestable <b>D</b> (de dato o de retardo) tiene una sola entrada de datos: en el flanco activo, <b>Q copia D</b>, y lo mantiene hasta el siguiente flanco.</p>
${eq('Q(t+1) = D')}
<p>Se obtiene de un RS síncrono con S = D y R = ${ov('D')}, así que nunca llega la combinación prohibida. El <b>latch D</b> (por nivel) copia D mientras CLK = 1 y se queda con el último valor al bajar el reloj. Los biestables D son la base de los <b>registros</b> y de las memorias.</p>`,go:{tab:'biestables',l:'Simulación 1 · D',quiz:'biestables'}},
/* ---------- 5 ---------- */
{id:'jk',g:1,t:'Biestables JK y T',k:'Teoría PAU',html:()=>`
<div class="figrow">${fig(FIG.ffFig('JK',{mode:'subida',W:280,H:160}),'Biestable JK por flanco de subida.')}${fig(FIG.ffFig('T',{mode:'bajada',W:280,H:160}),'Biestable T por flanco de bajada.')}</div>
<p>El <b>JK</b> funciona como un RS (J pone a 1, K pone a 0), pero con J = K = 1 <b>bascula</b>: cambia de estado en cada flanco. No tiene combinación prohibida.</p>
${tbl(['J','K','Q(t+1)','Acción'],[['0','0','Q','Mantiene'],['0','1','0','Reset'],['1','0','1','Set'],['1','1',ov('Q'),'Bascula (cambia)']])}
${eq(`JK: Q(t+1) = J·${ov('Q')} + ${ov('K')}·Q · T: Q(t+1) = T ⊕ Q`)}
<p>El <b>T</b> (<i>toggle</i>) tiene una sola entrada: con T = 0 mantiene y con T = 1 bascula. Se obtiene uniendo J y K de un JK, o con un D y una XOR (D = T ⊕ Q). Con T = 1 fijo, Q cambia en cada flanco: su frecuencia es la <b>mitad</b> que la del reloj. Es la pieza de los contadores.</p>`,go:{tab:'biestables',l:'Simulación 1 · JK y T',quiz:'biestables'}},
/* ---------- 6 ---------- */
{id:'asincr',g:1,t:'Entradas asíncronas de puesta a 1 y a 0',html:()=>`
${kf(FIG.ffFig('D',{mode:'subida',pr:1,clr:1,W:280,H:190}),'Biestable D con PR̅ (preset) y CLR̅ (clear), activas a nivel bajo.')}
<p>Muchos biestables tienen dos entradas más que actúan <b>sin esperar al reloj</b> y tienen prioridad sobre las síncronas: <b>PR̅</b> (<i>preset</i>) pone Q a 1 y <b>CLR̅</b> (<i>clear</i>) lo pone a 0. Suelen ser activas a nivel bajo (el círculo de negación), así que en reposo valen 1. Las dos a 0 a la vez es una combinación prohibida.</p>
${tip('Sirven para dar un estado inicial al circuito al encenderlo, o para poner a cero un contador al llegar a un número (contadores de módulo N).')}`,go:{tab:'biestables',l:'Simulación 1 · con PR̅ y CLR̅',quiz:'biestables'}},
/* ---------- 7 ---------- */
{id:'cronos',g:2,t:'Cómo se resuelve un cronograma',k:'Ejercicio',html:()=>`
<p>Un <b>cronograma</b> dibuja varias señales frente al tiempo, una debajo de otra. El ejercicio típico da el reloj y las entradas y pide la salida Q.</p>
<ol><li>Marca los <b>flancos activos</b> (de subida o de bajada, según el símbolo) con líneas verticales.</li><li>En cada flanco, lee las entradas <b>justo antes</b> de la línea.</li><li>Aplica la tabla del biestable al valor que tenía Q: mantiene, set, reset o bascula.</li><li>Dibuja Q constante entre dos flancos; solo cambia en ellos (salvo PR̅ y CLR̅, que actúan al momento).</li></ol>
${fig(cronoEj('JK','subida',{J:[1,0,1,1,0,1],K:[0,0,1,1,1,1]},0,true),'Biestable JK por flanco de subida que parte de Q = 0: set, mantiene, bascula, bascula, reset y bascula.')}
${warn('Error típico: cambiar Q en todos los flancos del reloj. Un biestable por flanco de bajada no hace caso a los de subida, y uno por nivel cambia durante todo el tiempo en que CLK = 1.')}`,go:{tab:'cronogramas',l:'Simulación 2 · Cronogramas',quiz:'cronogramas'}},
/* ---------- 8 ---------- */
{id:'contasinc',g:3,t:'Contadores asíncronos',html:()=>`
${fig(FIG.counterCirc({bits:3,tipo:'asinc',dir:'up',mod:8,q:5,W:640}),'Contador asíncrono ascendente de 3 bits con biestables T por flanco de bajada (estado 101 = 5).')}
<p>Un <b>contador</b> recorre una secuencia de estados con cada pulso de reloj. En el <b>asíncrono</b> (de rizado o en cascada), solo el primer biestable recibe el reloj; el reloj de cada uno de los demás es la salida del anterior. Con biestables T (T = 1) activos por flanco de bajada:</p>
<ul><li>Uniendo <b>Q</b> de cada biestable al reloj del siguiente, cuenta hacia <b>arriba</b>: Q1 cambia cuando Q0 pasa de 1 a 0, como el acarreo de la suma.</li><li>Uniendo <b>${ov('Q')}</b>, cuenta hacia <b>abajo</b>.</li><li>Con biestables por flanco de subida es al revés: ${ov('Q')} para contar hacia arriba.</li></ul>
${eq('Con n biestables: 2ⁿ estados (módulo 2ⁿ), del 0 al 2ⁿ − 1')}
<h4>Módulo N</h4>
${fig(FIG.counterCirc({bits:4,tipo:'asinc',dir:'up',mod:10,q:3,W:640}),'Contador de décadas: al llegar a 10 = 1010, la NAND de Q1 y Q3 pone todo a 0.')}
<p>Para contar de 0 a N − 1 se usan n biestables con 2ⁿ ≥ N y una puerta que detecta el estado N y activa las entradas <b>CLR̅</b>: el contador pasa a 0 al instante. La puerta NAND recibe las salidas que valen 1 en N (para N = 10 = 1010, Q1 y Q3).</p>
${warn('Los asíncronos son sencillos, pero cada biestable cambia un poco después que el anterior: hay estados intermedios muy breves (por ejemplo, de 0111 a 1000 pasa por 0110, 0100 y 0000). Por eso no sirven a frecuencias altas.')}`,go:{tab:'contadores',l:'Simulación 3 · Contadores',quiz:'contadores'}},
/* ---------- 9 ---------- */
{id:'contsinc',g:3,t:'Contadores síncronos y su diseño',ext:true,html:()=>{const D=SQ.syncDesign(6,3,'up','JK');
 return `${fig(FIG.counterCirc({bits:3,tipo:'sinc',dir:'up',mod:8,q:3,W:640}),'Contador síncrono ascendente de 3 bits: T0 = 1, T1 = Q0, T2 = Q0·Q1.')}
<p>En un contador <b>síncrono</b> todos los biestables reciben el mismo reloj y cambian a la vez; unas puertas deciden cuáles basculan. En el ascendente, el biestable i bascula cuando todos los anteriores valen 1: T<sub>i</sub> = Q<sub>0</sub>·Q<sub>1</sub>·…·Q<sub>i−1</sub>.</p>
<h4>Diseño de un contador de cualquier secuencia</h4>
<ol><li>Número de biestables: n con 2ⁿ ≥ número de estados.</li><li>Tabla de estados: estado actual y siguiente (los códigos que no se usan, X).</li><li>Con la <b>tabla de excitación</b> del biestable elegido, las entradas que hacen falta en cada fila.</li><li>Simplificar cada entrada por Karnaugh y dibujar el circuito.</li></ol>
${tbl(['Q → Q(t+1)','J','K','T','D'],[['0 → 0','0','X','0','0'],['0 → 1','1','X','1','1'],['1 → 0','X','1','1','0'],['1 → 1','X','0','0','1']])}
${eq('Módulo 6 con JK: '+D.F.map(x=>x.n.replace(/(\d)$/,'<sub>$1</sub>')+' = '+x.html).join(' · '))}`},go:{tab:'calculos',l:'Calculadora · diseño',quiz:'contadores'}},
/* ---------- 10 ---------- */
{id:'divisor',g:3,t:'Divisores de frecuencia',html:()=>`
<p>Cada biestable T con T = 1 divide entre 2 la frecuencia de su reloj. En un contador de módulo 2ⁿ, la salida Q<sub>i</sub> tiene frecuencia f/2<sup>i+1</sup>; la de mayor peso de un contador de módulo N, f/N.</p>
${eq('f(Q₀) = f/2 · f(Q₁) = f/4 · f(Q₂) = f/8 … · módulo N: f(Q<sub>n−1</sub>) = f/N')}
${tip('Los relojes de cuarzo oscilan a 32 768 Hz = 2¹⁵ Hz: con 15 biestables en cascada se obtiene exactamente 1 Hz, un pulso por segundo. Después, contadores de módulo 60 y 24 cuentan segundos, minutos y horas.')}
${tbl(['Reloj','Módulo','Salida'],[['1 kHz','2 (un biestable)','500 Hz'],['1 kHz','8 (3 biestables)','125 Hz'],['1 kHz','10 (4 biestables)','100 Hz, no simétrica'],['32 768 Hz','2¹⁵ (15 biestables)','1 Hz']])}`,go:{tab:'contadores',l:'Simulación 3 · frecuencias',quiz:'contadores'}},
/* ---------- 11 ---------- */
{id:'registros',g:4,t:'Registros de almacenamiento y de desplazamiento',html:()=>`
${fig(FIG.regCirc({n:4,modo:'serie',dir:'der',q:[1,0,1,1],e:0}),'Registro de desplazamiento de 4 bits con biestables D: cada pulso mueve los bits un lugar a la derecha.')}
<p>Un <b>registro</b> es un conjunto de biestables D con el mismo reloj que guarda una palabra de n bits. En un registro de <b>almacenamiento</b>, los n bits se cargan a la vez (en paralelo). En uno de <b>desplazamiento</b>, cada biestable copia al de al lado: con cada pulso, los bits avanzan una posición.</p>
${fig(FIG.tiposReg(),'Tipos de registro según cómo entran y salen los datos.')}
${tbl(['Tipo','Entrada','Salida','Uso'],[['SISO','Serie','Serie','Retardo de n pulsos'],['SIPO','Serie','Paralelo','Recibir datos en serie (un solo cable) y leerlos de golpe'],['PISO','Paralelo','Serie','Enviar una palabra bit a bit'],['PIPO','Paralelo','Paralelo','Almacenar una palabra (registro de un microprocesador)']])}
${tip('Para meter n bits en serie hacen falta n pulsos de reloj. Las comunicaciones serie (USB, la red) usan registros SIPO y PISO en sus extremos.')}`,go:{tab:'registros',l:'Simulación 4 · Registros',quiz:'registros'}},
/* ---------- 12 ---------- */
{id:'anillo',g:4,t:'Contadores en anillo y Johnson; multiplicar y dividir por 2',html:()=>`
${fig(FIG.regCirc({n:4,modo:'johnson',dir:'der',q:[1,1,0,0]}),'Contador Johnson: entra el negado de la última salida.')}
<ul><li><b>Contador en anillo:</b> la última salida vuelve a la entrada. Con un único 1 cargado, ese 1 recorre el registro: n estados con n biestables (1000, 0100, 0010, 0001…). Sirve para activar varias salidas por turno.</li>
<li><b>Contador Johnson:</b> vuelve la última salida negada. Desde 0000 recorre 2n estados: 1000, 1100, 1110, 1111, 0111, 0011, 0001, 0000.</li></ul>
<h4>Desplazamientos aritméticos</h4>
<p>Si el registro guarda un número binario, desplazarlo hacia el bit de más peso (entrando un 0) lo <b>multiplica por 2</b>, y hacia el de menos peso lo <b>divide por 2</b> (división entera: el bit que sale es el resto). Ejemplo: 0101 (5) → 1010 (10) → 0100 (4: el 1 se sale, hay desbordamiento).</p>`,go:{tab:'registros',l:'Simulación 4 · anillo y Johnson',quiz:'registros'}},
/* ---------- 13 ---------- */
{id:'maquinas',g:5,t:'Máquinas de estados',ext:true,html:()=>{const m=SQ.MAQ.detector,D=SQ.mDesign(m);
 return `${kf(FIG.stateDiag(m,{cur:3,W:460,H:300}),'Diagrama de estados del detector de la secuencia 1-0-1 (Moore).')}
<p>Un circuito secuencial síncrono es una <b>máquina de estados finitos</b>: en cada pulso de reloj pasa de un estado a otro según sus entradas. Se describe con un <b>diagrama de estados</b> (círculos = estados, flechas = transiciones con el valor de la entrada) o con una <b>tabla de transiciones</b>.</p>
<ul><li>En una máquina de <b>Moore</b>, las salidas dependen solo del estado (se escriben dentro del círculo).</li><li>En una de <b>Mealy</b>, dependen del estado y de las entradas (se escriben en las flechas).</li></ul>
<h4>Diseño con biestables D</h4>
<ol><li>Diagrama de estados a partir del enunciado.</li><li>Codificación de cada estado en binario: n biestables con 2ⁿ ≥ estados.</li><li>Tabla de transiciones con los códigos: como Q(t+1) = D, cada D<sub>i</sub> es el bit i del estado siguiente.</li><li>Karnaugh para cada D<sub>i</sub> y para cada salida, con los códigos libres como indiferencias.</li></ol>
${eq(D.D.map(x=>x.n.replace(/(\d)$/,'<sub>$1</sub>')+' = '+x.html.replace(/Q(\d)/g,'Q<sub>$1</sub>')).join(' · ')+' · '+D.O.map(x=>x.n+' = '+x.html.replace(/Q(\d)/g,'Q<sub>$1</sub>')).join(' · '))}`},go:{tab:'maquinas',l:'Simulación 5 · Máquinas de estados',quiz:'maquinas'}},
/* ---------- 14 ---------- */
{id:'editor',g:5,t:'Experimentar con un simulador',html:()=>`
<p>El currículo pide montar o simular los circuitos. En el <b>editor</b> de este laboratorio se colocan biestables y puertas, se conectan y se dan pulsos de reloj, y el cronograma se dibuja solo. Los retos son montajes clásicos:</p>
${tbl(['Montaje','Idea'],[['Divisor entre 2','Un D con D = Q̅ (o un T con T = 1)'],['T con un D','D = T ⊕ Q (una XOR)'],['D con un JK','J = D y K = D̅ (un inversor)'],['Contador asíncrono','El reloj del segundo biestable sale del primero'],['Contador síncrono','Todos con CLK; puertas que deciden quién cambia'],['Registro','Cada D copia la Q del anterior'],['Johnson','Registro con la última Q̅ a la entrada']])}
${tip('Si un montaje no funciona, mira el cronograma pulso a pulso: suele fallar un reloj sin conectar o una entrada de datos al aire (vale 0).')}`,go:{tab:'editor',l:'Editor con retos',quiz:'editor'}},
/* ---------- 15 ---------- */
{id:'metodo',g:6,t:'La pregunta de secuencial en la PAU',k:'Teoría PAU',html:()=>`
<p>De la parte secuencial, la UCLM pregunta la <b>diferencia entre circuitos combinacionales y secuenciales</b>. Una buena respuesta, en unas líneas:</p>
<ol><li><b>Definición</b>: en un combinacional las salidas dependen solo de las entradas actuales; en un secuencial, también del estado anterior.</li><li><b>Por qué</b>: el secuencial tiene memoria (biestables) y realimentación; suele trabajar al ritmo de un reloj (síncrono).</li><li><b>Ejemplos</b> de cada tipo: decodificador, multiplexor, sumador / biestable, contador, registro.</li><li>Si piden más: cómo se describe cada uno (tabla de verdad frente a tabla de estados o cronograma).</li></ol>
${tbl(['Error típico','Mejor así'],[['Decir que el secuencial «tiene reloj» y ya','Lo esencial es la memoria: hay secuenciales asíncronos'],['Poner un multiplexor como secuencial','Un multiplexor solo elige una entrada: es combinacional'],['Confundir biestable con puerta lógica','El biestable guarda un bit; la puerta no guarda nada'],['Olvidar los ejemplos','Un ejemplo de cada tipo asegura la puntuación']])}
${ev('La pregunta suele formar parte de un ejercicio de electrónica digital (opción a o b de los ejercicios 1 a 3), junto con la simplificación por Karnaugh o el diseño de un circuito combinacional.')}`,go:{tab:'retos',l:'Simulacro PAU',quiz:'evau'}},
/* ---------- 16 ---------- */
{id:'resueltos',g:6,t:'Problemas resueltos paso a paso',k:'Ejercicio',html:()=>`
${det('Problema 1 · Combinacional o secuencial (2,5 p)',`<p>a) Explica la diferencia entre los circuitos combinacionales y los secuenciales (1 p). b) Indica si son combinacionales o secuenciales: un sumador, un contador, un decodificador y un registro (1 p). c) ¿Por qué un biestable es un circuito secuencial? (0,5 p)</p>
${eq('a) Combinacional: salidas en función solo de las entradas actuales, sin memoria. Secuencial: salidas en función de las entradas y del estado anterior; tiene memoria (biestables) y realimentación, y normalmente reloj.<br>b) Sumador y decodificador: combinacionales. Contador y registro: secuenciales.<br>c) Porque su salida depende de su historia: con S = R = 0 (o J = K = 0) mantiene el último valor; es una memoria de 1 bit.')}`)}
${det('Problema 2 · Cronograma de un biestable D (2,5 p)',`<p>Un biestable D activo por flanco de subida parte de Q = 0. Dibuja Q.</p>${fig(cronoEj('D','subida',{D:[1,0,0,1,1,0]},0,true),'Solución: Q copia D en cada flanco de subida.')}
${eq('Q tras cada flanco = 1 0 0 1 1 0: el valor de D justo antes de cada flanco.')}`)}
${det('Problema 3 · Contador de módulo 6 (2,5 p)',`<p>Un contador asíncrono ascendente de módulo 6 con biestables T recibe un reloj de 3 kHz. a) Biestables (0,5 p). b) Puesta a cero (1 p). c) Estado tras 20 pulsos y frecuencia de Q2 (1 p).</p>
${eq('a) 2³ = 8 ≥ 6 ⇒ 3 biestables.<br>b) Se detecta 6 = 110: NAND de Q2 y Q1 a las entradas CLR̅.<br>c) 20 = 3·6 + 2 ⇒ estado 2 (010) · f(Q2) = 3000/6 = 500 Hz.')}`)}`,go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
/* ---------- 17 ---------- */
{id:'banco',g:6,t:'Banco de problemas tipo PAU (3 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'evau'}},
/* ---------- 18 ---------- */
{id:'formulario',g:6,t:'Formulario',html:()=>`
${tbl(['Tema','Resumen'],[
['Combinacional / secuencial','Salidas = f(entradas) / salidas = f(entradas, estado) · memoria y realimentación'],
['RS','00 mantiene · 01 reset · 10 set · 11 prohibida (con NAND, activas a 0)'],
['D','Q(t+1) = D'],
['JK','00 mantiene · 01 reset · 10 set · 11 bascula · Q(t+1) = J·Q̅ + K̅·Q'],
['T','Q(t+1) = T ⊕ Q · T = 1: divide la frecuencia entre 2'],
['Asíncronas','PR̅ = 0 ⇒ Q = 1 · CLR̅ = 0 ⇒ Q = 0, sin esperar al reloj'],
['Contadores','n biestables: 2ⁿ estados · módulo N: 2ⁿ ≥ N y CLR̅ al llegar a N · estado tras p pulsos: p mod N'],
['Frecuencias','f(Q<sub>i</sub>) = f/2<sup>i+1</sup> · módulo N: f/N'],
['Registros','n bits ⇒ n biestables D · n pulsos para cargarlos en serie · anillo: n estados · Johnson: 2n'],
['Excitación','JK: 0→0 (0, X) · 0→1 (1, X) · 1→0 (X, 1) · 1→1 (X, 0) · T = Q ⊕ Q(t+1) · D = Q(t+1)']])}`}
];
return {GRP,SABERES,SEC};
};
