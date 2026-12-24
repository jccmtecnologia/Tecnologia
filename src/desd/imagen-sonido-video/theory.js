/* ===== Recorrido teórico · Bloque C.2 · Imagen, sonido y vídeo ===== */
LAB.theory=function(h){
const {eq,tip,warn,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const sb=t=>`<p class="muted"><b>Saber C.03</b> · ${t}</p>`;
const GRP=['Punto de partida','Imagen','Sonido','Vídeo','Práctica y consulta'];
const SABERES=[
 ['C.03 · Una imagen por dentro','pixeles','imagen','imagen','p'],
 ['C.03 · Retocar','retocar','imagen','imagen','p'],
 ['C.03 · Recortar y cambiar el tamaño','encuadrar','imagen','imagen','p'],
 ['C.03 · Comprimir y elegir formato','comprimirT','imagen','imagen','p'],
 ['C.03 · Editar sonido','sonidoT','sonido','sonido','p'],
 ['C.03 · Mezclar','mezclarT','sonido','sonido','p'],
 ['C.03 · Grabar vídeo','grabar','video','video','p'],
 ['C.03 · Montar','montar','video','video','p'],
 ['C.03 · Publicar','publicarT','publicar','publicar','p']];
const SEC=[
{id:'inicio',g:0,t:'Ficha del laboratorio y ruta de estudio',html:()=>`
<p>Este laboratorio trabaja la segunda parte del <b>bloque C, Diseño y producción digital</b>, de Desarrollo Digital, materia de <b>2.º de ESO</b> en Castilla-La Mancha (Decreto 82/2022, modificado por el Decreto 31/2024).</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Saber: <b>C.03</b> (imagen, sonido y vídeo). Los textos y las presentaciones están en el <b>laboratorio C.1</b>.</li>
<li>Criterios que más se trabajan: <b>3.1</b> (herramientas y formatos), <b>3.2</b> (edición de imágenes) y <b>3.3</b> (edición básica de vídeo).</li>
<li>El Decreto no reparte los criterios entre los bloques: la relación es una propuesta de este laboratorio.</li></ul></div>
<h4>Ruta recomendada</h4>
<ol><li>Retocar, encajar y comprimir una imagen (simulación 1).</li><li>Limpiar una grabación y mezclarla (2).</li><li>Montar, ralentizar y subtitular (3).</li><li>Exportar y decidir qué se publica (4).</li><li>Hacer vuestro propio vídeo, con el editor que uséis en clase.</li><li>Repaso con el banco de problemas y la prueba general.</li></ol>
<h4>Mapa del laboratorio</h4><!--MAPA-->`,go:{tab:'imagen',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'pixeles',g:1,t:'Una imagen por dentro',html:()=>`${sb('la imagen digital')}
<p>Una foto digital es una cuadrícula de puntos. Cada uno es un <b>píxel</b> y tiene un solo color.</p>
${kf(FIG.pixF(),'De lejos, una laguna. De cerca, cuadros.')}
<p>El color se guarda con tres números, uno para el <b>rojo</b>, otro para el <b>verde</b> y otro para el <b>azul</b>. Van de 0, nada, a 255, al máximo. (0, 0, 0) es negro y (255, 255, 255), blanco.</p>
${eq('píxeles = ancho · alto')}
<p><b>Ejemplo.</b> Una foto de 4000 × 3000 tiene 4000 · 3000 = <b>12 000 000</b> de píxeles: 12 megapíxeles.</p>
<h4>Dos tipos de imagen</h4>
${tbl(['','De píxeles','Vectorial'],[['Cómo se guarda','Punto a punto','Con formas: líneas, curvas, rellenos'],['Al ampliarla','Se ve borrosa o a cuadros','Siempre nítida'],['Va bien para','Fotos','Logotipos, planos, iconos'],['Formatos','JPG, PNG','SVG']])}
${tip('Más megapíxeles no hacen mejor una foto. La luz, el enfoque y lo que cuentas importan más.')}`,go:{tab:'imagen',l:'Abrir la foto en la Simulación 1',quiz:'imagen'}},
{id:'retocar',g:1,t:'Retocar: brillo, contraste y color',html:()=>`${sb('retocar una imagen')}
<ul><li><b>Brillo</b>: aclara u oscurece todo por igual.</li><li><b>Contraste</b>: aleja los tonos claros de los oscuros.</li><li><b>Saturación</b>: hace los colores más vivos o más apagados.</li></ul>
<h4>El histograma</h4>
<p>Es un gráfico que cuenta cuántos píxeles hay de cada tono. Si se amontona a un lado, la foto está oscura o demasiado clara.</p>
${kf(FIG.hiOs(),'Foto a contraluz: todo a la izquierda.')}
${kf(FIG.hiBi(),'Foto bien hecha: tonos repartidos.')}
<h4>Un orden que funciona</h4>
<ol><li>Trabaja sobre una <b>copia</b>.</li><li>Endereza y recorta.</li><li>Brillo y, después, contraste.</li><li>Color, con cuidado.</li><li>Compara con el original.</li></ol>
${warn('Si una zona se queda <b>blanca del todo</b>, ahí no queda dibujo. Al guardar, no hay brillo que lo recupere.')}
<h4>Retocar no es engañar</h4>
<p>Aclarar una foto no cambia lo que pasó. Quitar a alguien, cambiar su cuerpo o poner su cara en otro sitio, sí. No lo hagas con nadie, <b>ni en broma ni con inteligencia artificial</b>: puede hacer mucho daño y ser un delito. Si te lo hacen a ti, no es culpa tuya: cuéntaselo a una persona adulta de confianza.</p>`,go:{tab:'imagen',l:'Retocar en la Simulación 1',quiz:'imagen'}},
{id:'encuadrar',g:1,t:'Recortar y cambiar el tamaño',html:()=>`${sb('tamaño y proporción')}
<p>La <b>proporción</b> es la forma de la imagen: el ancho comparado con el alto. Las fotos suelen ser 4:3; las pantallas, 16:9, y el móvil de pie, 9:16.</p>
${kf(FIG.trio(),'Mira la garza: solo estirar la estropea.')}
${eq('alto nuevo = alto · ancho nuevo / ancho')}
<p><b>Ejemplo.</b> Para dejar una foto de 4000 × 3000 en 1000 de ancho: 3000 · 1000/4000 = <b>750 px</b> de alto.</p>
<ul><li><b>Reducir</b> es fácil: sobran píxeles.</li><li><b>Ampliar</b>, no: el programa se inventa los que faltan, y se ve borroso.</li><li>Arrastra desde la <b>esquina</b> o deja cerrado el candado de la proporción.</li></ul>
<h4>¿Dónde corto?</h4>
<p>Divide la foto en tres partes, a lo ancho y a lo alto. Pon lo importante cerca de esas líneas: es la <b>regla de los tercios</b>. Deja sitio delante de quien mira o camina.</p>
${tip('Una foto que llega por mensajería suele venir reducida. Pide el archivo original.')}`,go:{tab:'imagen',l:'Encajar la foto en la Simulación 1',quiz:'imagen'}},
{id:'comprimirT',g:1,t:'Comprimir: JPG y PNG',html:()=>`${sb('formatos de imagen')}
<p><b>Comprimir</b> es guardar lo mismo, o casi lo mismo, en menos espacio.</p>
${kf(FIG.comF(),'Cada formato tiene su trabajo.')}
<ul><li><b>Con pérdida</b> (JPG): tira detalles que apenas se ven. Si aprietas demasiado, aparecen cuadros.</li><li><b>Sin pérdida</b> (PNG): busca repeticiones. Funciona muy bien con dibujos de colores lisos, y regular con las fotos.</li></ul>
${tbl(['Formato','Para qué'],[['JPG','Fotos'],['PNG','Capturas, dibujos con letras, fondos transparentes'],['SVG','Logotipos e iconos'],['GIF','Animaciones cortas y sencillas'],['WEBP','Imágenes para webs, con o sin pérdida']])}
${warn('Cada vez que editas un JPG y lo guardas, pierde un poco más. Guarda el <b>original</b> y exporta desde él.')}`,go:{tab:'imagen',l:'Comprimir en la Simulación 1',quiz:'imagen'}},
{id:'sonidoT',g:2,t:'Editar un sonido',html:()=>`${sb('el sonido digital')}
<p>El micrófono mide el sonido miles de veces por segundo. El editor lo dibuja como una <b>onda</b>: alta donde suena fuerte y casi plana en los silencios.</p>
${kf(FIG.onMal(),'Volumen al 200 %: la voz se oye, pero el golpe se distorsiona.')}
${kf(FIG.onBien(),'El mismo volumen, sin el golpe y sin silencios de más.')}
<ul><li><b>Cortar</b>: quita el principio y el final que sobran.</li><li><b>Silenciar</b>: deja a cero un trozo, sin mover lo demás.</li><li><b>Amplificar</b>: sube el volumen. El sonido más fuerte marca el límite.</li><li><b>Fundido</b>: el volumen sube o baja poco a poco.</li></ul>
${eq('volumen máximo = 100 / punto más alto')}
<p><b>Ejemplo.</b> Si el punto más alto llega al 40 %, puedes multiplicar por 100/40 = <b>2,5</b>.</p>
<h4>Formatos</h4>
<p><b>WAV</b> no pierde nada y pesa mucho: para editar. <b>MP3</b> pierde un poco y pesa poco: para compartir.</p>
${tip('Lo que mejor arregla un sonido es grabarlo bien: el micrófono cerca, la ventana cerrada y cinco segundos de prueba.')}`,go:{tab:'sonido',l:'Limpiar la grabación en la Simulación 2',quiz:'sonido'}},
{id:'mezclarT',g:2,t:'Mezclar voz y música',html:()=>`${sb('pistas de sonido')}
<p>Cada sonido va en su <b>pista</b>, una debajo de otra. Suenan a la vez y cada una tiene su volumen.</p>
${kf(FIG.mzMal(),'La música tapa la voz.')}
${kf(FIG.mzBien(),'La música baja cuando alguien habla.')}
${eq('música, como mucho = voz / 4')}
<p><b>Ejemplo.</b> Con la voz al 80 %, la música debería quedarse en 80/4 = <b>20 %</b> mientras habláis. Y la suma, 80 + 20 = <b>100</b>, no se pasa.</p>
<p class="muted">Es una relación orientativa. A quien oye mal le ayuda que la música esté aún más baja.</p>
<h4>¿De dónde saco la música?</h4>
<ul><li>De bancos de sonidos con <b>licencia libre</b>. Lee qué pide cada una.</li><li>De la que hagáis vosotros.</li><li>Una canción famosa <b>no vale</b> solo porque la tengas en el móvil.</li></ul>
${warn('Cuida tus oídos: empieza con el volumen bajo, sobre todo con auriculares.')}`,go:{tab:'sonido',l:'Mezclar en la Simulación 2',quiz:'sonido'}},
{id:'grabar',g:3,t:'Grabar vídeo',html:()=>`${sb('el vídeo digital')}
<p>Un vídeo es una serie de fotos, los <b>fotogramas</b>. Con unos 24 o 30 por segundo, el ojo ve movimiento.</p>
${kf(FIG.caMal(),'Grabado a 30 y puesto al 25 %: va a saltos.')}
${kf(FIG.caBien(),'Grabado a 120 y puesto al 25 %: va suave.')}
${eq('fotogramas = fotogramas por segundo · segundos')}
<p><b>Ejemplo.</b> 4 segundos a 120: 120 · 4 = <b>480 fotogramas</b>. Al 25 % quedan 120 · 25/100 = <b>30 por segundo</b>, y el plano dura 4 · 100/25 = <b>16 s</b>.</p>
<h4>Antes de pulsar el botón</h4>
<ul><li>Móvil <b>horizontal</b> si se va a ver en una pantalla o en clase; vertical si es para verlo en el móvil.</li><li>La <b>luz</b>, delante de la persona, no detrás.</li><li>Apóyate en algo, o sujeta el móvil con las dos manos.</li><li>Acércate en vez de usar el zoom, pero <b>sin molestar</b> a los animales ni ponerte en peligro.</li><li>Graba unos segundos de más, antes y después.</li></ul>
<h4>Tipos de plano</h4>
${tbl(['Plano','Enseña','Para'],[['General','Todo el sitio','Situar'],['Medio','A la persona, de cintura para arriba','Hablar'],['Primer plano','La cara','Emoción'],['Detalle','Unas manos, un pico','Fijarse en algo']])}`,go:{tab:'video',l:'Probar la cámara lenta en la Simulación 3',quiz:'video'}},
{id:'montar',g:3,t:'Montar',html:()=>`${sb('edición de vídeo')}
<p><b>Montar</b> es elegir, cortar y ordenar. Casi todo lo grabado se queda fuera, y es buena señal.</p>
${kf(FIG.liMal(),'Los planos enteros: 55 segundos.')}
${kf(FIG.liBien(),'Con 6 segundos como mucho en cada uno: 27.')}
<ol><li>Mira todo y <b>apunta</b> lo bueno.</li><li>Ponlo en orden en la <b>línea de tiempo</b>.</li><li>Corta el principio y el final de cada plano.</li><li>Añade voz, música y rótulos.</li><li>Míralo entero, enséñaselo a alguien y corrige.</li></ol>
${eq('duración = suma de los planos − fundidos')}
<p><b>Ejemplo.</b> 5 planos que suman 27 s, con 4 fundidos de 1 segundo: 27 − 4 = <b>23 s</b>.</p>
<p>Casi siempre basta con el <b>corte directo</b>. Un fundido dice «ha pasado un tiempo». Diez efectos distintos no dicen nada.</p>
${warn('El <b>proyecto</b> no lleva dentro los vídeos: solo recuerda dónde están. Si mueves o borras los archivos, se pierden del montaje. Guarda todo en la misma carpeta.')}`,go:{tab:'video',l:'Montar en la Simulación 3',quiz:'video'}},
{id:'publicarT',g:3,t:'Subtitular, exportar y publicar',html:()=>`${sb('formatos y publicación')}
<h4>Subtítulos</h4>
${kf(FIG.suEj(),'Dos líneas y cuatro segundos: da tiempo.')}
<p>Dos líneas como mucho, de unas 37 letras, y unas 15 letras por segundo. Sirven a las personas sordas, a quien aprende el idioma y a quien no puede poner el sonido.</p>
<h4>Exportar</h4>
${eq('MB = megabits por segundo · segundos / 8')}
${kf(FIG.exEj(),'Un minuto en 1080p cabe de sobra en 100 MB.')}
<p><b>Ejemplo.</b> 60 segundos a 8,2 megabits por segundo: 8,2 · 60/8 = <b>61,5 MB</b>.</p>
<ul><li><b>MP4</b> es el formato que se abre casi en todas partes. <b>WEBM</b> se usa en la web.</li><li>Exportar con más calidad de la que grabaste no mejora nada.</li></ul>
<h4>Antes de publicar</h4>
<ul><li><b>Personas</b>: pide permiso. Con menores, también a las familias y al centro. Si alguien dice que no, es que no.</li><li><b>Música e imágenes</b>: tuyas, o con licencia y autor.</li><li><b>Datos ocultos</b>: una foto puede guardar el sitio y la hora. Quita la ubicación.</li><li><b>Destellos</b>: nunca más de tres por segundo. A algunas personas les pueden provocar una crisis.</li></ul>
<p>Son criterios generales. Mandan las <b>normas de tu centro</b>.</p>`,go:{tab:'publicar',l:'Decidir en la Simulación 4',quiz:'publicar'}},
{id:'resueltos',g:4,t:'Cuestiones resueltas',html:()=>`
${det('1 · ¿Cuántos megapíxeles tiene una foto de 3000 × 2000?',`<div class="eqb">3000 · 2000/1 000 000 = <b>6 megapíxeles</b></div>`)}
${det('2 · Una foto de 1600 × 1200 tiene que quedar en 800 de ancho. ¿Qué alto le pones?',`<div class="eqb">1200 · 800/1600 = <b>600 px</b></div>`)}
${det('3 · Has subido tanto el brillo que el cielo sale blanco. Lo guardas y bajas el brillo. ¿Vuelve el cielo?',`<p><b>No</b>. Queda gris, sin nubes: ese detalle se perdió al guardar. Por eso se trabaja con una copia.</p>`)}
${det('4 · Un cartel con letras sale con manchas alrededor. ¿Qué ha pasado?',`<p>Se ha guardado en <b>JPG</b> con poca calidad. Vuelve al original y guárdalo en <b>PNG</b>.</p>`)}
${det('5 · El punto más alto de tu grabación llega al 50 %. ¿Cuánto puedes subirla sin que se distorsione?',`<div class="eqb">100/50 = <b>2 veces</b></div>`)}
${det('6 · Grabas 5 segundos a 60 fotogramas por segundo. ¿Cuántos fotogramas son? ¿Va suave al 50 %?',`<div class="eqb">60 · 5 = <b>300 fotogramas</b><br>60 · 50/100 = <b>30 por segundo</b>: sí</div>`)}
${det('7 · Mandas a tu grupo el proyecto del editor, y no ven ningún vídeo. ¿Por qué?',`<p>El proyecto solo <b>apunta</b> a los archivos. Envía la carpeta entera o, si ya está terminado, el vídeo <b>exportado</b>.</p>`)}
${det('8 · Un subtítulo tiene 45 letras. ¿Cuánto tiempo necesita?',`<div class="eqb">45/15 = <b>3 s</b></div>`)}`},
{id:'banco',g:4,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:4,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Píxeles','ancho · alto; un millón, un megapíxel'],
['Retoque','copia → recorte → brillo → contraste → color'],
['Histograma','izquierda, oscuro; derecha, claro'],
['Cambiar el tamaño','alto nuevo = alto · ancho nuevo/ancho'],
['JPG y PNG','JPG, fotos; PNG, dibujos y letras'],
['Volumen máximo','100/punto más alto'],
['Mezcla','voz, 4 veces la música; suma, 100 como mucho'],
['Fotogramas','por segundo · segundos'],
['Cámara lenta','fotogramas por segundo · velocidad/100, 24 o más'],
['Montaje','suma de los planos − fundidos'],
['Subtítulo','letras/15; dos líneas de 37'],
['Peso','megabits por segundo · segundos/8'],
['Formatos','sonido: WAV, MP3; vídeo: MP4, WEBM'],
['Publicar','permiso, autoría, ubicación y destellos']])}`}
];
return {GRP,SABERES,SEC};
};
