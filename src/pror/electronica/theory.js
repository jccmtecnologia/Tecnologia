/* ===== Recorrido teórico · Bloque C · Electrónica para robots ===== */
LAB.theory=function(h){
const {eq,tip,warn,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const sb=(l,t)=>`<p class="muted"><b>Saber C.${l}</b> · ${t}</p>`;
const lk=(m,t)=>`<a href="https://jccmtecnologia.github.io/Tecnologia/poc/tin1-electronics/?montaje=${m}" target="_blank" rel="noopener noreferrer">${t}</a>`;
const GRP=['Punto de partida','Señales','Componentes y circuitos analógicos','Electrónica digital y montaje','Práctica y consulta'];
const SABERES=[
 ['C.01 · Señal analógica y digital','senales','senales','senales','p'],
 ['C.01 · De la tensión al número','conversion','senales','senales','p'],
 ['C.01 · PWM: imitar una señal analógica','pwm','led','led','p'],
 ['C.02 · Componentes y simbología','simbolos','led','led','p'],
 ['C.02 · Ley de Ohm y LED','led','led','led','p'],
 ['C.02 · Sensores en un divisor','divisor','sensor','sensor','p'],
 ['C.02 · Umbral y margen','umbral','sensor','sensor','p'],
 ['C.02 · Transistor y motores','transistor','motor','motor','p'],
 ['C.02 · Puertas lógicas','puertas','logica','logica','p'],
 ['C.03 · Montaje y averías','montaje','logica','logica','p'],
 ['C.03 · Simulación de circuitos','simulacion','calculos','calculos','t']];
const SEC=[
{id:'inicio',g:0,t:'Ficha del bloque C y ruta de estudio',html:()=>`
<p>Este laboratorio trabaja el <b>bloque C, Electrónica analógica y digital aplicadas a la robótica</b>, de Proyectos de Robótica, materia <b>optativa de 4.º de ESO</b> en Castilla-La Mancha (Decreto 82/2022).</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Tres saberes: señales; componentes y simbología; y análisis, montaje y simulación de circuitos sencillos.</li>
<li>Criterios que más se trabajan: <b>2.1</b> (soluciones técnicas con electrónica), <b>4.1</b> y <b>4.2</b> (usar y comprender simulaciones).</li>
<li>Los modelos son <b>simplificados</b> y los valores de los componentes, orientativos. En un montaje real manda la hoja de datos.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Cómo ve la placa el mundo (simulación 1).</li><li>Encender un LED y leer un esquema (simulación 2).</li><li>Sensores que deciden (simulación 3).</li><li>Mover un motor (simulación 4).</li><li>Combinar sensores y buscar averías (simulación 5).</li><li>Cuestiones resueltas, banco de problemas y test.</li></ol>
<h4>Mapa del bloque C</h4><!--MAPA-->`,go:{tab:'senales',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'senales',g:1,t:'Señales analógicas y digitales',html:()=>`${sb('01','señales analógica y digital en robótica')}
<p>Una <b>señal</b> es una magnitud, casi siempre una tensión, que lleva información. Hay dos familias:</p>
${tbl(['','Analógica','Digital'],[
['Valores','Cualquiera dentro de un margen','Solo unos pocos, normalmente 0 y 1'],
['Ejemplo en un robot','Luz, temperatura, giro de un mando','Pulsador, final de carrera, sensor de línea'],
['Ventaja','Recoge los matices','Resiste mejor el ruido'],
['Inconveniente','El ruido la cambia','Pierde los matices']])}
<p>En la placa, un <b>0</b> es una tensión cercana a 0 V y un <b>1</b>, una cercana a la de alimentación. En medio hay una zona prohibida en la que la lectura no es fiable.</p>
${tip('La misma magnitud puede dar las dos señales. Un sensor de luz puede decir «347» o solo «hay luz». Depende de lo que el robot necesite saber.')}`,go:{tab:'senales',l:'Clasificar señales en la Simulación 1',quiz:'senales'}},
{id:'conversion',g:1,t:'De la tensión al número: el convertidor',html:()=>`${sb('01','convertir una señal analógica en digital')}
<p>El <b>convertidor analógico-digital</b> (ADC) divide la tensión de referencia en 2ⁿ escalones iguales. El número del escalón es lo que llega al programa.</p>
${eq('escalón = V<sub>ref</sub>/2ⁿ &nbsp;·&nbsp; código = parte entera de V/V<sub>ref</sub> · 2ⁿ')}
<p>Con 10 bits y 5 V, como en un Arduino Uno, hay 1024 códigos (de 0 a 1023) y cada escalón mide 4,88 mV.</p>
${kf(FIG.muEj(),'Con 3 bits solo hay ocho alturas posibles: la copia va a saltos.')}
<h4>También importa cada cuánto se mira</h4>
<p>Para no confundir una vibración hay que tomar <b>más del doble</b> de muestras que vibraciones por segundo. En la práctica conviene tomar diez veces más. Si se toman menos, aparece una señal falsa, como las ruedas que parecen girar al revés en el cine.</p>
${warn('Una tensión mayor que la de referencia no da una lectura mayor: da el máximo y puede dañar la entrada. No conectes un sensor de 5 V a una placa de 3,3 V sin adaptarlo.')}`,go:{tab:'senales',l:'Medir y muestrear en la Simulación 1',quiz:'senales'}},
{id:'pwm',g:1,t:'PWM: una salida digital que imita a una analógica',html:()=>`${sb('01','señales de salida de una placa')}
<p>La mayoría de los pines solo saben dar 0 V o 5 V. Para atenuar un LED o frenar un motor se encienden y apagan <b>muy deprisa</b>. Lo que cuenta es la parte del tiempo que están encendidos: el <b>ciclo de trabajo</b>.</p>
${kf(FIG.pwm(.4),'El ojo y el motor son lentos: notan la media, no los pulsos.')}
${eq('tensión media = ciclo de trabajo · tensión alta &nbsp;·&nbsp; ciclo = valor/255')}
<p>En Arduino, <code>analogWrite(pin, 128)</code> da un ciclo del 50,2 %. En el Uno solo lo permiten los pines 3, 5, 6, 9, 10 y 11.</p>
${warn('La media baja, pero la corriente de cada pulso es la completa. El PWM no protege a un LED sin resistencia.')}`,go:{tab:'led',l:'Atenuar un LED en la Simulación 2',quiz:'led'}},
{id:'ohm',g:2,t:'Tensión, corriente, resistencia y potencia',html:()=>`${sb('02','magnitudes básicas de un circuito')}
${tbl(['Magnitud','Qué es','Unidad'],[
['Tensión (V)','El empuje entre dos puntos','voltio (V)'],['Corriente (I)','La carga que pasa cada segundo','amperio (A)'],['Resistencia (R)','La oposición al paso','ohmio (Ω)'],['Potencia (P)','La energía que se gasta cada segundo','vatio (W)']])}
${eq('V = R · I &nbsp;·&nbsp; P = V · I = R · I²')}
<ul><li><b>En serie</b> pasa la misma corriente por todo y las tensiones se suman.</li><li><b>En paralelo</b> hay la misma tensión en cada rama y las corrientes se suman.</li></ul>
<p>Truco de taller: voltios entre <b>kilo</b>ohmios da <b>mili</b>amperios. 5 V en 1 kΩ son 5 mA.</p>
${tip('La tensión se mide <b>entre</b> dos puntos (en paralelo) y la corriente, <b>a través</b> de un cable (en serie). Un amperímetro en paralelo es casi un cortocircuito.')}`,go:{tab:'calculos',l:'Practicar en la Calculadora',quiz:'calculos'}},
{id:'simbolos',g:2,t:'Componentes y simbología',html:()=>`${sb('02','componentes aplicados a la robótica. Simbología')}
${kf(FIG.simbolos(),'Los símbolos dicen qué hace cada pieza, no qué aspecto tiene.')}
${tbl(['Componente','Para qué lo usa el robot','Cuidado con'],[
['Resistencia','Limitar la corriente','Su potencia: 0,25 W es lo habitual'],
['Potenciómetro','Ajustar un valor a mano','No dejar el cursor a cero en serie con un LED'],
['Condensador','Guardar carga y suavizar cambios','Los electrolíticos tienen polaridad'],
['Diodo y LED','Dejar pasar en un sentido; dar luz','La pata larga va al positivo'],
['LDR y NTC','Notar luz y temperatura','Necesitan otra resistencia'],
['Transistor','Mandar mucha corriente con poca','El orden de sus tres patas'],
['Motor','Convertir electricidad en giro','El pico de corriente al arrancar']])}
<h4>Los colores de una resistencia</h4>
${kf(FIG.resEj(),'Naranja, naranja, marrón: 33 · 10¹ = 330 Ω.')}
<p>Las dos primeras bandas son cifras; la tercera, cuántos ceros; la cuarta, la tolerancia (dorado: ±5 %). Los números van así: negro 0, marrón 1, rojo 2, naranja 3, amarillo 4, verde 5, azul 6, violeta 7, gris 8 y blanco 9.</p>`,go:{tab:'led',l:'Leer símbolos y colores en la Simulación 2',quiz:'led'}},
{id:'led',g:2,t:'El LED y su resistencia',html:()=>`${sb('02','diodos LED: funcionamiento')}
<p>Un LED solo conduce en un sentido y, cuando luce, mantiene una tensión casi fija que depende del color: cerca de 1,8 V el rojo y 3 V el azul o el blanco. Lo que sobra tiene que quedarse en una resistencia.</p>
${kf(FIG.ledEj(),'La resistencia se queda con 5 − 1,8 = 3,2 V.')}
${eq('R = (V − n · V<sub>LED</sub>)/I')}
<p>Las tiendas no venden cualquier valor. La serie <b>E12</b> tiene doce por década: 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68 y 82, y sus múltiplos. Se elige el <b>inmediato superior</b>: pasa algo menos de corriente, nunca más.</p>
${warn('No pongas varios LED en paralelo con una sola resistencia: no reparten la corriente por igual. Una resistencia para cada LED.')}`,go:{tab:'led',l:'Elegir la resistencia en la Simulación 2',quiz:'led'}},
{id:'divisor',g:2,t:'Sensores resistivos y divisor de tensión',html:()=>`${sb('02','sensores analógicos y su conexión')}
<p>Una <b>LDR</b> baja su resistencia cuando recibe luz. Una <b>NTC</b>, cuando se calienta. La placa mide tensión, así que se ponen en serie con una resistencia fija y se mide el punto medio.</p>
${kf(FIG.divEj(),'El punto medio se reparte los 5 V según las dos resistencias.')}
${eq('V<sub>A0</sub> = 5 · R<sub>abajo</sub>/(R<sub>arriba</sub> + R<sub>abajo</sub>)')}
<ul><li>Con la resistencia fija <b>abajo</b>, más luz da más lectura. Si se pone <b>arriba</b>, ocurre al revés.</li>
<li>Si la fija es enorme o diminuta, la tensión apenas cambia. La mejor es parecida a la raíz cuadrada de R<sub>claro</sub> · R<sub>oscuro</sub>.</li></ul>
${tip('Un pulsador es el caso extremo: resistencia cero o infinita. Por eso también necesita una resistencia fija (unos 10 kΩ) que marque el valor cuando está abierto. Muchas placas la llevan dentro: <code>INPUT_PULLUP</code>.')}`,go:{tab:'sensor',l:'Montar el divisor en la Simulación 3',quiz:'sensor'}},
{id:'umbral',g:2,t:'Decidir: umbral y margen',html:()=>`${sb('02','de la señal analógica a una decisión')}
<p>«Enciende el faro si la lectura baja de 345.» Parece perfecto, hasta que la lectura tiembla entre 340 y 350 y el faro parpadea. La solución es usar <b>dos</b> valores: uno para encender y otro para apagar. Ese margen se llama <b>histéresis</b>.</p>
${kf(FIG.paEj(),'Se activa al bajar de 345 y solo se desactiva si vuelve a 405.')}
${eq('activar si lectura &lt; U &nbsp;·&nbsp; desactivar si lectura ≥ U + H')}
<p>Es lo mismo que hace el termostato de casa: enciende a 19 °C y apaga a 21 °C.</p>
${tip('¿Cuánto margen? Algo más que el temblor de las lecturas. Si varían ±25, un margen de 60 sobra. Demasiado margen hace al robot lento en reaccionar.')}`,go:{tab:'sensor',l:'Quitar el parpadeo en la Simulación 3',quiz:'sensor'}},
{id:'transistor',g:2,t:'El transistor como interruptor',html:()=>`${sb('02','transistores y actuadores')}
<p>Un pin de Arduino Uno debería dar como mucho 20 mA; un motor pequeño pide 200 o 300. El <b>transistor NPN</b> resuelve el problema: una corriente pequeña en la <b>base</b> permite otra grande entre el <b>colector</b> y el <b>emisor</b>.</p>
${kf(FIG.trEj(),'El pin manda; la pila del motor pone la fuerza. Las dos masas van unidas.')}
${eq('I<sub>C</sub> = β · I<sub>B</sub> (hasta saturar) &nbsp;·&nbsp; R<sub>B</sub> = (V<sub>pin</sub> − 0,7)/I<sub>B</sub>')}
${tbl(['Estado','Base','Se comporta como','Calor'],[
['Corte','Sin corriente','Interruptor abierto','Ninguno'],['Activa','Insuficiente','Grifo a medias','<b>Mucho</b>'],['Saturación','De sobra','Interruptor cerrado','Poco']])}
<p>Se diseña con una corriente de base <b>unas tres veces</b> la mínima, porque β cambia mucho de una pieza a otra.</p>
${warn('El motor tiene bobinas. Al cortar la corriente de golpe crean un pico de tensión que puede destruir el transistor. Un <b>diodo en paralelo</b> con el motor, al revés que la corriente normal, le da salida.')}`,go:{tab:'motor',l:'Mover el motor en la Simulación 4',quiz:'motor'}},
{id:'puente',g:2,t:'Girar en los dos sentidos: el puente en H',html:()=>`${sb('02','control de motores en un robot')}
<p>Un transistor arranca y para el motor, pero no lo invierte. Para eso hacen falta cuatro interruptores en forma de H.</p>
${kf(FIG.puenteH(),'Según qué pareja se cierra, la corriente cruza el motor en un sentido o en el otro.')}
${tbl(['Cerrados','Resultado'],[['S1 y S4','Adelante'],['S3 y S2','Atrás'],['Ninguno','Se para por inercia'],['S1 y S2 a la vez','<b>Cortocircuito</b>: nunca']])}
<p>En la práctica se compra hecho: un <b>controlador de motores</b> trae dos puentes (uno por rueda), los diodos y protecciones. La placa le envía el sentido con señales digitales y la velocidad con PWM.</p>`,go:{tab:'motor',l:'Volver a la Simulación 4',quiz:'motor'}},
{id:'puertas',g:3,t:'Puertas lógicas',html:()=>`${sb('02','electrónica digital: componentes y funcionamiento')}
<p>Las <b>puertas lógicas</b> combinan ceros y unos. Son la base de cualquier chip y también de las condiciones de un programa.</p>
${kf(FIG.puertas(),'La bolita a la salida significa «lo contrario».')}
${tbl(['A','B','Y','O','NO-Y','NO-O','XOR'],[['0','0','0','0','1','1','0'],['0','1','0','1','1','0','1'],['1','0','0','1','1','0','1'],['1','1','1','1','0','0','0']])}
<h4>De la frase al circuito</h4>
<ol><li>Pon nombre a las entradas y di qué significa el 1.</li><li>Busca las palabras clave: «y», «o», «no».</li><li>Escribe la expresión y comprueba la tabla, fila por fila.</li></ol>
${kf(FIG.loEj(),'Avanzar: marcha Y no obstáculo Y no batería baja.')}
${tip('Las protecciones se conectan para que un cable roto <b>pare</b> la máquina: la puerta cerrada da 1 y, si se corta el cable, llega 0. Es la idea de seguridad positiva.')}`,go:{tab:'logica',l:'Cumplir las misiones en la Simulación 5',quiz:'logica'}},
{id:'montaje',g:3,t:'Montaje en la placa de prototipos y averías',html:()=>`${sb('03','montaje de circuitos sencillos')}
${kf(FIG.proto(),'Cada columna es un solo punto eléctrico. Los dos lados no están unidos.')}
<h4>Orden de trabajo</h4>
<ol><li>Dibuja el esquema y simúlalo.</li><li>Monta <b>sin alimentación</b>. Rojo para el positivo y negro o azul para la masa.</li><li>Repasa: polaridades, resistencias y que no se toquen el rojo y el azul.</li><li>Conecta y toca con cuidado. Si algo quema o huele, <b>desconecta primero</b> y piensa después.</li></ol>
<h4>Buscar una avería</h4>
<p>No cambies piezas al azar. Parte el circuito por la mitad y mide: si ahí llega bien la tensión, el fallo está después; si no, antes.</p>
${tbl(['Síntoma','Primera sospecha'],[['No hay nada encendido','Alimentación, masa'],['Lecturas al azar','Entrada sin conectar'],['Funciona al mover un cable','Mal contacto'],['La placa se reinicia con el motor','El motor le roba la corriente o falta el diodo']])}
${warn('Trabaja siempre con pilas, USB o fuentes de laboratorio de baja tensión. Nunca con la red de 230 V. No cortocircuites ni perfores baterías de litio: pueden arder.')}`,go:{tab:'logica',l:'Diagnosticar averías en la Simulación 5',quiz:'logica'}},
{id:'simulacion',g:3,t:'Simular antes de montar',html:()=>`${sb('03','simulación de circuitos')}
<p>Un simulador calcula el circuito con un <b>modelo</b>. Permite equivocarse gratis, medir en cualquier punto y probar casos peligrosos. No sustituye al montaje: lo prepara.</p>
${tbl(['El modelo dice','La realidad añade'],[['El LED rojo tiene 1,8 V','Cambia con la corriente, el fabricante y la temperatura'],['β = 100','Puede ser 60 o 250 en dos piezas iguales'],['La pila da 6 V','Baja al pedirle corriente y al gastarse'],['Cable perfecto','Contactos flojos y ruido']])}
<h4>Cómo usarlo bien</h4>
<ol><li><b>Predice</b> el resultado antes de pulsar.</li><li>Cambia <b>una sola cosa</b> cada vez.</li><li>Lleva el circuito al límite: oscuridad total, motor bloqueado, pila gastada.</li><li>Anota en qué se parecen y en qué no la simulación y el montaje.</li></ol>
<div class="poc"><p><b>Para montar a tu gusto:</b> el <a href="https://jccmtecnologia.github.io/Tecnologia/poc/tin1-electronics/" target="_blank" rel="noopener noreferrer">banco electrónico virtual</a> es una demostración independiente que necesita internet. Calcula circuitos de continua con resistencias, LED, sensores, transistores y motores, y redes de alterna sencillas. Las piezas son ideales, sin picos al arrancar ni al parar.</p></div>
${tbl(['Montajes listos para abrir','Qué mirar'],[
[lk('pror-led','LED')+' · '+lk('pror-led-inverso','al revés')+' · '+lk('pror-led-paralelo','dos en paralelo'),'La corriente de cada LED'],
[lk('pror-pulsador','Pulsador')+' · '+lk('pror-potenciometro','potenciómetro'),'La tensión que llega a la entrada'],
[lk('pror-ldr','LDR')+' · '+lk('pror-ntc','NTC'),'Cómo cambia con la luz o el calor'],
[lk('pror-transistor','Motor con transistor')+' · '+lk('pror-sin-masa','sin masa común'),'Por qué uno gira y el otro no']])}
<h4>Con una placa Arduino virtual</h4>
<p>Estos montajes traen su programa, que puedes cambiar: ${lk('arduino-parpadeo','parpadeo')}, ${lk('arduino-semaforo','semáforo')}, ${lk('arduino-pulsador','pulsador')}, ${lk('arduino-potenciometro','brillo con potenciómetro')}, ${lk('arduino-millis','parpadeo y pulsador a la vez')}, ${lk('arduino-ordenes','motor con órdenes')}, ${lk('arduino-luz-nocturna','luz nocturna')} y ${lk('arduino-servo','servo')}. La placa es virtual y no se ha comparado con una física. Programar se aprende en el bloque D.</p>
<p>El banco incluye, además, una lectura <b>opcional</b> de un potenciómetro con una placa Arduino de verdad. <b>No se ha probado con una placa real</b>; necesita Chrome o Edge en un ordenador; solo lee, y no se deben conectar motores ni otras cargas a los pines.</p>
<p>Hay más simuladores y manuales en las <b>fuentes de consulta</b> de la asignatura.</p>`,go:{tab:'calculos',l:'Comprobar cálculos en la Calculadora',quiz:'calculos'}},
{id:'resueltos',g:4,t:'Cuestiones resueltas',html:()=>`
${det('1 · Una placa de 10 bits y 5 V recibe 3,2 V. ¿Qué número lee?',`<div class="eqb">3,2/5 · 1024 = 655,36 → <b>655</b></div><p>Se queda con la parte entera: el escalón al que ha llegado.</p>`)}
${det('2 · ¿Qué resistencia necesita un LED rojo (1,8 V) con 5 V y 10 mA?',`<div class="eqb">(5 − 1,8)/0,010 = 320 Ω → se compra de <b>330 Ω</b> → pasan <b>9,7 mA</b></div>`)}
${det('3 · Una resistencia tiene bandas amarilla, violeta, roja y dorada. ¿Cuánto vale?',`<div class="eqb">47 · 10² = <b>4700 Ω</b>, entre <b>4465 Ω</b> y <b>4935 Ω</b></div>`)}
${det('4 · Una LDR de 1 kΩ con luz y 20 kΩ a oscuras va arriba; abajo, 4,7 kΩ. ¿Qué lee la placa en cada caso?',`<div class="eqb">Luz: 5·4,7/5,7 = 4,12 V → <b>844</b> · Oscuridad: 5·4,7/24,7 = 0,95 V → <b>194</b></div><p>Un umbral razonable es el punto medio: 519.</p>`)}
${det('5 · Un motor pide 300 mA y el transistor tiene β = 100. ¿Qué resistencia de base pones con un pin de 5 V?',`<div class="eqb">Mínimo: 300/100 = 3 mA · con margen 3: 9 mA · (5 − 0,7)/0,009 = 477,8 Ω → <b>470 Ω</b></div>`)}
${det('6 · ¿Qué pasa si en el caso anterior pones 4,7 kΩ?',`<div class="eqb">I<sub>B</sub> = 4,3/4700 = 0,91 mA → I<sub>C</sub> = <b>91,5 mA</b></div><p>El motor recibe menos de un tercio de su corriente. El transistor queda a medias y se calienta.</p>`)}
${det('7 · Escribe la condición: «suena si hay humo o calor, pero no si está en pruebas».',`<div class="eqb">X = (humo O calor) Y NO pruebas</div><p>De las ocho combinaciones, la alarma suena en <b>3</b>.</p>`)}
${det('8 · Una vibración de 8 Hz se mide 10 veces por segundo. ¿Qué se ve?',`<p>Una señal falsa de <b>2 Hz</b>: hacen falta más de 16 muestras por segundo, y mejor unas 80.</p>`)}`},
{id:'banco',g:4,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:4,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Conversión','escalón = V<sub>ref</sub>/2ⁿ; código = entero de V/V<sub>ref</sub> · 2ⁿ'],
['Muestreo','más del doble de la frecuencia; mejor, diez veces'],
['PWM','media = ciclo de trabajo · tensión alta'],
['Ohm y potencia','V = R · I; P = V · I'],
['LED','R = (V − n · V<sub>LED</sub>)/I, y el valor comercial superior'],
['Colores','dos cifras, ceros y tolerancia'],
['Divisor','V = V<sub>cc</sub> · R<sub>abajo</sub>/(R<sub>arriba</sub> + R<sub>abajo</sub>)'],
['Umbral','activar en U y desactivar en U ± H'],
['Transistor','I<sub>C</sub> = β · I<sub>B</sub>; base con margen 3; diodo en paralelo con el motor'],
['Puente en H','dos interruptores cruzados para cada sentido'],
['Puertas','Y, O, NO, NO-Y, NO-O y XOR'],
['Montaje','sin tensión, masa común, revisar y conectar'],
['Límite de un pin','20 mA como máximo recomendado en Arduino Uno']])}`}
];
return {GRP,SABERES,SEC};
};
