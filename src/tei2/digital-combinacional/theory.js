/* ===== Recorrido teórico D.2 · Electrónica digital combinacional · contenido ===== */
LAB.theory=function(h){
const {eq,tip,warn,ev,tbl,fig,det}=h;
const ov=x=>`<span class="ov">${x}</span>`;
/* mapas con la numeración de las casillas, mapas con grupos y circuitos sintetizados con el motor */
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const kIdx=n=>FIG.kmap(n,['A','B','C','D'].slice(0,n),Array.from({length:1<<n},(_,k)=>String(k)),{idx:false,lbl:`Numeración de un mapa de ${n} variables`});
const kG=(n,on,dc,groups,lbl)=>FIG.kmap(n,['A','B','C','D'].slice(0,n),Array.from({length:1<<n},(_,k)=>on.includes(k)?1:dc.includes(k)?'x':0),{groups,lbl});
const circ=(f,st,lbl)=>{const e=LG.parse(f),vs=LG.vars(e),s=LG.split(LG.table(e,vs));return FIG.circuit(LG.net(LG.minimize(s.ones,s.dcs,vs.length),vs,st,LG.minimize(s.zeros,s.dcs,vs.length)),vs,{lbl})};
const GRP=['Punto de partida','Numeración','Puertas y álgebra de Boole','Funciones lógicas','Diseño','Ampliación','Práctica y consulta'];
/* [saber, apartado, laboratorio, test, tipo] */
const SABERES=[
 ['Señales analógicas y digitales','senales','numeracion','teoria','t'],
 ['Conversiones entre los sistemas binario, decimal, octal y hexadecimal','numeracion','numeracion','numeracion','p'],
 ['Suma binaria','aritmetica','numeracion','numeracion','p'],
 ['Puertas lógicas OR, AND, NOT, NOR, NAND, XOR y XNOR, con sus tablas de verdad y su simbología DIN y ASA','puertas','puertas','puertas','t'],
 ['Álgebra de Boole: postulados, teoremas y leyes de De Morgan','boole','puertas','puertas','t'],
 ['Funciones lógicas: tabla de verdad y primera y segunda forma canónica','funciones','tabla','tabla','t'],
 ['Obtención de una función a partir de un enunciado de hasta cuatro entradas','funciones','tabla','tabla','p'],
 ['Simplificación por mapas de Karnaugh (mintérminos, hasta cuatro entradas)','karnaugh','karnaugh','karnaugh','p'],
 ['Funciones incompletas: indiferencias','indiferencias','karnaugh','karnaugh','p'],
 ['Diseño de circuitos a partir de una función o de una tabla de verdad','diseno','diseno','diseno','p'],
 ['Adaptación a puertas NAND o NOR y a puertas de dos entradas','universales','diseno','diseno','p'],
 ['Bloques combinacionales: decodificador, codificador, multiplexor y sumador (ampliación)','bloques','bloques','calculos','t'],
 ['Diferencia entre circuitos combinacionales y secuenciales','secuencial','bloques','teoria','t'],
 ['El ejercicio de electrónica digital de la PAU','metodo','calculos','evau','p']];
const SEC=[
/* ---------- 0 ---------- */
{id:'inicio',g:0,t:'Ficha de la materia y ruta de estudio',html:()=>`
<p>Este recorrido cubre el saber básico <b>«Electrónica digital combinacional. Diseño y simplificación: mapas de Karnaugh. Experimentación en simuladores»</b> del bloque D (Sistemas eléctricos y electrónicos) de <b>Tecnología e Ingeniería II</b> en Castilla-La Mancha. Se relaciona con el criterio de evaluación <b>4.5</b>: experimentar y diseñar circuitos combinacionales y secuenciales físicos y simulados aplicando fundamentos de la electrónica digital, comprendiendo su funcionamiento en el diseño de soluciones tecnológicas.</p>
<div class="evaubox evau2627"><b>📌 PAU 2026-27</b> (documento informativo de la UCLM para el curso 2026-27; más abajo, cómo era en 2025-26)
<ul>
<li><b>Bloque 6 · Electrónica digital (D.2 y D.3):</b> peso orientativo de <b>14 sobre 100</b>.</li>
<li><b>Estructura del examen:</b> 4 ejercicios de 2,5 puntos. Dos tienen opción a o b, con las dos opciones del mismo bloque; los otros dos no tienen opciones y al menos uno es competencial. Los bloques cambian de un examen a otro y los de más peso salen más a menudo.</li>
<li><b>Ejercicios prácticos (D.2):</b> cambios de base (binario, decimal, octal y hexadecimal); simplificación por Karnaugh de hasta cuatro variables; diseño a partir de minitérminos o de la tabla de verdad, en DIN o ASA, también solo con NAND o NOR o con puertas de dos entradas; obtener la función de un enunciado de hasta cuatro entradas, con indiferencias.</li><li><b>Cambio respecto a 2025-26:</b> la electrónica digital ya forma parte del modelo de examen.</li>
<li><b>Unidades:</b> el error de unidad incluye el prefijo (de pico a tera). La penalización global es la misma que en 2025-26.</li>
<li><b>Para practicar:</b> en el simulacro PAU elige la convocatoria «2026-27 · provisional». Sus bloques se sortean por su peso; no es un examen modelo oficial.</li>
</ul></div>
<div class="evaubox"><b>📌 Cómo se evalúa en la PAU de Castilla-La Mancha</b> (según el documento informativo de la UCLM, curso 2025-26)
<ul>
<li><b>Peso:</b> la electrónica digital combinacional y la secuencial forman el bloque 6 de la tabla de pesos, con <b>14 sobre 100</b>, lo mismo que materiales y que neumática.</li>
<li><b>Estructura del examen:</b> 4 ejercicios de 2,5 puntos. Los ejercicios 1, 2 y 3 tienen opción a o b; el 4 es competencial. El modelo de 2025-26 no trae electrónica digital, pero puede salir como opción de cualquiera de los tres primeros ejercicios.</li>
<li><b>Teoría:</b> álgebra de Boole; puertas OR, AND, NOT, NOR, NAND, OR exclusiva y NOR exclusiva con sus tablas de verdad; funciones lógicas en primera y segunda forma canónica. De la parte secuencial, solo la diferencia entre circuitos combinacionales y secuenciales.</li>
<li><b>Ejercicios prácticos:</b> conversiones entre binario, decimal, octal y hexadecimal; simplificación por Karnaugh en mintérminos (sumas de productos) de hasta cuatro entradas; diseño de circuitos a partir de una función canónica o de una tabla de verdad, <b>dibujados con simbología DIN y ASA</b>; adaptación a puertas NAND o NOR, o a puertas de dos entradas; obtención de la función a partir de un enunciado de hasta cuatro entradas, que puede ser incompleta.</li>
<li><b>Ampliación en este laboratorio:</b> suma binaria, BCD, bloques combinacionales y el editor libre de circuitos.</li>
</ul></div>
<h4>Mapa de saberes</h4><!--MAPA-->
<h4>Ruta recomendada</h4>
<ol><li>Numeración (apartados 2 y 3) y Simulación 1.</li><li>Puertas y álgebra de Boole (4 y 5) y Simulación 2.</li><li>Del enunciado a la tabla y las formas canónicas (6) y Simulación 3.</li><li>Karnaugh con indiferencias (7 y 8) y Simulación 4.</li><li>Diseño con NAND, NOR y dos entradas (9 y 10), Simulación 5 y los retos del editor.</li><li>Método de la PAU, problemas resueltos, banco y Simulacro PAU.</li></ol>`,go:{tab:'numeracion',l:'Empezar por la Simulación 1',quiz:'teoria'}},
/* ---------- 1 ---------- */
{id:'senales',g:0,t:'Señales analógicas y digitales',html:()=>`
${fig(FIG.senales(),'Una señal analógica puede tomar cualquier valor; una digital, solo dos.')}
<p>Una señal <b>analógica</b> varía de forma continua y puede tomar cualquier valor (la tensión de un micrófono, la temperatura). Una señal <b>digital</b> solo toma dos valores, que se representan con <b>0 y 1</b> (en un circuito, por ejemplo, 0 V y 5 V). Cada 0 o 1 es un <b>bit</b>; 8 bits forman un <b>byte</b>.</p>
<ul><li><b>Ventajas de lo digital:</b> el ruido no altera la información mientras no confunda un 0 con un 1; se puede guardar, copiar y transmitir sin pérdidas; se procesa con circuitos muy sencillos (puertas lógicas) que se integran por millones en un chip.</li>
<li><b>Lógica positiva:</b> la tensión alta es el 1 y la baja el 0 (es la que se usa aquí).</li>
<li>Para pasar de una señal a otra se usan convertidores <b>A/D</b> (analógico-digital) y <b>D/A</b>.</li></ul>`,go:{tab:'numeracion',l:'Simulación 1 · Numeración',quiz:'teoria'}},
/* ---------- 2 ---------- */
{id:'numeracion',g:1,t:'Sistemas de numeración',k:'Ejercicio PAU',html:()=>`
<p>En un sistema de numeración posicional de base b, cada cifra vale su valor por una potencia de b según su posición.</p>
${tbl(['Sistema','Base','Cifras','Ejemplo'],[['Decimal','10','0 a 9','181 = 1·10² + 8·10¹ + 1·10⁰'],['Binario','2','0 y 1','1011 0101₂'],['Octal','8','0 a 7','265₈'],['Hexadecimal','16','0 a 9 y A (10) a F (15)','B5₁₆']])}
<h4>Conversiones</h4>
<ul><li><b>Base b → decimal:</b> se suman las cifras por las potencias de la base. 1011 0101₂ = 128 + 32 + 16 + 4 + 1 = <b>181</b>; B5₁₆ = 11·16 + 5 = <b>181</b>.</li>
<li><b>Decimal → base b:</b> divisiones sucesivas entre b; los restos, leídos de abajo arriba, son las cifras. 181 ÷ 2 = 90 resto 1; 90 ÷ 2 = 45 resto 0; … ⇒ 10110101₂.</li>
<li><b>Binario ↔ hexadecimal:</b> cada cifra hexadecimal son 4 bits (desde la derecha): 1011 0101 → B 5.</li>
<li><b>Binario ↔ octal:</b> cada cifra octal son 3 bits: 010 110 101 → 2 6 5.</li></ul>
${tbl(['Decimal','Binario','Hex','Decimal','Binario','Hex'],[['0','0000','0','8','1000','8'],['1','0001','1','9','1001','9'],['2','0010','2','10','1010','A'],['3','0011','3','11','1011','B'],['4','0100','4','12','1100','C'],['5','0101','5','13','1101','D'],['6','0110','6','14','1110','E'],['7','0111','7','15','1111','F']])}
<p><b>BCD</b> (decimal codificado en binario): cada cifra decimal se escribe con 4 bits. 95 = 1001 0101 en BCD (en binario natural sería 101 1111). Con n bits se representan 2ⁿ valores, de 0 a 2ⁿ − 1.</p>
${tip('Para pasar de octal a hexadecimal (o al revés), pasa primero por binario.')}`,go:{tab:'numeracion',l:'Simulación 1 · Conversiones',quiz:'numeracion'}},
/* ---------- 3 ---------- */
{id:'aritmetica',g:1,t:'Suma binaria',html:()=>`
${tbl(['A','B','Acarreo de entrada','Suma','Acarreo de salida'],[['0','0','0','0','0'],['0','1','0','1','0'],['1','1','0','0','1'],['1','1','1','1','1']])}
<p>Se suma columna a columna desde la derecha, como en decimal: 1 + 1 = 10 (escribo 0 y me llevo 1); 1 + 1 + 1 = 11 (escribo 1 y me llevo 1).</p>
${eq('&nbsp;&nbsp;1011 0110 (182)<br>+ 0110 1011 (107)<br>= 1 0010 0001 (289)')}
<p>Si el resultado necesita más bits de los disponibles hay <b>desbordamiento</b> (overflow). Para restar, los circuitos suman el <b>complemento a 2</b> del sustraendo (se invierten los bits y se suma 1): así el mismo sumador sirve para sumar y restar.</p>`,go:{tab:'numeracion',l:'Simulación 1 · Suma binaria',quiz:'numeracion'}},
/* ---------- 4 ---------- */
{id:'puertas',g:2,t:'Puertas lógicas: tablas y símbolos ASA y DIN',k:'Teoría PAU',html:()=>`
${fig(FIG.puertas(),'Las siete puertas lógicas en simbología ASA (ANSI, formas distintivas) y DIN (IEC 60617, rectangulares).')}
${tbl(['A','B','AND','OR','NAND','NOR','XOR','XNOR'],[['0','0','0','0','1','1','0','1'],['0','1','0','1','1','0','1','0'],['1','0','0','1','1','0','1','0'],['1','1','1','1','0','0','0','1']])}
<ul><li><b>NOT</b> (inversor): S = ${ov('A')}. Invierte la entrada.</li>
<li><b>AND</b> (Y, producto lógico): S = A·B. Vale 1 solo si todas las entradas valen 1.</li>
<li><b>OR</b> (O, suma lógica): S = A + B. Vale 1 si alguna entrada vale 1.</li>
<li><b>NAND</b> y <b>NOR</b>: AND y OR seguidas de una NOT: S = ${ov('A·B')} y S = ${ov('A + B')}.</li>
<li><b>XOR</b> (O exclusiva): S = A ⊕ B = ${ov('A')}·B + A·${ov('B')}. Vale 1 si las entradas son distintas.</li>
<li><b>XNOR</b> (NOR exclusiva o equivalencia): S = ${ov('A ⊕ B')}. Vale 1 si son iguales.</li></ul>
${ev('el documento de la UCLM pide dibujar los circuitos con simbología <b>DIN y ASA</b>. En DIN (IEC) cada puerta es un rectángulo con su signo: & (AND), ≥1 (OR), =1 (XOR), 1 (NOT); la negación es un circulito en la salida. En la simulación de diseño y en el editor puedes cambiar de una a otra.')}`,go:{tab:'puertas',l:'Simulación 2 · Puertas',quiz:'puertas'}},
/* ---------- 5 ---------- */
{id:'boole',g:2,t:'Álgebra de Boole',k:'Teoría PAU',html:()=>`
<p>El álgebra de Boole trabaja con variables que solo valen 0 o 1 y tres operaciones: suma (+, OR), producto (·, AND) y complemento (negación, NOT).</p>
${tbl(['Propiedad','Suma','Producto'],[['Elemento neutro','A + 0 = A','A·1 = A'],['Elemento nulo','A + 1 = 1','A·0 = 0'],['Complemento',`A + ${ov('A')} = 1`,`A·${ov('A')} = 0`],['Idempotencia','A + A = A','A·A = A'],['Conmutativa','A + B = B + A','A·B = B·A'],['Asociativa','A + (B + C) = (A + B) + C','A·(B·C) = (A·B)·C'],['Distributiva','A + B·C = (A + B)·(A + C)','A·(B + C) = A·B + A·C'],['Absorción','A + A·B = A','A·(A + B) = A'],['Involución',`${ov(ov('A'))} = A`,''],['Otra muy útil',`A + ${ov('A')}·B = A + B`,`A·(${ov('A')} + B) = A·B`]])}
<h4>Leyes de De Morgan</h4>
${eq(`${ov('A + B')} = ${ov('A')}·${ov('B')} · ${ov('A·B')} = ${ov('A')} + ${ov('B')}<br>«Se rompe la barra y cambia la operación»`)}
${det('Ejemplo · Simplificar con el álgebra',`<p>F = A·B + A·${ov('B')} + ${ov('A')}·B = A·(B + ${ov('B')}) + ${ov('A')}·B = A + ${ov('A')}·B = <b>A + B</b>.</p>`)}
${warn(`${ov('A + B')} no es ${ov('A')} + ${ov('B')}: compruébalo en la simulación 2 con el «error típico».`)}`,go:{tab:'puertas',l:'Simulación 2 · Comprueba una ley',quiz:'puertas'}},
/* ---------- 6 ---------- */
{id:'funciones',g:3,t:'Funciones lógicas y formas canónicas',k:'Ejercicio PAU',html:()=>`
<p>Una función lógica da el valor de la salida para cada combinación de las entradas. Se puede expresar con su <b>tabla de verdad</b> (con n variables, 2ⁿ filas) o con una expresión.</p>
<h4>Del enunciado a la tabla</h4>
<ol><li>Identifica las entradas y la salida y decide qué significa el 1 en cada una.</li><li>Escribe las 2ⁿ combinaciones en orden binario (la primera variable es la de más peso).</li><li>Para cada fila decide la salida leyendo el enunciado. Si la combinación es imposible, pon X.</li></ol>
<h4>Formas canónicas</h4>
<ul><li><b>Primera forma canónica</b> (suma de mintérminos): un producto por cada fila con salida 1, con la variable directa si vale 1 y negada si vale 0. Se abrevia F = Σm(…).</li>
<li><b>Segunda forma canónica</b> (producto de maxtérminos): una suma por cada fila con salida 0, con la variable directa si vale 0 y negada si vale 1. Se abrevia F = ΠM(…).</li></ul>
${det('Ejemplo · Votación de un jurado de tres',`<p>F = 1 si al menos dos votan a favor: filas 3, 5, 6 y 7.</p>${eq(`F = Σm(3, 5, 6, 7) = ${ov('A')}·B·C + A·${ov('B')}·C + A·B·${ov('C')} + A·B·C<br>F = ΠM(0, 1, 2, 4) = (A + B + C)·(A + B + ${ov('C')})·(A + ${ov('B')} + C)·(${ov('A')} + B + C)`)}`)}`,go:{tab:'tabla',l:'Simulación 3 · Del enunciado a la tabla',quiz:'tabla'}},
/* ---------- 7 ---------- */
{id:'karnaugh',g:3,t:'Simplificación con mapas de Karnaugh',k:'Ejercicio PAU',html:()=>`
<p>Un mapa de Karnaugh es la tabla de verdad dibujada como una cuadrícula en la que las casillas vecinas solo se diferencian en una variable. Por eso filas y columnas siguen el <b>código Gray</b>: 00, 01, 11, 10. Los bordes opuestos también son vecinos.</p>
<div class="figrow">${fig(kIdx(3),'Mapa de 3 variables: número de mintérmino de cada casilla.')}${fig(kIdx(4),'Mapa de 4 variables: las filas 3 y 4 y las columnas 3 y 4 van cambiadas (código Gray).')}</div>
${kf(FIG.kEjemplo(),'Las cuatro esquinas forman un grupo: F = B·D + B̅·D̅.')}
<h4>Reglas para agrupar los unos</h4>
<ol><li>Los grupos son rectángulos de 1, 2, 4, 8 o 16 casillas (potencias de 2).</li><li>Cada grupo lo más grande posible, aunque se solape con otros.</li><li>El menor número de grupos que cubra todos los unos.</li><li>De cada grupo se escribe un producto solo con las variables que <b>no cambian</b> dentro de él (directa si vale 1, negada si vale 0).</li><li>La función simplificada es la suma de esos productos.</li></ol>
<p>Un grupo de 2ᵏ casillas elimina k variables: con 4 variables, una pareja deja un producto de 3 variables; un cuarteto, de 2; un octeto, de 1.</p>
${det('Ejemplo · Votación de un jurado de tres',`<p>F = Σm(3, 5, 6, 7). Ningún cuarteto es posible: tres parejas que se solapan en la casilla 7.</p>${kf(kG(3,[3,5,6,7],[],[{v:6,m:6},{v:5,m:5},{v:3,m:3}],'Mapa de la votación'),'Tres parejas: A·B, A·C y B·C.')}${eq('F = A·B + A·C + B·C')}`)}
${tip('Agrupando los ceros en vez de los unos se obtiene la función simplificada como producto de sumas. Es útil para montarla con puertas NOR.')}`,go:{tab:'karnaugh',l:'Simulación 4 · Karnaugh',quiz:'karnaugh'}},
/* ---------- 8 ---------- */
{id:'indiferencias',g:3,t:'Funciones incompletas: indiferencias',k:'Ejercicio PAU',html:()=>`
<p>Si una combinación de entradas no puede darse nunca (dos sensores que no pueden estar activos a la vez, o los códigos 10 a 15 en BCD), su salida no importa: es una <b>indiferencia</b> y se marca con X (o con d en la lista: F = Σm(…) + d(…)).</p>
<p>Al simplificar, cada X se toma como 1 si permite hacer un grupo más grande, y como 0 si no. Nunca se hace un grupo solo de X.</p>
${det('Ejemplo · Dígito BCD mayor o igual que 6',`<p>F = Σm(6, 7, 8, 9) + d(10, 11, 12, 13, 14, 15). Con las indiferencias, los unos 8 y 9 entran en un octeto (A = 1) y el 6 y el 7 en un cuarteto (B·C):</p>${kf(kG(4,[6,7,8,9],[10,11,12,13,14,15],[{v:8,m:8},{v:6,m:6}],'Mapa del dígito BCD mayor o igual que 6'),'Las X de las filas 10 a 15 permiten un octeto (A) y un cuarteto (B·C).')}${eq('F = A + B·C')}<p>Sin indiferencias haría falta F = A·${ov('B')}·${ov('C')} + ${ov('A')}·B·C: mucho más larga.</p>`)}`,go:{tab:'karnaugh',l:'Simulación 4 · Con indiferencias',quiz:'karnaugh'}},
/* ---------- 9 ---------- */
{id:'diseno',g:4,t:'Diseño de un circuito combinacional',k:'Ejercicio PAU',html:()=>`
<ol><li><b>Enunciado → variables:</b> entradas, salida y qué significa el 1 en cada una.</li><li><b>Tabla de verdad</b>, con X en las combinaciones imposibles.</li><li><b>Función canónica</b> (Σm) a partir de la tabla.</li><li><b>Simplificación</b> con Karnaugh.</li><li><b>Circuito</b> con puertas: una NOT por cada variable que aparezca negada, una AND por cada producto y una OR que los sume.</li><li><b>Adaptación</b>, si se pide, a NAND, NOR o puertas de dos entradas.</li></ol>
${det('Ejemplo · Alarma de una vivienda',`<p>A: puerta abierta, B: ventana abierta, C: alarma conectada. La sirena suena si la alarma está conectada y hay una puerta o una ventana abierta: F = Σm(5, 6, 7) ⇒ Karnaugh ⇒ <b>F = A·C + B·C</b> = C·(A + B): dos AND y una OR, o una OR y una AND.</p>${fig(circ('AC+BC','andor','Circuito de la alarma'),'La alarma montada con puertas AND y OR.')}`)}
${tip('Dibuja las variables como líneas verticales a la izquierda, con sus negadas al lado (salen de una NOT), y lleva a cada puerta las que necesita: el circuito queda ordenado y es fácil de revisar.')}`,go:{tab:'diseno',l:'Simulación 5 · Diseño',quiz:'diseno'}},
/* ---------- 10 ---------- */
{id:'universales',g:4,t:'Puertas universales y puertas de dos entradas',k:'Ejercicio PAU',html:()=>`
<p>Con solo puertas <b>NAND</b> (o solo <b>NOR</b>) se puede construir cualquier función: son <b>puertas universales</b>. Interesa porque los circuitos integrados traen varias puertas iguales (el 7400 lleva cuatro NAND de dos entradas).</p>
${fig(FIG.nandUniv(),'NOT, AND y OR hechas solo con NAND.')}
<h4>Paso a NAND (desde una suma de productos)</h4>
${eq(`F = A·B + C·D = ${ov(ov('A·B + C·D'))} = ${ov(`${ov('A·B')}·${ov('C·D')}`)}`)}
<p>Se niega dos veces y, con De Morgan, la negación interior convierte la suma en producto: queda una NAND por producto y una NAND final.</p>
${fig(circ('AC+BC','nand','Alarma solo con NAND'),'La alarma F = A·C + B·C solo con NAND: dos NAND para los productos y una final.')}
<h4>Paso a NOR (desde un producto de sumas)</h4>
${eq(`F = (A + B)·(C + D) = ${ov(`${ov('A + B')} + ${ov('C + D')}`)}`)}
${fig(circ('AC+BC','nor','Alarma solo con NOR'),'La misma alarma desde el producto de sumas F = C·(A + B): una NOR por suma (C sola, con las entradas unidas) y una NOR final.')}
<h4>Puertas de dos entradas</h4>
<p>Una AND de tres entradas se cambia por dos de dos: A·B·C = (A·B)·C. Igual con OR, NAND y NOR, aunque con estas hay que tener cuidado: ${ov('A·B·C')} no es NAND(NAND(A, B), C).</p>
${warn('Una variable negada con NAND se obtiene uniendo sus dos entradas: NAND(A, A) = A̅.')}`,go:{tab:'diseno',l:'Simulación 5 · Solo NAND o NOR',quiz:'diseno'}},
/* ---------- 11 ---------- */
{id:'bloques',g:5,t:'Bloques combinacionales',ext:true,html:()=>`
${fig(FIG.mux(),'Multiplexor de 4 entradas.')}
${tbl(['Bloque','Qué hace','Uso'],[['Decodificador n → 2ⁿ','Activa la salida cuyo número es la entrada binaria','Elegir un dispositivo o una memoria'],['Codificador 2ⁿ → n','Da en binario el número de la entrada activa (con prioridad)','Teclados'],['Multiplexor 2ⁿ → 1','Pasa a la salida el dato que eligen las entradas de selección','Enviar varias señales por un solo cable'],['Demultiplexor 1 → 2ⁿ','Lleva la entrada a la salida elegida','Repartir una señal'],['Semisumador y sumador completo','Suman bits con su acarreo','Unidad aritmética de un procesador'],['Decodificador BCD a 7 segmentos','Enciende los segmentos de una cifra','Displays']])}
${fig(FIG.semisumador(),'Semisumador: una XOR para la suma y una AND para el acarreo.')}`,go:{tab:'bloques',l:'Simulación 6 · Bloques',quiz:'calculos'}},
/* ---------- 12 ---------- */
{id:'secuencial',g:5,t:'Circuitos combinacionales y secuenciales',k:'Teoría PAU',html:()=>`
<ul><li>En un circuito <b>combinacional</b> la salida depende solo de las entradas en ese instante: con las mismas entradas, siempre la misma salida. No tiene memoria. Todos los de este laboratorio lo son.</li>
<li>En un circuito <b>secuencial</b> la salida depende de las entradas y del <b>estado</b> anterior: tiene memoria, porque parte de sus salidas se realimenta. Sus elementos básicos son los <b>biestables</b> (RS, JK, D, T), con los que se montan contadores y registros, normalmente al ritmo de una señal de reloj. Se estudian en el laboratorio de <b>electrónica digital secuencial</b>.</li></ul>
${tbl(['','Combinacional','Secuencial'],[['La salida depende de','Las entradas actuales','Las entradas y el estado anterior'],['Memoria','No','Sí'],['Realimentación','No','Sí'],['Ejemplos','Decodificador, sumador, alarma','Biestable, contador, registro, semáforo']])}
${tip('Un ejemplo cotidiano: el pulsador de un timbre es combinacional (suena mientras lo pulsas); el de la luz de una escalera que se enciende y se apaga con el mismo pulsador es secuencial (recuerda si estaba encendida).')}`,go:{tab:'editor',l:'Editor de circuitos',quiz:'teoria'}},
/* ---------- 13 ---------- */
{id:'metodo',g:6,t:'El ejercicio de digital en la PAU: método y errores típicos',k:'Ejercicio PAU',html:()=>`
<ol><li>Define las variables (qué es 1 y qué es 0).</li><li>Tabla de verdad completa, ordenada, con X en las combinaciones imposibles.</li><li>Función canónica (Σm o mintérminos escritos).</li><li>Mapa de Karnaugh con los grupos dibujados y la función simplificada.</li><li>Circuito con la simbología que pidan (DIN o ASA) y, si se pide, con NAND, NOR o puertas de dos entradas.</li></ol>
${tbl(['Error típico','Cómo evitarlo'],[['Ordenar el mapa 00, 01, 10, 11','Código Gray: 00, 01, 11, 10'],['Olvidar que los bordes son vecinos','Las esquinas y los extremos de cada fila y columna se pueden agrupar'],['Grupos de 3 o 6 casillas','Solo 1, 2, 4, 8 o 16'],['Grupos demasiado pequeños','Cada grupo, el mayor posible; pueden solaparse'],['Agrupar solo X','No aporta nada: las X solo ayudan a agrandar grupos de unos'],['Confundir la primera variable','La primera variable es la de más peso: m = 4A + 2B + C'],['Confundir A̅·B̅ con A·B negado','De Morgan: A·B negado es A̅ + B̅']])}
${ev('se valora el planteamiento (la tabla), la simplificación con los grupos marcados y el circuito bien dibujado. En electrónica digital no hay unidades, pero sí hay que indicar qué significa cada variable.')}`,go:{tab:'karnaugh',l:'Simulación 4 · Karnaugh',quiz:'evau'}},
/* ---------- 14 ---------- */
{id:'resueltos',g:6,t:'Problemas resueltos paso a paso',k:'Ejercicio PAU',html:()=>`
${det('Problema 1 · Conversiones (2,5 p)',`<p>a) Pasa 237 a binario, octal y hexadecimal. b) Pasa 3F₁₆ a decimal. c) Suma en binario 1011 + 0111.</p>
${eq('a) 237 = 1110 1101₂ = 355₈ = ED₁₆ (11 101 101 → 3 5 5; 1110 1101 → E D)<br>b) 3F₁₆ = 3·16 + 15 = 63<br>c) 1011 + 0111 = 10010 (11 + 7 = 18)')}`)}
${det('Problema 2 · Depósito con indiferencias (2,5 p)',`<p>Una bomba (F) llena un depósito con dos sensores: A (nivel alto mojado) y B (nivel bajo mojado), y un pulsador manual C. Se activa si el agua está por debajo del nivel bajo, o si se pulsa C y el depósito no está lleno. a) Tabla de verdad. b) Función simplificada. c) Circuito con NAND.</p>
${eq(`a) Filas 0, 1 y 3 → 1; filas 4 y 5 imposibles (A = 1 con B = 0) → X; el resto, 0<br>b) F = Σm(0, 1, 3) + d(4, 5) ⇒ F = ${ov('B')} + ${ov('A')}·C<br>c) F = ${ov(`B·${ov(`${ov('A')}·C`)}`)}: una NAND para ${ov('A')} (A con A), otra para ${ov('A')}·C negado y la final con B`)}${kf(kG(3,[0,1,3],[4,5],[{v:0,m:2},{v:1,m:5}],'Mapa del depósito'),'Con las X 4 y 5: un cuarteto (B̅) y una pareja (A̅·C).')}`)}
${det('Problema 3 · Comparador de dos bits (2,5 p)',`<p>F = 1 si el número AB es mayor que CD. a) Mintérminos. b) Karnaugh. c) Número de puertas AND y OR.</p>
${eq(`a) F = Σm(4, 8, 9, 12, 13, 14)<br>b) F = A·${ov('C')} + A·B·${ov('D')} + B·${ov('C')}·${ov('D')}<br>c) Tres AND (de 2, 3 y 3 entradas), una OR de 3 entradas y dos NOT (${ov('C')} y ${ov('D')})`)}`)}`,go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
/* ---------- 15 ---------- */
{id:'banco',g:6,t:'Banco de problemas tipo PAU (3 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'evau'}},
/* ---------- 16 ---------- */
{id:'formulario',g:6,t:'Formulario',html:()=>`
${tbl(['Tema','Resumen'],[
['Numeración','N = Σ cifra·baseⁱ · decimal → base: divisiones sucesivas · hex = 4 bits · octal = 3 bits · BCD = 4 bits por cifra'],
['Puertas',`NOT ${ov('A')} · AND A·B · OR A + B · NAND ${ov('A·B')} · NOR ${ov('A + B')} · XOR A ⊕ B = ${ov('A')}B + A${ov('B')} · XNOR ${ov('A ⊕ B')}`],
['Boole',`A + 0 = A · A·1 = A · A + 1 = 1 · A·0 = 0 · A + ${ov('A')} = 1 · A·${ov('A')} = 0 · A + AB = A · A + ${ov('A')}B = A + B`],
['De Morgan',`${ov('A + B')} = ${ov('A')}·${ov('B')} · ${ov('A·B')} = ${ov('A')} + ${ov('B')}`],
['Formas canónicas','1.ª: suma de mintérminos (filas con 1) = Σm · 2.ª: producto de maxtérminos (filas con 0) = ΠM'],
['Karnaugh','Gray 00, 01, 11, 10 · grupos de 2ᵏ eliminan k variables · bordes vecinos · X si ayudan'],
['NAND / NOR',`F = ΣP ⇒ F = ${ov('Π P̅')} (NAND-NAND) · F = ΠS ⇒ F = ${ov('Σ S̅')} (NOR-NOR) · ${ov('A')} = NAND(A, A)`]])}`}
];
return {GRP,SABERES,SEC};
};
