/* ===== Recorrido teórico B · Materiales y ensayos · contenido ===== */
LAB.theory=function(h){
const {eq,tip,warn,ev,tbl,fig,det}=h;
const GRP=['Punto de partida','Estructura interna','Propiedades y esfuerzos','Ensayo de tracción','Dureza y resiliencia','Tratamientos','Práctica y consulta'];
/* [saber, apartado, laboratorio, test, tipo] */
const SABERES=[
 ['Elección de materiales técnicos según sus propiedades (idoneidad)','idoneidad','estructura','teoria','t'],
 ['Estructura interna de los metales: redes cúbicas BCC y FCC','redes','estructura','estructura','t'],
 ['Parámetro de red, átomos por celda, factor de empaquetamiento y densidad','calcredes','estructura','estructura','p'],
 ['Propiedades: elasticidad, plasticidad, cohesión, dureza, tenacidad, fragilidad, fatiga y resiliencia','propiedades','estructura','estructura','t'],
 ['Esfuerzo, deformación, ley de Hooke y módulo de elasticidad','esfuerzos','traccion','traccion','p'],
 ['Ensayo de tracción: probeta, procedimiento y diagrama tensión-deformación','traccion','traccion','traccion','t'],
 ['Cálculos del ensayo de tracción: tensión, alargamiento, estricción y deformación permanente','diagrama','traccion','traccion','p'],
 ['Ensayo de dureza Brinell y su expresión normalizada','brinell','dureza','dureza','p'],
 ['Ensayos de dureza Vickers y Rockwell (HRB, HRC)','vickers','dureza','dureza','p'],
 ['Ensayo de resiliencia Charpy','charpy','charpy','charpy','p'],
 ['Tratamientos térmicos: temple, recocido, normalizado y revenido','termicos','tratamientos','tratamientos','t'],
 ['Tratamientos termoquímicos y superficiales','termoquimicos','tratamientos','tratamientos','t'],
 ['Ejercicio 4 (competencial) de la PAU con unidades correctas','metodo','calculos','evau','p']];
const SEC=[
/* ---------- 0 ---------- */
{id:'inicio',g:0,t:'Ficha de la materia y ruta de estudio',html:()=>`
<p>Este recorrido cubre el saber básico <b>«Materiales y fabricación»</b> del bloque B de <b>Tecnología e Ingeniería II</b> en Castilla-La Mancha, en lo que se refiere a la estructura interna de los materiales, sus propiedades, los ensayos y los tratamientos. Se relaciona con el criterio de evaluación <b>2.1</b>: analizar la idoneidad de los materiales técnicos en la fabricación de productos sostenibles y de calidad, estudiando su estructura interna, sus propiedades, los tratamientos de modificación y mejora de sus propiedades y sus aplicaciones.</p>
<div class="evaubox evau2627"><b>📌 PAU 2026-27</b> (documento informativo de la UCLM para el curso 2026-27; más abajo, cómo era en 2025-26)
<ul>
<li><b>Bloque 1 · Materiales y fabricación (B.1):</b> peso orientativo de <b>14 sobre 100</b>.</li>
<li><b>Estructura del examen:</b> 4 ejercicios de 2,5 puntos. Dos tienen opción a o b, con las dos opciones del mismo bloque; los otros dos no tienen opciones y al menos uno es competencial. Los bloques cambian de un examen a otro y los de más peso salen más a menudo.</li>
<li><b>Ejercicios prácticos:</b> interpretar la curva de tracción y calcular tensión, deformación, alargamiento de rotura y estricción; dureza Brinell, Rockwell (HRB y HRC) y Vickers; resiliencia Charpy.</li><li><b>Solo teoría:</b> la estructura cristalina (BCC y FCC) y los tratamientos térmicos, termoquímicos y superficiales.</li>
<li><b>Unidades:</b> el error de unidad incluye el prefijo (de pico a tera). La penalización global es la misma que en 2025-26.</li>
<li><b>Para practicar:</b> en el simulacro PAU elige la convocatoria «2026-27 · provisional». Sus bloques se sortean por su peso; no es un examen modelo oficial.</li>
</ul></div>
<div class="evaubox"><b>📌 Cómo se evalúa en la PAU de Castilla-La Mancha</b> (según el documento informativo y el modelo de examen de la UCLM, curso 2025-26)
<ul>
<li><b>Peso:</b> materiales y fabricación tiene un peso orientativo de <b>14 sobre 100</b>, como neumática e hidráulica y como la electrónica digital; solo la termodinámica (20) pesa más.</li>
<li><b>Estructura del examen:</b> 4 ejercicios de 2,5 puntos. Los ejercicios 1, 2 y 3 tienen opción a o b; el <b>Ejercicio 4 es competencial y obligatorio</b>, sin opciones. En el modelo, los materiales son el <b>Ejercicio 4</b>: un cable para un puente colgante con una probeta de d₀ = 12 mm y L₀ = 100 mm, F<sub>máx</sub> = 22 000 N y ΔL = 8,5 mm, que empieza a deformarse plásticamente a 250 MPa. Se pide la tensión máxima, si queda deformación permanente y el alargamiento unitario.</li>
<li><b>Teoría:</b> elasticidad, plasticidad, cohesión, dureza, tenacidad, fragilidad, fatiga y resiliencia; esfuerzo, deformación, ley de Hooke y módulo elástico; el ensayo de tracción y su diagrama; redes BCC y FCC; y los tratamientos (solo su definición): temple, recocido, normalizado y revenido; cementación, carbonitruración y nitruración; metalización y cromado.</li>
<li><b>Cálculos:</b> ensayo de tracción (tensión, alargamiento unitario y de rotura, estricción, ley de Hooke); dureza Brinell (fuerza, constante y expresión normalizada), Rockwell (HRB y HRC) y Vickers; y resiliencia con el péndulo de Charpy.</li>
<li><b>No entran:</b> los diagramas de fases, las aleaciones ni los cálculos de fatiga.</li>
<li><b>Unidades:</b> los errores de unidades se penalizan en el conjunto del examen: el primero no resta; de 2 a 3, −0,25; de 4 a 5, −0,5; 6 o más, −0,75.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Mira las <b>redes BCC y FCC</b> y relaciona cada propiedad con un ejemplo (Simulación 1).</li>
<li>Haz un <b>ensayo de tracción</b> completo y localiza cada zona del diagrama (Simulación 2).</li>
<li>Mide huellas de <b>dureza</b> Brinell, Vickers y Rockwell (Simulación 3).</li>
<li>Suelta el <b>péndulo de Charpy</b> a varias temperaturas (Simulación 4).</li>
<li>Aplica los <b>tratamientos</b> y compara cómo cambian las propiedades (Simulación 5).</li>
<li>Termina con el <b>Simulacro PAU</b> (con unidades) y el banco de problemas.</li></ol>
${tip('Cada apartado tiene un botón para practicarlo en su simulación y otro para hacer el test del tema.')}`,go:{tab:'estructura',l:'Empezar por la Simulación 1',quiz:'teoria'}},
/* ---------- 1 ---------- */
{id:'idoneidad',g:0,t:'Elegir el material adecuado',html:()=>`
<p>Elegir un material es buscar el que mejor cumple las <b>exigencias de la pieza</b> con el menor coste y el menor impacto ambiental. Por eso el Ejercicio 4 de la PAU se plantea con un <b>contexto real</b> (un cable, un eje, una plataforma) y te pide decidir si un material sirve.</p>
${tbl(['Exigencia de la pieza','Propiedad que se mira','Ensayo'],[
['Soportar una carga sin deformarse para siempre','Límite elástico σₑ','Tracción'],
['Soportar una carga sin romperse','Resistencia a la tracción σᵣ','Tracción'],
['Deformarse mucho antes de romper (avisar)','Ductilidad: alargamiento A % y estricción Z %','Tracción'],
['Rigidez: deformarse poco','Módulo de elasticidad E','Tracción'],
['Resistir el desgaste o el rayado','Dureza','Brinell, Vickers, Rockwell'],
['Resistir golpes, también en frío','Resiliencia (tenacidad al impacto)','Charpy'],
['Soportar cargas que se repiten millones de veces','Resistencia a la fatiga','Fatiga (solo teoría)']])}
<p>Además cuentan la <b>densidad</b> (aviones, coches), la <b>resistencia a la corrosión</b>, la conductividad, la facilidad para fabricar la pieza, el coste y si el material es <b>reciclable</b>.</p>
${ev('en el ejercicio competencial no basta con el número: hay que comparar con el dato del enunciado y concluir («σ &lt; σₑ, luego no queda deformación permanente»).')}`,go:{tab:'estructura',l:'Simulación 1 · Propiedades',quiz:'teoria'}},
/* ---------- 2 ---------- */
{id:'redes',g:1,t:'Estructura cristalina: redes BCC y FCC',k:'Teoría PAU',html:()=>`
<p>Los metales son <b>sólidos cristalinos</b>: sus átomos, unidos por <b>enlace metálico</b> (iones positivos en una «nube» de electrones libres), se colocan ordenados y repiten un mismo motivo en las tres direcciones. La unidad más pequeña que se repite es la <b>celda unidad</b>; su arista es el <b>parámetro de red a</b>.</p>
${fig(FIG.celdas(),'Celdas unidad cúbica centrada en el cuerpo (BCC) y cúbica centrada en las caras (FCC).')}
${tbl(['','BCC (cúbica centrada en el cuerpo)','FCC (cúbica centrada en las caras)'],[
['Posición de los átomos','8 vértices + 1 en el centro','8 vértices + 1 en el centro de cada cara'],
['Átomos por celda n','8·1/8 + 1 = <b>2</b>','8·1/8 + 6·1/2 = <b>4</b>'],
['Átomos en contacto','En la diagonal del cubo','En la diagonal de una cara'],
['Parámetro de red','a = 4R/√3','a = 4R/√2 = 2√2·R'],
['Índice de coordinación','8','12'],
['Factor de empaquetamiento','0,68','0,74 (el máximo posible)'],
['Ejemplos','Fe-α (hierro a temperatura ambiente), Cr, W, Mo, V','Fe-γ (entre 912 y 1394 °C), Al, Cu, Ni, Au, Ag, Pb'],
['Comportamiento','Más resistentes; fragilizan a baja temperatura','Más dúctiles; siguen siendo tenaces en frío']])}
<p>Algunos metales cambian de red con la temperatura (<b>alotropía</b>): el hierro es BCC (Fe-α) hasta 912 °C, FCC (Fe-γ) hasta 1394 °C y otra vez BCC (Fe-δ) hasta fundir. Este cambio es la base del <b>temple</b> del acero.</p>
${tip('También existe la red hexagonal compacta (HCP: Mg, Zn, Ti), con coordinación 12 y FE 0,74, aunque la PAU se centra en BCC y FCC.')}`,go:{tab:'estructura',l:'Simulación 1 · Redes cristalinas',quiz:'estructura'}},
/* ---------- 3 ---------- */
{id:'calcredes',g:1,t:'Cálculos con la celda unidad',k:'Ejercicio PAU',html:()=>`
${eq('Átomos por celda: vértice 1/8 · cara 1/2 · centro 1<br>Factor de empaquetamiento: FE = n·(4/3)πR³ / a³<br>Densidad: ρ = n·M / (N<sub>A</sub>·a³) · N<sub>A</sub> = 6,022·10²³ átomos/mol')}
${det('Ejemplo · Hierro α (BCC), R = 0,124 nm, M = 55,85 g/mol',`${eq('a = 4R/√3 = 4·0,124/√3 = 0,2864 nm = 2,864·10⁻⁸ cm<br>FE = 2·(4/3)π·0,124³ / 0,2864³ = 0,68<br>ρ = 2·55,85 / (6,022·10²³·(2,864·10⁻⁸)³) = 7,90 g/cm³')}`)}
${det('Ejemplo · Cobre (FCC), R = 0,128 nm, M = 63,55 g/mol',`${eq('a = 2√2·R = 2√2·0,128 = 0,3620 nm<br>ρ = 4·63,55 / (6,022·10²³·(3,620·10⁻⁸)³) = 8,90 g/cm³')}`)}
${warn('Cuidado con las unidades: para obtener g/cm³ pasa a de nm a cm (1 nm = 10⁻⁷ cm) antes de elevar al cubo.')}`,go:{tab:'estructura',l:'Simulación 1 · Calcula la celda',quiz:'estructura'}},
/* ---------- 4 ---------- */
{id:'propiedades',g:2,t:'Propiedades mecánicas',k:'Teoría PAU',html:()=>`
${tbl(['Propiedad','Definición','Ejemplo'],[
['<b>Elasticidad</b>','Capacidad de recuperar la forma inicial al retirar la fuerza que lo deforma','Muelle de acero, goma'],
['<b>Plasticidad</b>','Capacidad de quedar deformado de forma permanente sin romperse. Si es en hilos, <b>ductilidad</b>; si es en láminas, <b>maleabilidad</b>','Cobre en hilos, papel de aluminio'],
['<b>Cohesión</b>','Resistencia que oponen los átomos a separarse; depende de las fuerzas de enlace','Alta en los metales y cerámicas'],
['<b>Dureza</b>','Resistencia a ser rayado o penetrado por otro material','Diamante, acero templado'],
['<b>Tenacidad</b>','Capacidad de absorber energía (deformándose) antes de romper','Acero de construcción'],
['<b>Fragilidad</b>','Romper sin apenas deformación plástica previa; es lo contrario de la tenacidad','Vidrio, fundición gris'],
['<b>Fatiga</b>','Rotura por cargas que se repiten muchas veces, aunque sean menores que el límite elástico','Ejes, alas de avión, muelles'],
['<b>Resiliencia</b>','Energía que absorbe un material al romperse por un golpe, por unidad de sección (J/cm²)','Se mide con el péndulo de Charpy']])}
${warn('Dureza no es lo mismo que tenacidad: un acero templado es muy duro, pero frágil; el vidrio es duro y frágil.')}
${tip('Otras propiedades: densidad, conductividad térmica y eléctrica, dilatación, resistencia a la corrosión, maquinabilidad, colabilidad y soldabilidad.')}`,go:{tab:'estructura',l:'Simulación 1 · Propiedades animadas',quiz:'estructura'}},
/* ---------- 5 ---------- */
{id:'esfuerzos',g:2,t:'Esfuerzo, deformación y ley de Hooke',k:'Ejercicio PAU',html:()=>`
<p>Un <b>esfuerzo</b> es una fuerza exterior que tiende a deformar un cuerpo: <b>tracción</b> (estira), <b>compresión</b> (aplasta), <b>flexión</b> (dobla), <b>torsión</b> (retuerce) y <b>cortadura o cizalladura</b> (corta).</p>
${eq('Tensión (esfuerzo unitario): σ = F/S₀ · en N/mm² = MPa<br>Deformación unitaria: ε = ΔL/L₀ = (L − L₀)/L₀ · adimensional (o en %)<br>Ley de Hooke (zona elástica): σ = E·ε')}
<p>El <b>módulo de elasticidad o de Young E</b> mide la <b>rigidez</b>: cuanto mayor es, menos se deforma el material con la misma tensión. Acero ≈ 210 GPa, cobre ≈ 117 GPa, titanio ≈ 110 GPa, aluminio ≈ 70 GPa.</p>
${tbl(['Magnitud','Unidad SI','Equivalencias útiles'],[['Fuerza F','N','1 kp = 9,81 N'],['Sección S','m² (se usa mm²)','1 mm² = 10⁻⁶ m²'],['Tensión σ y módulo E','Pa (se usan MPa y GPa)','1 MPa = 1 N/mm² = 10⁶ Pa · 1 GPa = 1000 MPa'],['Deformación ε','sin unidades','0,01 = 1 %']])}
${det('Ejemplo',`<p>Una barra de acero (E = 210 GPa) de 10 mm de diámetro y 2 m soporta 12 000 N. ¿Cuánto se alarga?</p>${eq('S = π·10²/4 = 78,54 mm² ⇒ σ = 12 000/78,54 = 152,8 MPa<br>ε = σ/E = 152,8/210 000 = 7,28·10⁻⁴ ⇒ ΔL = ε·L₀ = 7,28·10⁻⁴·2000 = 1,46 mm')}`)}
${warn('Pasa E a MPa (210 GPa = 210 000 MPa) antes de dividir: es el error de unidades más frecuente.')}`,go:{tab:'traccion',l:'Simulación 2 · Ensayo de tracción',quiz:'traccion'}},
/* ---------- 6 ---------- */
{id:'traccion',g:3,t:'El ensayo de tracción',k:'Teoría PAU',html:()=>`
<p>Es el ensayo más importante: se estira una <b>probeta normalizada</b> con una fuerza que crece lentamente hasta romperla, midiendo a la vez la fuerza F y el alargamiento ΔL.</p>
${fig(FIG.probeta(),'Probeta de tracción: sección S₀ = π·d₀²/4 y longitud entre marcas L₀.')}
<ol><li>Se mide la probeta (d₀ y L₀) y se marcan las referencias.</li><li>Se sujeta por las cabezas en las mordazas de la máquina universal de ensayos.</li><li>Se aplica una fuerza de tracción creciente y se registra F frente a ΔL.</li><li>Tras la rotura, se juntan los trozos y se miden L<sub>u</sub> y d<sub>u</sub>.</li></ol>
<p>Dividiendo la fuerza entre la sección inicial y el alargamiento entre la longitud inicial se obtiene el <b>diagrama tensión-deformación</b> (σ–ε), que ya no depende del tamaño de la probeta y caracteriza el material.</p>
${tip('Las probetas proporcionales cumplen L₀ = 5,65·√S₀, para que los alargamientos de probetas distintas sean comparables.')}`,go:{tab:'traccion',l:'Simulación 2 · Estira la probeta',quiz:'traccion'}},
/* ---------- 7 ---------- */
{id:'diagrama',g:3,t:'El diagrama tensión-deformación',k:'Ejercicio PAU',html:()=>`
${fig(FIG.curva(),'Diagrama σ–ε de un acero de construcción, con sus zonas.')}
${tbl(['Zona o punto','Qué ocurre'],[
['<b>Zona elástica</b> (proporcional)','σ y ε son proporcionales (Hooke). Al quitar la carga, la probeta recupera su longitud. Termina en el <b>límite de proporcionalidad</b> y el <b>límite elástico σₑ</b>'],
['<b>Fluencia</b>','En algunos aceros, la probeta se alarga sin que suba la carga'],
['<b>Zona plástica</b> (deformación uniforme)','La deformación es permanente; el material se endurece (acritud) y la tensión sube hasta la <b>resistencia a la tracción σᵣ</b> (carga máxima)'],
['<b>Estricción</b>','La deformación se concentra en una zona que se estrecha (cuello); la carga baja hasta la <b>rotura</b>']])}
${eq('Límite elástico: σₑ = Fₑ/S₀ · Resistencia a la tracción: σᵣ = F<sub>máx</sub>/S₀<br>Alargamiento de rotura: A = (L<sub>u</sub> − L₀)/L₀ · 100 (%)<br>Estricción: Z = (S₀ − S<sub>u</sub>)/S₀ · 100 (%)')}
<p>Si un material no tiene un límite elástico claro se usa el <b>límite elástico convencional</b> σ<sub>0,2</sub>: la tensión que deja una deformación permanente del 0,2 %.</p>
<p><b>¿Queda deformación permanente?</b> Compara la tensión de trabajo con σₑ: si σ ≤ σₑ, el material recupera su forma; si σ &gt; σₑ, queda deformado. En diseño se trabaja muy por debajo de σₑ, con un <b>coeficiente de seguridad</b> n: σ<sub>trabajo</sub> = σₑ/n.</p>
${tip('Al descargar desde la zona plástica, la probeta recupera solo la parte elástica (una recta paralela a la de Hooke) y conserva el resto como deformación permanente. Pruébalo con el botón «Descargar» de la simulación.')}`,go:{tab:'traccion',l:'Simulación 2 · Diagrama σ–ε',quiz:'traccion'}},
/* ---------- 8 ---------- */
{id:'brinell',g:4,t:'Dureza Brinell',k:'Ejercicio PAU',html:()=>`
${fig(FIG.brinell(),'Ensayo Brinell: la bola de diámetro D deja una huella de diámetro d y profundidad f.')}
<p>Se presiona una <b>bola de acero templado o de metal duro</b> de diámetro D con una carga P durante un tiempo t (10–30 s) y se mide el diámetro d de la huella. La dureza es la carga dividida entre la superficie del casquete esférico.</p>
${eq('HB = P/S = P/(π·D·f) · f = (D − √(D² − d²))/2<br><b>HB = 2P / [π·D·(D − √(D² − d²))]</b> (P en kp, D y d en mm ⇒ kp/mm²)<br>Carga: <b>P = K·D²</b>')}
${tbl(['Constante K','Materiales'],[['30','Aceros y fundiciones'],['10','Cobre, latones, bronces, aleaciones de aluminio'],['5','Aleaciones blandas'],['2,5 y 1','Metales muy blandos (estaño, plomo)']])}
<p>Para que el ensayo sea válido, la huella debe cumplir <b>0,25·D ≤ d ≤ 0,6·D</b> (muchos libros dan D/4 &lt; d &lt; D/2). Si no, se cambia K o la bola.</p>
<p><b>Expresión normalizada:</b> <b>250 HB 10 3000 15</b> = dureza 250, bola de 10 mm, carga de 3000 kp, aplicada 15 s. Si la bola es de 10 mm, la carga de 3000 kp y el tiempo de 10–15 s, puede escribirse solo «250 HB».</p>
${ev('escribe la fórmula, sustituye con unidades y da la dureza como número seguido de HB o en kp/mm². Si te dan la carga en N, pásala a kp dividiendo entre 9,81.')}`,go:{tab:'dureza',l:'Simulación 3 · Ensayo Brinell',quiz:'dureza'}},
/* ---------- 9 ---------- */
{id:'vickers',g:4,t:'Dureza Vickers y Rockwell',k:'Ejercicio PAU',html:()=>`
<h4>Vickers</h4>
${fig(FIG.vickers(),'Ensayo Vickers: pirámide de diamante de base cuadrada y 136° entre caras opuestas.')}
${eq('<b>HV = 1,8544·P/d²</b> · d = (d₁ + d₂)/2 (P en kp, d en mm)<br>Expresión: 600 HV 30 15 (dureza, carga en kp, tiempo en s)')}
<p>Como el penetrador es siempre el mismo y de diamante, sirve para materiales blandos y muy duros y para piezas delgadas o capas superficiales (con cargas pequeñas).</p>
<h4>Rockwell</h4>
${fig(FIG.rockwell(),'Ensayo Rockwell: se mide la profundidad permanente e en tres pasos.')}
<p>No se mide la huella, sino su <b>profundidad</b>, y se lee directamente en el reloj de la máquina; es rápido y se usa en el control de fabricación.</p>
${tbl(['Escala','Penetrador','Carga total','Fórmula','Uso'],[['<b>HRC</b>','Cono de diamante de 120°','10 + 140 = 150 kp','HRC = 100 − e/0,002','Materiales duros (aceros templados)'],['<b>HRB</b>','Bola de acero de 1/16"','10 + 90 = 100 kp','HRB = 130 − e/0,002','Materiales más blandos (aceros recocidos, latón)']])}
${tip('Cada unidad Rockwell equivale a 0,002 mm de penetración. Más penetración, menos dureza.')}`,go:{tab:'dureza',l:'Simulación 3 · Vickers y Rockwell',quiz:'dureza'}},
/* ---------- 10 ---------- */
{id:'charpy',g:4,t:'Resiliencia: el péndulo de Charpy',k:'Ejercicio PAU',html:()=>`
${fig(FIG.charpy(),'Péndulo de Charpy: se suelta desde el ángulo α, rompe la probeta y sube hasta β.')}
<p>Un péndulo de masa m y brazo L se suelta desde una altura h y rompe de un golpe una <b>probeta entallada</b> (10 × 10 × 55 mm). La energía que pierde el péndulo es la que ha absorbido la probeta al romperse.</p>
${eq('E = m·g·(h − h′) · h = L·(1 − cos α) · h′ = L·(1 − cos β)<br><b>E = m·g·L·(cos β − cos α)</b> (ángulos desde la vertical de reposo)<br><b>Resiliencia ρ = E/S</b> (J/cm² o J/mm²) · entalla en V de 2 mm: S = 80 mm² · en U de 5 mm: S = 50 mm²')}
${fig(FIG.transicion(),'Energía absorbida frente a la temperatura en un acero BCC y en un inoxidable FCC.')}
<p>Los metales <b>BCC</b> (aceros al carbono) tienen una <b>temperatura de transición dúctil-frágil</b>: por debajo se rompen casi sin absorber energía. Los <b>FCC</b> (inoxidables austeníticos, aluminio, cobre) no la tienen. Por eso se ensaya a la temperatura de servicio (barcos, depósitos criogénicos, estructuras en frío).</p>
${warn('Si el enunciado mide los ángulos desde la horizontal, conviértelos (o usa senos). Comprueba siempre que β &lt; α.')}`,go:{tab:'charpy',l:'Simulación 4 · Péndulo de Charpy',quiz:'charpy'}},
/* ---------- 11 ---------- */
{id:'termicos',g:5,t:'Tratamientos térmicos',k:'Teoría PAU',html:()=>`
<p>Modifican la <b>estructura interna</b> (no la composición) mediante ciclos de calentamiento, mantenimiento y enfriamiento. El factor decisivo es la <b>velocidad de enfriamiento</b>.</p>
${fig(FIG.ciclos(),'Ciclos temperatura-tiempo orientativos de los tratamientos térmicos del acero.')}
${tbl(['Tratamiento','Cómo se hace','Para qué'],[
['<b>Temple</b>','Calentar por encima de la temperatura de austenización, mantener y enfriar muy rápido (agua, aceite)','Aumentar la dureza y la resistencia (martensita); el acero queda frágil y con tensiones'],
['<b>Revenido</b>','Después del temple: calentar por debajo de la temperatura de austenización y enfriar','Eliminar tensiones y aumentar la tenacidad, perdiendo algo de dureza'],
['<b>Recocido</b>','Calentar, mantener y enfriar muy lentamente (dentro del horno)','Ablandar, aumentar la ductilidad y eliminar tensiones y acritud'],
['<b>Normalizado</b>','Calentar algo por encima de la austenización y enfriar al aire en calma','Afinar y uniformizar el grano; dejar el acero en su estado «normal»']])}
${tip('Temple + revenido = «bonificado»: el acero queda resistente y tenaz a la vez.')}`,go:{tab:'tratamientos',l:'Simulación 5 · Tratamientos térmicos',quiz:'tratamientos'}},
/* ---------- 12 ---------- */
{id:'termoquimicos',g:5,t:'Tratamientos termoquímicos y superficiales',k:'Teoría PAU',html:()=>`
<p>Los <b>termoquímicos</b> cambian la <b>composición de la superficie</b> añadiendo elementos mientras se calienta la pieza: se consigue una superficie dura y resistente al desgaste con un núcleo tenaz.</p>
${fig(FIG.capa(),'Capas que dejan la cementación, la nitruración y el cromado.')}
${tbl(['Tratamiento','Elemento y temperatura','Características'],[
['<b>Cementación</b>','Carbono, ≈ 900 °C','Para aceros de bajo carbono; necesita temple posterior. Engranajes, levas'],
['<b>Nitruración</b>','Nitrógeno, ≈ 500 °C','Durezas muy altas, sin temple posterior y con poca deformación; mejora la resistencia a la corrosión'],
['<b>Carbonitruración</b>','Carbono y nitrógeno, ≈ 850 °C','Más rápida que la cementación; para piezas pequeñas; necesita temple']])}
<p>La profundidad de la capa crece con la <b>raíz cuadrada del tiempo</b>: para el doble de capa hace falta cuatro veces más tiempo.</p>
<p>Los <b>superficiales</b> recubren la pieza con otro material sin cambiar su interior:</p>
${tbl(['Tratamiento','Cómo se hace','Para qué'],[['<b>Metalización</b>','Se proyecta un metal fundido y pulverizado (cinc, aluminio…) sobre la superficie','Proteger de la corrosión o recargar piezas desgastadas'],['<b>Cromado</b>','Se deposita cromo por electrolisis','Dureza superficial, resistencia al desgaste y a la corrosión, y aspecto']])}`,go:{tab:'tratamientos',l:'Simulación 5 · Termoquímicos y superficiales',quiz:'tratamientos'}},
/* ---------- 13 ---------- */
{id:'metodo',g:6,t:'Cómo resolver el Ejercicio 4 de la PAU',k:'Ejercicio PAU',html:()=>`
<ol><li><b>Lee el contexto</b> y anota los datos con sus unidades. Pasa todo a N, mm, MPa, kp o J según la fórmula.</li>
<li>Escribe la <b>fórmula</b> antes de sustituir.</li>
<li>Sustituye <b>con unidades</b> y da el resultado con su unidad (MPa = N/mm², J, J/cm², kp/mm²; ε sin unidades).</li>
<li><b>Interpreta</b>: compara con el dato de referencia (σₑ, la dureza o la resiliencia exigida) y responde con una frase.</li></ol>
${det('Respuesta modelo · Ejercicio 4 del modelo de la UCLM',`<p>Cable de un puente colgante: probeta de d₀ = 12 mm y L₀ = 100 mm; F<sub>máx</sub> = 22 000 N; ΔL = 8,5 mm; empieza a deformarse plásticamente a 250 MPa.</p>${eq('a) S₀ = π·12²/4 = 113,10 mm² ⇒ σ<sub>máx</sub> = 22 000/113,10 = <b>194,5 MPa</b> (N/mm²)<br>b) 194,5 MPa &lt; 250 MPa ⇒ <b>no</b> se supera el límite elástico: no queda deformación permanente<br>c) ε = ΔL/L₀ = 8,5/100 = <b>0,085</b> (adimensional) = 8,5 %')}`)}
${ev('se valoran el planteamiento, las fórmulas, el resultado y las unidades. Un resultado sin unidad cuenta como error de unidades.')}`,go:{tab:'retos',l:'Ir al Simulacro PAU',quiz:'evau'}},
/* ---------- 14 ---------- */
{id:'problemas',g:6,t:'Problemas resueltos tipo PAU',k:'Ejercicio PAU',html:()=>`
<p>Intenta resolver cada problema antes de abrir la solución.</p>
${det('Problema 1 · Tracción y Hooke (2,5 p)',`<p>Una probeta de acero de 10 mm de diámetro y 50 mm entre marcas se ensaya a tracción. Con 15 700 N se alarga 0,048 mm (zona elástica). El límite elástico se alcanza con 21 600 N y la carga máxima es de 33 000 N. Calcula E, σₑ y σᵣ.</p>${eq('S₀ = π·10²/4 = 78,54 mm²<br>σ = 15 700/78,54 = 199,9 MPa · ε = 0,048/50 = 9,6·10⁻⁴ ⇒ E = σ/ε = 208 229 MPa ≈ <b>208 GPa</b><br>σₑ = 21 600/78,54 = <b>275 MPa</b> · σᵣ = 33 000/78,54 = <b>420 MPa</b>')}`)}
${det('Problema 2 · Alargamiento y estricción (2,5 p)',`<p>Tras romper la probeta anterior, la longitud entre marcas es de 61 mm y el diámetro en la rotura, 6 mm. Calcula el alargamiento de rotura y la estricción.</p>${eq('A = (61 − 50)/50·100 = <b>22 %</b><br>S<sub>u</sub> = π·6²/4 = 28,27 mm² ⇒ Z = (78,54 − 28,27)/78,54·100 = <b>64 %</b>')}`)}
${det('Problema 3 · Brinell (2,5 p)',`<p>En un ensayo Brinell con bola de 10 mm y K = 30 se obtiene una huella de 4 mm durante 15 s. Calcula la carga, la dureza y escribe la expresión normalizada. ¿Es válido el ensayo?</p>${eq('P = K·D² = 30·10² = 3000 kp<br>HB = 2·3000/[π·10·(10 − √(100 − 16))] = 6000/(π·10·0,8348) = <b>228,8 kp/mm²</b><br>Expresión: <b>229 HB 10 3000 15</b> · 2,5 ≤ 4 ≤ 6 ⇒ válido')}`)}
${det('Problema 4 · Vickers y Rockwell (2,5 p)',`<p>a) Un ensayo Vickers con 30 kp deja diagonales de 0,40 y 0,42 mm. Calcula HV. b) En un ensayo HRC la penetración permanente es de 0,08 mm. Calcula la dureza.</p>${eq('a) d = 0,41 mm ⇒ HV = 1,8544·30/0,41² = <b>330,9 HV</b><br>b) HRC = 100 − 0,08/0,002 = <b>60 HRC</b>')}`)}
${det('Problema 5 · Charpy (2,5 p)',`<p>Un péndulo de 25 kg y 0,9 m de brazo se suelta desde 160° y sube hasta 70° tras romper una probeta con entalla en V (S = 80 mm²). Calcula la energía absorbida y la resiliencia.</p>${eq('E = 25·9,81·0,9·(cos 70° − cos 160°) = 220,73·(0,3420 + 0,9397) = <b>282,9 J</b><br>ρ = 282,9 J/0,8 cm² = <b>353,6 J/cm²</b> (3,54 J/mm²)')}`)}
${det('Problema 6 · Teoría (2,5 p)',`<p>a) Define dureza, tenacidad y fragilidad. b) ¿Para qué sirve el revenido y cuándo se aplica? c) Diferencia entre cementación y nitruración.</p><p><b>a)</b> Dureza: resistencia a ser rayado o penetrado. Tenacidad: capacidad de absorber energía antes de romper. Fragilidad: romper sin deformación plástica apreciable.</p><p><b>b)</b> Después del temple, para eliminar tensiones y ganar tenacidad a costa de algo de dureza.</p><p><b>c)</b> La cementación añade carbono a ≈ 900 °C y necesita temple posterior; la nitruración añade nitrógeno a ≈ 500 °C, no necesita temple y deforma menos la pieza.</p>`)}`,go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
/* ---------- 15 ---------- */
{id:'banco',g:6,t:'Banco de problemas tipo PAU (3 por laboratorio)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'evau'}},
/* ---------- 16 ---------- */
{id:'formulario',g:6,t:'Formulario',html:()=>`
${tbl(['Tema','Fórmulas'],[
['Redes','BCC: n = 2, a = 4R/√3, FE 0,68 · FCC: n = 4, a = 2√2·R, FE 0,74 · ρ = n·M/(N<sub>A</sub>·a³)'],
['Tracción','σ = F/S₀ (MPa = N/mm²) · ε = ΔL/L₀ · σ = E·ε'],
['Límites','σₑ = Fₑ/S₀ · σᵣ = F<sub>máx</sub>/S₀ · σ<sub>trabajo</sub> = σₑ/n'],
['Ductilidad','A = (L<sub>u</sub> − L₀)/L₀·100 · Z = (S₀ − S<sub>u</sub>)/S₀·100'],
['Brinell','HB = 2P/[π·D·(D − √(D² − d²))] · P = K·D² · 0,25D ≤ d ≤ 0,6D · «HB D P t»'],
['Vickers','HV = 1,8544·P/d² · d = (d₁ + d₂)/2'],
['Rockwell','HRC = 100 − e/0,002 · HRB = 130 − e/0,002 (e en mm)'],
['Charpy','E = m·g·L·(cos β − cos α) · ρ = E/S · S = 80 mm² (V) o 50 mm² (U)']])}
<h4>Unidades</h4>
${tbl(['Conversión','Valor'],[['1 MPa','1 N/mm² = 10⁶ Pa'],['1 GPa','1000 MPa'],['1 kp','9,81 N'],['1 kp/mm²','9,81 MPa'],['1 J/cm²','0,01 J/mm²'],['1 nm','10⁻⁹ m = 10⁻⁷ cm']])}`}
];
return {GRP,SABERES,SEC};
};
