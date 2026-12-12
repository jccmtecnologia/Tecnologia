/* ===== Impresión · contenido propio del laboratorio de producción digital de contenidos ===== */
LAB.print=function(h){
const {eq,tip,warn,ev,tbl2,FIGS}=h;
const RES={
fuentes:()=>`<p>Autoría, fecha, datos comprobables, intención y contraste con otra fuente. Llega a la fuente primaria, guarda la referencia y respeta la licencia.</p>`,
hoja:()=>`${FIGS('celdas')}${FIGS('referencias')}${eq('relativa B2 · absoluta $B$2 · mixta $B2 y B$2 · rango B2:D4')}`,
funciones:()=>`<p>SUMA, PROMEDIO, MAX, MIN, CONTAR, CONTAR.SI, SI y REDONDEAR; argumentos separados con «;». Errores: #¡DIV/0!, #¡REF!, #¡VALOR!, #¿NOMBRE?, circular. Gráficos de barras, líneas y circulares.</p>`,
basedatos:()=>`${FIGS('tabla')}${eq('SELECT campos FROM tabla WHERE condición ORDER BY campo ASC | DESC;')}`,
imagen:()=>`${FIGS('pixeles')}${eq('bytes = ancho · alto · bits / 8 · cm = px / ppp · 2,54')}`,
sonido:()=>`${FIGS('muestreoEj')}${eq('tasa = muestreo · bits · canales · bytes = tasa · t / 8')}`,
video:()=>`${FIGS('compresionEj')}${eq('sin comprimir = w · h · 24 · fps · t / 8 · comprimido = tasa · t / 8 · subida = bytes · 8 / v')}`,
modelado:()=>`${FIGS('piezaEj')}${eq('cilindro π r² h · escala k ⇒ V · k³ · masa = V · relleno · ρ')}`,
animacion:()=>`${FIGS('lineaEj')}${eq('fotogramas = fps · t · x(n) = x₀ + (x₁ − x₀) · n / N')}<p>Realidad virtual: entorno totalmente generado. Realidad aumentada: objetos digitales sobre la imagen real.</p>`,
publicacion:()=>`${FIGS('publicar')}<p>Derechos y licencias, accesibilidad (texto alternativo, subtítulos), privacidad y requisitos de la plataforma.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['=B2*$F$2 → 2 abajo, 1 derecha','=C4*$F$2'],['800 × 600 a 24 bits','1,44 MB'],['1 min mono 22 050 Hz, 8 bits','1,32 MB'],['2 min a 5 Mbit/s, subida 20','75 MB; 30 s'],['10 cm³ al 150 %','33,75 cm³'],["Cómic OR préstamos ≥ 20",'3 libros']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Desarrollo Digital · C · Producción digital de contenidos</div><h1>Producción digital de contenidos</h1><p class="pr-sub">Fuentes de información, hoja de cálculo y bases de datos, imagen, sonido y vídeo, modelado 3D, animación y publicación en línea.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.celdas()}<div class="pr-strip"><div><b>Imagen</b>w · h · b / 8</div><div><b>Sonido</b>fs · b · c</div><div><b>3D</b>V · k³</div></div></div>
 <div class="pr-foot">Material didáctico original del laboratorio de producción digital de contenidos de Desarrollo Digital (1.º Bachillerato, Castilla-La Mancha). Catálogo curricular en borrador, pendiente de la conformidad docente. Libros, fuentes y plataformas inventados; precios y tasas orientativos.</div></div>`};
return {RES,cover,figCaps:{celdas:'Celdas, filas, columnas y rangos.',referencias:'Referencias relativas y absolutas.',tabla:'Tabla de una base de datos.',pixeles:'Píxeles y profundidad de color.',muestreoEj:'Muestreo y cuantificación.',compresionEj:'Un minuto de vídeo Full HD.',piezaEj:'Cilindro.',lineaEj:'Interpolación entre fotogramas clave.',publicar:'Del borrador a la publicación.'},
 resIntro:'<h2>Ficha · Producción digital de contenidos</h2><p>Bloque C de Desarrollo Digital (1.º Bachillerato), criterios 3.1, 3.2 y 3.3.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Producción digital de contenidos · Desarrollo Digital · Castilla-La Mancha',mapHead:'Saber básico'};
};
