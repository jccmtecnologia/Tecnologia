/* ===== Recorrido teórico · Bloque A.1 · Electricidad y electrónica básica ===== */
LAB.theory=function(h){
const {eq,tip,warn,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const N1='<span class="niv n1">Base · 1.º</span>',N3='<span class="niv n3">Ampliación · 3.º</span>';
const sb=(n,t)=>`<p class="muted"><b>Saber A.06</b> · ${t} ${n===1?N1:N3}</p>`;
const lk=(m,t)=>`<a href="https://jccmtecnologia.github.io/Tecnologia/poc/tin1-electronics/?montaje=${m}" target="_blank" rel="noopener noreferrer">${t}</a>`;
const GRP=['Punto de partida','El circuito','Calcular','Controlar y automatizar','Práctica y consulta'];
const SABERES=[
 ['A.06 · Corriente y circuito eléctrico (1.º)','corriente','circuito','circuito','p'],
 ['A.06 · Esquemas y símbolos (1.º)','simbolos','circuito','circuito','p'],
 ['A.06 · Conductores y aislantes (1.º)','materiales','circuito','circuito','p'],
 ['A.06 · Ley de Ohm (1.º)','leyohm','ohm','ohm','p'],
 ['A.06 · Medir con el polímetro (1.º)','polimetro','calculos','calculos','t'],
 ['A.06 · Serie y paralelo (1.º)','seriepar','montajes','montajes','p'],
 ['A.06 · Circuitos mixtos (3.º)','mixtos','montajes','montajes','p'],
 ['A.06 · Potencia, energía y coste (3.º)','potencia','ohm','ohm','p'],
 ['A.06 · Interruptores y pulsadores (1.º)','mando','control','control','p'],
 ['A.06 · Conmutadores e inversor (3.º)','conmutar','control','control','p'],
 ['A.06 · LED y resistencias (3.º)','led','electronica','electronica','p'],
 ['A.06 · Sensores y transistor (3.º)','transistor','electronica','electronica','p'],
 ['A.06 · Montaje, averías y seguridad (1.º)','montaje','circuito','teoria','t']];
const SEC=[
{id:'inicio',g:0,t:'Ficha del laboratorio y ruta de estudio',html:()=>`
<p>Este laboratorio trabaja una parte del <b>bloque A, Proceso de resolución de problemas</b>, de Tecnología y Digitalización, materia de <b>1.º y 3.º de ESO</b> en Castilla-La Mancha (Decreto 82/2022, modificado por el Decreto 31/2024).</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Saber <b>A.06</b>: electricidad y electrónica básica, con montaje de esquemas y circuitos, interpretación, cálculo, diseño y aplicación en proyectos.</li>
<li>Criterios que más se trabajan: <b>3.1</b> (fabricar aplicando los fundamentos de electricidad y electrónica, con seguridad) y <b>3.2</b> (seleccionar componentes y analizar cómo funcionan).</li>
<li>El currículo es el mismo para los dos cursos. El reparto entre ${N1} y ${N3} es una propuesta de este laboratorio.</li></ul></div>
<h4>Ruta de 1.º</h4>
<ol><li>Encender una lámpara y conocer los símbolos (simulación 1).</li><li>Ley de Ohm (simulación 2A).</li><li>Serie y paralelo (simulación 3).</li><li>Interruptores y pulsadores (simulación 4).</li></ol>
<h4>Ruta de 3.º</h4>
<ol><li>Repasar lo anterior con la prueba general.</li><li>Potencia, energía y coste (simulación 2B).</li><li>Circuitos mixtos (simulación 3).</li><li>Conmutadores e inversor (simulación 4).</li><li>LED y luz nocturna (simulación 5).</li></ol>
<h4>Mapa del laboratorio</h4><!--MAPA-->`,go:{tab:'circuito',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'corriente',g:1,t:'¿Qué es la corriente? El circuito',html:()=>`${sb(1,'electricidad: corriente y circuito')}
<p>Todo está hecho de átomos, y en los átomos hay <b>electrones</b>. En los metales, algunos electrones pueden moverse. Si todos se mueven en el mismo sentido, hay <b>corriente eléctrica</b>.</p>
${kf(FIG.agua(),'La corriente necesita un camino de ida y otro de vuelta.')}
<p>Un <b>circuito eléctrico</b> es un camino <b>cerrado</b> por el que circula la corriente. Tiene cuatro clases de piezas:</p>
${tbl(['Pieza','Qué hace','Ejemplos'],[['Generador','Empuja los electrones','Pila, batería, dinamo'],['Conductor','Los lleva','Cable de cobre'],['Elemento de control','Abre o cierra el paso','Interruptor, pulsador'],['Receptor','Convierte la energía en algo útil','Lámpara (luz), motor (giro), zumbador (sonido)']])}
<p>Los electrones salen del polo negativo, pero por acuerdo se dibuja la corriente <b>del positivo al negativo</b>. Es el <b>sentido convencional</b>, y es el que usamos aquí.</p>
${tip('La corriente no se gasta por el camino: la misma que sale de la pila vuelve a ella. Lo que se gasta es la <b>energía</b>.')}
${warn('Un <b>cortocircuito</b> es un camino sin ningún receptor. Pasa muchísima corriente y la pila y los cables se calientan. No unas nunca los dos polos de una pila con un cable.')}`,go:{tab:'circuito',l:'Encender la lámpara en la Simulación 1',quiz:'circuito'}},
{id:'simbolos',g:1,t:'Esquemas y símbolos',html:()=>`${sb(1,'interpretación de esquemas')}
<p>Un <b>esquema</b> es el plano de un circuito. Usa símbolos y líneas rectas. No importa el tamaño real ni la forma de los cables: importa <b>qué está unido con qué</b>.</p>
${kf(FIG.simbolos(),'Nueve símbolos bastan para casi todos los circuitos de clase.')}
<ul><li>En la <b>pila</b>, la línea larga es el polo positivo.</li><li>El <b>interruptor</b> se queda como lo dejas; el <b>pulsador</b> vuelve solo.</li><li>Un punto gordo indica que dos cables están unidos. Si se cruzan sin punto, no se tocan.</li></ul>
${kf(FIG.circEj(),'El mismo circuito de la Simulación 1: dos pilas, interruptor, cable y lámpara.')}
${tip('Para comprobar un esquema, pon el dedo en el polo positivo y recorre el circuito. Si llegas al negativo pasando por un receptor, funciona.')}`,go:{tab:'circuito',l:'Leer símbolos en la Simulación 1',quiz:'circuito'}},
{id:'materiales',g:1,t:'Conductores y aislantes',html:()=>`${sb(1,'materiales de un circuito')}
${tbl(['','Conductores','Aislantes'],[['Qué hacen','Dejan pasar la corriente con facilidad','Casi no la dejan pasar'],['Ejemplos','Cobre, aluminio, hierro, grafito','Plástico, vidrio, goma, madera seca'],['Para qué','Cables y contactos','Fundas, mangos y enchufes']])}
<p>Un cable reúne los dos: <b>cobre</b> por dentro para conducir y <b>plástico</b> por fuera para protegerte.</p>
<p>La <b>resistencia</b> mide cuánto se opone un cuerpo al paso de la corriente. En un hilo depende de tres cosas:</p>
<ul><li>del <b>material</b>: el cobre se opone menos que el hierro;</li><li>de la <b>longitud</b>: más largo, más resistencia;</li><li>del <b>grosor</b>: más grueso, menos resistencia.</li></ul>
${warn('El agua del grifo y tu cuerpo conducen lo suficiente como para que los 230 V sean muy peligrosos. Por eso nunca se tocan aparatos con las manos mojadas.')}`,go:{tab:'circuito',l:'Probar materiales en la Simulación 1',quiz:'circuito'}},
{id:'leyohm',g:2,t:'Magnitudes y ley de Ohm',html:()=>`${sb(1,'cálculo de circuitos')}
${tbl(['Magnitud','Qué es','Unidad'],[['Tensión o voltaje (V)','La fuerza con que empuja la pila','voltio (V)'],['Intensidad (I)','La cantidad de corriente que pasa cada segundo','amperio (A)'],['Resistencia (R)','Lo que se opone al paso','ohmio (Ω)']])}
<p>Imagina una tubería: la tensión es la presión del agua; la intensidad, el caudal; la resistencia, lo estrecha que es la tubería.</p>
${eq('I = V/R &nbsp;·&nbsp; V = R · I &nbsp;·&nbsp; R = V/I')}
<ul><li>Con el doble de tensión pasa el <b>doble</b> de corriente.</li><li>Con el doble de resistencia pasa la <b>mitad</b>.</li></ul>
${kf(FIG.ohmEj(),'Cada resistencia da una recta: cuanto menor es, más empinada.')}
<p>En los circuitos de clase la intensidad suele ser pequeña y se mide en <b>miliamperios</b>: 1 A = 1000 mA.</p>
<p><b>Ejemplo.</b> Una lámpara de 30 Ω con una pila de 6 V: I = 6/30 = 0,2 A = <b>200 mA</b>.</p>
${tip('Truco del triángulo: escribe V arriba, y R e I abajo. Tapa lo que buscas. Si tapas I, queda V sobre R; si tapas V, queda R junto a I: se multiplican.')}`,go:{tab:'ohm',l:'Usar la ley de Ohm en la Simulación 2',quiz:'ohm'}},
{id:'polimetro',g:2,t:'Medir con el polímetro',html:()=>`${sb(1,'medida en circuitos físicos o simulados')}
<p>El <b>polímetro</b> mide varias magnitudes. Una rueda elige cuál.</p>
${kf(FIG.polim(),'El amperímetro se mete en el camino; el voltímetro se pone al lado.')}
${tbl(['Quiero medir','Cómo se conecta','El circuito está'],[['Tensión','En paralelo con la pieza','Encendido'],['Intensidad','En serie: se corta el cable y se intercala','Encendido'],['Resistencia','A los dos extremos de la pieza suelta','<b>Sin pila</b>']])}
<ol><li>Cable negro en COM y rojo en la otra entrada.</li><li>Empieza por la escala <b>más alta</b> y baja hasta tener buena lectura.</li><li>Si sale un signo menos, tienes las puntas cambiadas. No pasa nada.</li></ol>
${warn('No conectes nunca el polímetro en la posición de amperios directamente a una pila: es casi un cortocircuito. Y no lo uses en los enchufes.')}`,go:{tab:'calculos',l:'Practicar en la Calculadora',quiz:'calculos'}},
{id:'seriepar',g:2,t:'Circuitos en serie y en paralelo',html:()=>`${sb(1,'tipos de circuitos')}
${kf(FIG.serEj(),'En serie: una detrás de otra. La pila se reparte entre todas.')}
${kf(FIG.parEj(),'En paralelo: cada lámpara recibe la tensión completa de la pila.')}
${tbl(['','En serie','En paralelo'],[['Caminos','Uno solo','Uno por receptor'],['Intensidad','La misma en todos','Se reparte y se suma'],['Tensión','Se reparte','La misma en todos'],['Si se funde una','Se apagan todas','Las demás siguen'],['Resistencia total','R<sub>1</sub> + R<sub>2</sub> + R<sub>3</sub>','Menor que la más pequeña']])}
${eq('serie: R = R₁ + R₂ + R₃ &nbsp;·&nbsp; paralelo: 1/R = 1/R₁ + 1/R₂ + 1/R₃')}
<p>En tu casa todo está <b>en paralelo</b>: así cada aparato recibe 230 V y puedes apagar uno sin apagar los demás.</p>
${tip('También se pueden conectar así las pilas. En serie se suman sus tensiones. En paralelo la tensión es la misma, pero duran más; tienen que ser iguales y estar igual de cargadas.')}`,go:{tab:'montajes',l:'Fundir lámparas en la Simulación 3',quiz:'montajes'}},
{id:'mixtos',g:2,t:'Circuitos mixtos',html:()=>`${sb(3,'cálculo de circuitos mixtos')}
<p>Un circuito <b>mixto</b> tiene partes en serie y partes en paralelo. Se resuelve <b>simplificando por trozos</b>.</p>
${kf(FIG.mixEj(),'L1 en serie con el grupo de L2 y L3, que están en paralelo.')}
<p><b>Ejemplo.</b> R<sub>1</sub> = 20 Ω en serie con R<sub>2</sub> = 30 Ω y R<sub>3</sub> = 60 Ω en paralelo. Pila de 8 V.</p>
<ol><li>El paralelo: 30 · 60/(30 + 60) = <b>20 Ω</b>.</li><li>Todo en serie: 20 + 20 = <b>40 Ω</b>.</li><li>Intensidad total: 8/40 = <b>0,2 A</b>. Es la que pasa por R<sub>1</sub>.</li><li>Tensión en R<sub>1</sub>: 20 · 0,2 = <b>4 V</b>. Al paralelo le quedan 8 − 4 = <b>4 V</b>.</li><li>Ramas: 4/30 = <b>133,3 mA</b> y 4/60 = <b>66,7 mA</b>. Suman 200 mA: está bien.</li></ol>
${tip('Comprueba siempre al final: las intensidades de las ramas suman la total, y las tensiones de cualquier camino suman la de la pila.')}`,go:{tab:'montajes',l:'Probar los mixtos en la Simulación 3',quiz:'montajes'}},
{id:'potencia',g:2,t:'Potencia, energía y coste',html:()=>`${sb(3,'consumo de los receptores')}
<p>La <b>potencia</b> dice lo deprisa que un aparato gasta energía. Se mide en vatios (W).</p>
${eq('P = V · I &nbsp;·&nbsp; E = P · t')}
<p>La <b>energía</b> depende también del tiempo. En la factura se usa el <b>kilovatio hora</b> (kWh): lo que gasta un aparato de 1000 W en una hora.</p>
${tbl(['Aparato','Potencia','Tiempo','Energía'],[['Secador','2000 W','6 min (0,1 h)','0,2 kWh'],['Televisor','100 W','2 h','0,2 kWh'],['Lámpara LED','9 W','22 h','0,2 kWh']])}
<p>Los tres gastan lo mismo. Un aparato potente usado poco puede costar menos que uno pequeño encendido siempre.</p>
${eq('coste = kWh · precio del kWh')}
${tip('El calor es lo más caro: todo lo que calienta (horno, calefactor, secador, plancha) tiene una potencia muy alta.')}
${warn('No enchufes varios aparatos de calor en la misma regleta. Un secador (2000 W) y un hervidor (2200 W) suman 4200 W, y muchas regletas solo aguantan 3500 W.')}`,go:{tab:'ohm',l:'Calcular tu consumo en la Simulación 2',quiz:'ohm'}},
{id:'mando',g:3,t:'Interruptores y pulsadores',html:()=>`${sb(1,'elementos de control')}
${tbl(['Elemento','Cómo actúa','Dónde lo ves'],[['Interruptor','Se queda abierto o cerrado','Lámpara de mesa'],['Pulsador (NA)','Cierra solo mientras lo aprietas','Timbre'],['Pulsador (NC)','Abre solo mientras lo aprietas','Luz de la nevera: la puerta cerrada lo aprieta'],['Fusible','Corta si pasa demasiada corriente','Coche, multímetro']])}
<p><b>NA</b> significa normalmente abierto y <b>NC</b>, normalmente cerrado.</p>
${kf(FIG.ctrl(1,[1,1]),'Dos contactos en serie: solo funciona si los dos están cerrados.')}
${kf(FIG.ctrl(2,[0,1]),'Dos contactos en paralelo: basta con uno.')}
<ul><li><b>En serie</b> equivale a decir «uno <b>y</b> otro». Se usa por seguridad.</li><li><b>En paralelo</b> equivale a decir «uno <b>o</b> otro». Se usa por comodidad.</li></ul>
${tip('El interruptor se pone siempre en el camino de la corriente, nunca en paralelo con la lámpara: al cerrarlo provocarías un cortocircuito.')}`,go:{tab:'control',l:'Predecir en la Simulación 4',quiz:'control'}},
{id:'conmutar',g:3,t:'Conmutadores e inversor de giro',html:()=>`${sb(3,'elementos de control')}
<p>Un <b>conmutador</b> tiene tres contactos: une el común con uno de los otros dos. Con dos conmutadores se enciende una luz desde dos sitios, como en una escalera o un dormitorio.</p>
${kf(FIG.escEj(),'La lámpara luce cuando los dos conmutadores apuntan al mismo cable.')}
<p>Al mover <b>cualquiera</b> de los dos, la luz cambia. Para tres o más sitios se añaden <b>cruzamientos</b> en medio, que cruzan los dos cables:</p>
${kf(FIG.cruEj(),'Con el cruzamiento activado (B = 1), los cables se cambian de sitio.')}
<h4>Cambiar el sentido de un motor</h4>
<p>Un motor de corriente continua gira al revés si se cambian sus polos. Un <b>conmutador doble</b> lo hace de una vez: es el corazón de una persiana, un ascensor o la puerta de un garaje.</p>
${kf(FIG.invEj(),'Con los cables cruzados, la corriente entra por el otro lado y el motor gira al revés.')}
${tip('En un ascensor de maqueta se añaden dos <b>finales de carrera</b>: pulsadores NC que cortan el motor al llegar arriba o abajo.')}`,go:{tab:'control',l:'Montar la luz de escalera en la Simulación 4',quiz:'control'}},
{id:'led',g:3,t:'Resistencias y LED',html:()=>`${sb(3,'electrónica básica: componentes')}
<p>Las <b>resistencias</b> limitan la corriente. Su valor se lee en sus colores:</p>
${kf(FIG.resEj(),'Naranja, naranja, marrón: 33 y un cero, 330 Ω. El dorado indica ±5 %.')}
<p>Negro 0, marrón 1, rojo 2, naranja 3, amarillo 4, verde 5, azul 6, violeta 7, gris 8 y blanco 9. Las dos primeras bandas son cifras; la tercera, el número de ceros.</p>
<p>Un <b>LED</b> es un diodo que da luz. Solo conduce del <b>ánodo</b> (pata larga, al +) al <b>cátodo</b> (pata corta, al −). Se queda con una tensión casi fija: unos 1,8 V el rojo y 3 V el azul o el blanco. Lo que sobra tiene que quedarse en una resistencia.</p>
${kf(FIG.ledEj(),'9 − 1,8 = 7,2 V para la resistencia. Con 820 Ω pasan unos 8,8 mA.')}
${eq('R = (V − V<sub>LED</sub>)/I')}
<p>No se venden todos los valores. En la serie <b>E12</b> hay 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68 y 82, y sus múltiplos por 10. Se elige el siguiente <b>por arriba</b>.</p>
${warn('Un LED conectado directamente a una pila de 9 V se quema al instante.')}`,go:{tab:'electronica',l:'Elegir la resistencia en la Simulación 5',quiz:'electronica'}},
{id:'transistor',g:3,t:'Sensores y transistor: la luz nocturna',html:()=>`${sb(3,'electrónica básica: aplicación en proyectos')}
<p>Una <b>LDR</b> es una resistencia que <b>baja cuando recibe luz</b>. Sola no enciende nada: hace falta algo que decida.</p>
<p>El <b>transistor NPN</b> tiene tres patas: base (B), colector (C) y emisor (E). Es un interruptor que se cierra con corriente: una muy pequeña en la <b>base</b> deja pasar otra mucho mayor del colector al emisor. Para empezar a conducir, la base necesita unos <b>0,7 V</b>.</p>
${kf(FIG.nocEj(),'De noche la LDR resiste mucho y la corriente se va a la base.')}
${tbl(['','De día','De noche'],[['Resistencia de la LDR','Baja','Alta'],['Tensión en la base','Menos de 0,7 V','0,7 V'],['Transistor','Abierto','Cerrado'],['LED','Apagado','Encendido']])}
<ul><li>Con una <b>R mayor</b> hace falta más oscuridad para encender.</li><li>Si cambias de sitio la LDR y la R, funciona al revés: se enciende con la luz.</li></ul>
${tip('Es tu primer <b>sistema automático</b>: un sensor (LDR), un elemento que decide (transistor) y un actuador (LED). En el laboratorio de programación lo decidirá un programa.')}`,go:{tab:'electronica',l:'Ajustar la luz nocturna en la Simulación 5',quiz:'electronica'}},
{id:'montaje',g:3,t:'Montaje, averías y seguridad',html:()=>`${sb(1,'montaje de circuitos físicos')}
<h4>Orden de trabajo</h4>
<ol><li>Dibuja el esquema y pruébalo en un simulador.</li><li>Prepara el material y monta <b>sin la pila</b>.</li><li>Repasa el camino con el dedo.</li><li>Conecta la pila <b>al final</b>. Si algo se calienta, desconéctala.</li></ol>
${kf(FIG.proto(),'En 3.º se usa la placa de prototipos: cada columna es un solo punto eléctrico.')}
<h4>Si no funciona</h4>
${tbl(['Síntoma','Qué mirar primero'],[['Nada se enciende','¿Pila gastada o al revés? ¿Interruptor abierto? ¿Un cable suelto?'],['Luce muy poco','¿Están en serie sin querer? ¿Pila gastada?'],['La pila se calienta','Cortocircuito: <b>desconecta ya</b>'],['El motor gira al revés','Cambia sus dos cables'],['El LED no luce','Gíralo']])}
<h4>Seguridad</h4>
<ul><li>En clase, solo pilas o fuentes de baja tensión.</li><li>Soldador: por el mango, en su soporte y con ventilación. Está a más de 300 °C.</li><li>Tira de la <b>clavija</b>, no del cable. No uses cables pelados.</li><li>Las pilas gastadas van a su <b>contenedor</b>: contaminan mucho.</li></ul>
${warn('Si alguien recibe una descarga, <b>no lo toques</b>: corta primero la corriente en el cuadro eléctrico y llama al <b>112</b>.')}
<p>En casa te protegen el <b>magnetotérmico</b>, que corta si hay sobrecarga o cortocircuito, y el <b>diferencial</b>, que corta si la corriente se escapa, por ejemplo, a través de una persona.</p>`,go:{tab:'circuito',l:'Volver a la Simulación 1',quiz:'teoria'}},
{id:'resueltos',g:4,t:'Cuestiones resueltas',html:()=>`
${det('1 · Una lámpara de 30 Ω se conecta a 6 V. ¿Qué intensidad pasa? (1.º)',`<div class="eqb">I = 6/30 = 0,2 A = <b>200 mA</b></div>`)}
${det('2 · Por una resistencia de 50 Ω pasan 90 mA. ¿Qué tensión tiene la pila? (1.º)',`<div class="eqb">V = 50 · 0,090 = <b>4,5 V</b></div><p>Primero se pasan los miliamperios a amperios.</p>`)}
${det('3 · Tres lámparas iguales de 30 Ω en serie con 6 V. ¿Qué intensidad pasa y qué tensión recibe cada una? (1.º)',`<div class="eqb">R = 90 Ω · I = 6/90 = <b>66,7 mA</b> · cada una, <b>2 V</b></div>`)}
${det('4 · Las mismas tres en paralelo. ¿Qué intensidad da la pila? (1.º)',`<div class="eqb">Cada una: 6/30 = 200 mA · total: <b>600 mA</b></div><p>Lucen más, pero la pila se gasta nueve veces más deprisa que en serie.</p>`)}
${det('5 · ¿Por qué no luce nada con dos pilas, una de ellas al revés? (1.º)',`<p>Porque sus tensiones se restan: 1,5 − 1,5 = <b>0 V</b>.</p>`)}
${det('6 · Un calefactor de 1500 W funciona 2 horas al día durante 30 días, a 0,20 €/kWh. ¿Cuánto cuesta? (3.º)',`<div class="eqb">E = 1500 · 60/1000 = <b>90 kWh</b> · 90 · 0,20 = <b>18 €</b></div>`)}
${det('7 · ¿Qué resistencia necesita un LED azul (3 V) con una pila de 9 V y 10 mA? (3.º)',`<div class="eqb">(9 − 3)/0,010 = <b>600 Ω</b> → se compra de <b>680 Ω</b> → pasan <b>8,8 mA</b></div>`)}
${det('8 · En una escalera, la luz está encendida con los dos conmutadores hacia arriba. ¿Qué pasa si se mueven los dos? (3.º)',`<p>Sigue <b>encendida</b>: vuelven a apuntar al mismo cable, ahora el de abajo.</p>`)}`},
{id:'banco',g:4,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:4,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Circuito','generador, conductor, elemento de control y receptor, en un camino cerrado'],
['Ley de Ohm','I = V/R; V = R · I; R = V/I'],
['Unidades','1 A = 1000 mA; 1 kΩ = 1000 Ω'],
['Serie','misma intensidad; las tensiones y las resistencias se suman'],
['Paralelo','misma tensión; las intensidades se suman; 1/R = 1/R₁ + 1/R₂ + …'],
['Dos en paralelo','R = R₁ · R₂/(R₁ + R₂)'],
['Medir','voltímetro en paralelo; amperímetro en serie'],
['Potencia','P = V · I'],
['Energía','E = P · t; en kWh, con vatios · horas/1000'],
['Control','en serie, «y»; en paralelo, «o»'],
['Conmutada','luce si los dos conmutadores apuntan al mismo cable'],
['LED','R = (V − V<sub>LED</sub>)/I, y el valor E12 superior'],
['Transistor','conduce con 0,7 V en la base'],
['Seguridad','solo pilas; en casa, 230 V: peligro de muerte. Emergencias: 112']])}
<p>¿Quieres montarlo tú? En el banco virtual (necesita internet) tienes, entre otros, ${lk('tin1-ohm','la ley de Ohm')}, ${lk('tin1-series','serie')}, ${lk('tin1-parallel','paralelo')} y ${lk('pror-led','el LED')}.</p>`}
];
return {GRP,SABERES,SEC};
};
