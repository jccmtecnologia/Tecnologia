/* ===== Recorrido teórico · Bloque A.2 · Estructuras y mecanismos ===== */
LAB.theory=function(h){
const {eq,tip,warn,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const N1='<span class="niv n1">Base · 1.º</span>',N3='<span class="niv n3">Ampliación · 3.º</span>';
const sb=(s,n,t)=>`<p class="muted"><b>Saber A.0${s}</b> · ${t} ${n===1?N1:N3}</p>`;
const GRP=['Punto de partida','Estructuras','Máquinas simples','Transmitir y transformar','Práctica y consulta'];
const SABERES=[
 ['A.04 · Cargas y esfuerzos (1.º)','esfuerzo','esfuerzos','esfuerzos','p'],
 ['A.04 · Elementos y tipos de estructuras (1.º)','elementos','esfuerzos','esfuerzos','t'],
 ['A.04 · Perfiles y rigidez (3.º)','perfiles','esfuerzos','esfuerzos','p'],
 ['A.04 · Estabilidad (1.º)','estable','estabilidad','estabilidad','p'],
 ['A.04 · Triangulación (1.º)','triangulos','estabilidad','estabilidad','p'],
 ['A.05 · Qué es un mecanismo (1.º)','mecanismos','palancas','palancas','t'],
 ['A.05 · Palancas (1.º)','palanca','palancas','palancas','p'],
 ['A.05 · Poleas (1.º) y polipastos (3.º)','poleas','palancas','palancas','p'],
 ['A.05 · Poleas con correa, engranajes y cadena (1.º)','transmision','giro','giro','p'],
 ['A.05 · Trenes de engranajes (3.º)','trenes','giro','giro','p'],
 ['A.05 · Cremallera y tornillo (1.º)','lineal','movimiento','movimiento','p'],
 ['A.05 · Biela, leva y ascensor (3.º)','vaiven','movimiento','movimiento','p'],
 ['A.04 y A.05 · Construir modelos (1.º)','construir','calculos','teoria','t']];
const SEC=[
{id:'inicio',g:0,t:'Ficha del laboratorio y ruta de estudio',html:()=>`
<p>Este laboratorio trabaja una parte del <b>bloque A, Proceso de resolución de problemas</b>, de Tecnología y Digitalización, materia de <b>1.º y 3.º de ESO</b> en Castilla-La Mancha (Decreto 82/2022, modificado por el Decreto 31/2024).</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Saberes <b>A.04</b> (estructuras para la construcción de modelos) y <b>A.05</b> (sistemas mecánicos básicos).</li>
<li>Criterios que más se trabajan: <b>3.1</b> (fabricar aplicando los fundamentos de estructuras y mecanismos, con seguridad) y <b>3.2</b> (seleccionar operadores y analizar cómo funcionan).</li>
<li>El currículo es el mismo para los dos cursos. El reparto entre ${N1} y ${N3} es una propuesta de este laboratorio.</li></ul></div>
<h4>Ruta de 1.º</h4>
<ol><li>Los cinco esfuerzos (simulación 1A).</li><li>Que no vuelque y que no se deforme (simulación 2).</li><li>Palancas y poleas (simulación 3).</li><li>Transmitir el giro (simulación 4A).</li><li>Cremallera y tornillo (simulación 5A).</li></ol>
<h4>Ruta de 3.º</h4>
<ol><li>Repasar lo anterior con la prueba general.</li><li>Perfiles (simulación 1B).</li><li>Polipastos (simulación 3B) y trenes de engranajes (simulación 4B).</li><li>Biela, leva y ascensor (simulación 5).</li></ol>
<h4>Mapa del laboratorio</h4><!--MAPA-->`,go:{tab:'esfuerzos',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'esfuerzo',g:1,t:'Cargas y esfuerzos',html:()=>`${sb(4,1,'qué soporta una estructura')}
<p>Una <b>estructura</b> es un conjunto de piezas que soporta fuerzas sin romperse ni deformarse demasiado: un puente, una silla, tu esqueleto. Las fuerzas que actúan sobre ella son las <b>cargas</b>.</p>
<ul><li><b>Fijas</b>: no cambian, como el peso propio.</li><li><b>Variables</b>: van y vienen, como las personas, el viento o la nieve.</li></ul>
<p>Dentro de cada pieza, la carga produce un <b>esfuerzo</b>. Hay cinco:</p>
${kf(FIG.esfuerzos(),'Las flechas indican las fuerzas que recibe la pieza.')}
${tbl(['Esfuerzo','La pieza tiende a…','Ejemplo'],[['Tracción','estirarse','cable de una grúa'],['Compresión','aplastarse','pata de una silla'],['Flexión','doblarse','balda de una estantería'],['Torsión','retorcerse','destornillador'],['Cortadura','cortarse','papel en unas tijeras']])}
${tip('En la flexión hay dos esfuerzos a la vez: en una balda cargada, la cara de arriba se comprime y la de abajo se estira.')}`,go:{tab:'esfuerzos',l:'Clasificar esfuerzos en la Simulación 1',quiz:'esfuerzos'}},
{id:'elementos',g:1,t:'Elementos y tipos de estructuras',html:()=>`${sb(4,1,'partes de una estructura')}
${kf(FIG.elementos(),'Cada elemento está pensado para un esfuerzo.')}
${tbl(['Elemento','Forma y posición','Trabaja a'],[['Pilar o columna','Barra vertical','Compresión'],['Viga','Barra horizontal','Flexión'],['Arco','Pieza curva','Compresión'],['Tirante','Cable o barra fina','Tracción'],['Cimientos','Base ancha bajo el suelo','Compresión; reparten el peso']])}
<h4>Tipos</h4>
${tbl(['Tipo','Cómo es','Dónde lo ves'],[['Masiva','Mucho material y pocos huecos','Pirámide, presa'],['Abovedada','Arcos y bóvedas','Puente romano, iglesia'],['Entramada','Vigas y pilares','Edificio de pisos'],['Triangulada','Barras que forman triángulos','Grúa, torre eléctrica'],['Colgante','Cables que sujetan','Puente colgante'],['Laminar','Láminas finas con forma','Carrocería, casco']])}
<p>Una buena estructura cumple tres condiciones: es <b>resistente</b> (no se rompe), <b>rígida</b> (casi no se deforma) y <b>estable</b> (no vuelca).</p>`,go:{tab:'esfuerzos',l:'Volver a la Simulación 1',quiz:'teoria'}},
{id:'perfiles',g:1,t:'Perfiles: la forma da la rigidez',html:()=>`${sb(4,3,'cómo gastar menos material')}
<p>Una hoja de papel plana se dobla sola. Si la pliegas, aguanta. No has añadido material: lo has <b>alejado del centro</b> de la pieza.</p>
${kf(FIG.perfEj(),'Los cuatro usan la misma tira. Los perfiles altos son cientos de veces más rígidos.')}
<ul><li>Lo que mide esa ventaja es el <b>momento de inercia</b> (I). En un rectángulo de ancho b y alto h vale b · h³/12: la altura cuenta <b>al cubo</b>.</li>
<li>Con el doble de altura, la pieza es <b>ocho veces</b> más rígida. Por eso las vigas se ponen de canto.</li>
<li>Con el doble de distancia entre apoyos, se comba <b>ocho veces</b> más.</li></ul>
${eq('flecha = F · L³/(48 · E · I)')}
<p>E depende del material: mide lo difícil que es estirarlo.</p>
${warn('El cálculo no lo dice todo. Un perfil abierto, como la L, se retuerce con facilidad, y una pared muy fina se abolla. El <b>tubo</b> se defiende mejor de las dos cosas.')}`,go:{tab:'esfuerzos',l:'Doblar la tira en la Simulación 1',quiz:'esfuerzos'}},
{id:'estable',g:1,t:'Estabilidad: que no vuelque',html:()=>`${sb(4,1,'centro de gravedad y base')}
<p>El <b>centro de gravedad</b> (G) es el punto donde podemos suponer que se aplica todo el peso. Si la vertical que pasa por G cae <b>dentro de la base</b>, el cuerpo vuelve a su sitio. Si cae <b>fuera</b>, vuelca.</p>
${kf(FIG.torEj(),'La torre está inclinada, pero la vertical de G aún cae dentro.')}
<p>Tres maneras de hacerla más estable:</p>
<ol><li><b>Ensanchar</b> la base.</li><li><b>Bajar</b> el centro de gravedad: poner lo pesado abajo.</li><li><b>Sujetarla</b> al suelo o con tirantes.</li></ol>
${eq('tan(ángulo de vuelco) = (base/2)/altura de G')}
<p>La fórmula se usa en 3.º. En 1.º basta con dibujar la vertical.</p>
${tip('Por eso un coche de carreras es ancho y bajo, y una lámpara de pie lleva un disco pesado en la base.')}`,go:{tab:'estabilidad',l:'Inclinar la torre en la Simulación 2',quiz:'estabilidad'}},
{id:'triangulos',g:1,t:'Triangulación: que no se deforme',html:()=>`${sb(4,1,'estructuras de barras')}
${kf(FIG.sinTri(),'Un cuadrado con uniones que giran se cae hacia un lado.')}
${kf(FIG.conTri(),'Con una diagonal se convierte en dos triángulos y ya no se mueve.')}
<p>El <b>triángulo</b> es el único polígono que no puede cambiar de forma sin que cambie el largo de sus lados. Las demás figuras se vuelven rígidas al dividirlas en triángulos.</p>
${tbl(['Figura','Lados','Diagonales mínimas'],[['Triángulo','3','0'],['Cuadrado','4','1'],['Pentágono','5','2'],['Hexágono','6','3']])}
${eq('diagonales = lados − 3 &nbsp;·&nbsp; barras = 2 · nudos − 3')}
${kf(FIG.pueEj(),'Puente de dos tramos: hace falta una diagonal en cada uno.')}
${warn('No basta con contar. Si pones las dos diagonales en el mismo tramo, el número cuadra, pero el otro tramo se sigue deformando.')}`,go:{tab:'estabilidad',l:'Poner diagonales en la Simulación 2',quiz:'estabilidad'}},
{id:'mecanismos',g:2,t:'Qué es un mecanismo',html:()=>`${sb(5,1,'sistemas mecánicos')}
<p>Un <b>mecanismo</b> recibe una fuerza y un movimiento y los entrega cambiados. Todos tienen una <b>entrada</b> (tu mano, un motor) y una <b>salida</b>.</p>
${tbl(['Movimiento','Cómo es','Ejemplo'],[['Lineal','En línea recta','Puerta corredera'],['Circular','Gira','Rueda'],['Alternativo o de vaivén','Va y vuelve en línea recta','Aguja de la máquina de coser'],['Oscilante','Va y vuelve girando','Columpio']])}
<ul><li><b>Transmiten</b>: la salida se mueve igual que la entrada. Palanca, poleas, engranajes, cadena.</li>
<li><b>Transforman</b>: la salida se mueve de otra manera. Cremallera, tornillo, biela y manivela, leva.</li></ul>
${tip('Regla de oro: lo que se gana en <b>fuerza</b> se pierde en <b>recorrido</b>. Ningún mecanismo regala energía; al contrario, siempre se pierde algo por el rozamiento.')}`,go:{tab:'palancas',l:'Empezar con la palanca en la Simulación 3',quiz:'teoria'}},
{id:'palanca',g:2,t:'La palanca',html:()=>`${sb(5,1,'máquinas simples')}
<p>Una <b>palanca</b> es una barra que gira sobre un <b>punto de apoyo</b>. Tú haces la fuerza (F) y vences una resistencia (R). La distancia de cada una al apoyo es su <b>brazo</b>.</p>
${eq('F · b<sub>F</sub> = R · b<sub>R</sub>')}
${kf(FIG.pal1(),'Primer género: el apoyo está en medio. Balancín, tijeras, alicates.')}
${kf(FIG.pal2(),'Segundo género: la resistencia está en medio. Carretilla, cascanueces.')}
${kf(FIG.pal3(),'Tercer género: la fuerza está en medio. Pinzas, caña de pescar, tu antebrazo.')}
<ul><li>En la de <b>segundo</b> género siempre se gana fuerza.</li><li>En la de <b>tercero</b> siempre se pierde fuerza, pero se gana recorrido y velocidad.</li><li>En la de <b>primero</b> depende de dónde esté el apoyo.</li></ul>
<p><b>Ejemplo.</b> Una piedra de 600 N a 20 cm del apoyo y tu mano a 120 cm: F = 600 · 20/120 = <b>100 N</b>.</p>
${tip('Los dos brazos tienen que estar en la misma unidad: los dos en centímetros o los dos en metros.')}`,go:{tab:'palancas',l:'Probar los tres géneros en la Simulación 3',quiz:'palancas'}},
{id:'poleas',g:2,t:'Poleas y polipastos',html:()=>`${sb(5,1,'máquinas simples')}
<ul><li><b>Polea fija</b>: F = R. No ahorra fuerza, pero permite tirar hacia abajo.</li><li><b>Polea móvil</b>: la carga cuelga de <b>dos</b> tramos de cuerda. F = R/2.</li></ul>
${kf(FIG.pmEj(),'Una polea móvil y otra fija: mitad de fuerza y doble de cuerda.')}
<h4>Polipasto ${N3}</h4>
<p>Combina varias poleas fijas y móviles con una sola cuerda. Con <b>n</b> poleas móviles, la carga cuelga de <b>2n</b> tramos.</p>
${kf(FIG.ppEj(),'Con dos poleas móviles, cuatro tramos sujetan la carga.')}
${eq('F = R/(2n) &nbsp;·&nbsp; cuerda recogida = 2n · altura')}
<p><b>Ejemplo.</b> 20 kg pesan 20 · 9,8 = 196 N. Con dos poleas móviles, F = 196/4 = <b>49 N</b>. Para subir 1 m hay que recoger <b>4 m</b> de cuerda.</p>
${warn('La masa se mide en kilos y el peso, en newtons. En la Tierra, peso = masa · 9,8.')}`,go:{tab:'palancas',l:'Comparar montajes en la Simulación 3',quiz:'palancas'}},
{id:'transmision',g:3,t:'Transmitir el giro: poleas, engranajes y cadena',html:()=>`${sb(5,1,'mecanismos de transmisión')}
${kf(FIG.corEj(),'Poleas con correa: giran en el mismo sentido.')}
${kf(FIG.engEj(),'Engranajes: giran en sentidos contrarios.')}
${tbl(['Mecanismo','Sentido','Ventaja','Inconveniente'],[['Poleas con correa','El mismo','Silenciosas y baratas','La correa puede patinar'],['Correa cruzada','Contrario','Cambia el sentido','La correa se gasta más'],['Engranajes','Contrario','No patinan','Ruido; tienen que tocarse'],['Piñones con cadena','El mismo','No patinan y llegan lejos','Hay que engrasar']])}
<p>La rueda pequeña da más vueltas que la grande. Con diámetros (D) o con dientes (Z):</p>
${eq('n₁ · D₁ = n₂ · D₂ &nbsp;·&nbsp; n₁ · Z₁ = n₂ · Z₂')}
<p>La <b>relación de transmisión</b> compara la salida con la entrada:</p>
${eq('i = n₂/n₁ = D₁/D₂ = Z₁/Z₂')}
<ul><li><b>i &lt; 1</b>: reductor. Más despacio y con más fuerza de giro.</li><li><b>i &gt; 1</b>: multiplicador. Más deprisa y con menos fuerza.</li></ul>
<p><b>Ejemplo.</b> Un piñón de 12 dientes a 300 rpm mueve una rueda de 36: n₂ = 300 · 12/36 = <b>100 rpm</b>.</p>
${tip('En algunos libros la relación se escribe al revés, n₁/n₂. Mira siempre cómo la definen antes de comparar resultados.')}`,go:{tab:'giro',l:'Girar las ruedas en la Simulación 4',quiz:'giro'}},
{id:'trenes',g:3,t:'Trenes de engranajes',html:()=>`${sb(5,3,'reducir mucho la velocidad')}
<p>Un motor pequeño gira a miles de vueltas por minuto y casi no tiene fuerza. Para aprovecharlo se encadenan parejas: la rueda grande de una lleva en su eje la pequeña de la siguiente.</p>
${kf(FIG.trenEj(),'Z₂ y Z₃ giran a la vez porque comparten el eje.')}
${eq('i = (Z₁/Z₂) · (Z₃/Z₄)')}
<p><b>Ejemplo.</b> Z₁ = 10, Z₂ = 40, Z₃ = 12 y Z₄ = 36: i = 1/4 · 1/3 = 1/12. Si entran 1200 rpm, salen <b>100 rpm</b>.</p>
<ul><li>Con <b>dos</b> contactos, la salida gira como la entrada.</li><li>Una rueda <b>intermedia</b> suelta entre otras dos cambia el sentido, pero no la relación total.</li></ul>
<h4>Tornillo sin fin</h4>
<p>Un tornillo mueve una rueda dentada: en cada vuelta avanza <b>un diente</b>. Con una rueda de 40 dientes, i = 1/40. Reduce muchísimo y no funciona al revés: la carga no puede mover el motor.</p>
${tip('Esa última propiedad es perfecta para un ascensor: si se corta la corriente, la cabina no se cae.')}`,go:{tab:'giro',l:'Montar un tren en la Simulación 4',quiz:'giro'}},
{id:'lineal',g:3,t:'Del giro a la línea recta: cremallera y tornillo',html:()=>`${sb(5,1,'mecanismos de transformación')}
<h4>Piñón y cremallera</h4>
${kf(FIG.creEj(),'En una vuelta, la cremallera avanza lo que mide el contorno del piñón.')}
${eq('avance = π · D · vueltas')}
<p>Sirve en los dos sentidos: girar para mover o mover para girar. Ejemplos: puerta corredera, sacacorchos de brazos, dirección del coche.</p>
<h4>Tornillo y tuerca</h4>
${kf(FIG.torEj2(),'La tuerca no gira: avanza un paso en cada vuelta.')}
${eq('avance = paso · vueltas')}
<p>El <b>paso</b> es la distancia entre dos filetes. Avanza poco, con mucha fuerza y mucha precisión. Ejemplos: gato del coche, sargento, grifo.</p>
<p><b>Ejemplo.</b> Con un paso de 2 mm, para avanzar 3 cm hay que dar 30/2 = <b>15 vueltas</b>.</p>`,go:{tab:'movimiento',l:'Mover los mecanismos en la Simulación 5',quiz:'movimiento'}},
{id:'vaiven',g:3,t:'Del giro al vaivén: biela, leva y ascensor',html:()=>`${sb(5,3,'mecanismos de transformación')}
<h4>Biela y manivela</h4>
${kf(FIG.bieEj(),'La manivela gira, la biela empuja y el émbolo va y vuelve.')}
<p>En cada vuelta el émbolo hace una ida y una vuelta. Su recorrido, la <b>carrera</b>, es el <b>doble de la manivela</b>. También funciona al revés, como en el motor de un coche o al pedalear.</p>
<h4>Leva y seguidor</h4>
${kf(FIG.levEj(),'La leva no es redonda respecto a su eje y empuja al seguidor.')}
<p>Sirve para automatizar: juguetes, cajas de música, válvulas de un motor. En una <b>excéntrica</b>, la carrera es el doble de la distancia entre el centro y el eje. No es reversible.</p>
<h4>El ascensor de la maqueta</h4>
${kf(FIG.ascEj(),'Motor rápido, reductora, tambor y cabina.')}
<ol><li>El tambor gira a 5000/50 = 100 rpm.</li><li>En cada vuelta recoge π · 10 = 31,4 mm de hilo.</li><li>La cabina sube a 100 · 31,4/60 = 52,4 mm/s = <b>5,2 cm/s</b>.</li></ol>
${tip('Reducir más o usar un tambor más pequeño hace que suba más despacio y que el motor vaya más descansado.')}`,go:{tab:'movimiento',l:'Diseñar el ascensor en la Simulación 5',quiz:'movimiento'}},
{id:'construir',g:3,t:'Construir modelos que aguanten y se muevan',html:()=>`${sb(4,1,'construcción de modelos')}
<h4>Estructura</h4>
<ul><li>Dobla el cartón en <b>U</b> o en <b>tubo</b> en lugar de usarlo plano.</li><li>Refuerza las esquinas con <b>escuadras</b>: son pequeños triángulos.</li><li>Pon una diagonal en cada hueco cuadrado. Si solo trabaja a tracción, basta con un <b>hilo</b>.</li><li>Lo pesado (pilas, motor), <b>abajo</b>.</li></ul>
<h4>Mecanismos</h4>
<ul><li>Los ejes tienen que estar <b>paralelos</b> y girar sueltos: un agujero algo mayor que el eje.</li><li>Entre dos engranajes deja una holgura muy pequeña. Apretados, se atascan.</li><li>La correa, tensa, pero sin doblar los ejes.</li><li>Antes de conectar el motor, muévelo todo <b>a mano</b>.</li></ul>
${tbl(['Problema','Qué mirar'],[['Se cae hacia un lado','Faltan diagonales o escuadras'],['Vuelca','Base estrecha o peso arriba'],['La viga se comba','Dale altura o pon otro apoyo'],['La correa patina','Poca tensión o demasiada carga'],['El motor zumba y no arranca','Demasiado esfuerzo: reduce más'],['Gira al revés','Cambia los cables o cruza la correa']])}
${warn('Quita las manos antes de poner en marcha un mecanismo. Pelo recogido y mangas ajustadas.')}`,go:{tab:'calculos',l:'Preparar los cálculos en la Calculadora',quiz:'teoria'}},
{id:'resueltos',g:4,t:'Cuestiones resueltas',html:()=>`
${det('1 · ¿Qué esfuerzo soporta el cable de una grúa? ¿Y la torre? (1.º)',`<p>El cable, <b>tracción</b>. La torre, sobre todo <b>compresión</b>.</p>`)}
${det('2 · ¿Cuántas diagonales necesita como mínimo un octógono de listones? (1.º)',`<div class="eqb">8 − 3 = <b>5</b></div>`)}
${det('3 · Con una carretilla llevas 400 N a 50 cm de la rueda. Las empuñaduras están a 125 cm. ¿Qué fuerza haces? (1.º)',`<div class="eqb">F = 400 · 50/125 = <b>160 N</b></div><p>Es una palanca de segundo género: siempre se gana fuerza.</p>`)}
${det('4 · Un motor con una polea de 10 mm mueve otra de 50 mm. Si gira a 1500 rpm, ¿a cuánto gira la segunda? (1.º)',`<div class="eqb">n₂ = 1500 · 10/50 = <b>300 rpm</b></div>`)}
${det('5 · Un tornillo de 1,5 mm de paso da 8 vueltas. ¿Cuánto avanza la tuerca? (1.º)',`<div class="eqb">1,5 · 8 = <b>12 mm</b></div>`)}
${det('6 · Con un polipasto de 3 poleas móviles se suben 90 kg. ¿Qué fuerza hace falta? (3.º)',`<div class="eqb">R = 90 · 9,8 = 882 N · F = 882/6 = <b>147 N</b></div>`)}
${det('7 · Una torre tiene una base de 12 cm y el centro de gravedad a 15 cm. ¿Hasta qué ángulo se puede inclinar? (3.º)',`<div class="eqb">tan α = 6/15 = 0,4 → α = <b>21,8°</b></div>`)}
${det('8 · Un tren tiene Z₁ = 8, Z₂ = 40, Z₃ = 10 y Z₄ = 50. ¿Cuántas vueltas da la entrada por cada una de la salida? (3.º)',`<div class="eqb">i = 8/40 · 10/50 = 1/25 → <b>25 vueltas</b></div>`)}`},
{id:'banco',g:4,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:4,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Esfuerzos','tracción, compresión, flexión, torsión y cortadura'],
['Condiciones','resistente, rígida y estable'],
['Perfil rectangular','I = b · h³/12: el doble de alto, ocho veces más rígido'],
['Estabilidad','la vertical de G, dentro de la base; tan α = (base/2)/altura de G'],
['Triangulación','diagonales = lados − 3; barras = 2 · nudos − 3'],
['Peso','peso (N) = masa (kg) · 9,8'],
['Palanca','F · b<sub>F</sub> = R · b<sub>R</sub>'],
['Géneros','1.º, apoyo en medio; 2.º, resistencia; 3.º, fuerza'],
['Polea fija y móvil','F = R; F = R/2'],
['Polipasto','F = R/(2n); cuerda = 2n · altura'],
['Transmisión','i = n₂/n₁ = D₁/D₂ = Z₁/Z₂'],
['Tren','i = (Z₁/Z₂) · (Z₃/Z₄)'],
['Tornillo sin fin','un diente por vuelta: i = 1/Z'],
['Cremallera','avance = π · D · vueltas'],
['Tornillo','avance = paso · vueltas'],
['Biela y leva excéntrica','carrera = 2 · manivela; carrera = 2 · excentricidad']])}`}
];
return {GRP,SABERES,SEC};
};
