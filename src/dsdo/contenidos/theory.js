/* ===== Recorrido teórico C · Producción digital de contenidos ===== */
LAB.theory=function(h){
const {eq,tip,warn,ev,tbl,fig,det}=h;
const ej=(t,b)=>`<div class="tip">📝 <b>${t}.</b> ${b}</div>`;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const GRP=['Punto de partida','Información y datos','Multimedia','3D y animación','Publicación','Práctica y consulta'];
const SABERES=[
 ['Selección de fuentes de información','fuentes','datos','datos','t'],
 ['Hoja de cálculo: celdas, fórmulas y referencias','hoja','hoja','hoja','p'],
 ['Funciones, errores y gráficos de una hoja de cálculo','funciones','hoja','hoja','p'],
 ['Bases de datos: tablas, registros y consultas','basedatos','datos','datos','p'],
 ['Imagen digital: píxeles, color y formatos','imagen','multimedia','multimedia','p'],
 ['Sonido digital: muestreo y compresión','sonido','multimedia','multimedia','p'],
 ['Vídeo digital y códecs','video','multimedia','multimedia','p'],
 ['Modelado 3D e impresión 3D','modelado','modelado','modelado','p'],
 ['Animación, realidad virtual y realidad aumentada','animacion','modelado','modelado','t'],
 ['Publicación en plataformas en línea y redes sociales','publicacion','multimedia','teoria','t']];
const SEC=[
{id:'inicio',g:0,t:'Ficha de la materia y ruta de estudio',html:()=>`
<p>Este recorrido cubre el bloque C, <b>Producción digital de contenidos</b>, de <b>Desarrollo Digital</b>, materia optativa de 1.º de Bachillerato en Castilla-La Mancha (Decreto 83/2022). Se relaciona con los criterios <b>3.1</b> (buscar y seleccionar información con sentido crítico y respetando las licencias), <b>3.2</b> (crear contenidos digitales eligiendo las herramientas apropiadas) y <b>3.3</b> (intercambiar y publicar contenidos en entornos colaborativos).</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Saberes del bloque C: <b>C.01</b> selección de fuentes de información; <b>C.02</b> edición de textos: hoja de cálculo y base de datos; <b>C.03</b> edición multimedia: imagen, sonido y vídeo; <b>C.04</b> modelado 3D y animación, realidad virtual y aumentada; <b>C.05</b> publicación de contenidos en plataformas en línea y redes sociales.</li>
<li>Los libros, fuentes y plataformas de las simulaciones son <b>inventados</b>; los precios, caudales y tasas son <b>orientativos</b>. Los tamaños usan el sistema internacional: 1 MB = 10⁶ bytes.</li>
<li>Materia sin prueba de acceso asociada: el laboratorio no incluye simulacro.</li>
<li>El catálogo curricular de la materia está en <b>borrador</b>, pendiente de la conformidad docente. El laboratorio no depende de él.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Fuentes de información.</li><li>Hoja de cálculo y bases de datos (simulaciones 1 y 2).</li><li>Imagen, sonido y vídeo (simulación 3).</li><li>Modelado 3D, impresión y animación (simulación 4).</li><li>Publicación en línea.</li><li>Calculadora, cuestiones resueltas, banco de problemas y test.</li></ol>
<h4>Mapa de saberes</h4><!--MAPA-->`,go:{tab:'hoja',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'fuentes',g:1,t:'Selección de fuentes de información',html:()=>`
<p>Buscar bien es preguntar bien: usa <b>palabras clave</b> concretas, comillas para una frase exacta, el signo menos para excluir un término y filtros de fecha o de tipo de sitio. Después, <b>evalúa</b> cada resultado antes de usarlo.</p>
${tbl(['Pregunta','Qué mirar'],[['¿Quién lo dice?','Autoría identificada: persona, organismo o medio, y su experiencia en el tema'],['¿Cuándo?','Fecha de publicación o de actualización: en temas que cambian, lo antiguo puede estar superado'],['¿En qué se basa?','Datos, estudios o enlaces que se puedan comprobar'],['¿Para qué?','Informar, vender, convencer o provocar: la intención condiciona el mensaje'],['¿Lo confirma alguien más?','Contrasta con al menos otra fuente fiable e independiente']])}
<p>Las fuentes <b>primarias</b> son los documentos originales (un estudio, una ley, una estadística oficial); las <b>secundarias</b> los explican o resumen. Siempre que puedas, llega a la primaria.</p>
${warn('Un resultado que aparece primero en el buscador no es más fiable: puede ser publicidad o estar optimizado para salir arriba.')}
${tip('Guarda la referencia de lo que uses (autoría, título, fecha, enlace y fecha de consulta) y respeta su licencia: citar no es lo mismo que tener permiso para copiar.')}`,go:{tab:'datos',l:'Valorar fuentes en la Simulación 2',quiz:'datos'},k:'C.01'},
{id:'hoja',g:1,t:'Hoja de cálculo: celdas, fórmulas y referencias',html:()=>`
<p>Una <b>hoja de cálculo</b> organiza los datos en <b>celdas</b> identificadas por su columna (letra) y su fila (número). Un <b>rango</b> es un bloque rectangular de celdas, como B2:D4. Cada celda guarda un texto, un número o una <b>fórmula</b>, que empieza por «=» y se recalcula sola cuando cambian los datos.</p>
${kf(FIG.celdas(),'Celda activa B3 y rango B2:D4.')}
<p>Al <b>copiar</b> una fórmula, sus <b>referencias relativas</b> se desplazan tantas filas y columnas como la copia. Para que una referencia no cambie se fija con <b>$</b>: <b>$F$2</b> es absoluta; <b>$F2</b> fija la columna y <b>F$2</b>, la fila (referencias mixtas).</p>
${kf(FIG.referencias(),'Al copiar hacia abajo, B2 pasa a B3, pero $F$2 no cambia.')}
${ej('Presupuesto de un viaje','Autobús: 1 · 450 € = 450 €; con un 21 % de IVA en $F$2: 450 · (1 + 0,21) = <b>544,5 €</b>. Copiando la fórmula hacia abajo se calculan las demás partidas, y =SUMA(E2:E5) da el total con IVA: <b>1 340,68 €</b>.')}`,go:{tab:'hoja',l:'Editar la hoja de la Simulación 1',quiz:'hoja'},k:'C.02'},
{id:'funciones',g:1,t:'Funciones, errores y gráficos',html:()=>`
${tbl(['Función','Qué calcula','Ejemplo'],[['SUMA','suma de los números','=SUMA(D2:D5)'],['PROMEDIO','media aritmética','=PROMEDIO(B2:D2)'],['MAX y MIN','mayor y menor valor','=MAX(B2:B6)'],['CONTAR','cuántas celdas tienen números','=CONTAR(B2:B6)'],['CONTAR.SI','cuántas cumplen un criterio','=CONTAR.SI(F2:F6;"sí")'],['SI','un valor u otro según una condición','=SI(E2>=5;"sí";"no")'],['REDONDEAR','redondea a n decimales','=REDONDEAR(E6/B3;2)']])}
<p>En la configuración española los argumentos se separan con <b>punto y coma</b> y los decimales con <b>coma</b>. Las operaciones siguen la prioridad habitual: paréntesis, potencias (^), multiplicaciones y divisiones, sumas y restas.</p>
${tbl(['Error','Causa'],[['#¡DIV/0!','división entre cero o media de un rango sin números'],['#¡REF!','referencia a una celda que no existe'],['#¡VALOR!','operación con un texto o argumento no válido'],['#¿NOMBRE?','función mal escrita'],['Referencia circular','la fórmula depende de sí misma']])}
<p>Un <b>gráfico</b> resume los datos: de <b>barras</b> para comparar categorías, de <b>líneas</b> para ver una evolución en el tiempo y <b>circular</b> para las partes de un total (pocas partes). Pon título, ejes con unidades y leyenda.</p>
${tip('Separa los datos de los cálculos y no escribas números «a mano» dentro de las fórmulas: si el IVA cambia, basta con cambiar una celda.')}`,go:{tab:'hoja',l:'Probar funciones en la Simulación 1',quiz:'hoja'},k:'C.02'},
{id:'basedatos',g:1,t:'Bases de datos: tablas, registros y consultas',html:()=>`
<p>Una <b>base de datos</b> guarda información organizada en <b>tablas</b>. Cada <b>registro</b> (fila) describe un elemento y cada <b>campo</b> (columna) un dato de un tipo concreto: texto, número, fecha… La <b>clave primaria</b> identifica cada registro sin repetirse. Las bases de datos <b>relacionales</b> enlazan tablas mediante claves (un préstamo apunta a un libro y a un lector).</p>
${kf(FIG.tabla(),'Tabla «libros»: campos, registros y clave primaria.')}
<p>Las <b>consultas</b> se escriben en <b>SQL</b>:</p>
${eq("SELECT campos FROM tabla WHERE condición ORDER BY campo ASC | DESC;")}
<p>Las condiciones usan =, &lt;&gt;, &gt;, &lt;, &gt;=, &lt;= y LIKE (contiene), y se combinan con <b>AND</b> (se cumplen todas) u <b>OR</b> (basta una). Funciones de resumen: COUNT (cuántos), AVG (media), SUM (suma), MAX y MIN.</p>
${ej('Consulta','SELECT * FROM libros WHERE genero = \'Novela\' AND paginas &gt; 250; devuelve <b>3</b> de los 15 libros de la simulación: los de 312, 288 y 410 páginas.')}
${tip('Una hoja de cálculo sirve para calcular con pocos datos; una base de datos, para muchos registros, varias personas a la vez y consultas complejas.')}`,go:{tab:'datos',l:'Consultar en la Simulación 2',quiz:'datos'},k:'C.02'},
{id:'imagen',g:2,t:'Imagen digital: píxeles, color y formatos',html:()=>`
<p>Una imagen de <b>mapa de bits</b> es una cuadrícula de <b>píxeles</b>; su <b>resolución</b> es el número de píxeles (1920 × 1080). La <b>profundidad de color</b> son los bits de cada píxel: con b bits hay 2<sup>b</sup> colores; 24 bits (8 por canal R, G y B) dan unos 16,7 millones. Las imágenes <b>vectoriales</b> (SVG) se describen con formas y se pueden ampliar sin perder calidad.</p>
${kf(FIG.pixeles(),'Cada píxel guarda su color en bits.')}
${eq('bytes = ancho · alto · bits / 8 · tamaño impreso (cm) = píxeles / ppp · 2,54')}
${ej('Una captura Full HD','1920 · 1080 · 24 / 8 = 6 220 800 bytes = <b>6,22 MB</b> sin comprimir; en JPEG con relación 10:1, unos <b>0,62 MB</b>. Una foto de 4000 px de ancho impresa a 300 ppp mide 4000 / 300 · 2,54 = <b>33,9 cm</b>.')}
${tbl(['Formato','Compresión','Uso'],CONT.FORMATOS.filter(f=>f[0]==='Imagen').map(f=>[f[1],f[2],f[3]]))}
<p>Edición básica: recortar, redimensionar, ajustar brillo y contraste, trabajar por <b>capas</b> y exportar al formato adecuado. Guarda siempre el original.</p>`,go:{tab:'multimedia',l:'Calcular en la Simulación 3',quiz:'multimedia'},k:'C.03'},
{id:'sonido',g:2,t:'Sonido digital: muestreo y compresión',html:()=>`
<p>Para digitalizar un sonido se toman <b>muestras</b> de la onda muchas veces por segundo (<b>frecuencia de muestreo</b>) y cada muestra se redondea a uno de 2<sup>b</sup> niveles (<b>cuantificación</b>). La frecuencia de muestreo debe ser al menos el <b>doble</b> de la frecuencia más aguda que se quiere conservar: por eso el CD usa 44 100 Hz.</p>
${kf(FIG.muestreoEj(),'Muestras de una onda con 3 bits (8 niveles).')}
${eq('tasa (bit/s) = muestreo · bits · canales · bytes = tasa · duración / 8')}
${ej('Una canción en calidad CD','44 100 · 16 · 2 = 1 411 200 bit/s; 3 minutos: 1 411 200 · 180 / 8 = <b>31,75 MB</b> en WAV. En MP3 a 128 kbit/s: 128 000 · 180 / 8 = <b>2,88 MB</b>, unas 11 veces menos.')}
${tbl(['Formato','Compresión','Uso'],CONT.FORMATOS.filter(f=>f[0]==='Sonido').map(f=>[f[1],f[2],f[3]]))}
${tip('Edita en un formato sin pérdida (WAV) y exporta al final al comprimido: cada vez que se vuelve a comprimir con pérdida se pierde calidad.')}`,go:{tab:'multimedia',l:'Calcular en la Simulación 3',quiz:'multimedia'},k:'C.03'},
{id:'video',g:2,t:'Vídeo digital y códecs',html:()=>`
<p>Un vídeo es una sucesión de fotogramas (24, 25, 30 o 60 por segundo) con su sonido. Sin comprimir ocuparía muchísimo, así que se usa un <b>códec</b> (H.264, H.265, VP9, AV1) que aprovecha lo que se repite dentro de cada imagen y entre una y la siguiente. El <b>contenedor</b> (MP4, WebM) guarda juntos el vídeo, el audio y los subtítulos.</p>
${eq('sin comprimir = ancho · alto · 24 · fps · t / 8 · comprimido = tasa · t / 8 · subida = bytes · 8 / velocidad')}
${kf(FIG.compresionEj(),'Un minuto en Full HD a 30 fps.')}
${ej('Un minuto en Full HD','1920 · 1080 · 24 · 30 · 60 / 8 ≈ <b>11 197 MB</b> sin comprimir; con H.264 a 8 Mbit/s, 8 · 60 / 8 = <b>60 MB</b> (unas 187 veces menos). Con 10 Mbit/s de subida tarda 60 · 8 / 10 = <b>48 s</b>.')}
<p>Edición: cortar, ordenar los planos en la <b>línea de tiempo</b>, añadir transiciones, títulos, música y <b>subtítulos</b>, y exportar con la resolución y la tasa que pida la plataforma.</p>`,go:{tab:'multimedia',l:'Preparar un vídeo en la Simulación 3',quiz:'multimedia'},k:'C.03'},
{id:'modelado',g:3,t:'Modelado 3D e impresión 3D',html:()=>`
<p>Un programa de <b>modelado 3D</b> construye objetos combinando formas básicas (prismas, cilindros, esferas…), sumándolas o restándolas (huecos), o deformando una malla de polígonos. El modelo se exporta (STL, OBJ, 3MF) y un programa <b>laminador</b> lo corta en capas para la impresora.</p>
${tbl(['Forma','Volumen'],[['Prisma','largo · ancho · alto'],['Cilindro','π · r² · h'],['Tubo','π · (R² − r²) · h'],['Cono','π · r² · h / 3'],['Esfera','4/3 · π · r³']])}
${kf(FIG.piezaEj(),'Cilindro de 20 mm de radio y 40 mm de alto.')}
${eq('material ≈ V · relleno · masa = material · densidad · coste = masa / 1000 · precio por kg')}
${ej('Un cilindro','r = 15 mm y h = 40 mm: π · 15² · 40 = 28 274 mm³ = <b>28,27 cm³</b>. Con un 20 % de relleno: 5,65 cm³ de PLA (1,24 g/cm³) = <b>7,01 g</b>; a 20 €/kg cuesta <b>0,14 €</b>.')}
${warn('Al escalar una pieza, el volumen (y el material, el coste y el tiempo) cambia con el <b>cubo</b> de la escala: al 200 %, ocho veces más.')}
<p class="muted">La masa calculada solo cuenta el relleno: las paredes, la base y los soportes añaden material. Las cifras son orientativas.</p>`,go:{tab:'modelado',l:'Diseñar en la Simulación 4',quiz:'modelado'},k:'C.04'},
{id:'animacion',g:3,t:'Animación, realidad virtual y realidad aumentada',html:()=>`
<p>En una <b>animación por fotogramas clave</b> se fijan las posiciones importantes y el programa calcula los <b>fotogramas intermedios</b> (interpolación). Con interpolación lineal, el objeto avanza lo mismo en cada fotograma; las curvas de aceleración lo hacen arrancar y frenar suavemente.</p>
${eq('fotogramas = fps · duración · x(n) = x₀ + (x₁ − x₀) · n / N')}
${kf(FIG.lineaEj(),'Interpolación lineal entre dos fotogramas clave.')}
${ej('Desplazamiento','24 fps durante 2 s = <b>48 fotogramas</b>; de 40 px a 460 px avanza (460 − 40) / 48 = 8,75 px por fotograma; en el fotograma 12 está en 40 + 8,75 · 12 = <b>145 px</b>.')}
${tbl(['Tecnología','Qué hace','Ejemplos'],[['Realidad virtual (RV)','sumerge en un entorno totalmente generado por ordenador','gafas de RV, visitas virtuales, simuladores'],['Realidad aumentada (RA)','añade objetos digitales sobre la imagen real','apps que colocan un mueble en tu salón, etiquetas sobre un monumento'],['Realidad mixta','los objetos virtuales interactúan con el entorno real','prácticas de laboratorio o de taller']])}
${tip('Para crear RA en el aula basta un modelo 3D exportado y una aplicación que lo muestre sobre un marcador o una superficie.')}`,go:{tab:'modelado',l:'Animar en la Simulación 4',quiz:'modelado'},k:'C.04'},
{id:'publicacion',g:4,t:'Publicación en plataformas en línea y redes sociales',html:()=>`
<p>Publicar es la última fase de la producción: elegir la <b>plataforma</b> (web, blog, aula virtual, repositorio, red social) según el público y el formato, preparar el archivo con los requisitos de tamaño y formato, y decidir quién puede verlo.</p>
${kf(FIG.publicar(),'Del borrador a la publicación.')}
<ul><li><b>Derechos:</b> usa contenidos propios, de dominio público o con licencia que lo permita, y cita a sus autores. Elige la licencia de tu obra (por ejemplo, Creative Commons).</li>
<li><b>Accesibilidad:</b> texto alternativo en las imágenes, subtítulos en los vídeos, buen contraste y títulos descriptivos.</li>
<li><b>Privacidad:</b> no publiques datos ni imágenes de otras personas sin su permiso; revisa la ubicación y los metadatos de las fotos.</li>
<li><b>Trabajo colaborativo:</b> documentos compartidos con permisos de lectura, comentario o edición, historial de versiones y normas de convivencia.</li></ul>
${warn('Lo que se publica en abierto puede copiarse y difundirse: piensa en el público y en la huella digital que deja.')}`,go:{tab:'multimedia',l:'Comprobar el límite de una plataforma',quiz:'teoria'},k:'C.05'},
{id:'resueltos',g:5,t:'Cuestiones resueltas',html:()=>`
${det('1 · ¿Qué fórmula resulta al copiar =B2*$F$2 dos filas abajo y una columna a la derecha?',`<div class="eqb">B2 → C4 (relativa) y $F$2 no cambia ⇒ <b>=C4*$F$2</b></div>`)}
${det('2 · ¿Cuánto ocupa sin comprimir una imagen de 800 × 600 píxeles en color real?',`<div class="eqb">800 · 600 · 24 / 8 = 1 440 000 bytes = <b>1,44 MB</b></div>`)}
${det('3 · ¿Cuánto ocupa un minuto de audio mono a 22 050 Hz y 8 bits?',`<div class="eqb">22 050 · 8 · 1 · 60 / 8 = 1 323 000 bytes = <b>1,32 MB</b></div>`)}
${det('4 · ¿Cuánto tarda en subirse un vídeo de 2 minutos a 5 Mbit/s con una subida de 20 Mbit/s?',`<div class="eqb">tamaño: 5 · 120 / 8 = <b>75 MB</b> · subida: 75 · 8 / 20 = <b>30 s</b></div>`)}
${det('5 · Una pieza de 10 cm³ se imprime al 150 %. ¿Qué volumen tiene?',`<div class="eqb">10 · 1,5³ = 10 · 3,375 = <b>33,75 cm³</b></div>`)}
${det('6 · ¿Cuántos libros devuelve SELECT * FROM libros WHERE genero = \'Cómic\' OR prestamos &gt;= 20;?',`<div class="eqb">Cómic: 7 y 12 · con 20 préstamos o más: 3, 7 y 12 ⇒ <b>3 libros</b> (el 7 y el 12 solo cuentan una vez)</div>`)}`},
{id:'banco',g:5,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:5,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Fuentes','autoría, fecha, datos, intención y contraste · cita y respeta la licencia'],
['Hoja de cálculo','=fórmula · relativa B2, absoluta $B$2, mixta $B2 y B$2 · separador «;»'],
['Funciones','SUMA, PROMEDIO, MAX, MIN, CONTAR, CONTAR.SI, SI, REDONDEAR'],
['Base de datos','tabla, registro, campo, clave primaria · SELECT … FROM … WHERE … ORDER BY'],
['Imagen','bytes = w · h · b / 8 · 2<sup>b</sup> colores · cm = px / ppp · 2,54'],
['Sonido','tasa = fs · b · c · bytes = tasa · t / 8 · fs ≥ 2 · frecuencia máxima'],
['Vídeo','w · h · 24 · fps · t / 8 sin comprimir · tasa · t / 8 comprimido · subida = bytes · 8 / v'],
['3D','prisma l·a·h · cilindro π r² h · cono π r² h / 3 · esfera 4/3 π r³ · escala k ⇒ V · k³'],
['Impresión','masa = V · relleno · ρ (PLA 1,24 g/cm³) · coste = masa / 1000 · €/kg'],
['Animación','fotogramas = fps · t · x(n) = x₀ + (x₁ − x₀) · n / N'],
['Publicar','derechos, accesibilidad, privacidad y formato de la plataforma']])}`}
];
return {GRP,SABERES,SEC};
};
