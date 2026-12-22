/* ===== Recorrido teórico · Bloque E · Automatización y robótica ===== */
LAB.theory=function(h){
const {eq,tip,warn,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const sb=(l,t)=>`<p class="muted"><b>Saber E.${l}</b> · ${t}</p>`;
const cod=s=>`<pre class="code">${s.trim().replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}</pre>`;
const lk=(m,t)=>`<a href="https://jccmtecnologia.github.io/Tecnologia/poc/tin1-electronics/?montaje=${m}" target="_blank" rel="noopener noreferrer">${t}</a>`;
const GRP=['Punto de partida','Sensores y actuadores','Robots que se mueven','Construir y controlar','Aprender y comunicar','Práctica y consulta'];
const SABERES=[
 ['E.01 · Sensores','sensores','sentidos','sentidos','p'],
 ['E.01 · Actuadores','actuadores','sentidos','sentidos','p'],
 ['E.02 · Partes de un robot','partes','movimiento','movimiento','t'],
 ['E.02 · Grados de libertad','gdl','brazo','brazo','p'],
 ['E.02 · Robot de dos ruedas','ruedas','movimiento','movimiento','p'],
 ['E.02 · Posicionamiento','posicion','brazo','brazo','p'],
 ['E.03 · Sistemas automáticos','control','control','control','p'],
 ['E.03 · Construcción y puesta en marcha','construir','control','control','p'],
 ['E.03 · Seguridad','seguridad','control','control','t'],
 ['E.04 · Inteligencia artificial','ia','red','red','p'],
 ['E.04 · Big data','bigdata','red','red','p'],
 ['E.05 · Comunicación','comunicar','red','red','p'],
 ['E.05 · Internet de las cosas','iot','red','red','p']];
const SEC=[
{id:'inicio',g:0,t:'Ficha del bloque E y ruta de estudio',html:()=>`
<p>Este laboratorio trabaja el <b>bloque E, Automatización y robótica</b>, de Proyectos de Robótica, materia <b>optativa de 4.º de ESO</b> en Castilla-La Mancha (Decreto 82/2022).</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Cinco saberes: sensores y actuadores; componentes, movimientos y posicionamiento de un robot; diseño, construcción y control; iniciación a la inteligencia artificial y al big data; y comunicaciones e internet de las cosas.</li>
<li>Criterios que más se trabajan: <b>2.1</b> (soluciones técnicas para robots), <b>2.3</b> (construir, controlar y simular) y <b>2.4</b> (pensamiento computacional).</li>
<li>Aquí se <b>simula</b>. El saber E.03 pide construir de manera física: este laboratorio prepara ese montaje, no lo sustituye.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Medir con sensores que no son perfectos (simulación 1).</li><li>Tres automatismos completos (simulación 2).</li><li>Conducir con dos ruedas (simulación 3).</li><li>Un brazo articulado (simulación 4).</li><li>Aprender de ejemplos y comunicarse (simulación 5).</li><li>Cuestiones resueltas, banco de problemas y test.</li></ol>
<h4>Mapa del bloque E</h4><!--MAPA-->`,go:{tab:'sentidos',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'sensores',g:1,t:'Sensores: los sentidos del robot',html:()=>`${sb('01','sensores básicos: características y aplicaciones')}
<p>Un <b>sensor</b> convierte algo del mundo (luz, distancia, giro) en una señal eléctrica que la placa puede leer.</p>
${tbl(['Sensor','Qué nota','Señal','Aplicación'],[
['LDR y NTC','Luz y temperatura','Analógica','Faros, ventilador'],['Infrarrojo reflexivo','Claro u oscuro','Analógica o digital','Seguir una línea'],['Ultrasonidos','Distancia','Duración de un pulso','No chocar'],['Final de carrera','Contacto','Digital','Tope de un brazo'],['Codificador','Giro','Pulsos','Medir el avance'],['Acelerómetro y giroscopio','Inclinación y giro','Digital, por un bus','Equilibrio, rumbo']])}
<h4>En qué fijarse al elegir</h4>
<ul><li><b>Alcance:</b> entre qué valores funciona.</li><li><b>Resolución:</b> el cambio más pequeño que distingue.</li><li><b>Exactitud:</b> cuánto se parece la medida al valor real.</li><li><b>Tiempo de respuesta:</b> cuánto tarda en enterarse.</li></ul>
<h4>El eco, por dentro</h4>
${kf(FIG.ecEj(),'El tiempo medido es el de ida y vuelta: por eso se divide entre dos.')}
${eq('d = v · t/2 &nbsp;·&nbsp; v = 331,3 + 0,606 · T (m/s, con T en °C)')}
<p>A 20 °C el sonido va a 343 m/s. Muchos programas suponen siempre ese valor: a 0 °C se equivocan en un 3,5 %.</p>
${warn('Un sensor de ultrasonidos no ve una pared inclinada ni una cortina: el eco se va o se apaga. «No hay eco» no significa «no hay obstáculo».')}`,go:{tab:'sentidos',l:'Medir con ecos en la Simulación 1',quiz:'sentidos'}},
{id:'actuadores',g:1,t:'Actuadores: los músculos',html:()=>`${sb('01','actuadores básicos: características y aplicaciones')}
${tbl(['Actuador','Cómo se manda','Para qué','Cuidado con'],[
['Motor de continua','PWM y un controlador','Ruedas, ventiladores','Corre mucho y tiene poca fuerza: necesita reductora'],
['Servomotor','El ancho de un pulso','Brazos, pinzas, barreras','Suele girar solo 180°'],
['Motor paso a paso','Una secuencia de pulsos','Impresoras 3D, fresadoras','Consume aunque esté parado'],
['Zumbador y LED','Salida digital o PWM','Avisar','El LED, siempre con resistencia'],
['Electroimán o relé','Un transistor','Sujetar, conectar cargas','El pico de tensión al apagarlo']])}
<p>Una <b>reductora</b> cambia velocidad por fuerza: si divide entre 48 las vueltas, multiplica por casi 48 el par.</p>
${eq('v = π · D · n/60 &nbsp; (D, diámetro de la rueda; n, vueltas por minuto)')}
<h4>Saber cuánto se ha avanzado</h4>
${kf(FIG.enEj(),'Una rueda de 65 mm avanza 20,42 cm en cada vuelta.')}
${eq('avance = pulsos/pulsos por vuelta · π · D')}
${tip('Si la rueda patina, el codificador cuenta vueltas que no han servido para avanzar. Por eso se combina con otros sensores.')}`,go:{tab:'sentidos',l:'Contar vueltas en la Simulación 1',quiz:'sentidos'}},
{id:'partes',g:2,t:'Componentes de un robot',html:()=>`${sb('02','componentes de un robot')}
${kf(FIG.partes(),'Seis partes que se necesitan unas a otras.')}
<p>Un <b>robot</b> es una máquina programable que percibe su entorno, decide y actúa en él. Una batidora no lo es: no percibe nada. Un coche teledirigido, tampoco: decide una persona.</p>
${tbl(['Tipo','Se mueve','Ejemplo'],[['Móvil con ruedas','Por el suelo','Aspirador, reparto en almacenes'],['Brazo articulado','Su extremo','Soldadura, pintura'],['Cobot','Junto a personas','Montaje, laboratorio'],['Aéreo o submarino','En las tres dimensiones','Inspección, rescate'],['Con patas','Por terreno difícil','Exploración']])}
<p>Al diseñarlo, todo depende de todo: más batería pesa más, pide motores mayores y estos gastan más. Por eso se empieza por la <b>tarea</b> y no por las piezas.</p>`,go:{tab:'movimiento',l:'Conducir a Rocinante en la Simulación 3',quiz:'movimiento'}},
{id:'gdl',g:2,t:'Articulaciones y grados de libertad',html:()=>`${sb('02','grados de libertad (articulaciones) y movimientos')}
<p>Cada movimiento independiente es un <b>grado de libertad</b> (GDL). Una articulación <b>de rotación</b> gira, como el codo. Una <b>prismática</b> se desliza, como un cajón.</p>
${tbl(['Objeto','GDL','Cuáles'],[['Puerta','1','Un giro'],['Robot sobre el suelo','3','Avance en x, en y, y orientación'],['Impresora 3D','3','Tres desplazamientos'],['Objeto libre en el espacio','6','Tres desplazamientos y tres giros']])}
<p>Para poner una pieza en <b>cualquier</b> posición y con <b>cualquier</b> orientación hacen falta al menos 6. La pinza no cuenta: abrir y cerrar no cambia dónde está.</p>
${kf(FIG.brEj(),'Con dos articulaciones, la pinza se mueve por un plano.')}
<h4>Dos preguntas contrarias</h4>
<ul><li><b>Cinemática directa:</b> si giro tanto cada articulación, ¿dónde acaba la pinza? Siempre hay una respuesta.</li><li><b>Cinemática inversa:</b> si quiero la pinza ahí, ¿cuánto giro? Puede haber dos respuestas (codo arriba o abajo), una o ninguna.</li></ul>
${eq('x = L₁ · cos α + L₂ · cos(α + β) &nbsp;·&nbsp; y = L₁ · sen α + L₂ · sen(α + β)')}
${eq('alcance: desde |L₁ − L₂| hasta L₁ + L₂')}`,go:{tab:'brazo',l:'Alcanzar la caja en la Simulación 4',quiz:'brazo'}},
{id:'ruedas',g:2,t:'Moverse con dos ruedas',html:()=>`${sb('02','movimientos de un robot')}
<p>El robot de aula más común lleva <b>dos ruedas motrices</b> independientes y una rueda loca. Gira por diferencia de velocidad.</p>
${tbl(['Rueda izquierda','Rueda derecha','Qué hace'],[['20','20','Va recto'],['20','10','Curva a la derecha'],['10','20','Curva a la izquierda'],['15','−15','Gira en el sitio a la derecha'],['0','15','Gira alrededor de la rueda izquierda']])}
${eq('v = (v<sub>izq</sub> + v<sub>der</sub>)/2 &nbsp;·&nbsp; ω = (v<sub>der</sub> − v<sub>izq</sub>)/L &nbsp;·&nbsp; R = v/ω')}
${kf(FIG.trEj(),'Con 22 y 18 cm/s y 12 cm entre ruedas, la curva tiene 60 cm de radio.')}
<p>ω sale en radianes por segundo. Para pasar a grados se multiplica por 180/π, que es 57,3.</p>
<p>Para girar 90° en el sitio, cada rueda recorre un cuarto de la circunferencia de diámetro L:</p>
${eq('recorrido de cada rueda = ángulo/360 · π · L')}
${tip('Dos motores «iguales» nunca lo son del todo. Con la misma orden, el robot se desvía. Se corrige midiendo con codificadores o con un giroscopio.')}`,go:{tab:'movimiento',l:'Trazar curvas en la Simulación 3',quiz:'movimiento'}},
{id:'posicion',g:2,t:'Sistemas de posicionamiento',html:()=>`${sb('02','sistemas de posicionamiento para robots')}
<p>«¿Dónde estoy?» es una de las preguntas más difíciles para un robot.</p>
${tbl(['Sistema','Cómo funciona','Punto débil'],[
['Odometría','Cuenta vueltas de rueda','El error crece sin parar'],['Giroscopio y acelerómetro','Mide giros y aceleraciones','También se desvía con el tiempo'],['Línea en el suelo','Sigue una marca','Solo va por donde hay línea'],['Marcas o códigos','Reconoce etiquetas en sitios conocidos','Hay que colocarlas'],['GPS','Distancia a varios satélites','Metros de error; no sirve en interiores'],['Cámara o láser con mapa','Compara lo que ve con un plano','Necesita mucho cálculo']])}
<p>Los sistemas <b>relativos</b> (odometría, giroscopio) son rápidos, pero acumulan error. Los <b>absolutos</b> (marcas, GPS) corrigen de golpe. Un buen robot combina los dos: camina contando pasos y, de vez en cuando, levanta la vista para ver el cartel de la calle.</p>
${tip('Si la odometría se equivoca un 2 %, a los 10 metros el error ya es de 20 cm: más que una puerta estrecha.')}`,go:{tab:'brazo',l:'Elegir sistemas en la Simulación 4',quiz:'brazo'}},
{id:'control',g:3,t:'Sistemas automáticos: lazo abierto y cerrado',html:()=>`${sb('03','control de sistemas automáticos sencillos')}
<p>Un sistema <b>en lazo abierto</b> actúa sin comprobar el resultado: una tostadora cuenta el tiempo aunque el pan se queme. <b>En lazo cerrado</b>, mide lo conseguido y corrige: un termostato.</p>
${kf(FIG.lazo(),'El sensor devuelve la información: es la realimentación.')}
${tbl(['','Abierto','Cerrado'],[['Mide el resultado','No','Sí'],['Corrige imprevistos','No','Sí'],['Coste','Menor','Mayor: necesita sensores'],['Ejemplo','Semáforo con tiempos fijos','Aspirador que evita paredes']])}
<h4>Dos formas de corregir</h4>
<ul><li><b>Todo o nada:</b> encendido o apagado, con un margen para que no parpadee. Así van los faros automáticos.</li><li><b>Proporcional:</b> cuanto mayor es el error, más fuerte se actúa. Así va el ventilador de la simulación.</li></ul>
${cod(`
int error = deseado - medido;
int fuerza = constrain(error * 4, 0, 255);
analogWrite(MOTOR, fuerza);
`)}
${warn('Si la corrección es demasiado fuerte, el robot se pasa, vuelve, se pasa otra vez… y oscila. Corregir más no siempre es corregir mejor.')}`,go:{tab:'control',l:'Probar tres automatismos en la Simulación 2',quiz:'control'}},
{id:'construir',g:3,t:'Del esquema al robot: construir y poner en marcha',html:()=>`${sb('03','diseño, construcción y control, de manera física')}
<h4>Por partes, y probando cada una</h4>
<ol><li><b>Alimentación:</b> mide la tensión antes de conectar nada más.</li><li><b>Un sensor:</b> enseña su lectura por el puerto serie.</li><li><b>Un actuador:</b> muévelo con un programa de tres líneas.</li><li><b>Los dos juntos.</b></li><li><b>El programa completo</b>, primero con las ruedas en el aire.</li></ol>
${kf(FIG.caEj(),'Para buscar una avería, sigue la cadena de izquierda a derecha.')}
<h4>Buscar una avería</h4>
${tbl(['Si…','Mira…'],[['la lectura no cambia','el sensor y su cable'],['la lectura cambia, pero el pin no','el programa'],['el pin cambia, pero el actuador no','el transistor, la polaridad y la masa común'],['el servo tiembla o no llega','la alimentación: pide corriente'],['la placa se reinicia','el motor le quita la tensión: pila aparte']])}
<h4>Estructura</h4>
<ul><li>La batería, lo más <b>baja y centrada</b> posible: el robot no vuelca.</li><li>Los sensores, donde <b>vean</b> y no se golpeen.</li><li>Tornillos antes que pegamento: habrá que desmontar.</li></ul>
<p>Circuitos parecidos para practicar: ${lk('arduino-luz-nocturna','luz nocturna')}, ${lk('arduino-ordenes','motor con transistor')}, ${lk('arduino-servo','servo')} y ${lk('pror-sin-masa','una avería de masa')} (necesita internet).</p>`,go:{tab:'control',l:'Provocar averías en la Simulación 2',quiz:'control'}},
{id:'seguridad',g:3,t:'Seguridad de un sistema automático',html:()=>`${sb('03','normas de seguridad en la construcción y el uso')}
<p>Una máquina automática se mueve cuando nadie lo espera. Por eso la seguridad no se añade al final: <b>se diseña</b>.</p>
<ul><li><b>Parada de emergencia</b> a la vista, que corte la energía de los motores y no dependa del programa.</li><li><b>Estado seguro:</b> si se pierde un sensor o la conexión, el robot se para.</li><li><b>Seguridad positiva:</b> un cable roto debe parar la máquina, no dejarla en marcha.</li><li><b>Distancia:</b> nadie mete la mano en el recorrido de un brazo, ni siquiera parado.</li></ul>
${tbl(['Riesgo en el taller','Cómo se evita'],[['Atrapamiento con engranajes','Cubiertas; pelo y mangas recogidos'],['Quemadura con soldador o pistola de cola','Soporte, y avisar de que está caliente'],['Cortocircuito de una batería','Conectores con una sola posición; nunca sueltas con metal'],['Robot que se cae de la mesa','Probar en el suelo'],['Proyección de piezas al cortar','Gafas']])}
${warn('Las baterías de litio no se perforan, no se aplastan y no se cargan sin vigilancia. Si se hinchan, no se usan más y se llevan a un punto de recogida.')}`,go:{tab:'control',l:'Volver a la Simulación 2',quiz:'control'}},
{id:'ia',g:4,t:'Iniciación a la inteligencia artificial',html:()=>`${sb('04','inteligencia artificial: aplicaciones')}
<p>En un programa normal, <b>tú</b> escribes la regla. En el <b>aprendizaje automático</b> le das ejemplos con su respuesta y el programa busca qué los distingue.</p>
${kf(FIG.kEj(),'Tres vecinas votan: la caja verde se parece a las de ropa.')}
<p>El método de la simulación se llama <b>k vecinos más cercanos</b>. Para clasificar algo nuevo:</p>
<ol><li>mide cuánto se parece a cada ejemplo;</li><li>toma los k más parecidos;</li><li>elige lo que diga la mayoría.</li></ol>
<h4>¿Ha aprendido o ha memorizado?</h4>
<p>Se comprueba con ejemplos que <b>no ha visto</b>. Acertar los de entrenamiento no demuestra nada: con k = 1 siempre se aciertan todos.</p>
${tbl(['Problema','Qué ocurre','Qué se hace'],[['Etiquetas equivocadas','Aprende el error','Revisar los datos y usar más vecinas'],['Pocos ejemplos','Se equivoca con lo raro','Recoger más y más variados'],['Datos sesgados','Es injusto con quien no aparece','Comprobar a quién falla']])}
<p><b>En robots</b> se usa para reconocer objetos con la cámara, entender la voz, agarrar piezas revueltas o prever averías.</p>
${warn('La IA da respuestas <b>probables</b>, no seguras. Una parada de emergencia nunca debe depender de ella.')}
${tip('Antes de usar IA pregúntate si basta una regla. Para encender un ventilador a 28 °C no hace falta que nadie aprenda nada.')}`,go:{tab:'red',l:'Entrenar un clasificador en la Simulación 5',quiz:'red'}},
{id:'bigdata',g:4,t:'Big data',html:()=>`${sb('04','big data: aplicaciones')}
<p>Se habla de <b>big data</b> cuando los datos son tantos, tan variados o llegan tan deprisa que no se pueden tratar con una hoja de cálculo.</p>
${tbl(['«V»','Significa','En una flota de robots'],[['Volumen','Cuántos hay','Miles de millones de medidas'],['Velocidad','Lo rápido que llegan','Cada robot envía varias por segundo'],['Variedad','Lo distintos que son','Números, fotos, sonidos, textos'],['Veracidad','Si son fiables','Sensores sucios o mal calibrados'],['Valor','Para qué sirven','Cambiar una pieza antes de que falle']])}
<p>Un solo robot con 20 bytes cada 10 segundos genera unos 63 MB al año. Mil robots que envían 2000 bytes cada segundo generan 63 <b>terabytes</b>.</p>
${eq('datos al día = robots · bytes · 86 400/segundos entre mensajes')}
<p><b>Aplicaciones:</b> mantenimiento predictivo, rutas de reparto, riego según el tiempo previsto o control del tráfico.</p>
${warn('Si los datos hablan de personas (dónde están, qué dicen, cómo se mueven), hay que tener permiso, recoger solo los necesarios y guardarlos protegidos.')}`,go:{tab:'red',l:'Calcular los datos de una flota en la Simulación 5',quiz:'red'}},
{id:'comunicar',g:4,t:'Comunicación con cable y sin cable',html:()=>`${sb('05','comunicación alámbrica e inalámbrica en plataformas de control')}
<h4>Con cable</h4>
${tbl(['Conexión','Para qué'],[['USB','Cargar el programa y enviar datos al ordenador'],['Serie (UART)','Dos placas, con dos hilos y la masa'],['I²C','Muchos sensores con dos hilos: cada uno tiene su dirección'],['SPI','Pantallas y tarjetas de memoria: muy rápida']])}
<h4>Sin cable</h4>
${tbl(['Tecnología','Alcance orientativo','Consumo','Ejemplo'],[
['Infrarrojos','Unos metros, a la vista','Muy bajo','Mando a distancia'],['Bluetooth','10 a 30 m','Bajo','Mando desde el móvil'],['Wi-Fi','Un edificio','Alto','Enviar vídeo, conectar a internet'],['LoRa','Kilómetros','Muy bajo','Sensores en el campo: pocos datos'],['Red móvil','Donde haya cobertura','Alto','Flotas de reparto']])}
<p>No hay una «mejor». Se elige con tres preguntas: <b>¿a qué distancia?, ¿cuántos datos?, ¿cuánta batería?</b></p>
${tip('Alcance, velocidad y bajo consumo: normalmente se pueden tener dos, no las tres. LoRa llega lejísimos gastando poco, pero no puede con una foto.')}`,go:{tab:'red',l:'Elegir tecnología en la Simulación 5',quiz:'red'}},
{id:'iot',g:4,t:'Internet de las cosas',html:()=>`${sb('05','internet de las cosas: aplicaciones prácticas')}
<p>El <b>internet de las cosas</b> (IoT) conecta objetos con sensores para que compartan datos y reciban órdenes.</p>
${tbl(['Capa','Qué hace','En el invernadero del centro'],[['Cosas','Miden y actúan','Sensor de humedad y válvula'],['Red','Lleva los datos','Wi-Fi del centro'],['Plataforma','Guarda y analiza','Un servidor que dibuja gráficas'],['Aplicación','La usan las personas','Aviso en el móvil: «falta agua»']])}
<h4>Que dure la pila</h4>
<p>Un sensor conectado pasa casi todo el tiempo <b>dormido</b>. Se despierta, mide, envía y vuelve a dormir.</p>
${eq('consumo medio = activo · parte del tiempo + reposo · resto &nbsp;·&nbsp; horas = capacidad/consumo medio')}
<h4>Seguridad</h4>
<ul><li>Cambia la contraseña que trae de fábrica.</li><li>Instala las actualizaciones.</li><li>No conectes a internet lo que no lo necesita.</li><li>Si se cae la red, el sistema local debe seguir funcionando: las plantas beben aunque no haya Wi-Fi.</li></ul>`,go:{tab:'red',l:'Conectar la flota en la Simulación 5',quiz:'red'}},
{id:'resueltos',g:5,t:'Cuestiones resueltas',html:()=>`
${det('1 · Un eco tarda 5800 µs en volver, a 20 °C. ¿A qué distancia está la pared?',`<div class="eqb">343,42 · 0,0058/2 = 0,996 m → <b>99,6 cm</b></div>`)}
${det('2 · El mismo programa supone siempre 343 m/s. ¿Qué mide si la pared está a 200 cm y el aire a 0 °C?',`<div class="eqb">El eco tarda 2 · 2/331,3 = 12 074 µs → 343 · 0,012074/2 = <b>207,1 cm</b></div><p>Cree que la pared está más lejos de lo que está: justo el error peligroso.</p>`)}
${det('3 · Una rueda de 65 mm lleva un codificador de 20 pulsos. ¿Cuántos pulsos son un metro?',`<div class="eqb">Una vuelta: π · 65 = 204,2 mm · 1000/204,2 = 4,897 vueltas · 20 = <b>98 pulsos</b></div>`)}
${det('4 · Ruedas a 24 y 12 cm/s, separadas 12 cm. ¿Qué radio tiene la curva?',`<div class="eqb">v = 18 cm/s · ω = 12/12 = 1 rad/s · R = 18/1 = <b>18 cm</b></div><p>Gira hacia el lado de la rueda lenta.</p>`)}
${det('5 · ¿Cuánto recorre cada rueda para girar 90° en el sitio con 12 cm entre ruedas?',`<div class="eqb">90/360 · π · 12 = <b>9,42 cm</b>, una hacia delante y otra hacia atrás</div>`)}
${det('6 · Un brazo tiene tramos de 12 y 10 cm. ¿Puede tocar una caja a 24 cm? ¿Y a 1 cm?',`<div class="eqb">Alcance: de 2 a 22 cm → <b>no</b> en los dos casos</div>`)}
${det('7 · Un clasificador acierta 24 de 24 con sus ejemplos y 45 de 60 con cajas nuevas. ¿Cuál es su acierto real?',`<div class="eqb">45/60 = <b>75 %</b></div><p>El 100 % del entrenamiento solo indica que ha memorizado.</p>`)}
${det('8 · Un sensor gasta 80 mA despierto, el 1 % del tiempo, y 0,1 mA dormido. ¿Cuánto dura con 2000 mAh?',`<div class="eqb">80 · 0,01 + 0,1 · 0,99 = 0,899 mA · 2000/0,899 = 2225 h → <b>unos 93 días</b></div>`)}`},
{id:'banco',g:5,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:5,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Eco','d = v · t/2; v = 331,3 + 0,606 · T'],['Rueda','avance = vueltas · π · D; v = π · D · n/60'],['Codificador','vueltas = pulsos/pulsos por vuelta'],
['Dos ruedas','v = (v<sub>izq</sub> + v<sub>der</sub>)/2; ω = (v<sub>der</sub> − v<sub>izq</sub>)/L; R = v/ω'],['Girar en el sitio','recorrido = ángulo/360 · π · L'],
['Brazo','alcance de |L₁ − L₂| a L₁ + L₂'],['Grados de libertad','movimientos independientes; 6 en el espacio'],['Posicionamiento','relativo: acumula error; absoluto: lo corrige'],
['Lazo cerrado','medir, comparar y corregir'],['Averías','sensor, entrada, programa, salida y actuador, por ese orden'],['Seguridad','ante la duda, parar'],
['k vecinos','votan los k ejemplos más parecidos; se evalúa con datos nuevos'],['Big data','volumen, velocidad, variedad, veracidad y valor'],['Comunicación','distancia, datos y batería'],['Autonomía','capacidad/consumo medio']])}`}
];
return {GRP,SABERES,SEC};
};
