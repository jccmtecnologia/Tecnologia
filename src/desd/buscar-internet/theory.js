/* ===== Recorrido teórico · Bloque B · Buscar en Internet ===== */
LAB.theory=function(h){
const {eq,tip,warn,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const sb=(s,t)=>`<p class="muted"><b>Saber B.0${s}</b> · ${t}</p>`;
const GRP=['Punto de partida','Buscar','Comprobar','Usar con permiso','Práctica y consulta'];
const SABERES=[
 ['B.01 · Cómo funciona un buscador','motores','buscar','buscar','p'],
 ['B.01 · La herramienta adecuada','herramientas','buscar','buscar','p'],
 ['B.02 · Operadores de búsqueda','operadores','buscar','buscar','p'],
 ['B.02 · Ajustes y comparación de buscadores','avanzada','ajustar','ajustar','p'],
 ['B.03 · Fuentes fiables y útiles','fuentesT','comprobar','comprobar','p'],
 ['B.03 · Comprobar una noticia','verificar','comprobar','comprobar','p'],
 ['B.03 · Comprobar una imagen','imagenes','comprobar','comprobar','p'],
 ['B.04 · Propiedad intelectual y licencias','permisos','citar','citar','p'],
 ['B.04 · Citar y resumir','citarT','citar','citar','p']];
const SEC=[
{id:'inicio',g:0,t:'Ficha del laboratorio y ruta de estudio',html:()=>`
<p>Este laboratorio trabaja el <b>bloque B, Búsquedas en Internet</b>, de Desarrollo Digital, materia de <b>2.º de ESO</b> en Castilla-La Mancha (Decreto 82/2022, modificado por el Decreto 31/2024).</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Saberes: <b>B.01</b> (motores de búsqueda), <b>B.02</b> (configuraciones avanzadas), <b>B.03</b> (credibilidad y contraste) y <b>B.04</b> (propiedad intelectual).</li>
<li>Criterios que más se trabajan: <b>2.1</b> (herramientas de búsqueda, sus parámetros y la comparación de resultados), <b>2.2</b> (distinguir las fuentes más fiables y elegir las más útiles) y <b>2.3</b> (valorar si algo es auténtico y corroborarlo).</li>
<li>El Decreto no reparte los criterios entre los bloques: la relación es una propuesta de este laboratorio.</li></ul></div>
<h4>Ruta recomendada</h4>
<ol><li>Elegir herramienta y escribir una buena búsqueda (simulaciones 1A y 1B).</li><li>Entender el orden de los resultados (1C).</li><li>Ajustes y comparación (2A y 2B).</li><li>Fuentes, rumores e imágenes (3A, 3B y 3C).</li><li>Permisos, citas y resumen (4A, 4B y 4C).</li><li>Repaso con el banco de problemas y la prueba general.</li></ol>
<h4>Mapa del laboratorio</h4><!--MAPA-->`,go:{tab:'buscar',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'motores',g:1,t:'Cómo funciona un buscador',html:()=>`${sb(1,'motores de búsqueda')}
<p>Cuando buscas, el buscador no sale corriendo a mirar todo internet. Consulta un <b>índice</b> que ya tenía preparado, como el del final de un libro.</p>
${kf(FIG.motorF(),'Rastrea e indexa todo el tiempo. Solo ordena y muestra cuando buscas.')}
<p>Para <b>ordenar</b>, tiene en cuenta si la página usa tus palabras, cuántas otras la enlazan, si es reciente, tu idioma, el lugar donde estás y, a veces, lo que buscaste antes.</p>
${kf(FIG.orPal(),'Si cuentan las palabras buscadas, el estudio sale el primero.')}
${kf(FIG.orEnl(),'Si cuentan los enlaces, gana una página muy conocida… que tiene un error.')}
${warn('Salir el primero no significa ser verdad. Significa que encaja con lo que el buscador valora. Y los <b>anuncios</b> salen arriba porque han pagado: busca la etiqueta «Patrocinado» o «Anuncio».')}
${tip('No te quedes con el primer resultado. Lee varios títulos y direcciones antes de pulsar.')}`,go:{tab:'buscar',l:'Ordenar los resultados en la Simulación 1',quiz:'buscar'}},
{id:'herramientas',g:1,t:'La herramienta adecuada',html:()=>`${sb(1,'no todo se busca igual')}
${tbl(['Si necesitas…','Usa…'],[['Páginas de todo tipo','Un buscador general'],['Una primera idea de un tema','Una enciclopedia en línea'],['Estudios con datos','Un buscador académico'],['Un libro','El catálogo de la biblioteca'],['Una ruta o una parada','Un mapa en línea'],['El origen de una foto','La búsqueda por imagen'],['Que te expliquen algo de otra manera','Un asistente de inteligencia artificial']])}
<h4>¿Y los asistentes de inteligencia artificial?</h4>
<p>No son buscadores: <b>redactan</b> una respuesta probable. A veces incluyen enlaces; a veces, no. Pueden inventar datos, libros o enlaces que no existen, y lo cuentan con la misma seguridad que lo cierto.</p>
<ul><li>Sirven para entender, para practicar o para pensar qué palabras buscar.</li><li>No sirven como <b>única fuente</b>. Abre los enlaces y comprueba el dato.</li><li>No les des datos personales. Respeta la edad mínima y las normas de tu centro.</li></ul>
${warn('Una enciclopedia o un asistente son un buen <b>principio</b>, no el final. En tu trabajo, cita la fuente donde has comprobado el dato.')}`,go:{tab:'buscar',l:'Elegir herramienta en la Simulación 1',quiz:'buscar'}},
{id:'operadores',g:1,t:'Preguntar mejor: los operadores',html:()=>`${sb(2,'configuraciones avanzadas')}
<p>Una búsqueda es un <b>filtro</b>. Con muy pocas palabras sale de todo; con demasiadas, nada.</p>
${kf(FIG.bqMal(),'Buscar «ratón» trae animales, tiendas y ordenadores.')}
${kf(FIG.bqBien(),'Con «"ratón de campo"» quedan las dos páginas que sirven.')}
${tbl(['Operador','Qué hace','Ejemplo'],[['Espacio','Pide todas las palabras','censo cigüeña'],['"…"','Palabras seguidas y en ese orden','"molino de viento"'],['−','Quita las páginas con esa palabra','cigüeña -hotel'],['OR','Vale una u otra','cigüeña OR molino'],['site:','Solo en ese sitio web','molino site:museo.example'],['filetype:','Solo ese tipo de archivo','ruta filetype:pdf']])}
<p>El signo − va <b>pegado</b> a la palabra y con un espacio delante. OR se escribe en mayúsculas.</p>
<h4>¿Es buena mi búsqueda?</h4>
${eq('precisión (%) = resultados que sirven / resultados · 100')}
<p><b>Ejemplo.</b> Al buscar «ratón» salen 6 páginas y sirven 2: la precisión es 2/6 · 100 = <b>33 %</b>. Con la frase exacta salen 2 y sirven las 2: <b>100 %</b>.</p>
${tip('Escribe palabras que usaría quien sabe del tema. Y si no sale lo que buscas, cambia las palabras, no solo el orden.')}`,go:{tab:'buscar',l:'Buscar con operadores en la Simulación 1',quiz:'buscar'}},
{id:'avanzada',g:1,t:'Ajustes y comparación',html:()=>`${sb(2,'configuraciones avanzadas')}
<h4>Ajustes que conviene conocer</h4>
${tbl(['Ajuste','Para qué'],[['Idioma y región','Resultados que entiendas y que estén cerca'],['Fecha','Descartar lo antiguo'],['Tipo y tamaño','PDF, imágenes grandes, vídeos largos…'],['Derechos de uso','Imágenes con licencia para reutilizarlas'],['Filtro de contenido','Menos contenido violento o para adultos'],['Historial y personalización','Que no te enseñe siempre lo mismo']])}
<p>La <b>ventana privada</b> no guarda el historial en ese equipo, pero no te hace invisible: la red del centro y las webs que visitas pueden saber que has entrado.</p>
<h4>Dos buscadores ven más que uno</h4>
${kf(FIG.coEj(),'Cinco resultados de cada uno: tres coinciden y entre los dos hay cuatro útiles.')}
${eq('páginas distintas = primero + segundo − coinciden')}
<p><b>Ejemplo.</b> 5 + 5 − 3 = <b>7 páginas distintas</b>. Cada buscador tiene su índice y su manera de ordenar, así que comparar ayuda a no perderse algo importante.</p>
${warn('El filtro de contenido ayuda, pero no es perfecto. Si te sale algo que te incomoda, cierra la página y cuéntaselo a una <b>persona adulta de confianza</b>. No es culpa tuya.')}`,go:{tab:'ajustar',l:'Comparar buscadores en la Simulación 2',quiz:'ajustar'}},
{id:'fuentesT',g:2,t:'Fuentes fiables y útiles',html:()=>`${sb(3,'credibilidad de la información')}
<p>Son dos preguntas distintas: <b>¿puedo fiarme?</b> y <b>¿responde a lo que busco?</b> Hacen falta dos síes.</p>
${tbl(['','Responde','No responde'],[['<b>Fiable</b>','La que buscas','Buena, pero para otra ocasión'],['<b>No fiable</b>','La más peligrosa: parece perfecta','Descártala']])}
<h4>Sal de la página para juzgarla</h4>
${kf(FIG.latF(),'Quien engaña también cuida su web. Las respuestas están fuera.')}
<ul><li><b>Primaria</b>: quien lo ha vivido, medido o decidido. El horario, en la web del ayuntamiento.</li><li><b>Secundaria</b>: quien lo cuenta después. Un periódico, una enciclopedia.</li><li><b>De opinión</b>: vale para saber qué piensa alguien, no para saber qué pasó.</li></ul>
${warn('El final de la dirección (.es, .org, .com) no garantiza nada. Casi cualquiera puede comprar una dirección «.org».')}
${tip('Fíjate en qué gana quien lo publica. Un anuncio puede decir la verdad, pero no te contará lo malo.')}`,go:{tab:'comprobar',l:'Elegir fuentes en la Simulación 3',quiz:'comprobar'}},
{id:'verificar',g:2,t:'Comprobar una noticia',html:()=>`${sb(3,'contraste de la información')}
<p>Los bulos funcionan porque dan <b>prisa</b>, miedo o risa. El primer paso es <b>parar</b>.</p>
<ol><li><b>Lee entera</b> la noticia, no solo el titular.</li><li>Mira la <b>fecha y el lugar</b>.</li><li>Busca la <b>fuente original</b>: el estudio, el aviso, la persona.</li><li>Mira si lo cuentan <b>otros medios</b> por su cuenta, sin copiarse.</li><li>Consulta una <b>web de verificación</b>.</li></ol>
${kf(FIG.verF(),'No todo es verdadero o falso.')}
<p><b>Ojo con contar fuentes.</b> Si diez páginas copian a la misma, no son diez fuentes: es <b>una</b>.</p>
<h4>Por qué corre tanto un bulo</h4>
${eq('mensajes en una ronda = reenvíos por persona elevado a la ronda')}
<p><b>Ejemplo.</b> Si cada persona lo reenvía a 5, en la cuarta ronda se envían 5 · 5 · 5 · 5 = <b>625 mensajes</b>. Si tú no lo reenvías, cortas una rama entera.</p>
${warn('Si no has podido comprobarlo, <b>no lo compartas</b>. «Por si acaso» también es difundirlo.')}
${tip('Si has compartido un bulo sin querer, dilo en el mismo sitio. Corregir es de valientes.')}`,go:{tab:'comprobar',l:'Investigar rumores en la Simulación 3',quiz:'comprobar'}},
{id:'imagenes',g:2,t:'Comprobar una imagen',html:()=>`${sb(3,'ver no siempre es creer')}
<p>Una imagen puede engañar de cuatro maneras.</p>
${tbl(['Truco','Ejemplo'],[['Sacarla de contexto','Una nevada antigua contada como de hoy'],['Recortarla','Enseñar solo el rincón lleno de una plaza'],['Retocarla','Añadir o borrar a una persona'],['Crearla con inteligencia artificial','Una escena que nunca ocurrió']])}
${kf(FIG.plLl(),'Catorce personas en un trozo pequeño: parece llena.')}
${kf(FIG.plVa(),'La misma plaza, a la misma hora: parece vacía.')}
<h4>Qué hacer</h4>
<ul><li><b>Búsqueda por imagen</b>: ¿dónde y cuándo apareció por primera vez?</li><li>Busca <b>otras fotos</b> del mismo momento, desde otro lado.</li><li>Fíjate en carteles, ropa, sombras y tiempo que hace: ¿cuadran con lo que se cuenta?</li></ul>
<p>En las imágenes creadas con inteligencia artificial a veces hay manos, letras o reflejos raros, pero cada vez menos. Lo que mejor funciona es comprobar <b>de dónde sale</b>.</p>
${warn('No hagas ni compartas montajes de otras personas. Pueden hacer mucho daño, aunque sean de broma. Si te pasa a ti, <b>cuéntalo</b>: no es culpa tuya. Teléfono 017, de 8:00 a 23:00, o 116 111, a cualquier hora.')}`,go:{tab:'comprobar',l:'Mover el encuadre en la Simulación 3',quiz:'comprobar'}},
{id:'permisos',g:3,t:'De quién es lo que encuentras',html:()=>`${sb(4,'propiedad intelectual')}
<p>Una foto, un texto, una canción o un programa <b>son de quien los crea</b> desde el momento en que los crea. Que estén en internet no significa que se puedan usar.</p>
${kf(FIG.licF(),'Lo que pide cada permiso.')}
<ul><li><b>Todos los derechos reservados</b>: es lo normal si no se dice nada. Hay que pedir permiso.</li><li><b>Creative Commons</b>: el autor da permiso por adelantado, con condiciones. BY, citar; SA, compartir igual; ND, sin cambios; NC, sin dinero.</li><li><b>Dominio público</b>: ha pasado el plazo de protección o el autor ha renunciado. Se puede usar libremente.</li></ul>
<p>También se puede <b>citar</b> un fragmento breve de una obra para comentarla en un trabajo, si dices de quién es y de dónde sale.</p>
${warn('Un buscador de imágenes no es el autor de las fotos. Entra en la página de origen y busca allí la licencia.')}
${tip('Lo más fácil es usar tus propias fotos y dibujos. Y tú también puedes elegir una licencia para ellos.')}`,go:{tab:'citar',l:'Comprobar permisos en la Simulación 4',quiz:'citar'}},
{id:'citarT',g:3,t:'Citar y resumir',html:()=>`${sb(4,'respetar el trabajo de los demás')}
<p>Citar es <b>dar las gracias</b> y dejar la pista para que otra persona pueda comprobarlo.</p>
${kf(FIG.citaF(),'Las partes de una cita de una página web.')}
<ul><li>¿Sin persona que firme? Pon la <b>institución</b>.</li><li>¿Sin fecha? Escribe <b>s. f.</b>, que significa «sin fecha». No la inventes.</li><li>Añade siempre el <b>día de consulta</b>: las páginas cambian.</li></ul>
<h4>Tres maneras de usar un texto</h4>
${tbl(['','Cómo se hace','¿Se cita?'],[['Cita literal','Copias un trozo corto entre comillas','Sí'],['Paráfrasis','Cuentas la idea con tus palabras','Sí'],['Plagio','Lo presentas como tuyo','Ese es el problema']])}
<h4>Para resumir de verdad</h4>
<ol><li>Lee el texto entero.</li><li><b>Tápalo</b>.</li><li>Cuéntalo como se lo dirías a alguien.</li><li>Destápalo y comprueba que no falta nada ni sobra nada.</li></ol>
${eq('copiado (%) = palabras copiadas / palabras del texto · 100')}
<p><b>Ejemplo.</b> Un trabajo de 120 palabras con 30 copiadas sin comillas tiene un 30/120 · 100 = <b>25 %</b> de copia.</p>
${warn('Cambiar tres palabras no convierte un texto en tuyo. Y pedírselo a un asistente de inteligencia artificial, tampoco: di que lo has usado, según las normas de tu centro.')}`,go:{tab:'citar',l:'Citar y resumir en la Simulación 4',quiz:'citar'}},
{id:'resueltos',g:4,t:'Cuestiones resueltas',html:()=>`
${det('1 · Buscas «banco» para sentarse y te salen bancos de dinero. ¿Qué escribes?',`<p>Añade contexto o quita lo que sobra: <b>banco madera jardín</b>, o <b>banco jardín -dinero</b>.</p>`)}
${det('2 · Una búsqueda da 20 resultados y sirven 15. ¿Cuál es su precisión?',`<div class="eqb">15/20 · 100 = <b>75 %</b></div>`)}
${det('3 · El primer buscador da 10 páginas y el segundo, 8. Coinciden 6. ¿Cuántas distintas hay?',`<div class="eqb">10 + 8 − 6 = <b>12 páginas</b></div>`)}
${det('4 · Cinco periódicos publican la misma frase, palabra por palabra. ¿Son cinco fuentes?',`<p><b>No</b>. Lo más probable es que hayan copiado a la misma. Hay que buscar esa fuente original.</p>`)}
${det('5 · Una foto real se publica con una fecha falsa. ¿Es un bulo?',`<p><b>Sí</b>. La foto es auténtica, pero se usa fuera de contexto. Una búsqueda por imagen lo descubre.</p>`)}
${det('6 · Quieres recortar una foto CC BY-ND para el blog. ¿Puedes?',`<p><b>No</b>: ND significa «sin obra derivada». Úsala entera y citando al autor, o busca otra.</p>`)}
${det('7 · Un mensaje se reenvía a 10 personas en cada ronda. ¿Cuántos mensajes hay en la ronda 3?',`<div class="eqb">10 · 10 · 10 = <b>1000 mensajes</b></div>`)}
${det('8 · Una página no tiene autor ni fecha, pero es de un museo. ¿Cómo empieza la cita?',`<p><b>Museo del Molino (s. f.)</b>. La institución hace de autora y «s. f.» indica que no hay fecha.</p>`)}`},
{id:'banco',g:4,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:4,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Buscador','rastrea, indexa, ordena y muestra'],
['Primer resultado','no es lo mismo que verdadero; los anuncios pagan'],
['Operadores','"frase" · −palabra · OR · site: · filetype:'],
['Precisión','% = sirven/resultados · 100'],
['Dos buscadores','distintas = primero + segundo − coinciden'],
['Ajustes','idioma, región, fecha, tamaño, derechos, filtro, historial'],
['Fuente','fiable y además útil'],
['Preguntas','quién, qué pruebas, cuándo, qué dicen otros'],
['Conclusiones','cierta, falsa, fuera de contexto o exagerada'],
['Imagen','buscar su origen; pensar qué queda fuera'],
['Bulo','reenvíos elevado a la ronda; si dudas, no compartas'],
['Licencias','BY citar · SA igual · ND sin cambios · NC sin dinero'],
['Cita','autoría (año). Título. Sitio. Dirección [consulta]'],
['Copia','% = copiadas/total · 100'],
['Ayuda','persona adulta de confianza · 116 111 · 017 · 112']])}`}
];
return {GRP,SABERES,SEC};
};
