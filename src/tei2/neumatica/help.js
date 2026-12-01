/* ===== Ayuda didáctica · textos del laboratorio de neumática ===== */
LAB.help=(function(){
/* Glosario de variables: id del control → ficha (n nombre, s símbolo, u unidad, c color, t texto, out resultado) */
const V={
 pF1:{n:'Fuerza en el émbolo pequeño',s:'F₁',u:'N',c:'q',t:'Fuerza que aplicas sobre el émbolo de menor sección. Crea en el líquido una presión p = F₁/A₁.'},
 pD1:{n:'Diámetro del émbolo pequeño',s:'D₁',u:'mm',c:'p',t:'Cuanto más pequeño, mayor presión consigues con la misma fuerza. Su área es A₁ = π·D₁²/4.'},
 pD2:{n:'Diámetro del émbolo grande',s:'D₂',u:'mm',c:'p',t:'La presión es la misma en todo el líquido, así que la fuerza que sale es F₂ = p·A₂: crece con el cuadrado del diámetro.'},
 pX1:{n:'Recorrido del émbolo pequeño',s:'x₁',u:'cm',c:'t',t:'Volumen desplazado = x₁·A₁. Ese mismo volumen de líquido llega al émbolo grande, que sube x₂ = x₁·A₁/A₂.'},
 bV1:{n:'Aire aspirado',s:'V₁',u:'L',c:'t',t:'Volumen de aire en condiciones normales (a la presión atmosférica) que el compresor toma del ambiente.'},
 bP2:{n:'Presión de trabajo (relativa)',s:'p₂',u:'bar',c:'q',t:'La que marca el manómetro, por encima de la atmosférica. Para la ley de Boyle se usa la absoluta: p₂ + 1 bar.'},
 cD:{n:'Diámetro del émbolo',s:'D',u:'mm',c:'p',t:'Define el área sobre la que empuja el aire: A = π·D²/4. Doblar el diámetro multiplica la fuerza por 4.'},
 cd:{n:'Diámetro del vástago',s:'d',u:'mm',c:'p',t:'Solo influye en el doble efecto: al retroceder, el aire empuja sobre el área anular A − a = π·(D² − d²)/4, más pequeña.'},
 cL:{n:'Carrera',s:'L',u:'mm',c:'t',t:'Distancia que recorre el vástago. El volumen de aire que llena el cilindro en cada carrera es A·L.'},
 cP:{n:'Presión de trabajo',s:'p',u:'bar',c:'q',t:'Presión relativa del aire de la red (la del manómetro). Las instalaciones industriales trabajan normalmente entre 6 y 8 bar.'},
 cN:{n:'Ciclos por minuto',s:'n',u:'1/min',c:'e',t:'Número de avances y retrocesos completos cada minuto. El consumo de aire es proporcional a n.'},
 cR:{n:'Pérdidas por rozamiento',s:'Froz',u:'% de F',c:'w',t:'Fricción de las juntas del émbolo y del vástago. Se suele dar como un porcentaje de la fuerza teórica (5–15 %).'},
 cM:{n:'Fuerza del muelle',s:'Fm',u:'% de F',c:'w',t:'En el simple efecto, el aire tiene que vencer también al muelle que comprime al avanzar. Esa fuerza se resta de la de avance.'},
 vTipo:{n:'Vías y posiciones',s:'v/p',u:'',c:'n',t:'Primer número: vías (orificios útiles). Segundo: posiciones (casillas). Una 5/2 tiene 5 vías y 2 posiciones.'},
 vAct:{n:'Accionamiento',s:'—',u:'',c:'n',t:'Lo que cambia la válvula de posición: manual (pulsador, palanca, pedal), mecánico (rodillo), neumático (pilotaje) o eléctrico (electroimán).'},
 vRet:{n:'Retorno',s:'—',u:'',c:'n',t:'Lo que la devuelve. Con muelle es monoestable (vuelve sola al reposo). Con pilotaje o electroimán es biestable: recuerda la última señal.'},
 kTipo:{n:'Tipo de cilindro',s:'—',u:'',c:'n',t:'Simple efecto: el aire avanza y un muelle retrocede. Doble efecto: el aire hace las dos carreras.'},
 kP:{n:'Presión',s:'p',u:'bar',c:'q',t:'Presión relativa de trabajo. Se pasa a pascales: 1 bar = 10⁵ Pa.'},
 kD:{n:'Diámetro del émbolo',s:'D',u:'mm',c:'p',t:'Pásalo a metros para obtener la fuerza en newtons: A = π·D²/4.'},
 kd:{n:'Diámetro del vástago',s:'d',u:'mm',c:'p',t:'Solo para el retroceso del doble efecto (área anular).'},
 kR:{n:'Rozamiento',s:'Froz',u:'%',c:'w',t:'Porcentaje de la fuerza teórica que se pierde por rozamiento.'},
 kM:{n:'Muelle',s:'Fm',u:'%',c:'w',t:'Porcentaje de la fuerza teórica que absorbe el muelle (solo simple efecto).'},
 aTipo:{n:'Tipo de cilindro',s:'—',u:'',c:'n',t:'El doble efecto consume aire en el avance y en el retroceso; el simple efecto solo en el avance.'},
 aD:{n:'Diámetro del émbolo',s:'D',u:'mm',c:'p',t:'Para el consumo conviene trabajar en cm: el volumen sale en cm³.'},
 ad:{n:'Diámetro del vástago',s:'d',u:'mm',c:'p',t:'En el retroceso del doble efecto el vástago ocupa sitio: se llena el área anular.'},
 aL:{n:'Carrera',s:'L',u:'mm',c:'t',t:'Longitud que recorre el émbolo.'},
 aP:{n:'Presión',s:'p',u:'bar',c:'q',t:'Presión relativa. Para pasar a condiciones normales se multiplica por (p + 1)/1.'},
 aN:{n:'Ciclos por minuto',s:'n',u:'1/min',c:'e',t:'Multiplica el consumo por ciclo para obtener el caudal en L/min.'},
 iV:{n:'Consumo por ciclo',s:'V',u:'cm³',c:'t',t:'Aire gastado en cada ciclo, medido en condiciones normales (a presión atmosférica).'},
 iL:{n:'Carrera',s:'L',u:'cm',c:'t',t:'Con V en cm³ y L en cm, el área sale en cm².'},
 iP:{n:'Presión',s:'p',u:'bar',c:'q',t:'Presión relativa de trabajo.'},
 hF1:{n:'Fuerza aplicada',s:'F₁',u:'N',c:'q',t:'Fuerza sobre el émbolo pequeño.'},
 hD1:{n:'Diámetro pequeño',s:'D₁',u:'mm',c:'p',t:'Diámetro del émbolo donde se aplica la fuerza.'},
 hD2:{n:'Diámetro grande',s:'D₂',u:'mm',c:'p',t:'Diámetro del émbolo que levanta la carga.'},
 yV1:{n:'Volumen inicial',s:'V₁',u:'L',c:'t',t:'Volumen del gas antes de comprimirlo o expandirlo.'},
 yP1:{n:'Presión inicial',s:'p₁',u:'bar',c:'q',t:'Presión relativa inicial. Si es aire libre, vale 0 (1 bar absoluto).'},
 yP2:{n:'Presión final',s:'p₂',u:'bar',c:'q',t:'Presión relativa final.'},
 pres:{n:'Presión',s:'p',u:'Pa, bar',c:'q',t:'Fuerza por unidad de superficie: p = F/A. 1 bar = 10⁵ Pa = 10 N/cm².',out:1},
 Fef:{n:'Fuerza efectiva',s:'Fef',u:'N',c:'w',t:'La que realmente da el vástago: fuerza teórica menos rozamiento (y menos muelle en el simple efecto).',out:1},
 Q:{n:'Consumo de aire',s:'Q',u:'L/min',c:'e',t:'Aire en condiciones normales que gasta el cilindro por minuto. Sirve para elegir el compresor.',out:1}
 ,aV:{n:'Volumen del depósito',s:'V',u:'L',c:'t',t:'Capacidad geométrica del depósito. Lleno a una presión relativa p contiene V·(p + 1) litros de aire libre.'},
 aQc:{n:'Caudal del compresor',s:'Qc',u:'L/min',c:'e',t:'Aire libre (en condiciones normales) que aspira el compresor cada minuto. Tiene que ser mayor que el consumo de la instalación.'},
 aQu:{n:'Consumo de la instalación',s:'Qu',u:'L/min',c:'e',t:'Suma de los consumos de los cilindros y herramientas, en aire libre. Sale de V·n de cada cilindro.'},
 aPon:{n:'Presión de arranque',s:'p_on',u:'bar',c:'q',t:'Cuando la presión del depósito baja hasta aquí, el presostato arranca el compresor.'},
 aPoff:{n:'Presión de parada',s:'p_off',u:'bar',c:'q',t:'Cuando la presión sube hasta aquí, el presostato para el compresor. La diferencia con la de arranque es el diferencial.'},
 ciSel:{n:'Circuito',s:'—',u:'',c:'n',t:'Esquemas característicos: mando directo e indirecto, desde dos puntos (O), a dos manos (Y), regulación de velocidad, retroceso automático, ciclo continuo y parada intermedia.'},
 ciK:{n:'Apertura de la estranguladora',s:'—',u:'%',c:'e',t:'Cuanto más cerrada, menos caudal deja salir y más despacio va el cilindro. La antirretorno en paralelo deja pasar libre en el otro sentido.'},
 hyD:{n:'Diámetro del émbolo',s:'D',u:'mm',c:'p',t:'Área de avance A = π·D²/4. Con más área hace falta menos presión para la misma carga, pero el cilindro va más despacio.'},
 hyd:{n:'Diámetro del vástago',s:'d',u:'mm',c:'p',t:'En el retroceso el aceite llena el área anular A − a: con el mismo caudal, el cilindro retrocede más rápido.'},
 hyL:{n:'Carrera',s:'L',u:'mm',c:'t',t:'Recorrido del vástago. El tiempo de cada carrera es L/v.'},
 hyQ:{n:'Caudal de la bomba',s:'Q',u:'L/min',c:'e',t:'La bomba de desplazamiento positivo da un caudal casi constante: fija la velocidad del cilindro, v = Q/A.'},
 hyF:{n:'Carga',s:'F',u:'kN',c:'w',t:'Fuerza que se opone al avance. La presión del circuito sube solo hasta la que exige la carga: p = F/A.'},
 hyPt:{n:'Tarado de la limitadora',s:'p_t',u:'bar',c:'q',t:'Presión máxima del circuito. Si la carga exige más, la limitadora abre, el aceite vuelve al tanque y el cilindro se detiene.'},
 hyEta:{n:'Rendimiento motor-bomba',s:'η',u:'%',c:'n',t:'Relación entre la potencia hidráulica p·Q y la potencia que consume el motor.'},
 Pot:{n:'Potencia hidráulica',s:'P',u:'W',c:'w',t:'P = p·Q con p en Pa y Q en m³/s. La potencia del motor es P/η.',out:1}
};
const KPI={};
const THEO={principios:'principios',aire:'produccion',cilindros:'calculo',valvulas:'valvulas',circuitos:'circuitos',editor:'circuitos',hidraulica:'hidraulica',calculos:'calculo'};
const H={
principios:{icon:'🧪',title:'Simulación 1 · Principios físicos',
 intro:`<p>Dos leyes de la física sostienen toda la neumática y la hidráulica. El <b>principio de Pascal</b> dice que la presión que aplicas a un fluido encerrado se transmite igual a todos sus puntos. La <b>ley de Boyle-Mariotte</b> dice que, a temperatura constante, si comprimes un gas su volumen baja en la misma proporción en que sube su presión.</p>
 <h4>Cómo usarla</h4><ol><li>En la <b>prensa</b>, cambia los diámetros y pulsa <b>Empujar</b>: la fuerza se multiplica, pero el émbolo grande sube mucho menos.</li><li>Compara los trabajos W₁ y W₂: son iguales.</li><li>En el <b>aire comprimido</b>, sube la presión del manómetro y observa el punto 2 en la curva p–V.</li></ol>
 <div class="tip">💡 Prueba: con 6 bar en el manómetro, ¿cuántas veces se reduce el volumen? Fíjate en que la presión absoluta es 7 bar.</div>`,
 vars:['pF1','pD1','pD2','pX1','bV1','bP2','pres'],
 tech:`<h4>Prensa hidráulica</h4><p>El líquido es prácticamente incompresible y transmite la presión:</p><div class="eqb">p = F₁/A₁ = F₂/A₂  ⇒  F₂ = F₁·A₂/A₁ = F₁·(D₂/D₁)²</div>
 <p>El volumen que sale del cilindro pequeño entra en el grande: x₁·A₁ = x₂·A₂. Por eso el trabajo se conserva: W = F₁·x₁ = F₂·x₂ (sin pérdidas).</p>
 <h4>Ley de Boyle-Mariotte</h4><p>Para un gas ideal a temperatura constante (proceso isotermo):</p><div class="eqb">p₁·V₁ = p₂·V₂   (presiones absolutas)<br>p<sub>abs</sub> = p<sub>rel</sub> + p<sub>atm</sub>   ·   p<sub>atm</sub> = 1 bar (convención)</div>
 <p>La relación de compresión (p + p<sub>atm</sub>)/p<sub>atm</sub> indica cuántos litros de aire libre caben en un litro de aire a la presión de trabajo. Se usa para calcular consumos en condiciones normales.</p>`},
cilindros:{icon:'↔️',title:'Simulación 3 · Cilindros neumáticos',
 intro:`<p>Un cilindro convierte la presión del aire en una <b>fuerza lineal</b>. En el de <b>simple efecto</b> el aire solo empuja al avanzar y un muelle lo devuelve. En el de <b>doble efecto</b> el aire empuja en los dos sentidos.</p>
 <h4>Cómo usarla</h4><ol><li>Elige el tipo de cilindro y pulsa <b>Avanzar / retroceder</b> o el <b>ciclo automático</b>.</li><li>Cambia el diámetro y la presión, y mira cómo cambian la fuerza y el consumo.</li><li>Lee abajo el <b>desarrollo con tus datos</b>: es el que escribirías en el examen.</li></ol>
 <div class="tip">💡 Prueba: en doble efecto, sube el diámetro del vástago. La fuerza de retroceso baja porque el aire empuja sobre un área menor.</div>`,
 vars:['cD','cd','cL','cP','cN','cR','cM','Fef','Q'],
 tech:`<h4>Fuerzas</h4><div class="eqb">A = π·D²/4      F = p·A<br>Simple efecto: Fef = F − Froz − Fmuelle<br>Doble efecto: Fav = p·A − Froz      Fret = p·(A − a) − Froz</div>
 <p>En los ejercicios, las pérdidas suelen darse como porcentaje de la fuerza teórica. Con 12 % de rozamiento y 6 % de muelle, Fef = 0,82·F.</p>
 <h4>Consumo de aire</h4><p>Se mide en condiciones normales (aire libre). Cada carrera llena un volumen A·L a la presión absoluta p + 1:</p><div class="eqb">Simple efecto: V = A·L·(p + 1)/1   por ciclo<br>Doble efecto: V = [A·L + (A − a)·L]·(p + 1)/1<br>Q = V·n   (n en ciclos/min)</div>
 <p>El modelo desprecia los volúmenes muertos de tuberías y cámaras.</p>`},
valvulas:{icon:'🔀',title:'Simulación 4 · Válvulas distribuidoras',
 intro:`<p>Las válvulas distribuidoras deciden por dónde pasa el aire. Se representan con una <b>casilla por posición</b>. Las vías se dibujan unidas a la casilla de <b>reposo</b>. Al accionarla, el símbolo se desplaza para que la otra casilla quede frente a las vías.</p>
 <h4>Cómo usarla</h4><ol><li>Elige vías, accionamiento y retorno: abajo verás la <b>designación completa</b>.</li><li>Acciona la válvula y lee qué vías se comunican.</li><li>Prueba un retorno por pilotaje: la válvula se vuelve <b>biestable</b> y recuerda la última señal.</li></ol>
 <div class="tip">💡 En el examen, nombrar una válvula es decir: vías/posiciones, si es normalmente cerrada o abierta, el accionamiento y el retorno.</div>`,
 vars:['vTipo','vAct','vRet'],
 tech:`<h4>Numeración de las vías (ISO 5599)</h4><div class="eqb">1 alimentación · 2 y 4 utilización · 3 y 5 escape<br>12 y 14 pilotaje: la señal 14 comunica 1 con 4; la 12, 1 con 2</div>
 <p>Con letras (norma antigua): P alimentación, A y B utilización, R y S escape, X, Y, Z pilotaje.</p>
 <h4>Funciones lógicas</h4><p>La <b>selectora</b> da salida si hay presión en cualquiera de sus entradas (función O). La de <b>simultaneidad</b> solo si hay presión en las dos (función Y). Con ellas se hacen el mando desde dos puntos y el mando de seguridad a dos manos.</p>`},
aire:{icon:'🏭',title:'Simulación 2 · Producción de aire comprimido',
 intro:`<p>El aire comprimido se produce en un <b>compresor</b>, se guarda en un <b>depósito</b> y se prepara en la <b>unidad de mantenimiento</b> antes de llegar a las máquinas. Un <b>presostato</b> arranca el compresor cuando la presión baja y lo para cuando llega al máximo, así que el compresor no trabaja todo el tiempo.</p>
 <h4>Cómo usarla</h4><ol><li>Pulsa <b>Arrancar</b> con el depósito vacío: verás el llenado inicial y después los ciclos de marcha y paro.</li><li>Sube el consumo: el compresor trabaja más tiempo. Si el consumo supera al caudal del compresor, la presión no se mantiene.</li><li>Cambia el volumen del depósito: el porcentaje de trabajo no cambia, pero los ciclos se alargan y hay menos arranques por hora.</li></ol>
 <div class="tip">💡 Prueba: ¿qué diferencial (parada − arranque) hace falta para que el compresor no arranque más de 10 veces por hora?</div>`,
 vars:['aV','aQc','aQu','aPon','aPoff'],
 tech:`<h4>Aire libre en el depósito</h4><p>A temperatura constante (Boyle), un depósito de volumen V a la presión relativa p contiene:</p><div class="eqb">Vcn = V·(p + 1)   (litros de aire libre, 1 bar = 1 atm)</div>
 <h4>Ciclo del presostato</h4><p>Entre la presión de arranque y la de parada hay un aire útil ΔV = V·(p<sub>off</sub> − p<sub>on</sub>).</p><div class="eqb">Llenado inicial: t = V·p<sub>off</sub>/(Qc − Qu)<br>En marcha: t<sub>on</sub> = ΔV/(Qc − Qu)      Parado: t<sub>off</sub> = ΔV/Qu<br>Fracción de trabajo = t<sub>on</sub>/(t<sub>on</sub> + t<sub>off</sub>) = Qu/Qc</div>
 <p>Arranques por hora = 60/(t<sub>on</sub> + t<sub>off</sub>). Un depósito mayor reduce los arranques, que son los que más desgastan el motor del compresor.</p>`},
circuitos:{icon:'🔧',title:'Simulación 5 · Circuitos neumáticos',
 intro:`<p>Diez esquemas característicos, dibujados con símbolos ISO 1219 y numerados como en el examen (1.0 cilindro, 1.1 válvula de potencia, 1.2, 1.3… mandos, 1.01 regulación). Puedes accionar los mandos y ver por dónde va el aire: las líneas con presión se marcan en azul.</p>
 <h4>Cómo usarla</h4><ol><li>Elige un circuito y lee debajo su <b>funcionamiento paso a paso</b>.</li><li>Mantén pulsados los pulsadores (o usa el teclado) y observa la válvula y el cilindro.</li><li>Compara el mando directo con el indirecto, y una válvula monoestable con una biestable (memoria).</li></ol>
 <div class="tip">💡 Así se responde la <b>opción a</b> de la EvAU: primero se nombran los elementos y después se explica el funcionamiento en orden.</div>`,
 vars:['ciSel','ciK'],
 tech:`<h4>Cómo leer un esquema</h4><p>Las válvulas se dibujan en <b>reposo</b> y el cilindro, retraído. El aire va de abajo (alimentación) hacia arriba (actuadores). Los pilotajes se dibujan con línea discontinua.</p>
 <h4>Funciones lógicas y memoria</h4><div class="eqb">Selectora (O): sale aire si llega por 1 o por la otra entrada<br>Simultaneidad (Y): sale aire solo si llega por las dos<br>Biestable 5/2: recuerda la última señal (14 avance, 12 retroceso)</div>
 <p>Una <b>señal permanente</b> en un pilotaje bloquea a la contraria: por eso en el retroceso automático el cilindro no vuelve mientras se mantiene pulsado el mando de avance. En la regulación de velocidad se estrangula normalmente el <b>escape</b> (regulación a la salida), que da un movimiento más uniforme.</p>`},
editor:{icon:'🛠️',title:'Editor de circuitos neumáticos',
 intro:`<p>Una zona de montaje para diseñar tus propios circuitos con símbolos ISO 1219 y comprobar si funcionan. El mismo simulador mueve el catálogo de esquemas, así que lo que veas aquí se comporta igual.</p>
 <h4>Cómo montar</h4><ol><li>Añade componentes desde la columna de la izquierda (hasta dos cilindros: A = 1.0 y B = 2.0).</li><li>Arrástralos a su sitio; con el teclado, las flechas los mueven (Mayús + flecha, más deprisa).</li><li>Une las vías: pulsa una vía (círculo) y después otra, o arrastra de una a otra. Los pilotajes se dibujan con línea discontinua.</li><li>Selecciona un elemento para cambiar su designación, tipo, accionamientos o, en los finales de carrera, qué cilindro detectan.</li><li>Pasa a <b>▶ Simular</b> y acciona los mandos con los botones o pulsando sobre la válvula.</li></ol>
 <div class="tip">💡 La vía 1 de las válvulas toma aire de la red si no la conectas; los escapes (3 y 5) se dibujan solos.</div>`,
 vars:[],
 tech:`<h4>Retos de montaje</h4><p>La corrección no compara dibujos: simula tu circuito, acciona los mandos y comprueba que el cilindro hace lo que pide el enunciado. Por eso vale cualquier solución correcta.</p>
 <h4>Secuencias y diagrama espacio-fase</h4><p>Al simular se apuntan los movimientos completos de cada cilindro (A+ sale, A− entra) y se dibuja el diagrama espacio-fase: una línea por cilindro, con una fase por movimiento.</p>
 <h4>Guardar</h4><p>El montaje se guarda solo en el navegador. Para no perderlo al cambiar de navegador o de ordenador, o para entregarlo, descárgalo como archivo o comparte el enlace: el circuito va dentro del propio enlace.</p>`},
hidraulica:{icon:'🛢️',title:'Simulación 6 · Circuito hidráulico',
 intro:`<p>Un circuito hidráulico básico: <b>bomba</b>, <b>válvula limitadora de presión</b>, <b>válvula 4/3 de centro cerrado</b> y cilindro de doble efecto. El aceite es casi incompresible: la <b>velocidad</b> depende del caudal y la <b>presión</b>, de la carga.</p>
 <h4>Cómo usarla</h4><ol><li>Mantén pulsado <b>Avanzar</b>: el manómetro marca la presión que exige la carga.</li><li>Sube la carga hasta superar la fuerza máxima: la limitadora abre y el cilindro se para.</li><li>Cambia el caudal y el diámetro y mira cómo cambian las velocidades y la potencia.</li></ol>
 <div class="tip">💡 Con el mismo caudal, el retroceso es más rápido que el avance: el aceite llena un área menor (A − a).</div>`,
 vars:['hyD','hyd','hyL','hyQ','hyF','hyPt','hyEta','Pot'],
 tech:`<h4>Ecuaciones</h4><div class="eqb">p = F/A   ·   v<sub>av</sub> = Q/A   ·   v<sub>ret</sub> = Q/(A − a)<br>P<sub>hid</sub> = p·Q   ·   P<sub>motor</sub> = P<sub>hid</sub>/η   ·   F<sub>máx</sub> = p<sub>tarado</sub>·A</div>
 <p>Unidades: p en Pa (1 bar = 10⁵ Pa), Q en m³/s (1 L/min = 1/60 000 m³/s), A en m². La válvula limitadora protege el circuito: con la válvula en el centro cerrado todo el caudal de la bomba sale por ella a la presión de tarado, y esa energía se convierte en calor.</p>`},
calculos:{icon:'🧮',title:'Calculadora técnica',
 intro:`<p>Introduce los datos de un ejercicio y obtén el resultado con el desarrollo paso a paso. Sirve para comprobar tus problemas.</p><ol><li>Fuerza de avance y retroceso con pérdidas.</li><li>Consumo de aire en condiciones normales.</li><li>Diámetro a partir del consumo (como en el modelo de la UCLM).</li><li>Prensa hidráulica y ley de Boyle.</li></ol>`,
 vars:['kP','kD','kd','kR','kM','aL','aN','iV','iL','iP'],
 tech:`<h4>Unidades</h4><div class="eqb">1 bar = 10⁵ Pa = 10 N/cm² · 1 L = 1000 cm³ = 10⁻³ m³<br>Con p en bar y A en cm²: F (N) = 10·p·A</div><p>La calculadora opera con todos los decimales y redondea al final. Usa la convención 1 bar = 1 atm.</p>`},
teoria:{icon:'📖',title:'Recorrido teórico · Neumática e hidráulica',
 intro:`<p>Teoría ordenada según los saberes básicos de Castilla-La Mancha, con la ficha del ejercicio de neumática de la EvAU, simbología, circuitos característicos, problemas resueltos y formulario.</p><p>Marca cada apartado como estudiado para ver tu progreso, y descarga los apuntes en PDF (versión extendida o resumida).</p>`,vars:[],tech:'<p>Los apartados de ampliación no son imprescindibles para la EvAU, pero ayudan a entender los circuitos.</p>'},
retos:{icon:'🏆',title:'Retos y test',
 intro:`<p>Elige un laboratorio y haz su test (al menos 10 preguntas, en orden aleatorio) y sus retos de cálculo con datos aleatorios. El <b>Simulacro EvAU</b> reproduce las dos opciones del ejercicio de neumática: la a (nombrar los elementos de un esquema y ordenar su funcionamiento) y la b (cálculo), con puntos por apartado y resultados encadenados.</p>`,vars:[],tech:'<p>En los retos se admite un 1 % de error. Si un apartado sale mal por arrastrar un resultado anterior erróneo pero el planteamiento es correcto, se da por bueno (resultado encadenado), como en la EvAU.</p>'}
};
return {V,KPI,THEO,H};
})();
