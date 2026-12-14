/* ===== Ayuda didáctica · textos del laboratorio de producción digital de contenidos ===== */
LAB.help=(function(){
const V={
 hjEj:{n:'Ejemplo',s:'—',u:'—',c:'n',t:'Hojas de ejemplo: el presupuesto de un viaje (referencias absolutas) y las notas de una clase (PROMEDIO, SI y CONTAR.SI). La hoja vacía es para practicar.'},
 hjFx:{n:'Barra de fórmulas',s:'—',u:'—',c:'e',t:'Contenido de la celda seleccionada. Un número o un texto se guardan tal cual; si empieza por «=», es una fórmula y la celda muestra su resultado.'},
 hjVer:{n:'Ver fórmulas',s:'—',u:'—',c:'n',t:'Muestra lo que guarda cada celda en lugar de lo que calcula. Útil para revisar una hoja.'},
 hjCp:{n:'Celda de destino',s:'—',u:'—',c:'e',t:'Celda (de A1 a F8) donde se pega la fórmula copiada. Las referencias relativas se desplazan tantas filas y columnas como la distancia entre las dos celdas.'},
 dbC1:{n:'Campo de la condición',s:'—',u:'—',c:'n',t:'Columna de la tabla que se compara.'},dbO1:{n:'Operador',s:'—',u:'—',c:'n',t:'Los números admiten =, <>, >, <, >= y <=; los textos, =, <> y «contiene» (LIKE en SQL). No se distinguen mayúsculas ni tildes.'},
 dbV1:{n:'Valor',s:'—',u:'—',c:'e',t:'Valor con el que se compara el campo.'},
 dbNx:{n:'Nexo',s:'—',u:'—',c:'n',t:'Y (AND): deben cumplirse las dos condiciones. O (OR): basta con una.'},
 dbC2:{n:'Campo de la segunda condición',s:'—',u:'—',c:'n',t:'Solo se usa si eliges un nexo.'},dbO2:{n:'Operador',s:'—',u:'—',c:'n',t:'Operador de la segunda condición.'},dbV2:{n:'Valor',s:'—',u:'—',c:'e',t:'Valor de la segunda condición.'},
 dbOr:{n:'Ordenar por',s:'—',u:'—',c:'n',t:'ORDER BY: campo por el que se ordenan los resultados. Si hay empates, se respeta el orden del código.'},dbDi:{n:'Sentido',s:'—',u:'—',c:'n',t:'ASC, de menor a mayor (o de la A a la Z); DESC, al revés.'},
 ftEj:{n:'Fuente de ejemplo',s:'—',u:'—',c:'n',t:'Tres fuentes inventadas para practicar. También puedes marcar las casillas a mano con una fuente real que estés usando.'},
 imR:{n:'Resolución',s:'—',u:'px',c:'n',t:'Resoluciones habituales de pantallas y vídeos.'},imW:{n:'Ancho',s:'w',u:'px',c:'p',t:'Píxeles en horizontal.'},imH:{n:'Alto',s:'h',u:'px',c:'p',t:'Píxeles en vertical.'},
 imB:{n:'Profundidad de color',s:'b',u:'bits',c:'p',t:'Bits por píxel. Con b bits hay 2^b colores posibles; 24 bits son 8 por cada canal rojo, verde y azul.'},
 imZ:{n:'Relación de compresión',s:'—',u:'—',c:'p',t:'Cuántas veces menos ocupa el archivo comprimido. Una foto en JPEG suele quedarse entre 10 y 20 veces más pequeña.'},
 imP:{n:'Resolución de impresión',s:'ppp',u:'píxeles por pulgada',c:'p',t:'300 ppp para una impresión de calidad; 1 pulgada = 2,54 cm.'},
 auF:{n:'Frecuencia de muestreo',s:'fs',u:'Hz',c:'p',t:'Muestras por segundo. Debe ser al menos el doble de la frecuencia más aguda que se quiere grabar (el oído llega a unos 20 000 Hz).'},
 auB:{n:'Bits por muestra',s:'b',u:'bits',c:'p',t:'Resolución de cada muestra: con 16 bits hay 65 536 niveles.'},auC:{n:'Canales',s:'c',u:'—',c:'p',t:'Mono (1) o estéreo (2).'},
 auS:{n:'Duración',s:'t',u:'s',c:'t',t:'Duración del sonido en segundos.'},auK:{n:'Tasa del MP3',s:'—',u:'kbit/s',c:'p',t:'Tasa de bits del archivo comprimido. 128 kbit/s es calidad aceptable; 320 kbit/s, alta.'},
 viR:{n:'Resolución',s:'—',u:'px',c:'n',t:'Tamaño de cada fotograma.'},viF:{n:'Fotogramas por segundo',s:'fps',u:'1/s',c:'p',t:'24 en cine, 25 o 30 en vídeo, 60 en juegos y deporte.'},
 viS:{n:'Duración',s:'t',u:'s',c:'t',t:'Duración del vídeo.'},viM:{n:'Tasa del códec',s:'—',u:'Mbit/s',c:'p',t:'Bits por segundo del vídeo comprimido (H.264, H.265…). Full HD suele usar entre 5 y 10 Mbit/s.'},
 viU:{n:'Velocidad de subida',s:'—',u:'Mbit/s',c:'t',t:'Velocidad de subida de tu conexión (suele ser menor que la de bajada).'},viL:{n:'Límite de la plataforma',s:'—',u:'MB',c:'p',t:'Tamaño máximo que admite la plataforma inventada «RedClase».'},
 mdF:{n:'Forma',s:'—',u:'—',c:'n',t:'Forma básica de la pieza. Los modelos complejos se construyen sumando y restando formas básicas.'},
 mdK:{n:'Escala',s:'k',u:'%',c:'p',t:'Al escalar, las longitudes se multiplican por k y el volumen por k³: al doble de tamaño, ocho veces más material.'},
 mdM:{n:'Material',s:'ρ',u:'g/cm³',c:'p',t:'Densidad del filamento: PLA (el más usado en el aula), PETG y ABS.'},
 mdR:{n:'Relleno',s:'—',u:'%',c:'p',t:'Porcentaje del interior que se rellena. Un 15–25 % basta para piezas decorativas.'},
 mdP:{n:'Precio del filamento',s:'—',u:'€/kg',c:'p',t:'Precio orientativo de la bobina.'},mdQ:{n:'Caudal',s:'—',u:'cm³/h',c:'t',t:'Volumen de plástico que la impresora deposita por hora (orientativo).'},
 anF:{n:'Fotogramas por segundo',s:'fps',u:'1/s',c:'p',t:'Fotogramas que se muestran cada segundo.'},anS:{n:'Duración',s:'t',u:'s',c:'t',t:'Tiempo entre los dos fotogramas clave.'},
 anX0:{n:'Posición inicial',s:'x₀',u:'px',c:'p',t:'Posición del objeto en el primer fotograma clave.'},anX1:{n:'Posición final',s:'x₁',u:'px',c:'p',t:'Posición del objeto en el último fotograma clave.'},
 anN:{n:'Fotograma',s:'n',u:'—',c:'t',t:'Fotograma que se muestra. Los intermedios se calculan por interpolación lineal.'},
 c1w:{n:'Ancho',s:'w',u:'px',c:'p',t:'Píxeles en horizontal.'},c1h:{n:'Alto',s:'h',u:'px',c:'p',t:'Píxeles en vertical.'},c1b:{n:'Bits por píxel',s:'b',u:'bits',c:'p',t:'Profundidad de color.'},
 c2f:{n:'Muestreo',s:'fs',u:'Hz',c:'p',t:'Muestras por segundo.'},c2b:{n:'Bits',s:'b',u:'bits',c:'p',t:'Bits por muestra.'},c2c:{n:'Canales',s:'c',u:'—',c:'p',t:'1 mono, 2 estéreo.'},c2s:{n:'Duración',s:'t',u:'s',c:'t',t:'Segundos.'},
 c3m:{n:'Tasa',s:'—',u:'Mbit/s',c:'p',t:'Tasa de bits del vídeo.'},c3s:{n:'Duración',s:'t',u:'s',c:'t',t:'Segundos.'},c3u:{n:'Subida',s:'—',u:'Mbit/s',c:'t',t:'Velocidad de subida.'},
 c4v:{n:'Volumen',s:'V',u:'cm³',c:'p',t:'Volumen de la pieza.'},c4r:{n:'Relleno',s:'—',u:'%',c:'p',t:'Porcentaje de relleno.'},c4p:{n:'Precio',s:'—',u:'€/kg',c:'p',t:'Precio del filamento PLA (1,24 g/cm³).'},
 c5v:{n:'Volumen',s:'V',u:'cm³',c:'p',t:'Volumen a escala 100 %.'},c5k:{n:'Escala',s:'k',u:'%',c:'p',t:'Nueva escala.'},
 c6f:{n:'Fórmula',s:'—',u:'—',c:'e',t:'Fórmula que se copia, empezando por «=».'},c6r:{n:'Filas',s:'—',u:'—',c:'p',t:'Filas que se desplaza: positivo hacia abajo.'},c6c:{n:'Columnas',s:'—',u:'—',c:'p',t:'Columnas que se desplaza: positivo hacia la derecha.'}};
CONT.FUENTE.forEach(f=>{V['ft_'+f[0]]={n:f[1],s:'—',u:'—',c:'n',t:'Márcalo si la fuente lo cumple. Suma '+f[2]+' de '+CONT.FMAX+' puntos.'}});
const KPI={};
const THEO={hoja:'hoja',datos:'basedatos',multimedia:'imagen',modelado:'modelado',calculos:'formulario'};
const H={
hoja:{icon:'📊',title:'Simulación 1 · Hoja de cálculo',intro:`<p>Selecciona una celda, cambia su contenido en la barra de fórmulas y copia fórmulas a otras celdas. Las celdas de las que depende la seleccionada se marcan en verde.</p>`,vars:['hjEj','hjFx','hjVer','hjCp'],tech:`<div class="eqb">referencia relativa B2 · absoluta $B$2 · mixta $B2 o B$2 · rango B2:D5 · funciones: SUMA, PROMEDIO, MAX, MIN, CONTAR, CONTAR.SI(rango;"criterio"), SI(condición;sí;no), REDONDEAR(x;n), ABS · errores: #¡DIV/0!, #¡REF!, #¡VALOR!, #¿NOMBRE?, circular</div>`},
datos:{icon:'🗂️',title:'Simulación 2 · Fuentes y bases de datos',intro:`<p>Valora una fuente con seis criterios y consulta la tabla <i>libros</i> de una biblioteca inventada. La consulta se traduce a SQL.</p>`,vars:['ftEj','dbC1','dbO1','dbV1','dbNx','dbOr','dbDi'],tech:`<div class="eqb">SELECT campos FROM tabla WHERE condición [AND | OR condición] ORDER BY campo [ASC | DESC]; · fiabilidad = Σ criterios (máximo ${CONT.FMAX})</div>`},
multimedia:{icon:'🎞️',title:'Simulación 3 · Imagen, sonido y vídeo',intro:`<p>Calcula el tamaño de una imagen, un sonido y un vídeo sin comprimir y comprimidos, y el tiempo de subida a una plataforma inventada.</p>`,vars:['imW','imB','imZ','imP','auF','auB','auK','viF','viM','viU','viL'],tech:`<div class="eqb">imagen: w · h · b / 8 bytes · sonido: fs · b · c · t / 8 · vídeo: w · h · 24 · fps · t / 8 sin comprimir; tasa · t / 8 comprimido · subida: bytes · 8 / velocidad · 1 MB = 10⁶ bytes</div>`},
modelado:{icon:'🧊',title:'Simulación 4 · Modelado 3D, impresión y animación',intro:`<p>Elige una forma y sus medidas, escálala y estima el material, el coste y el tiempo de impresión. Después recorre una animación fotograma a fotograma.</p>`,vars:['mdF','mdK','mdM','mdR','mdP','mdQ','anF','anS','anN'],tech:`<div class="eqb">prisma l·a·h · cilindro π r² h · cono π r² h / 3 · esfera 4/3 π r³ · escala: V · k³ · masa = V · relleno · ρ · fotogramas = fps · t · x(n) = x₀ + (x₁ − x₀) · n / N</div>`},
calculos:{icon:'🧮',title:'Calculadora',intro:`<p>Seis cálculos: imagen, sonido, vídeo y subida, impresión 3D, escala de una pieza y copia de una fórmula.</p>`,vars:['c1w','c1b','c2f','c2b','c3m','c3u','c4v','c4r','c5k','c6f','c6r','c6c'],tech:`<div class="eqb">bytes = w · h · b / 8 · fs · b · c · t / 8 · tasa · t / 8 · masa = V · relleno · 1,24 · V' = V · k³</div>`},
teoria:{icon:'📖',title:'Recorrido teórico C',intro:`<p>Teoría del bloque C de Desarrollo Digital: fuentes de información, hoja de cálculo y bases de datos, imagen, sonido y vídeo, modelado 3D, animación y realidad virtual y aumentada, y publicación en línea.</p>`,vars:[],tech:''},
retos:{icon:'🏆',title:'Retos y test',intro:`<p>Tests de al menos 10 preguntas y retos con datos aleatorios por simulación, y una prueba general que mezcla todo.</p>`,vars:[],tech:''}};
return {V,KPI,THEO,H};
})();
