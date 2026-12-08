/* ===== Recorrido teórico C · Sistemas mecánicos · mecanismos de transmisión y transformación del movimiento ===== */
LAB.theory=function(h){
const {eq,tip,warn,ev,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const GRP=['Punto de partida','Transmisión del movimiento','Transformación del movimiento','Práctica y consulta'];
const SABERES=[
 ['Transmisión y transformación del movimiento: concepto y relación de transmisión','transmision','poleas','teoria','t'],
 ['Poleas y correas: relación, velocidad y par','poleas','poleas','poleas','p'],
 ['Engranajes: módulo, diámetros y distancia entre ejes','engranajes','engranajes','engranajes','p'],
 ['Trenes de engranajes compuestos','trenes','engranajes','engranajes','p'],
 ['Tornillo sin fin y corona','sinfin','sinfin','sinfin','p'],
 ['Piñón-cremallera y tornillo-tuerca','lineal','movimiento','movimiento','p'],
 ['Biela-manivela, leva y excéntrica','biela','movimiento','movimiento','p'],
 ['Potencia, par y rendimiento en un mecanismo','transmision','calculos','calculos','t']];
const SEC=[
{id:'inicio',g:0,t:'Ficha de la materia y ruta de estudio',html:()=>`
<p>Este recorrido cubre la parte de <b>mecanismos de transmisión y transformación del movimiento</b> del bloque C (<b>Sistemas mecánicos</b>) de <b>Tecnología e Ingeniería I</b> en Castilla-La Mancha. Se relaciona con el criterio de evaluación <b>4.1</b>: resolver problemas asociados a sistemas e instalaciones mecánicas, aplicando fundamentos de mecanismos de transmisión y transformación de movimientos, soporte y unión al desarrollo de montajes o simulaciones.</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Es un laboratorio de <b>1.º de Bachillerato</b>: no hay prueba de acceso asociada, por lo que no incluye simulacro.</li>
<li>Cubre la transmisión y la transformación del movimiento. Los elementos de soporte y unión del criterio 4.1 no se tratan en este laboratorio.</li>
<li>El catálogo curricular de la asignatura está en estado <b>borrador</b>, pendiente de la conformidad docente. La relación de los apartados con los saberes del bloque es una propuesta de trabajo.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Relación de transmisión, par y potencia.</li><li>Poleas y correas (simulación 1).</li><li>Engranajes y trenes (simulación 2).</li><li>Tornillo sin fin (simulación 3).</li><li>Mecanismos que transforman el movimiento (simulación 4).</li><li>Cuestiones resueltas, banco de problemas y test.</li></ol>
<h4>Mapa de saberes</h4><!--MAPA-->`,go:{tab:'poleas',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'transmision',g:1,t:'Transmisión y transformación: relación de transmisión, par y potencia',html:()=>`
<p>Un <b>mecanismo</b> recibe un movimiento y una fuerza en la entrada y los entrega modificados en la salida. Según lo que hagan se distinguen dos familias:</p>
${tbl(['Familia','Qué hace','Ejemplos'],[['Transmisión','Lleva un giro de un eje a otro, cambiando velocidad y par','Poleas con correa, engranajes, cadena y piñón, tornillo sin fin'],['Transformación','Convierte un giro en un movimiento rectilíneo (o al revés)','Piñón-cremallera, tornillo-tuerca, biela-manivela, leva']])}
<p>La <b>relación de transmisión</b> compara la velocidad de salida con la de entrada:</p>
${eq('i = n₂ / n₁ &nbsp;(rpm) &nbsp;·&nbsp; i &lt; 1: reductor &nbsp;·&nbsp; i &gt; 1: multiplicador')}
${kf(FIG.relacion(),'Esquema general de una transmisión: lo que se reduce en velocidad se gana en par.')}
<p>La <b>potencia</b> mecánica de un eje es el producto de su par por su velocidad angular y, con rozamientos, la de salida es menor que la de entrada:</p>
${eq('P = M · ω &nbsp;·&nbsp; ω = 2π·n / 60 &nbsp;(rad/s) &nbsp;·&nbsp; P₂ = η · P₁ &nbsp;·&nbsp; M₂ = η · M₁ / i')}
${warn('Un reductor no ahorra energía: baja la velocidad y sube el par, pero la potencia de salida siempre es menor que la de entrada por el rozamiento (η &lt; 1).')}`,go:{tab:'calculos',l:'Calcular par, potencia y velocidad',quiz:'teoria'}},
{id:'poleas',g:1,t:'Poleas y correas',html:()=>`
<p>Dos <b>poleas</b> unidas por una <b>correa</b> transmiten el giro entre ejes paralelos y alejados. La correa transmite por rozamiento (correa plana o trapezoidal) o por forma (correa dentada), de modo que no hay deslizamiento si está bien tensada y los dos ejes giran en el <b>mismo sentido</b> (con la correa cruzada, en sentido contrario).</p>
<p>La correa recorre la misma longitud en las dos poleas, así que la velocidad lineal de su borde es la misma: <b>π·D₁·n₁ = π·D₂·n₂</b>. De aquí:</p>
${eq('i = n₂ / n₁ = D₁ / D₂ &nbsp;·&nbsp; n₁·D₁ = n₂·D₂ &nbsp;·&nbsp; v = π·D·n / 60')}
${kf(FIG.poleasEj(),'Polea motriz de 60 mm a 1500 rpm y conducida de 120 mm: i = 0,5 y n₂ = 750 rpm.')}
<p>Con D₁ = 60 mm y D₂ = 120 mm: i = 60 / 120 = <b>0,5</b>; n₂ = 1500 · 0,5 = <b>750 rpm</b>; si M₁ = 2 N·m y η = 95 %, M₂ = 0,95 · 2 / 0,5 = <b>3,8 N·m</b>.</p>
<p>La longitud aproximada de una correa abierta entre ejes separados C es <b>L ≈ 2C + π·(D₁ + D₂)/2 + (D₂ − D₁)² / (4C)</b>.</p>
${tip('Si quieres que la salida vaya más lenta, pon una polea conducida mayor que la motriz. La velocidad de la correa no cambia al pasar de una polea a otra.')}`,go:{tab:'poleas',l:'Simulación 1 · Poleas',quiz:'poleas'}},
{id:'engranajes',g:1,t:'Engranajes',html:()=>`
<p>Un <b>engranaje</b> es un par de ruedas dentadas que engranan directamente: transmiten el giro sin deslizamiento, con ejes próximos y sentidos <b>contrarios</b>. Para que engranen, las dos ruedas deben tener el mismo <b>módulo</b> m (el tamaño del diente).</p>
${tbl(['Magnitud','Expresión','Comentario'],[['Diámetro primitivo','d = m · z','z es el número de dientes'],['Diámetro exterior','d<sub>a</sub> = m · (z + 2)','Incluye la altura de la cabeza del diente'],['Distancia entre ejes','a = (d₁ + d₂) / 2 = m·(z₁ + z₂) / 2','Los círculos primitivos son tangentes'],['Relación de transmisión','i = n₂ / n₁ = z₁ / z₂','La rueda con menos dientes gira más deprisa']])}
${kf(FIG.engr(20,60),'Par de engranajes de 20 y 60 dientes: la conducida gira tres veces más despacio y en sentido contrario.')}
<p>Con m = 2 mm, z₁ = 20 y z₂ = 60: d₁ = 40 mm, d₂ = 120 mm, a = <b>80 mm</b> e i = 20 / 60 = <b>0,333</b>. A 1500 rpm de entrada, la salida gira a <b>500 rpm</b>.</p>
${warn('Un engranaje con muy pocos dientes (menos de unos 17 con dentado normalizado) puede interferir con el de enfrente. En este laboratorio los números de dientes van de 10 a 80 sólo con fines de cálculo.')}`,go:{tab:'engranajes',l:'Simulación 2 · Engranajes',quiz:'engranajes'}},
{id:'trenes',g:1,t:'Trenes de engranajes compuestos',html:()=>`
<p>Cuando una sola pareja necesitaría ruedas enormes, se encadenan varias. En un <b>tren compuesto</b> la rueda conducida de una etapa y la motriz de la siguiente están montadas en <b>el mismo eje</b> y giran a la misma velocidad.</p>
${eq('i<sub>total</sub> = i₁ · i₂ · … = (z₁/z₂) · (z₃/z₄) · …')}
${kf(FIG.trenEj(),'Tren de dos etapas 20/60 y 15/45: i = 0,333 · 0,333 = 0,111.')}
<ul><li><b>Sentido de giro:</b> cada engrane lo invierte; con un número par de engranes el eje de salida gira en el <b>mismo</b> sentido que el de entrada.</li>
<li><b>Rendimiento:</b> cada engrane pierde un poco; el rendimiento total es el producto de los de cada pareja (η² con dos engranes).</li>
<li><b>Par:</b> M<sub>sal</sub> = η<sub>total</sub> · M<sub>ent</sub> / i<sub>total</sub>.</li></ul>
<p>Ejemplo: z = 20/60 y 15/45, n₁ = 1800 rpm: i = 0,333 · 0,333 = 0,111; n<sub>sal</sub> = <b>200 rpm</b>.</p>`,go:{tab:'engranajes',l:'Probar el tren compuesto',quiz:'engranajes'}},
{id:'sinfin',g:1,t:'Tornillo sin fin y corona',html:()=>`
<p>El <b>tornillo sin fin</b> es un tornillo que engrana con una rueda dentada llamada <b>corona</b>, con los ejes <b>cruzados a 90º</b>. Cada vuelta del tornillo hace avanzar tantos dientes de la corona como <b>entradas</b> (z₁) tiene el tornillo:</p>
${eq('i = n₂ / n₁ = z₁ / Z &nbsp;·&nbsp; reducción = Z / z₁')}
${kf(FIG.sinfin(1,40),'Tornillo de una entrada y corona de 40 dientes: i = 1/40, reducción de 40 : 1.')}
<p>Con z₁ = 1 y Z = 40, a 1500 rpm la corona gira a <b>37,5 rpm</b>. Una reducción así con engranajes cilíndricos necesitaría dos o tres etapas.</p>
<ul><li><b>Ventaja:</b> gran reducción en poco espacio y funcionamiento silencioso.</li>
<li><b>Inconveniente:</b> el rozamiento entre el tornillo y la corona es grande y el rendimiento suele ser bajo (por ejemplo, entre el 30 % y el 70 %, según el ángulo de la hélice).</li>
<li><b>Irreversibilidad:</b> con rendimientos bajos la corona <b>no puede hacer girar al tornillo</b>, lo que sirve para mantener una carga suspendida (cabrestantes, polipastos). Como regla orientativa, ocurre si η &lt; 50 %.</li></ul>`,go:{tab:'sinfin',l:'Simulación 3 · Sin fin',quiz:'sinfin'}},
{id:'lineal',g:2,t:'Piñón-cremallera y tornillo-tuerca',html:()=>`
<p>Estos dos mecanismos convierten un giro en un <b>desplazamiento rectilíneo</b>.</p>
<h4>Piñón y cremallera</h4>
<p>La <b>cremallera</b> es una rueda dentada «desenrollada» en línea recta. Por cada vuelta del piñón, la cremallera avanza lo que mide su circunferencia primitiva: <b>π·m·z</b>.</p>
${eq('avance por vuelta = π · m · z &nbsp;·&nbsp; v = π·m·z·n / 60 &nbsp;(mm/s)')}
${kf(FIG.cremallera(20),'Piñón de 20 dientes sobre una cremallera.')}
<p>Es <b>reversible</b>: si se empuja la cremallera, el piñón gira. Se usa en la dirección de los automóviles, en taladros de columna y en puertas correderas.</p>
<h4>Tornillo y tuerca</h4>
<p>Si el tornillo gira y la tuerca no puede girar, la tuerca <b>avanza el paso</b> en cada vuelta (por el número de entradas):</p>
${eq('avance por vuelta = paso · entradas &nbsp;·&nbsp; v = p·e·n / 60')}
${kf(FIG.tornillo(2,1),'Tornillo de paso 2 mm: la tuerca avanza 2 mm por vuelta.')}
<p>Un paso pequeño da <b>mucha fuerza y poca velocidad</b>. Suele ser <b>irreversible</b> (por el rozamiento), y por eso sostiene una carga en gatos, tornillos de banco y prensas. Con m = 2,5 y z = 16 el piñón hace avanzar la cremallera 125,7 mm por vuelta; a 90 rpm, 188,5 mm/s.</p>`,go:{tab:'movimiento',l:'Simulación 4 · Transformación',quiz:'movimiento'}},
{id:'biela',g:2,t:'Biela-manivela, leva y excéntrica',html:()=>`
<p>El mecanismo de <b>biela y manivela</b> convierte un giro continuo en un movimiento <b>alternativo</b> (de ida y vuelta) o al revés. Es el corazón del motor de combustión: el émbolo empuja la biela y ésta hace girar la manivela del cigüeñal.</p>
${kf(FIG.biela0(),'Manivela de 30 mm y biela de 100 mm con la manivela a 50º.')}
${eq('x = r·cos θ + √(L² − r²·sen² θ) &nbsp;·&nbsp; carrera = 2r &nbsp;·&nbsp; x entre L − r y L + r')}
<p>La <b>carrera</b> es el recorrido total del émbolo y vale el doble del radio de la manivela. En los puntos muertos (θ = 0º y 180º) el émbolo cambia de sentido y la biela no puede hacer girar a la manivela: por eso los motores usan un volante de inercia.</p>
<p>Con r = 25 mm, L = 90 mm y θ = 60º: x = 12,5 + √(8100 − 468,75) = <b>99,86 mm</b>; carrera = 50 mm.</p>
<h4>Leva y excéntrica</h4>
<ul><li>La <b>leva</b> es una pieza con un perfil que empuja a un <b>seguidor</b>; según el perfil, el seguidor sube, se detiene o baja en cada vuelta (válvulas de un motor, juguetes automáticos).</li>
<li>La <b>excéntrica</b> es un disco con el eje desplazado del centro; el seguidor sube y baja una distancia igual al doble de la excentricidad.</li>
<li>Se diferencian de la biela-manivela en que el movimiento sólo puede ir de la leva al seguidor, nunca al revés.</li></ul>`,go:{tab:'movimiento',l:'Biela-manivela en la simulación',quiz:'movimiento'}},
{id:'resueltos',g:3,t:'Cuestiones resueltas',html:()=>`
${det('1 · Un motor gira a 1440 rpm con una polea de 50 mm que arrastra otra de 150 mm. ¿A qué velocidad gira la segunda?',`<div class="eqb">i = D₁ / D₂ = 50 / 150 = 0,333 · n₂ = 1440 · 0,333 = <b>480 rpm</b></div>`)}
${det('2 · Una rueda de 18 dientes engrana con otra de 54, con módulo 2 mm. Calcula la distancia entre ejes y la relación.',`<div class="eqb">d₁ = 2·18 = 36 mm · d₂ = 2·54 = 108 mm · a = (36 + 108) / 2 = <b>72 mm</b><br>i = 18 / 54 = <b>0,333</b></div>`)}
${det('3 · Un tornillo sin fin de 2 entradas mueve una corona de 50 dientes a 1500 rpm. ¿Cuántas rpm tiene la corona?',`<div class="eqb">i = 2 / 50 = 0,04 · n₂ = 1500 · 0,04 = <b>60 rpm</b> (reducción 25 : 1)</div>`)}
${det('4 · Un piñón de módulo 2,5 y 16 dientes gira a 90 rpm sobre una cremallera. ¿Qué velocidad lineal tiene?',`<div class="eqb">avance por vuelta = π·2,5·16 = 125,66 mm · v = 125,66 · 90 / 60 = <b>188,5 mm/s</b></div>`)}`},
{id:'banco',g:3,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:3,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Relación de transmisión','i = n₂ / n₁ · i &lt; 1 reduce y multiplica el par'],
['Potencia y par','P = M·ω · ω = 2π·n/60 · M₂ = η·M₁/i · P₂ = η·P₁'],
['Poleas','i = D₁/D₂ · v = π·D·n/60 · L ≈ 2C + π(D₁+D₂)/2 + (D₂−D₁)²/4C'],
['Engranajes','d = m·z · a = m(z₁+z₂)/2 · i = z₁/z₂ · sentidos contrarios'],
['Tren compuesto','i = (z₁/z₂)·(z₃/z₄)… · mismo sentido si hay un número par de engranes'],
['Tornillo sin fin','i = z₁/Z · ejes a 90º · irreversible si η es bajo'],
['Piñón-cremallera','avance = π·m·z · v = π·m·z·n/60'],
['Tornillo-tuerca','avance = paso·entradas · v = p·e·n/60'],
['Biela-manivela','x = r·cos θ + √(L² − r²·sen² θ) · carrera = 2r']])}`}
];
return {GRP,SABERES,SEC};
};
