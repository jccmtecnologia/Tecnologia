/* ===== Recorrido teórico · Bloque C · Programación y robótica ===== */
LAB.theory=function(h){
const {eq,tip,warn,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const N1='<span class="niv n1">Base · 1.º</span>',N3='<span class="niv n3">Ampliación · 3.º</span>';
const sb=(s,n,t)=>`<p class="muted"><b>Saber C.0${s}</b> · ${t} ${n===1?N1:N3}</p>`;
const cod=s=>`<pre class="code">${s.trim().replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}</pre>`;
const lk=(m,t)=>`<a href="https://jccmtecnologia.github.io/Tecnologia/poc/tin1-electronics/?montaje=${m}" target="_blank" rel="noopener noreferrer">${t}</a>`;
const GRP=['Punto de partida','Pensar y programar','Apps e inteligencia artificial','Control y robots','Práctica y consulta'];
const SABERES=[
 ['C.01 · Algoritmos (1.º)','algoritmo','algoritmos','algoritmos','p'],
 ['C.01 · Diagramas de flujo (1.º)','diagramas','algoritmos','algoritmos','p'],
 ['C.01 · Secuencia, condición y repetición (1.º)','estructuras','dibujar','dibujar','p'],
 ['C.01 · Variables y repeticiones anidadas (3.º)','variables','dibujar','dibujar','p'],
 ['C.02 · Aplicaciones y eventos (1.º)','apps','appia','appia','p'],
 ['C.02 · Inteligencia artificial (3.º)','ia','appia','appia','p'],
 ['C.02 · Usar la IA con cabeza (3.º)','iauso','appia','appia','t'],
 ['C.03 · Sistemas de control (1.º)','controlT','control','control','p'],
 ['C.03 · Programar una placa (3.º)','placa','control','control','p'],
 ['C.03 · Internet de las cosas (3.º)','iot','control','control','p'],
 ['C.04 · Partes de un robot y sigue-líneas (1.º)','robotT','robot','robot','p'],
 ['C.04 · Montar y mover un robot (3.º)','mover','robot','robot','p'],
 ['C.05 · El error y la depuración (1.º)','error','robot','robot','p']];
const SEC=[
{id:'inicio',g:0,t:'Ficha del laboratorio y ruta de estudio',html:()=>`
<p>Este laboratorio trabaja el <b>bloque C, Pensamiento computacional, programación y robótica</b>, de Tecnología y Digitalización, materia de <b>1.º y 3.º de ESO</b> en Castilla-La Mancha (Decreto 82/2022, modificado por el Decreto 31/2024).</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Saberes <b>C.01</b> (algoritmos y diagramas de flujo), <b>C.02</b> (aplicaciones sencillas e introducción a la inteligencia artificial), <b>C.03</b> (control programado e internet de las cosas), <b>C.04</b> (fundamentos de robótica) y <b>C.05</b> (el error y la depuración como parte del aprendizaje).</li>
<li>Criterios que más se trabajan: <b>5.1</b> (algoritmos y diagramas de flujo), <b>5.2</b> (programar aplicaciones sencillas) y <b>5.3</b> (automatizar con robots y sistemas de control).</li>
<li>El currículo es el mismo para los dos cursos. El reparto entre ${N1} y ${N3} es una propuesta de este laboratorio.</li></ul></div>
<h4>Ruta de 1.º</h4>
<ol><li>Ordenar pasos y los dos primeros diagramas (simulación 1).</li><li>Los cuatro primeros dibujos (simulación 2).</li><li>Eventos y el mando de la luz (simulación 3A y 3B).</li><li>El umbral de la luz del porche (simulación 4A).</li><li>Sigue-líneas en el óvalo y los tres primeros errores (simulación 5).</li></ol>
<h4>Ruta de 3.º</h4>
<ol><li>Repasar lo anterior con la prueba general.</li><li>El termostato con margen (simulación 1B).</li><li>Rosetón y caracol (simulación 2).</li><li>Enseñar a la máquina (simulación 3C).</li><li>Placa y averías de red (simulación 4B y 4C).</li><li>Velocidad, sensores y los tres últimos errores (simulación 5).</li></ol>
<h4>Mapa del laboratorio</h4><!--MAPA-->`,go:{tab:'algoritmos',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'algoritmo',g:1,t:'Algoritmos: un plan sin dudas',html:()=>`${sb(1,1,'algorítmica')}
<p>Un <b>algoritmo</b> es una lista <b>ordenada</b> de pasos <b>claros</b> que resuelve un problema y <b>termina</b>. Una receta o las instrucciones de un mueble son casi algoritmos. Casi, porque una persona adivina lo que falta. Una máquina, no.</p>
${tbl(['Para una persona','Para una máquina'],[['Echa un poco de agua','Abrir la válvula 5 segundos'],['Si hace frío, enciende','Si T &lt; 19 °C, encender la calefacción'],['Repite varias veces','Repetir 4 veces']])}
<h4>Cómo se piensa un algoritmo</h4>
<ol><li><b>Entender</b>: ¿qué datos entran y qué tiene que salir?</li><li><b>Dividir</b> el problema en partes pequeñas.</li><li><b>Ordenar</b>: ¿qué paso necesita a otro antes?</li><li><b>Probar</b> con varios casos, también con los raros.</li></ol>
${tip('A veces hay varios órdenes correctos. Lo importante es que ningún paso se dé antes que otro del que depende: no puedes comparar una lectura que aún no has hecho.')}
<p>Resolver problemas así se llama <b>pensamiento computacional</b>, y sirve también sin ordenador.</p>`,go:{tab:'algoritmos',l:'Ordenar pasos en la Simulación 1',quiz:'algoritmos'}},
{id:'diagramas',g:1,t:'Diagramas de flujo',html:()=>`${sb(1,1,'diagramas de flujo')}
<p>Un <b>diagrama de flujo</b> dibuja un algoritmo. Se recorre siguiendo las flechas, y la forma de cada caja dice qué clase de paso es.</p>
${kf(FIG.simbolosF(),'Cuatro formas bastan para casi todo.')}
${kf(FIG.pasEj(),'La luz del pasillo: dos preguntas seguidas equivalen a decir «está oscuro y pasa alguien».')}
<ul><li>De un <b>rombo</b> salen siempre dos flechas: <b>sí</b> y <b>no</b>.</li><li>Una flecha que <b>vuelve atrás</b> indica una repetición.</li><li>Todos los caminos tienen que llegar al final, salvo que el programa deba funcionar siempre.</li></ul>
${kf(FIG.conEj(),'El contador de visitas: la flecha que sube hace que la pregunta se repita.')}
<h4>Probar el diagrama</h4>
<p>Prepara una tabla con los casos y síguelos con el dedo. Con dos preguntas de sí o no hay <b>4 casos</b>; con tres, <b>8</b>.</p>
${warn('No te olvides del <b>borde</b>. Si la condición es «luz &lt; 300», prueba 299, 300 y 301. La mayoría de los errores se esconden ahí.')}`,go:{tab:'algoritmos',l:'Completar diagramas en la Simulación 1',quiz:'algoritmos'}},
{id:'estructuras',g:1,t:'Las tres piezas de cualquier programa',html:()=>`${sb(1,1,'elementos de programación')}
<p>Con solo tres estructuras se puede escribir cualquier programa:</p>
${kf(FIG.estruc(),'Secuencia, condición y repetición.')}
${tbl(['Estructura','Con palabras','Ejemplo'],[['Secuencia','Primero esto, después aquello','Avanzar; girar; avanzar'],['Condición','Si pasa esto, haz A; si no, haz B','Si está oscuro, encender'],['Repetición (bucle)','Repite un número de veces, o mientras se cumpla algo','Repetir 4 veces: avanzar y girar']])}
<h4>Dibujar repitiendo</h4>
<p>Para dibujar un cuadrado hacen falta ocho órdenes: cuatro avances y cuatro giros. Con una repetición, bastan <b>tres bloques</b>.</p>
${kf(FIG.gira(),'En el triángulo, la esquina mide 60°, pero la tortuga gira 120°.')}
<p>Al recorrer un polígono regular, la tortuga da una vuelta completa: 360° en total.</p>
${eq('giro en cada esquina = 360° / número de lados')}
${tip('Antes de repetir, escribe una sola vuelta y compruébala. Si una vuelta está mal, cien estarán mal cien veces.')}`,go:{tab:'dibujar',l:'Dibujar en la Simulación 2',quiz:'dibujar'}},
{id:'variables',g:1,t:'Variables y repeticiones dentro de otras',html:()=>`${sb(1,3,'elementos de programación')}
<p>Una <b>variable</b> es una caja con un <b>nombre</b> que guarda un <b>valor</b>. El valor puede cambiar; el nombre, no.</p>
${tbl(['Orden','Qué hace'],[['lado = 10','Guarda 10 en la caja <b>lado</b>'],['lado = lado + 10','Mira lo que hay, le suma 10 y lo vuelve a guardar'],['avanza lado','Usa el valor que haya en ese momento']])}
${warn('En programación, el signo = no significa «es igual»: significa <b>«guarda»</b>. Por eso lado = lado + 10 tiene sentido. Para preguntar si dos cosas son iguales, muchos lenguajes usan ==.')}
<h4>Dos usos que verás siempre</h4>
<ul><li><b>Contador</b>: suma 1 cada vez. <i>visitas = visitas + 1</i></li><li><b>Acumulador</b>: suma una cantidad cada vez. <i>total = total + moneda</i></li></ul>
<h4>Una repetición dentro de otra</h4>
${kf(FIG.rosEj(),'El rosetón: repite 6 veces (dibuja un cuadrado y gira 60°).')}
<p>La repetición de dentro se completa <b>entera</b> en cada vuelta de la de fuera. En el rosetón, 6 cuadrados de 4 lados son <b>24 trazos</b>, con solo cinco bloques.</p>
<p><b>Ejemplo.</b> El caracol dibuja ocho trazos: 10, 20, 30… hasta 80 cm. En total, <b>360 cm</b>.</p>
<h4>Lo mismo en Python</h4>
${cod(`lado = 10
for i in range(8):
    forward(lado)
    right(90)
    lado = lado + 10`)}
<p>La <b>sangría</b> (los espacios del principio) dice qué órdenes están dentro del bucle.</p>`,go:{tab:'dibujar',l:'Dibujar el rosetón y el caracol en la Simulación 2',quiz:'dibujar'}},
{id:'apps',g:2,t:'Aplicaciones y eventos',html:()=>`${sb(2,1,'aplicaciones para ordenador y móvil')}
<p>Una aplicación tiene dos partes: lo que <b>se ve</b> (la interfaz) y lo que <b>hace</b> (el programa). No va de principio a fin: se queda esperando <b>eventos</b>.</p>
${eq('cuando ocurra <i>esto</i> → haz <i>aquello</i>')}
${tbl(['Evento','Ejemplo'],[['Al tocar','Encender la luz'],['Al mover un deslizador','Cambiar el brillo'],['Al agitar el móvil','Apagar todo'],['Al pasar un tiempo','Pedir la temperatura cada 10 segundos'],['Al recibir un mensaje','Enseñar un aviso']])}
${kf(FIG.movil(60),'Una pantalla sencilla: un dato que se ve y una variable, brillo, que lo guarda.')}
<h4>Pensar en los límites</h4>
<p>Con <i>brillo = brillo + 10</i>, el botón + funciona… hasta que alguien lo toca siete veces y el brillo vale 120. Falta una condición: <i>si brillo &gt; 100, brillo = 100</i>.</p>
<h4>Una buena app</h4>
<ul><li>Se entiende sin explicaciones: letras grandes y pocos botones.</li><li>Contesta siempre: si tocas, algo cambia.</li><li>La puede usar todo el mundo: buen contraste, y nunca solo el color para dar información.</li><li>Pide solo los <b>permisos</b> que necesita. Una linterna no necesita tus contactos.</li></ul>
${tip('Dibuja primero la pantalla en papel y dásela a alguien. Si duda dónde tocar, cambia el dibujo: es mucho más barato que cambiar el programa.')}`,go:{tab:'appia',l:'Programar el mando en la Simulación 3',quiz:'appia'}},
{id:'ia',g:2,t:'Inteligencia artificial: aprender de ejemplos',html:()=>`${sb(2,3,'introducción a la inteligencia artificial')}
<p>Escribir la regla «si luz &lt; 300» es fácil. ¿Y la regla para reconocer un aro dibujado a mano? Hay miles de aros distintos. Para eso se usa otra idea: en lugar de dar <b>reglas</b>, se dan <b>ejemplos</b>. Es el <b>aprendizaje automático</b>, una parte de la inteligencia artificial.</p>
${tbl(['','Programa con reglas','Aprendizaje automático'],[['Qué le das','Instrucciones','Ejemplos con su respuesta'],['Va bien para','Problemas que sabes explicar','Imágenes, voz, textos'],['Si falla','Buscas la línea equivocada','Revisas los ejemplos']])}
<h4>Tres fases</h4>
<ol><li><b>Entrenar</b>: la máquina estudia los ejemplos.</li><li><b>Probar</b>: se examina con ejemplos <b>que no ha visto</b>.</li><li><b>Usar</b>, y seguir vigilando.</li></ol>
${kf(FIG.iaEj(),'Con nueve ejemplos muy parecidos: 5 aciertos de 12.')}
${kf(FIG.iaEj2(),'Con nueve ejemplos variados: 10 aciertos de 12.')}
<p>Los dos entrenamientos tienen los <b>mismos ejemplos en número</b>. La diferencia es la <b>variedad</b>.</p>
${warn('Si a una máquina solo se le enseñan ejemplos de un grupo de personas, funcionará peor con las demás. Eso se llama <b>sesgo</b>. No lo decide la máquina: viene de los datos que alguien eligió.')}
${tip('La nota de una IA solo vale si el examen usa ejemplos nuevos. Examinarla con los mismos con los que aprendió es como repetir el examen con las respuestas delante.')}`,go:{tab:'appia',l:'Enseñar a la máquina en la Simulación 3',quiz:'appia'}},
{id:'iauso',g:2,t:'Usar la inteligencia artificial con cabeza',html:()=>`${sb(2,3,'introducción a la inteligencia artificial')}
<p>Los asistentes que <b>generan</b> textos, imágenes o programas también han aprendido de muchísimos ejemplos. Un asistente de texto compone la respuesta palabra a palabra, según lo que resulta más probable. Suele sonar bien, aunque sea falso.</p>
${tbl(['Antes de fiarte','Por qué'],[['Comprueba los datos en otra fuente','Puede inventarse fechas, citas o enlaces'],['Prueba el código línea a línea','Puede parecer correcto y fallar en el borde'],['No escribas datos personales','No sabes dónde acaban ni quién los verá'],['Di que la has usado','Es honesto, y tu profesor o profesora puede ayudarte mejor']])}
<h4>¿Me ayuda a aprender?</h4>
<ul><li><b>Sí</b>: «explícame por qué falla esta línea», «ponme otro ejemplo».</li><li><b>No</b>: copiar la solución entera. El trabajo queda hecho, pero no sabrás repetirlo.</li></ul>
<h4>Piensa también en…</h4>
<ul><li>La <b>edad mínima</b> y las condiciones de cada servicio, y las normas de tu centro.</li><li>La <b>energía</b>: cada respuesta se calcula en ordenadores que consumen electricidad.</li><li>Las <b>decisiones importantes</b> (salud, notas, contratar a alguien): tiene que haber siempre una persona responsable.</li></ul>
${warn('No uses una IA para crear imágenes o voces falsas de otras personas. Hace daño de verdad y puede ser delito. Si te ocurre a ti, cuéntaselo a una persona adulta de confianza; el <b>017</b> es el teléfono gratuito de ayuda en ciberseguridad.')}`,go:{tab:'appia',l:'Volver a la Simulación 3',quiz:'teoria'}},
{id:'controlT',g:3,t:'Sistemas de control',html:()=>`${sb(3,1,'sistemas de control programado')}
<p>Un <b>sistema de control</b> hace que una máquina actúe sola. Siempre repite el mismo ciclo:</p>
${kf(FIG.lazo(),'Notar, decidir y actuar, una y otra vez.')}
${tbl(['','Lazo abierto','Lazo cerrado'],[['¿Mide el resultado?','No','Sí'],['Ejemplo','Tostadora: funciona un tiempo fijo','Termostato: mide la temperatura y corrige'],['Si algo cambia','No se entera','Se adapta']])}
<h4>Elegir el umbral</h4>
<p>El sensor da un número, y el <b>umbral</b> es el valor que separa encender de apagar. Si es muy bajo, la luz tarda en encenderse. Si es muy alto, gasta de día.</p>
${kf(FIG.diaEj(),'Un solo umbral: al amanecer y al anochecer la luz parpadea.')}
<h4>El margen ${N3}</h4>
<p>La lectura nunca es del todo estable. Si ronda el umbral, la luz se enciende y se apaga sin parar. La solución son <b>dos umbrales</b>: uno para encender y otro, algo mayor, para apagar. Entre los dos, se queda como estaba. Este margen se llama <b>histéresis</b>.</p>
${kf(FIG.diaEj2(),'Con un margen de 80, solo cambia dos veces en todo el día.')}
${tip('El frigorífico, el termostato y la plancha de casa funcionan así: con margen.')}`,go:{tab:'control',l:'Ajustar la luz del porche en la Simulación 4',quiz:'control'}},
{id:'placa',g:3,t:'Programar una placa',html:()=>`${sb(3,3,'programación sencilla de dispositivos')}
<p>Una <b>placa</b> como Arduino o micro:bit es un ordenador pequeño con <b>patillas</b> (pines) para conectar sensores y actuadores. Su programa tiene dos partes:</p>
${tbl(['Parte','Cuándo se ejecuta','Para qué'],[['setup( )','Una vez, al arrancar','Preparar los pines'],['loop( )','Sin parar, una y otra vez','Leer, decidir y actuar']])}
${cod(`void setup() {
  pinMode(9, OUTPUT);
}

void loop() {
  int lectura = analogRead(A0);
  if (lectura < 300) {
    digitalWrite(9, HIGH);
  } else {
    digitalWrite(9, LOW);
  }
}`)}
${kf(FIG.placaF({l:1,b:0,a:250,est:'lectura = 250, menor que 300: pin 9 encendido'}),'La placa virtual de la Simulación 4.')}
${tbl(['Instrucción','Qué hace','Valores'],[['digitalRead(pin)','Lee una entrada de sí o no','HIGH o LOW'],['analogRead(pin)','Lee un sensor con muchos valores','De 0 a 1023'],['digitalWrite(pin, …)','Enciende o apaga','HIGH o LOW'],['analogWrite(pin, …)','Regula el brillo o la velocidad','De 0 a 255'],['delay(…)','Espera','Milisegundos: 1000 son 1 s']])}
<h4>Errores típicos al escribir</h4>
<ul><li>Falta el <b>punto y coma</b> al final de una orden.</li><li>Las <b>mayúsculas</b> importan: digitalWrite no es digitalwrite.</li><li>Usar un nombre que no existe. Hay que crearlo antes: int espera = 500;</li><li>Llaves { } sin cerrar.</li></ul>
${warn('En un montaje real, conecta los cables con la placa <b>desenchufada</b>. Un LED necesita su resistencia, y un motor no se conecta nunca directamente a un pin: pide más corriente de la que la placa puede dar.')}
<p>¿Quieres cablearlo? En el banco virtual (necesita internet): ${lk('arduino-parpadeo','una luz que parpadea')}.</p>`,go:{tab:'control',l:'Arreglar programas en la Simulación 4',quiz:'control'}},
{id:'iot',g:3,t:'Internet de las cosas',html:()=>`${sb(3,3,'internet de las cosas')}
<p>La <b>internet de las cosas</b> (IoT) son objetos con sensores o actuadores que envían y reciben datos por la red: enchufes, termostatos, pulseras, sensores de riego…</p>
${kf(FIG.redEj(),'Desde el sofá, el mensaje no sale de casa. Desde el instituto, pasa por internet y por la nube.')}
<p>La <b>nube</b> no es ninguna nube: son ordenadores de una empresa, encendidos en otro lugar.</p>
<h4>¿Dónde se decide?</h4>
${tbl(['Decide…','Ventaja','Inconveniente'],[['La propia placa','Rápido, y funciona sin red','No sabe nada de fuera'],['Un aparato de casa','Funciona sin internet','Hay que instalarlo y cuidarlo'],['La nube','Se maneja desde cualquier sitio y usa datos de fuera','Si falla internet o el servicio, deja de funcionar']])}
${tip('Lo que afecte a la <b>seguridad</b> (humo, gas, una puerta de emergencia) no debe depender de internet.')}
<h4>Seguridad y privacidad</h4>
<ul><li>Cambia la <b>contraseña</b> que viene de fábrica e instala las actualizaciones.</li><li>Piensa qué cuenta cada aparato: un enchufe que se enciende a las 7 y se apaga a las 8 dice a qué hora sales de casa.</li><li>Tapa o desconecta cámaras y micrófonos que no uses.</li></ul>
<p><b>Ejemplo.</b> Un sensor que envía un dato cada 10 minutos manda 6 a la hora y <b>144 al día</b>.</p>`,go:{tab:'control',l:'Predecir averías en la Simulación 4',quiz:'control'}},
{id:'robotT',g:3,t:'¿Qué es un robot? El sigue-líneas',html:()=>`${sb(4,1,'fundamentos de robótica')}
<p>Un <b>robot</b> es una máquina programable que <b>nota</b> lo que hay a su alrededor, <b>decide</b> y <b>actúa</b> moviéndose. Una batidora no es un robot: ni nota ni decide. Una aspiradora que esquiva muebles, sí.</p>
${kf(FIG.partes(),'Las partes de un robot. La batería alimenta a la placa y a los motores.')}
<h4>Un clásico: seguir una línea</h4>
<p>Debajo del robot hay dos sensores que distinguen el blanco (refleja mucha luz) del negro (refleja poca). La línea pasa <b>entre los dos</b>.</p>
${kf(FIG.sensoresR(),'Gira siempre hacia el lado del sensor que ve negro.')}
${tbl(['Izquierdo','Derecho','Qué significa','Qué hace'],[['blanco','blanco','La línea está en medio','Seguir recto'],['negro','blanco','La línea se va a la izquierda','Girar a la izquierda'],['blanco','negro','La línea se va a la derecha','Girar a la derecha'],['negro','negro','Hay un cruce o el final','Lo que decidas: seguir o parar']])}
${kf(FIG.pisEj(),'El rastro naranja enseña los pequeños giros con los que corrige.')}
${tip('Es un lazo cerrado: el robot se equivoca un poquito todo el tiempo, lo nota y corrige.')}`,go:{tab:'robot',l:'Programar el robot en la Simulación 5',quiz:'robot'}},
{id:'mover',g:3,t:'Montar y mover un robot',html:()=>`${sb(4,3,'montaje y control de robots')}
<h4>Orden de montaje</h4>
<ol><li><b>Estructura</b>: chasis, ruedas y rueda loca. Que ruede recto al empujarlo.</li><li><b>Motores</b>, con su controlador, y prueba solo de los motores.</li><li><b>Sensores</b>, y prueba solo de los sensores: escribe sus lecturas en la pantalla.</li><li>Todo junto, a baja velocidad.</li></ol>
${warn('Primera prueba siempre <b>con las ruedas en el aire</b>. Aparta el pelo, los cordones y los dedos de los engranajes, y ten el interruptor a mano. No uses baterías golpeadas o hinchadas.')}
<h4>¿A qué velocidad va?</h4>
${eq('una vuelta = π · diámetro &nbsp;·&nbsp; velocidad = una vuelta · vueltas por segundo')}
<p><b>Ejemplo.</b> Rueda de 6,5 cm a 60 vueltas por minuto, que es 1 por segundo: una vuelta son 3,1416 · 6,5 = <b>20,42 cm</b>, así que va a <b>20,42 cm/s</b>.</p>
<h4>Dos ruedas, cuatro movimientos</h4>
${tbl(['Rueda izquierda','Rueda derecha','El robot…'],[['Adelante','Adelante, igual de rápido','Va recto'],['Parada','Adelante','Gira a la izquierda'],['Adelante','Parada','Gira a la derecha'],['Adelante','Atrás','Gira sobre sí mismo, a la derecha']])}
<h4>¿Por qué no correr más?</h4>
<p>El robot lee los sensores unas cuantas veces por segundo. Entre dos lecturas va <b>a ciegas</b>. A 15 cm/s y con diez lecturas por segundo, avanza 1,5 cm sin mirar. A 60 cm/s, <b>6 cm</b>: más que el ancho de la línea.</p>
${eq('distancia a ciegas = velocidad / lecturas por segundo')}`,go:{tab:'robot',l:'Subir la velocidad en la Simulación 5',quiz:'robot'}},
{id:'error',g:3,t:'El error y la depuración',html:()=>`${sb(5,1,'autoconfianza, error y depuración')}
<p>Encontrar y corregir errores se llama <b>depurar</b>. Es una parte normal del trabajo: quien programa pasa mucho tiempo haciéndolo.</p>
${tbl(['Clase de error','Cómo se nota','Ejemplo'],[['De escritura','El programa ni arranca y señala una línea','Falta un punto y coma'],['De ejecución','Arranca y se para, o no termina nunca','Un bucle sin fin'],['De lógica','Funciona, pero hace otra cosa','Poner &gt; donde iba ≥']])}
<h4>El método</h4>
<ol><li><b>Repite</b> el fallo: ¿con qué datos ocurre?</li><li><b>Compara</b> lo que debe pasar con lo que pasa.</li><li><b>Sospecha</b>: ¿qué línea podría causarlo?</li><li>Cambia <b>una sola cosa</b>.</li><li>Prueba otra vez <b>todos</b> los casos, no solo el que fallaba.</li></ol>
<h4>Trucos que funcionan</h4>
<ul><li>Explica el programa en voz alta, línea a línea, a alguien o a un muñeco. Muchas veces te oyes decir el error.</li><li>Haz que el programa <b>enseñe</b> el valor de las variables.</li><li>Prueba el <b>borde</b>, el <b>cero</b>, los <b>negativos</b> y la lista con otro número de datos.</li><li>Si has cambiado cinco cosas y no sabes cuál funcionó, vuelve atrás.</li></ul>
${tip('Cambia «no me sale» por «<b>todavía</b> no me sale». Y apunta el error y su solución: la próxima vez lo reconocerás en segundos.')}
<p>Si te bloqueas, descansa cinco minutos o pide ayuda contando <b>qué has probado ya</b>. Pedir ayuda así también es programar bien.</p>`,go:{tab:'robot',l:'Cazar errores en la Simulación 5',quiz:'robot'}},
{id:'resueltos',g:4,t:'Cuestiones resueltas',html:()=>`
${det('1 · ¿Cuánto gira la tortuga en cada esquina de un octógono regular? (1.º)',`<div class="eqb">360/8 = <b>45°</b></div>`)}
${det('2 · Un programa repite 5 veces «avanza 10, salta 10». ¿Cuántas órdenes ejecuta y qué longitud dibuja? (1.º)',`<div class="eqb">5 · 2 = <b>10 órdenes</b> · 5 · 10 = <b>50 cm</b> dibujados</div>`)}
${det('3 · Un diagrama tiene tres preguntas de sí o no. ¿Cuántos casos hay que probar? (1.º)',`<div class="eqb">2 · 2 · 2 = <b>8 casos</b></div>`)}
${det('4 · El brillo vale 80 y se toca + cuatro veces. ¿Cuánto vale sin comprobar el límite? ¿Y comprobándolo? (1.º)',`<div class="eqb">80 + 40 = <b>120</b> · con límite, <b>100</b></div>`)}
${det('5 · La condición es «si edad > 12». ¿Entra alguien de 12 años? (1.º)',`<p><b>No</b>: 12 no es mayor que 12. Para incluirlo se escribe <b>edad ≥ 12</b>.</p>`)}
${det('6 · Una IA acierta 45 de 60 ejemplos nuevos. ¿Qué porcentaje es? ¿Cuántos fallos se esperan en 200 usos? (3.º)',`<div class="eqb">45/60 = <b>75 %</b> · 25 % de 200 = <b>50 fallos</b></div>`)}
${det('7 · Un sensor da 512 en una entrada de 0 a 1023, con 5 V. ¿Qué tensión llega? (3.º)',`<div class="eqb">512 · 5/1023 = <b>2,5 V</b></div>`)}
${det('8 · Un robot va a 30 cm/s y lee sus sensores 10 veces por segundo. ¿Cuánto avanza a ciegas? (3.º)',`<div class="eqb">30/10 = <b>3 cm</b></div><p>Más que el ancho de una línea de 2 cm: en las curvas cerradas puede perderla.</p>`)}`},
{id:'banco',g:4,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:4,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Algoritmo','pasos ordenados, claros y que terminan'],
['Diagrama','óvalo, inicio y fin; paralelogramo, entrada o salida; rectángulo, orden; rombo, pregunta'],
['Estructuras','secuencia, condición y repetición'],
['Casos','con n preguntas de sí o no, 2 · 2 · … (n veces)'],
['Polígono','giro = 360°/lados'],
['Variable','caja con nombre; = significa «guarda»'],
['Contador y acumulador','n = n + 1; total = total + dato'],
['Vueltas de un bucle','(hasta − desde)/paso, sin decimales, más 1'],
['App','cuando ocurra un evento, haz una acción'],
['Aprendizaje automático','ejemplos variados para entrenar y otros nuevos para probar'],
['Control','sensor → programa → actuador, sin parar'],
['Histéresis','un umbral para encender y otro para apagar'],
['Lectura analógica','voltios = lectura · 5/1023'],
['analogWrite','valor = porcentaje · 255/100'],
['Sigue-líneas','girar hacia el sensor que ve negro'],
['Rueda','una vuelta = π · diámetro'],
['Depurar','repetir el fallo, comparar, cambiar una cosa y probar todo']])}`}
];
return {GRP,SABERES,SEC};
};
