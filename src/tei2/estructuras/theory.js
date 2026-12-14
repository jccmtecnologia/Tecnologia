/* ===== Recorrido teórico C.1 · Estructuras · contenido ===== */
LAB.theory=function(h){
const {eq,tip,warn,ev,tbl,fig,det}=h;
const nf=ES.nf,sub=s=>`<sub>${s}</sub>`;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const GRP=['Punto de partida','Estructuras y esfuerzos','Equilibrio y vigas','Celosías','Resistencia de las piezas','Práctica y consulta'];
/* [saber, apartado, laboratorio, test, tipo] */
const SABERES=[
 ['Estructuras sencillas: tipos y elementos resistentes (pórticos de pilares y vigas, y cerchas)','estructuras','esfuerzos','teoria','t'],
 ['Tipos de cargas: puntuales y uniformemente repartidas','cargas','reacciones','reacciones','t'],
 ['Esfuerzos simples: tracción, compresión, flexión, torsión, cortadura y pandeo','esfuerzos','esfuerzos','esfuerzos','t'],
 ['Estabilidad: triangulación y vuelco','estabilidad','esfuerzos','esfuerzos','p'],
 ['Tipos de apoyos y uniones: empotrados, fijos y articulados','apoyos','reacciones','reacciones','t'],
 ['Equilibrio estático: estructuras isostáticas, hiperestáticas e hipostáticas','equilibrio','reacciones','reacciones','t'],
 ['Cálculo de reacciones en vigas simplemente apoyadas','reacciones','reacciones','reacciones','p'],
 ['Diagramas de esfuerzos cortantes y momentos flectores','cortantes','diagramas','diagramas','p'],
 ['Vigas empotradas en voladizo','voladizo','diagramas','diagramas','p'],
 ['Celosías: método de los nudos (ampliación)','celosias','celosias','celosias','p'],
 ['Tensión, deformación y coeficiente de seguridad (ampliación)','tension','tension','tension','p'],
 ['Flexión y pandeo (ampliación)','flexion','flexion','flexion','p'],
 ['El ejercicio de estructuras de la PAU','metodo','calculos','evau','p']];
/* ejemplos calculados con el motor (los números del texto salen de aquí) */
const B3=FIG.EJ.B3,r3=ES.beam(B3),B2=FIG.EJ.B2,r2=ES.beam(B2),B1=FIG.EJ.B1,r1=ES.beam(B1),TR=ES.truss(FIG.TRI);
const SEC=[
/* ---------- 0 ---------- */
{id:'inicio',g:0,t:'Ficha de la materia y ruta de estudio',html:()=>`
<p>Este recorrido cubre el saber básico <b>«Estructuras sencillas. Tipos de cargas, estabilidad y cálculos básicos. Montaje o simulación de ejemplos sencillos»</b> del bloque C (Sistemas mecánicos) de <b>Tecnología e Ingeniería II</b> en Castilla-La Mancha. Se relaciona con el criterio de evaluación <b>4.1</b>: calcular y montar estructuras sencillas, estudiando los tipos de cargas a los que se puedan ver sometidas y su estabilidad.</p>
<div class="evaubox evau2627"><b>📌 PAU 2026-27</b> (documento informativo de la UCLM para el curso 2026-27; más abajo, cómo era en 2025-26)
<ul>
<li><b>Bloque 2 · Estructuras (C.1):</b> peso orientativo de <b>12 sobre 100</b>.</li>
<li><b>Estructura del examen:</b> 4 ejercicios de 2,5 puntos. Dos tienen opción a o b, con las dos opciones del mismo bloque; los otros dos no tienen opciones y al menos uno es competencial. Los bloques cambian de un examen a otro y los de más peso salen más a menudo.</li>
<li><b>Ejercicios prácticos:</b> diagrama de sólido libre, reacciones en los apoyos y tensiones en estructuras planas isostáticas (sistemas de barras y celosías) con cargas puntuales y peso propio; diagramas de cortantes y flectores de vigas apoyadas y en voladizo con una o dos cargas puntuales o con carga repartida.</li><li><b>Cambio respecto a 2025-26:</b> las estructuras ya forman parte del modelo de examen, incluidas las celosías. El vuelco no se menciona.</li>
<li><b>Unidades:</b> el error de unidad incluye el prefijo (de pico a tera). La penalización global es la misma que en 2025-26.</li>
<li><b>Para practicar:</b> en el simulacro PAU elige la convocatoria «2026-27 · provisional». Sus bloques se sortean por su peso; no es un examen modelo oficial.</li>
</ul></div>
<div class="evaubox"><b>📌 Cómo se evalúa en la PAU de Castilla-La Mancha</b> (según el documento informativo de la UCLM, curso 2025-26)
<ul>
<li><b>Peso:</b> C.1 Estructuras es el bloque 2 de la tabla de pesos, con <b>12 sobre 100</b>, lo mismo que la corriente alterna.</li>
<li><b>Estructura del examen:</b> 4 ejercicios de 2,5 puntos. Los ejercicios 1, 2 y 3 tienen opción a o b; el 4 es competencial. El modelo de 2025-26 no trae estructuras, pero pueden salir como opción de cualquiera de los tres primeros ejercicios.</li>
<li><b>Teoría:</b> descripción y elementos de estructuras sencillas (en edificación, pórticos de pilares y vigas, y cerchas); equilibrio estático: estructura determinada (isostática), indeterminada (hiperestática) e inestable (hipostática); tipos de cargas, puntuales y uniformemente repartidas; tipos de apoyos y uniones: empotrados, fijos y articulados.</li>
<li><b>Ejercicios prácticos:</b> cálculo de reacciones y diagramas de momento flector y esfuerzo cortante en <b>vigas simplemente apoyadas</b> y en <b>vigas empotradas en voladizo</b>, con <b>una o dos cargas puntuales verticales</b>.</li>
<li><b>Ampliación en este laboratorio:</b> cargas repartidas, inclinadas y momentos en los cálculos, celosías por el método de los nudos, tensión y deformación, flexión y pandeo. Salen en las pruebas de otras comunidades (Castilla y León, Aragón) y ayudan a entender las vigas.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Qué es una estructura, qué cargas soporta y qué esfuerzos aparecen en sus piezas (simulación 1).</li><li>Apoyos, equilibrio y reacciones de una viga (simulación 2).</li><li>Cortantes y flectores por tramos y sus diagramas (simulación 3).</li><li>Ampliación: celosías, tensión, flexión y pandeo (simulaciones 4 a 6).</li><li>Método del examen, problemas resueltos, banco y simulacro.</li></ol>`,go:{tab:'esfuerzos',l:'Empezar por la simulación 1',quiz:'teoria'}},
/* ---------- 1 ---------- */
{id:'estructuras',g:1,t:'Estructuras: condiciones, tipos y elementos',k:'Teoría PAU',html:()=>`
<p>Una <b>estructura</b> es un conjunto de elementos unidos entre sí que soporta las cargas que actúan sobre él y las transmite a los apoyos, manteniendo su forma. Tiene que cumplir tres condiciones:</p>
<ul><li><b>Resistente:</b> ninguna pieza debe romperse con las cargas previstas.</li><li><b>Rígida:</b> sus deformaciones deben ser pequeñas.</li><li><b>Estable:</b> no debe volcar ni desplazarse.</li></ul>
${tbl(['Tipo','Cómo trabaja','Ejemplos'],[
['Masivas','Mucho material, apenas huecos; trabajan a compresión','Presas, pirámides, muros de contención'],
['Adinteladas (pórticos)','Pilares verticales y vigas horizontales (dinteles)','Edificios de pisos, naves, mesas'],
['Abovedadas','Arcos y bóvedas que trabajan a compresión','Puentes romanos, iglesias, túneles'],
['Entramadas','Barras unidas de forma rígida formando una red','Esqueleto de hormigón o acero de un edificio'],
['Trianguladas (cerchas)','Barras formando triángulos, a tracción o compresión','Cubiertas de naves, grúas, torres eléctricas, puentes de celosía'],
['Colgadas','Cables o tirantes a tracción de los que cuelga el resto','Puentes colgantes y atirantados, carpas'],
['Laminares','Láminas finas y curvas','Carrocerías, cascos de barcos, cúpulas de hormigón']])}
<p>En edificación, los elementos resistentes básicos son los <b>pórticos</b> (pilares que soportan vigas) y las <b>cerchas</b> (estructuras trianguladas de cubierta). Las <b>vigas</b> soportan cargas perpendiculares a su eje y trabajan a flexión; los <b>pilares</b>, cargas a lo largo de su eje (compresión); los <b>tirantes</b>, tracción; y los <b>cimientos</b> transmiten todo al terreno.</p>
${ev('Lo que puede preguntar la teoría: distinguir pórtico y cercha, y explicar qué elementos los forman y a qué esfuerzo trabaja cada uno.')}`,go:{tab:'esfuerzos',l:'Simulación 1 · Esfuerzos',quiz:'teoria'}},
/* ---------- 2 ---------- */
{id:'cargas',g:1,t:'Tipos de cargas',k:'Teoría PAU',html:()=>`
<p>Las <b>cargas</b> son las fuerzas que actúan sobre la estructura. Según su origen pueden ser <b>permanentes</b> (el peso propio, los tabiques, el suelo) o <b>variables</b> (las personas, los muebles, la nieve, el viento). Según cómo se aplican:</p>
${fig(FIG.cargas(),'Una carga puntual P, una carga repartida q y un momento M sobre una viga con voladizos.')}
<ul><li><b>Carga puntual</b> P (kN): actúa en un punto, por ejemplo una columna que apoya sobre una viga.</li>
<li><b>Carga uniformemente repartida</b> q (kN/m): se reparte por igual a lo largo de un tramo, como el peso de un forjado sobre una viga.</li>
<li><b>Momento</b> M (kN·m): un par aplicado en un punto (ampliación).</li></ul>
${eq('Carga repartida q en un tramo l ⇒ fuerza equivalente W = q·l, aplicada en el centro del tramo')}
${tip('Para calcular reacciones, una carga repartida se sustituye por su resultante W = q·l en su centro. Para el flector de una sección, solo cuenta la parte de la carga que queda a la izquierda.')}`,go:{tab:'reacciones',l:'Simulación 2 · Reacciones',quiz:'reacciones'}},
/* ---------- 3 ---------- */
{id:'esfuerzos',g:1,t:'Esfuerzos simples',k:'Teoría PAU',html:()=>`
<p>Según cómo le llegan las cargas, cada pieza soporta un tipo de esfuerzo:</p>
<div class="figcells">${FIG.esfuerzos()}</div>
${tbl(['Esfuerzo','Qué le pasa a la pieza','Ejemplos'],[
['Tracción','Se alarga: las fuerzas tiran hacia fuera','Cables, tirantes'],['Compresión','Se acorta: las fuerzas empujan hacia dentro','Pilares, patas de una mesa'],
['Flexión','Se curva: una cara se comprime y la otra se tracciona','Vigas, baldas, trampolines'],['Torsión','Se retuerce','Ejes de motores, llaves'],
['Cortadura','Una sección tiende a deslizar sobre la otra','Remaches, tornillos, pasadores'],['Pandeo','Una pieza esbelta comprimida se dobla lateralmente','Pilares muy esbeltos']])}
${tip('En una viga apoyada cargada hacia abajo, la cara superior se comprime y la inferior se tracciona. Por eso en el hormigón armado las barras de acero van abajo.')}`,go:{tab:'esfuerzos',l:'Simulación 1 · Esfuerzos',quiz:'esfuerzos'}},
/* ---------- 4 ---------- */
{id:'estabilidad',g:1,t:'Rigidez y estabilidad: triangulación y vuelco',html:()=>`
<p>Un cuadrilátero de barras articuladas se deforma con cualquier empuje lateral; un <b>triángulo</b> no, porque para cambiar de forma alguna barra tendría que cambiar de longitud. Por eso las estructuras se <b>triangulan</b>.</p>
${fig(FIG.triang(.6),'Sin triangular, el marco se deforma; con una diagonal, es rígido.')}
<p>Un cuerpo apoyado en el suelo <b>vuelca</b> si el momento de las fuerzas que lo empujan, respecto a la arista sobre la que giraría, supera al momento de su peso:</p>
${eq('M<sub>vuelco</sub> = F·h · M<sub>estab.</sub> = P·b/2 · coeficiente de seguridad al vuelco C<sub>s</sub> = M<sub>estab.</sub>/M<sub>vuelco</sub>')}
${det('Ejemplo · Un cartel publicitario',`<p>Un cartel de 4 kN de peso con una base de 1,2 m recibe un empuje del viento de 1,5 kN a 2,5 m de altura: M<sub>vuelco</sub> = 1,5·2,5 = <b>3,75 kN·m</b> y M<sub>estab.</sub> = 4·0,6 = <b>2,4 kN·m</b>. Como 3,75 &gt; 2,4, <b>vuelca</b>. Para que no vuelque, el viento no debería pasar de F = 4·1,2/(2·2,5) = <b>0,96 kN</b>.</p>`)}
${tip('Se gana estabilidad bajando el centro de gravedad, ensanchando la base, añadiendo lastre o anclando la estructura al suelo.')}`,go:{tab:'esfuerzos',l:'Simulación 1 · Vuelco',quiz:'esfuerzos'}},
/* ---------- 5 ---------- */
{id:'apoyos',g:2,t:'Apoyos y uniones',k:'Teoría PAU',html:()=>`
<p>Un apoyo impide ciertos movimientos y, para ello, ejerce sobre la estructura una fuerza (o un momento) llamada <b>reacción</b>:</p>
${fig(FIG.apoyos(),'Apoyo móvil, apoyo fijo (articulado) y empotramiento.')}
${tbl(['Apoyo','Qué impide','Reacciones'],[
['Móvil (deslizante, de rodillos)','El desplazamiento perpendicular a la superficie','1: una fuerza perpendicular (R)'],
['Fijo (articulado)','Cualquier desplazamiento; permite girar','2: R vertical y H horizontal'],
['Empotramiento','Desplazarse y girar','3: R, H y el momento M<sub>E</sub>']])}
<p>Las <b>uniones</b> entre piezas pueden ser <b>articuladas</b> (permiten el giro, como una bisagra o el nudo de una cercha) o <b>rígidas</b> (empotradas: no permiten el giro relativo, como un pilar soldado a una viga).</p>
${ev('Dibuja siempre el diagrama de cuerpo libre: la viga, las cargas y, en cada apoyo, sus reacciones con un sentido supuesto. Si una reacción sale negativa, su sentido es el contrario.')}`,go:{tab:'reacciones',l:'Simulación 2 · Reacciones',quiz:'reacciones'}},
/* ---------- 6 ---------- */
{id:'equilibrio',g:2,t:'Equilibrio estático: isostática, hiperestática e hipostática',k:'Teoría PAU',html:()=>`
<p>Una estructura en reposo cumple las <b>ecuaciones de equilibrio</b>: en el plano hay tres.</p>
${eq('ΣF<sub>x</sub> = 0 · ΣF<sub>y</sub> = 0 · ΣM = 0 (respecto a cualquier punto)')}
${tbl(['Estructura','Incógnitas (reacciones)','Se calcula…'],[
['Isostática (determinada)','Tantas como ecuaciones (3)','Solo con las ecuaciones de la estática'],
['Hiperestática (indeterminada)','Más que ecuaciones','Hace falta estudiar su deformación: más rígida y segura'],
['Hipostática (inestable)','Menos que ecuaciones','No puede estar en equilibrio: es un mecanismo']])}
<p>Una viga con un apoyo fijo y uno móvil tiene 2 + 1 = 3 reacciones: es <b>isostática</b>. Una viga en voladizo, con un empotramiento (3 reacciones), también. Si se añade un tercer apoyo, sería hiperestática; si solo tuviera el apoyo móvil, hipostática.</p>
${tip('En una celosía plana: m barras, r reacciones y n nudos. Si m + r = 2n es isostática; si es mayor, hiperestática; si es menor, un mecanismo.')}`,go:{tab:'reacciones',l:'Simulación 2 · Número de apoyos',quiz:'reacciones'}},
/* ---------- 7 ---------- */
{id:'reacciones',g:2,t:'Reacciones en una viga simplemente apoyada',k:'Ejercicio PAU',html:()=>`
<ol><li>Dibuja el <b>diagrama de cuerpo libre</b>: R${sub('A')} y H${sub('A')} en el apoyo fijo y R${sub('B')} en el móvil.</li><li>Toma <b>momentos respecto a A</b>: la única incógnita que queda es R${sub('B')}.</li><li>Con <b>ΣF${sub('y')} = 0</b> obtienes R${sub('A')}; con ΣF${sub('x')} = 0, H${sub('A')} (cero si las cargas son verticales).</li><li><b>Comprueba</b> con ΣM${sub('B')} = 0.</li></ol>
${fig(FIG.beam(B3,{reac:r3,names:['P₁','P₂']}),'Viga apoyada de 6 m con dos cargas puntuales.')}
${det('Ejemplo · Dos cargas puntuales',`<p>Viga de 6 m con P₁ = 12 kN a 2 m de A y P₂ = 6 kN a 4 m de A.</p>${eq(`ΣM${sub('A')} = 0: R${sub('B')}·6 − 12·2 − 6·4 = 0 ⇒ <b>R${sub('B')} = ${nf(r3.RB,3)} kN</b><br>ΣF${sub('y')} = 0: R${sub('A')} + R${sub('B')} − 12 − 6 = 0 ⇒ <b>R${sub('A')} = ${nf(r3.RA,3)} kN</b> · H${sub('A')} = 0`)}<p class="muted">Comprobación: ΣM${sub('B')} = −${nf(r3.RA,3)}·6 + 12·4 + 6·2 = 0 ✓</p>`)}
${warn('En la ecuación de momentos, cada fuerza se multiplica por su distancia al punto (el brazo), no por su posición si el punto no es el origen. Con un voladizo, las cargas fuera de los apoyos tienen brazo con el otro sentido.')}`,go:{tab:'reacciones',l:'Simulación 2 · Reacciones',quiz:'reacciones'}},
/* ---------- 8 ---------- */
{id:'cortantes',g:2,t:'Esfuerzos cortantes y momentos flectores',k:'Ejercicio PAU',html:()=>`
<p>Si se corta la viga por una sección a una distancia x de su extremo izquierdo, la parte de la izquierda está en equilibrio gracias a los esfuerzos internos que le hace la parte derecha:</p>
<ul><li><b>Esfuerzo cortante V(x)</b>: suma de las fuerzas verticales que actúan a la izquierda de la sección (hacia arriba, positivas).</li>
<li><b>Momento flector M(x)</b>: suma de los momentos de esas fuerzas respecto a la sección. Es <b>positivo</b> si curva la viga como una sonrisa (tracciona la cara inferior).</li></ul>
${eq('V(x) = Σ F<sub>izquierda</sub> · M(x) = Σ F<sub>izquierda</sub>·(x − x<sub>i</sub>) · dM/dx = V')}
<p>Para la viga del apartado anterior:</p>
${eq(`0 ≤ x ≤ 2: V = ${nf(r3.RA,2)} kN · M = ${nf(r3.RA,2)}·x ⇒ M(2) = <b>${nf(r3.M(2),2)} kN·m</b><br>2 ≤ x ≤ 4: V = ${nf(r3.RA,2)} − 12 = ${nf(r3.V(3),2)} kN · M = ${nf(r3.RA,2)}·x − 12·(x − 2) ⇒ M(4) = <b>${nf(r3.M(4),2)} kN·m</b><br>4 ≤ x ≤ 6: V = ${nf(r3.V(5),2)} kN = −R${sub('B')} · M(6) = 0`)}
${fig(FIG.diag(r3,'V',{H:130})+FIG.diag(r3,'M',{H:150}),'Diagramas de cortantes y flectores de la viga con dos cargas.')}
<h4>Reglas para dibujarlos</h4>
<ul><li>Entre cargas puntuales, V es <b>constante</b> y M es una <b>recta</b>. En cada carga puntual, V da un <b>salto</b> igual a la carga.</li>
<li>Con carga repartida q, V es una recta de pendiente −q y M una <b>parábola</b>.</li>
<li>El flector es <b>máximo donde el cortante cambia de signo</b> (pasa por cero). En una viga apoyada, M = 0 en los apoyos extremos.</li></ul>
${ev('Indica en los diagramas los valores en los puntos de carga y en los apoyos, con sus unidades (kN para V y kN·m para M), y el valor y la posición del flector máximo.')}`,go:{tab:'diagramas',l:'Simulación 3 · Diagramas',quiz:'diagramas'}},
/* ---------- 9 ---------- */
{id:'voladizo',g:2,t:'Vigas empotradas en voladizo',k:'Ejercicio PAU',html:()=>`
<p>Un <b>voladizo</b> tiene un solo apoyo, un empotramiento, con tres reacciones: R, H y el <b>momento de empotramiento</b> M${sub('E')}.</p>
${fig(FIG.beam(B2,{reac:r2,names:['P₁','P₂']})+FIG.diag(r2,'V',{H:120})+FIG.diag(r2,'M',{H:130}),'Voladizo de 3 m con dos cargas puntuales y sus diagramas.')}
${det('Ejemplo · Voladizo con dos cargas',`<p>Voladizo de 3 m empotrado en A, con P₁ = 4 kN a 1,5 m y P₂ = 6 kN en el extremo.</p>${eq(`ΣF${sub('y')} = 0: <b>R = 4 + 6 = ${nf(r2.R,2)} kN</b> · ΣM${sub('A')} = 0: M${sub('E')} − 4·1,5 − 6·3 = 0 ⇒ <b>M${sub('E')} = ${nf(r2.ME,2)} kN·m</b> (antihorario)<br>0 ≤ x ≤ 1,5: V = ${nf(r2.V(1),2)} kN · M = ${nf(r2.R,2)}·x − ${nf(r2.ME,2)} ⇒ M(0) = ${nf(r2.M(0,1),2)} kN·m, M(1,5) = ${nf(r2.M(1.5),2)} kN·m<br>1,5 ≤ x ≤ 3: V = ${nf(r2.V(2),2)} kN · M(3) = 0`)}`)}
<ul><li>El flector es <b>negativo</b> en todo el voladizo (la viga se curva hacia abajo y tracciona la cara <b>superior</b>) y es <b>máximo en el empotramiento</b>: |M|<sub>máx</sub> = M${sub('E')}.</li>
<li>En el extremo libre, V y M valen cero si no hay carga justo allí.</li></ul>
${tip('Es más cómodo calcular V y M de un voladizo empotrado a la izquierda mirando la parte derecha de la sección, donde no hay reacciones: el resultado es el mismo.')}`,go:{tab:'diagramas',l:'Simulación 3 · Voladizo',quiz:'diagramas'}},
/* ---------- 10 ---------- */
{id:'celosias',g:3,t:'Celosías: método de los nudos',ext:true,html:()=>`
<p>Una <b>celosía</b> o cercha es una estructura de barras rectas unidas por sus extremos formando triángulos. Se calcula suponiendo que los nudos son articulaciones y que las cargas actúan en los nudos: así, cada barra solo trabaja a <b>tracción</b> o a <b>compresión</b>.</p>
${fig(FIG.cerchaEj(),'Celosía triangular de 4 m de luz y 2 m de altura con 10 kN en el vértice.')}
<ol><li>Comprueba que es isostática: m + r = 2n.</li><li>Calcula las reacciones con el equilibrio de toda la celosía.</li><li>Empieza por un nudo con solo dos barras desconocidas y plantea ΣF${sub('x')} = 0 y ΣF${sub('y')} = 0, suponiendo todas las barras a tracción.</li><li>Pasa al siguiente nudo con dos incógnitas como mucho. Un resultado negativo indica <b>compresión</b>.</li></ol>
${det('Ejemplo · Celosía triangular',`<p>Por simetría, V${sub('A')} = V${sub('B')} = <b>${nf(TR.R[1].v,2)} kN</b>. En el nudo C, las barras forman 45° con la horizontal:</p>${eq(`ΣF${sub('x')}: −F${sub('AC')}·cos 45° + F${sub('BC')}·cos 45° = 0 ⇒ F${sub('AC')} = F${sub('BC')}<br>ΣF${sub('y')}: −F${sub('AC')}·sen 45° − F${sub('BC')}·sen 45° − 10 = 0 ⇒ <b>F${sub('AC')} = F${sub('BC')} = ${nf(TR.F[1],3)} kN</b> (compresión)<br>Nudo A, ΣF${sub('x')}: F${sub('AB')} + F${sub('AC')}·cos 45° = 0 ⇒ <b>F${sub('AB')} = ${nf(TR.F[0],2)} kN</b> (tracción)`)}`)}
${tip('Barras nulas: si en un nudo sin carga se juntan tres barras y dos están alineadas, la tercera no trabaja. Sirven para rigidizar y acortar la longitud de pandeo de otras barras.')}`,go:{tab:'celosias',l:'Simulación 4 · Celosías',quiz:'celosias'}},
/* ---------- 11 ---------- */
{id:'tension',g:4,t:'Tensión, deformación y coeficiente de seguridad',ext:true,html:()=>`
<p>Una barra de sección A sometida a una fuerza axial F soporta una <b>tensión</b> σ = F/A. Mientras no se supera el <b>límite elástico</b> σe, se cumple la <b>ley de Hooke</b>: la deformación es proporcional a la tensión.</p>
${fig(FIG.barra({k:.6}),'Barra de longitud L₀ que se alarga ΔL con una fuerza F.')}
${eq('σ = F/A · ε = ΔL/L₀ · σ = E·ε ⇒ ΔL = F·L₀/(E·A) · n = σe/σ · σ<sub>adm</sub> = σe/n')}
${det('Ejemplo · Un tirante de acero',`<p>Tirante de acero S275 (E = 210 GPa, σe = 275 MPa) de 20 mm de diámetro y 2 m, con 30 kN: A = π·20²/4 = 314,16 mm² ⇒ σ = 30 000/314,16 = <b>95,49 MPa</b> · ε = 95,49/210 000 = 4,547·10⁻⁴ ⇒ ΔL = 4,547·10⁻⁴·2000 = <b>0,909 mm</b> · n = 275/95,49 = <b>2,88</b>.</p>`)}
${warn('Unidades: 1 MPa = 1 N/mm². Pasa las fuerzas a N y las áreas a mm², o todo al SI (N y m²). E suele venir en GPa: 210 GPa = 210 000 MPa.')}
<p>Ver también el laboratorio de <b>Materiales y ensayos</b>: el ensayo de tracción da E, σe y σr.</p>`,go:{tab:'tension',l:'Simulación 5 · Tensión',quiz:'tension'}},
/* ---------- 12 ---------- */
{id:'flexion',g:4,t:'Flexión: momento de inercia y módulo resistente',ext:true,html:()=>`
<p>En una viga a flexión la tensión es nula en el <b>eje neutro</b> y máxima en las fibras más alejadas: σ<sub>máx</sub> = M·y<sub>máx</sub>/I = M/W. El <b>momento de inercia</b> I y el <b>módulo resistente</b> W = I/y<sub>máx</sub> dependen de la forma de la sección.</p>
<div class="figrow">${fig(FIG.seccion({t:'rect',b:60,h:120},{W:260,H:220}),'Rectangular de canto.')}${fig(FIG.seccion({t:'ipe',n:200},{W:260,H:220}),'Perfil IPE 200.')}</div>
${tbl(['Sección','I','W'],[['Rectangular b × h','b·h³/12','b·h²/6'],['Circular d','π·d⁴/64','π·d³/32'],['Tubo D × d','π·(D⁴ − d⁴)/64','π·(D⁴ − d⁴)/(32·D)'],['IPE','tablas','tablas (IPE 200: 194 cm³)']])}
${tbl(['Viga','Flector máximo','Flecha máxima'],[['Biapoyada, P en el centro','P·L/4','P·L³/(48·E·I)'],['Biapoyada, q repartida','q·L²/8','5·q·L⁴/(384·E·I)'],['Voladizo, P en el extremo','P·L','P·L³/(3·E·I)']])}
${tip('Una tabla de 60 × 120 mm colocada de canto tiene un W el doble que tumbada: con el mismo material resiste el doble. Los perfiles en I llevan el material lejos del eje neutro.')}`,go:{tab:'flexion',l:'Simulación 6 · Flexión',quiz:'flexion'}},
/* ---------- 13 ---------- */
{id:'pandeo',g:4,t:'Pandeo de Euler',ext:true,html:()=>`
<p>Una pieza <b>esbelta</b> comprimida puede doblarse lateralmente (pandear) con una carga mucho menor que la que la aplastaría. La <b>carga crítica de Euler</b> es:</p>
${eq('F<sub>cr</sub> = π²·E·I<sub>mín</sub>/L<sub>k</sub>² · L<sub>k</sub> = β·L · λ = L<sub>k</sub>/i · i = √(I<sub>mín</sub>/A)')}
<div class="figcells">${['ab','ee','ea','el'].map(k=>`<div class="figcell">${FIG.columna(k,.6,{W:200,H:280})}<p class="muted" style="text-align:center;margin:2px 0 8px">${ES.BETA[k].n}</p></div>`).join('')}</div>
${tip('Se usa la inercia mínima, porque la pieza pandea hacia su lado más flexible. Si se duplica la longitud, la carga crítica se divide entre cuatro.')}
${warn('La fórmula de Euler solo vale para piezas esbeltas: si σ<sub>cr</sub> = F<sub>cr</sub>/A sale mayor que el límite elástico, la pieza fallaría antes por aplastamiento.')}`,go:{tab:'flexion',l:'Simulación 6 · Pandeo',quiz:'flexion'}},
/* ---------- 14 ---------- */
{id:'metodo',g:5,t:'El ejercicio de estructuras en la PAU: método y errores típicos',k:'Ejercicio PAU',html:()=>`
<ol><li><b>Diagrama de cuerpo libre</b>: dibuja la viga, las cargas con sus distancias y las reacciones de cada apoyo.</li>
<li><b>Reacciones</b>: momentos respecto a un apoyo, ΣF${sub('y')} = 0 y comprobación con el otro apoyo.</li>
<li><b>Tramos</b>: divide la viga en tramos entre cargas y apoyos y escribe V(x) y M(x) en cada uno.</li>
<li><b>Valores</b>: calcula V y M en los extremos de cada tramo; localiza el flector máximo.</li>
<li><b>Diagramas</b>: dibújalos alineados con la viga, con los valores y las unidades.</li></ol>
${tbl(['Error típico','Cómo evitarlo'],[
['Olvidar el momento de empotramiento en un voladizo','El empotramiento da tres reacciones: R, H y M<sub>E</sub>'],
['Multiplicar por la posición y no por el brazo','El brazo es la distancia al punto respecto al que tomas momentos'],
['Cortante sin el salto en la carga puntual','En cada carga, V salta el valor de la carga'],
['Flector máximo donde V es máximo','El flector es máximo donde V cambia de signo'],
['Unidades mezcladas (kN y N, m y mm)','V en kN, M en kN·m; con tensiones, N y mm (MPa)']])}
${ev('Los resultados encadenados se dan por buenos si el planteamiento es correcto, y los errores de unidades penalizan en todo el examen: 1 error, nada; 2–3, −0,25; 4–5, −0,5; 6 o más, −0,75.')}`,go:{tab:'calculos',l:'Calculadora',quiz:'evau'}},
/* ---------- 15 ---------- */
{id:'resueltos',g:5,t:'Problemas resueltos paso a paso',k:'Ejercicio PAU',html:()=>{
 const Ba={L:5,sup:'apoyada',a:0,b:5,loads:[{t:'P',x:1.5,F:8},{t:'P',x:3.5,F:10}]},ra=ES.beam(Ba),Bb={L:2.5,sup:'voladizo',emp:'izq',loads:[{t:'P',x:1,F:3},{t:'P',x:2.5,F:5}]},rb=ES.beam(Bb),Bc={L:4,sup:'apoyada',a:0,b:4,loads:[{t:'P',x:1,F:20}]},rc=ES.beam(Bc);
 return `${det('Problema 1 · Viga apoyada con dos cargas (2,5 p)',`<p>Una viga de 5 m, apoyada en sus extremos (A fijo, B móvil), soporta 8 kN a 1,5 m de A y 10 kN a 3,5 m de A. a) Reacciones (0,5 p). b) Cortantes y flectores (1,25 p). c) Diagramas (0,75 p).</p>
${fig(FIG.beam(Ba,{reac:ra,names:['P₁','P₂']}),'Viga del problema 1.')}
${eq(`a) ΣM${sub('A')}: R${sub('B')}·5 − 8·1,5 − 10·3,5 = 0 ⇒ <b>R${sub('B')} = ${nf(ra.RB,3)} kN</b> · <b>R${sub('A')} = 18 − ${nf(ra.RB,3)} = ${nf(ra.RA,3)} kN</b><br>b) 0–1,5: V = ${nf(ra.V(1),3)} kN, M(1,5) = <b>${nf(ra.M(1.5),3)} kN·m</b> · 1,5–3,5: V = ${nf(ra.V(2),3)} kN, M(3,5) = <b>${nf(ra.M(3.5),3)} kN·m</b> · 3,5–5: V = ${nf(ra.V(4),3)} kN, M(5) = 0<br>Flector máximo: <b>${nf(ra.Mmax,3)} kN·m</b> en x = ${nf(ra.xMmax,2)} m (donde V cambia de signo)`)}
${fig(FIG.diag(ra,'V',{H:120})+FIG.diag(ra,'M',{H:140}),'c) Diagramas del problema 1.')}`)}
${det('Problema 2 · Voladizo con dos cargas (2,5 p)',`<p>Un voladizo de 2,5 m empotrado en A soporta 3 kN a 1 m de A y 5 kN en el extremo libre. a) Reacciones. b) Cortantes y flectores. c) Diagramas.</p>
${eq(`a) <b>R = 8 kN</b> · M${sub('E')} = 3·1 + 5·2,5 = <b>${nf(rb.ME,3)} kN·m</b> (antihorario) · H = 0<br>b) 0–1: V = ${nf(rb.V(.5),3)} kN, M(0) = <b>${nf(rb.M(0,1),3)} kN·m</b>, M(1) = <b>${nf(rb.M(1),3)} kN·m</b> · 1–2,5: V = ${nf(rb.V(2),3)} kN, M(2,5) = 0`)}
${fig(FIG.beam(Bb,{reac:rb,names:['P₁','P₂']})+FIG.diag(rb,'V',{H:120})+FIG.diag(rb,'M',{H:130}),'Problema 2 con sus diagramas.')}`)}
${det('Problema 3 · Carga descentrada (2,5 p)',`<p>Viga apoyada de 4 m con 20 kN a 1 m de A. a) Reacciones. b) Flector máximo. c) ¿Cuánto vale el cortante en x = 2 m?</p>
${eq(`a) R${sub('B')} = 20·1/4 = <b>${nf(rc.RB,2)} kN</b> · R${sub('A')} = <b>${nf(rc.RA,2)} kN</b><br>b) Bajo la carga: M = R${sub('A')}·1 = <b>${nf(rc.M(1),2)} kN·m</b> (= P·a·b/L = 20·1·3/4)<br>c) V(2) = 15 − 20 = <b>${nf(rc.V(2),2)} kN</b> (= −R${sub('B')})`)}`)}`},go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
/* ---------- 16 ---------- */
{id:'banco',g:5,t:'Banco de problemas tipo PAU (3 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'evau'}},
/* ---------- 17 ---------- */
{id:'formulario',g:5,t:'Formulario',html:()=>`
${tbl(['Tema','Resumen'],[
['Equilibrio','ΣF<sub>x</sub> = 0 · ΣF<sub>y</sub> = 0 · ΣM = 0 · isostática: incógnitas = ecuaciones'],
['Cargas','Carga repartida: W = q·l en el centro del tramo · componentes: F<sub>y</sub> = F·sen α, F<sub>x</sub> = F·cos α'],
['Apoyos','Móvil: R · fijo: R y H · empotramiento: R, H y M<sub>E</sub>'],
['Cortante y flector','V(x) = Σ F<sub>izq</sub> · M(x) = Σ F<sub>izq</sub>·(x − x<sub>i</sub>) · dM/dx = V · M<sub>máx</sub> donde V = 0'],
['Casos','P en el centro: R = P/2, M<sub>máx</sub> = P·L/4 · P en a y b: M = P·a·b/L · q: M<sub>máx</sub> = q·L²/8 · voladizo: M<sub>E</sub> = P·L'],
['Vuelco','M<sub>vuelco</sub> = F·h · M<sub>estab.</sub> = P·b/2 · C<sub>s</sub> = M<sub>estab.</sub>/M<sub>vuelco</sub>'],
['Celosías','m + r = 2n · nudo: ΣF<sub>x</sub> = 0 y ΣF<sub>y</sub> = 0 · negativo = compresión'],
['Tensión','σ = F/A · ε = ΔL/L₀ = σ/E · n = σe/σ · 1 MPa = 1 N/mm²'],
['Flexión','σ = M/W · rectángulo: I = b·h³/12, W = b·h²/6 · círculo: I = π·d⁴/64'],
['Pandeo','F<sub>cr</sub> = π²·E·I<sub>mín</sub>/(β·L)² · β = 1, 0,5, 0,7 o 2']])}`}
];
return {GRP,SABERES,SEC};
};
