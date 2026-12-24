/* ===== Recorrido teórico · Bloque E · Tecnología sostenible ===== */
LAB.theory=function(h){
const {eq,tip,warn,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const N1='<span class="niv n1">Base · 1.º</span>',N3='<span class="niv n3">Ampliación · 3.º</span>';
const sb=(s,n,t)=>`<p class="muted"><b>Saber E.0${s}</b> · ${t} ${n===1?N1:N3}</p>`;
const GRP=['Punto de partida','Inventar e investigar','Que las cosas duren','Impacto y ética','Objetivos para 2030','Práctica y consulta'];
const SABERES=[
 ['E.01 · Historia de la tecnología (1.º)','historia','innovar','innovar','p'],
 ['E.01 · Creatividad e innovación (1.º)','crear','innovar','innovar','p'],
 ['E.01 · Investigación (1.º)','investigar','innovar','innovar','p'],
 ['E.01 · Difusión de una innovación (3.º)','difusionT','innovar','innovar','p'],
 ['E.01 · Obsolescencia (1.º)','obsolescencia','durar','durar','p'],
 ['E.01 · Reparar y garantía (1.º)','reparar','durar','durar','p'],
 ['E.02 · Economía circular (3.º)','circularT','durar','durar','p'],
 ['E.01 · Impacto social y ambiental (1.º)','impactos','impacto','impacto','p'],
 ['E.01 · Efecto rebote (3.º)','reboteT','impacto','impacto','p'],
 ['E.01 · Tecnologías emergentes (1.º)','emergentesT','emergentes','emergentes','p'],
 ['E.01 · Ética (1.º)','etica','emergentes','emergentes','p'],
 ['E.01 · Brecha digital (3.º)','brechaT','emergentes','emergentes','p'],
 ['E.02 · Tecnología sostenible y ODS (1.º)','odsT','ods','ods','p'],
 ['E.02 · Valoración crítica con datos (3.º)','metas','ods','ods','p']];
const SEC=[
{id:'inicio',g:0,t:'Ficha del laboratorio y ruta de estudio',html:()=>`
<p>Este laboratorio trabaja el <b>bloque E, Tecnología sostenible</b>, de Tecnología y Digitalización, materia de <b>1.º y 3.º de ESO</b> en Castilla-La Mancha (Decreto 82/2022, modificado por el Decreto 31/2024).</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Saberes <b>E.01</b> (desarrollo tecnológico: creatividad, innovación, investigación, obsolescencia, impacto y ética de las tecnologías emergentes) y <b>E.02</b> (tecnología sostenible y valoración crítica de su contribución a los Objetivos de Desarrollo Sostenible).</li>
<li>Criterios que más se trabajan: <b>7.1</b> (reconocer cómo ha influido la tecnología en la sociedad y en el medio ambiente a lo largo de la historia) y <b>7.2</b> (identificar lo que aportan las tecnologías emergentes al bienestar, a la igualdad y al medio ambiente, con un uso responsable y ético).</li>
<li>El currículo es el mismo para los dos cursos. El reparto entre ${N1} y ${N3} es una propuesta de este laboratorio.</li></ul></div>
<h4>Ruta de 1.º</h4>
<ol><li>Historia de los inventos y horno solar (simulaciones 1A y 1B).</li><li>Obsolescencia y reparación (2A y 2B).</li><li>Impactos y transporte (3A y 3B).</li><li>Tecnologías emergentes y consejo de ética (4A y 4B).</li><li>ODS y plan del instituto (5A y 5B).</li></ol>
<h4>Ruta de 3.º</h4>
<ol><li>Repasar lo anterior con la prueba general.</li><li>Difusión (1C) y circuito de los materiales (2C).</li><li>Efecto rebote (3C).</li><li>Brecha digital (4C).</li><li>Ritmo hacia 2030 (5C).</li></ol>
<p class="muted">El reciclaje por contenedores y la huella de una pieza están en el laboratorio de Materiales y taller. Las licencias y el uso responsable de los datos, en los de Comunicación y Entorno digital personal.</p>
<h4>Mapa del laboratorio</h4><!--MAPA-->`,go:{tab:'innovar',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'historia',g:1,t:'Una historia de inventos',html:()=>`${sb(1,1,'lo que aporta la tecnología y lo que cambia')}
<p>La <b>tecnología</b> es el conjunto de conocimientos, herramientas y procesos con los que resolvemos necesidades. Cada avance cambia cómo vivimos.</p>
${kf(FIG.lineaF(),'Siete cambios que marcaron una época. Muchas fechas antiguas son aproximadas.')}
${tbl(['Etapa','Qué aportó','Qué consecuencias tuvo'],[['Agricultura y herramientas','Comida más segura y pueblos fijos','Bosques talados para cultivar'],['Imprenta','Libros más baratos: más gente aprende','Las ideas se extienden, también las falsas'],['Vapor y fábricas','Productos baratos, trenes y barcos','Trabajo duro, humo y uso masivo de carbón'],['Electricidad','Luz, frío, comunicaciones','Dependencia de una gran red'],['Informática e internet','Información al instante','Brecha digital y residuos electrónicos']])}
<p><b>Ninguna tecnología es solo buena o solo mala.</b> Depende de para qué se usa, de quién puede usarla y de qué deja detrás.</p>
<h4>También hay una historia menos contada</h4>
<p>Muchas personas inventaron sin aparecer en los libros. <b>Ada Lovelace</b> publicó en 1843 un algoritmo pensado para una máquina. <b>Ángela Ruiz Robles</b>, maestra, patentó en 1949 una enciclopedia mecánica que se considera antecesora del libro electrónico. <b>Hedy Lamarr</b> patentó con George Antheil en 1942 un sistema de salto de frecuencia, una idea que después se usó en comunicaciones por radio.</p>
${tip('Para analizar un invento, hazte tres preguntas: ¿qué necesidad resuelve?, ¿qué ha cambiado?, ¿quién ha salido perdiendo?')}`,go:{tab:'innovar',l:'Situar inventos en la Simulación 1',quiz:'innovar'}},
{id:'crear',g:1,t:'De la idea a la innovación',html:()=>`${sb(1,1,'creatividad e innovación')}
${kf(FIG.ideaF(),'Hacer algo por primera vez es inventar. Conseguir que sirva a la gente es innovar.')}
<p>La <b>creatividad</b> se entrena. Primero se buscan <b>muchas</b> ideas sin criticarlas; después se eligen las mejores.</p>
<h4>Siete preguntas para mejorar cualquier objeto</h4>
<p>Es la técnica <b>SCAMPER</b>. Probamos con una fiambrera:</p>
${tbl(['Pregunta','Ejemplo'],[['¿Qué puedo sustituir?','Plástico por acero'],['¿Qué puedo combinar?','Fiambrera y cubiertos'],['¿Qué puedo adaptar?','El cierre de un tarro de cristal'],['¿Qué puedo cambiar de tamaño o forma?','Que se pliegue al vaciarla'],['¿Qué otro uso tiene?','Guardar tornillos en el taller'],['¿Qué puedo quitar?','La tapa de dos piezas'],['¿Y si lo hago al revés?','Que se llene por abajo']])}
<p>Muchas buenas ideas son <b>mejoras pequeñas</b>, o copian a la naturaleza: el cierre de velcro imita a los frutos que se pegan a la ropa.</p>
${tip('Una <b>patente</b> protege un invento durante 20 años a cambio de publicar cómo funciona. Así los demás pueden aprender de él.')}`,go:{tab:'innovar',l:'Mejorar un horno en la Simulación 1',quiz:'innovar'}},
{id:'investigar',g:1,t:'Investigar: una cosa cada vez',html:()=>`${sb(1,1,'cómo saber qué mejora de verdad')}
<p>Tener una idea no basta: hay que <b>probarla y medir</b>. La regla de oro es cambiar <b>una sola variable</b> en cada ensayo.</p>
${kf(FIG.justaF(),'Si solo cambia una cosa, sabes a qué se debe la diferencia.')}
<h4>Pasos</h4>
<ol><li><b>Pregunta</b>: ¿el color influye en la temperatura?</li><li><b>Hipótesis</b>: creo que el negro calentará más.</li><li><b>Ensayo</b>: dos hornos iguales, uno blanco y otro negro.</li><li><b>Medida</b>: varias veces, para fiarte.</li><li><b>Conclusión</b>: qué dicen los datos, aunque no te guste.</li></ol>
${kf(FIG.hornoEj(),'Horno solar de caja: el color absorbe, la tapa y el aislante conservan, los reflectores suman luz.')}
<p><b>Ejemplo.</b> Con el interior blanco y sin tapa ni aislante, el horno llega a <b>32 °C</b>. Con el interior negro, a <b>55 °C</b>. El color aporta 55 − 32 = <b>23 °C</b>.</p>
${warn('Un dato suelto no demuestra nada. «A mi primo le funcionó» no es una investigación.')}
${tip('Anota también los ensayos que salen mal. Ahorran tiempo a quien venga después.')}`,go:{tab:'innovar',l:'Ensayar en la Simulación 1',quiz:'innovar'}},
{id:'difusionT',g:1,t:'Cómo se extiende una innovación',html:()=>`${sb(1,3,'por qué unas triunfan y otras no')}
<p>Una novedad casi nunca llega a todo el mundo a la vez. Empiezan unos <b>pioneros</b> y los demás se animan <b>al verlos</b>.</p>
${kf(FIG.difuEj(),'La curva tiene forma de S: despacio, deprisa y otra vez despacio.')}
${eq('nuevos en un año = (p + q · N/total) · (total − N)')}
<ul><li><b>p</b>: parte que se anima sola.</li><li><b>q</b>: fuerza de la imitación.</li><li><b>N</b>: cuántos la usan ya.</li></ul>
<p><b>Ejemplo.</b> 1000 hogares, p = 1 % y q = 40 %. El primer año: 0,01 · 1000 = <b>10 hogares</b>. El segundo: (0,01 + 0,40 · 10/1000) · 990 = 13,9, así que ya son unos <b>24</b>. A la mitad se llega el <b>año 11</b>.</p>
<h4>Qué ayuda a que se extienda</h4>
<ul><li>Que sea <b>mejor</b> que lo anterior y se note.</li><li>Que sea fácil de probar y de usar.</li><li>Que tenga un precio posible, o ayudas.</li><li>Que se vea en la calle.</li></ul>
${warn('Que algo se extienda no quiere decir que sea bueno: también se extienden las modas y los bulos.')}`,go:{tab:'innovar',l:'Ver la curva en la Simulación 1',quiz:'innovar'}},
{id:'obsolescencia',g:2,t:'Por qué dejamos de usar las cosas',html:()=>`${sb(1,1,'obsolescencia')}
<p>Un objeto es <b>obsoleto</b> cuando deja de usarse antes de gastarse del todo. No siempre es culpa del objeto.</p>
${tbl(['Tipo','Qué pasa','Qué puedes hacer'],[['Tecnológica','Aparece algo mucho mejor','Dar otro uso al antiguo'],['De software','Ya no hay actualizaciones','Mirar los años de soporte antes de comprar'],['Por falta de repuestos','La pieza no existe','Buscar marcas que los vendan'],['Por diseño','No se puede abrir o dura poco','Elegir aparatos con tornillos y buena nota de reparación'],['Percibida','Pasa de moda','Preguntarte si aún te sirve']])}
<p>La <b>obsolescencia programada</b> es planear a propósito que algo dure menos. Demostrar la intención es difícil. Por eso las leyes miran datos: repuestos, manuales, años de actualizaciones.</p>
<h4>El resultado: una montaña de aparatos</h4>
<p>En 2022 el mundo produjo unos <b>62 millones de toneladas</b> de residuos electrónicos, y solo consta que se reciclara bien el <b>22,3 %</b>: 62 · 0,223 = <b>13,8 millones de toneladas</b>.</p>
<p class="muted">Fuente: Global E-waste Monitor 2024, de la UIT y UNITAR (Naciones Unidas).</p>
${tip('Cuidar también es tecnología: una funda, una limpieza y no dejar que la batería se caliente alargan la vida del móvil.')}`,go:{tab:'durar',l:'Buscar la causa en la Simulación 2',quiz:'durar'}},
{id:'reparar',g:2,t:'Reparar, garantía y segunda mano',html:()=>`${sb(1,1,'decidir con números')}
${kf(FIG.escaleraF(),'Cuanto más arriba, menos materiales y energía se gastan.')}
<h4>¿Compensa?</h4>
${eq('coste por año = precio / años de uso')}
${kf(FIG.reparEj(),'Arreglar un móvil por 90 € para 2 años, o comprar otro de 300 € que dure 4.')}
<p><b>Ejemplo.</b> Reparar: 90/2 = <b>45 € al año</b>. Comprar: 300/4 = <b>75 € al año</b>. Además, fabricar el nuevo emite unos 60 kg de CO₂.</p>
<h4>Tus derechos</h4>
<ul><li>En España, los productos nuevos tienen <b>3 años de garantía legal</b>. Cubre los defectos, no los golpes. Guarda la factura.</li>
<li>En la Unión Europea, los móviles y tabletas que salen a la venta desde el <b>20 de junio de 2025</b> llevan una etiqueta con una <b>nota de reparación</b>. Sus fabricantes deben ofrecer repuestos importantes durante 7 años tras el fin de la venta y actualizaciones durante al menos 5.</li>
<li>La tienda debe recogerte gratis el aparato viejo cuando compras uno equivalente.</li></ul>
<p class="muted">Normas comprobadas en diciembre de 2026. Pueden cambiar.</p>
${warn('No abras un aparato enchufado, un cargador ni una batería. Para eso hay profesionales.')}`,go:{tab:'durar',l:'Decidir en la Simulación 2',quiz:'durar'}},
{id:'circularT',g:2,t:'Economía circular',html:()=>`${sb(2,3,'cerrar el circuito')}
<p>La economía <b>lineal</b> extrae, fabrica, usa y tira. La <b>circular</b> intenta que los materiales den muchas vueltas.</p>
${kf(FIG.circEj(),'Situación de partida: duran 3 años y se recoge el 20 %.')}
${eq('móviles nuevos al año = personas / años que duran')}
<p><b>Ejemplo.</b> 1000 personas y móviles de 200 g que duran 3 años: 1000/3 = <b>333 móviles</b> y <b>66,7 kg</b> al año. Si se recoge el 20 % y se aprovecha el 70 % de eso, vuelven 66,7 · 0,2 · 0,7 = <b>9,3 kg</b>. Los otros <b>57,3 kg</b> salen de la mina.</p>
<h4>¿Qué ayuda más?</h4>
<ul><li>Que duren 5 años en vez de 3: la mina baja a <b>34,4 kg</b>.</li><li>Recoger el doble, el 40 %: la mina baja a <b>48 kg</b>.</li></ul>
<p>Alargar la vida <b>evita fabricar</b>. Reciclar recupera solo una parte, y gasta energía. Lo mejor es hacer las dos cosas.</p>
${kf(FIG.circBien(),'Duran 5 años, se repara la mitad y se recoge el 80 %.')}
<h4>Diseñar para el circuito</h4>
<ul><li>Tornillos en vez de pegamento.</li><li>Pocos materiales, fáciles de separar y marcados.</li><li>Piezas normales, que sirvan para varios modelos.</li><li>Alquilar o compartir lo que se usa poco.</li></ul>`,go:{tab:'durar',l:'Cerrar el circuito en la Simulación 2',quiz:'durar'}},
{id:'impactos',g:3,t:'Las dos caras de cada avance',html:()=>`${sb(1,1,'impacto social, ambiental y económico')}
${kf(FIG.impaF(),'Rellena las seis casillas antes de opinar.')}
<p><b>Ejemplo.</b> Un parque solar evita quemar gas (ambiental, a favor), pero ocupa terreno (ambiental, en contra). Da empleo al pueblo (económico, a favor). La solución no es prohibirlo ni aplaudirlo sin más: es <b>elegir bien el sitio</b>.</p>
<h4>El impacto de moverse</h4>
<p>Ir al instituto también tiene impacto. Lo que emite un vehículo se <b>reparte</b> entre quienes van dentro.</p>
${eq('CO₂ por persona (g) = g/km · km de ida · 2 / personas')}
${kf(FIG.movEj(),'Un trayecto de 5 km: una persona por coche y 25 viajeros en el autobús.')}
<p><b>Ejemplo.</b> A 5 km, un coche de gasolina con una persona emite 170 · 5 · 2 = <b>1700 g</b> al día. Un autobús con 25 viajeros, 1000 · 5 · 2/25 = <b>400 g</b> por persona.</p>
<p>El coche eléctrico casi no emite por el camino, pero ocupa la misma calle que uno de gasolina y también hay que fabricarlo.</p>
${tip('Impacto no es solo CO₂. Cuentan el ruido, el agua, el espacio, la seguridad y la salud de quien se mueve.')}`,go:{tab:'impacto',l:'Comparar viajes en la Simulación 3',quiz:'impacto'}},
{id:'reboteT',g:3,t:'El efecto rebote',html:()=>`${sb(1,3,'cuando ahorrar hace gastar')}
<p>Si un aparato gasta menos, usarlo sale más barato… y lo usamos más. Una parte del ahorro <b>rebota</b>.</p>
${kf(FIG.rebEj(),'Cinco bombillas de 50 W, tres horas al día, cambiadas por quince luces de 8 W, cinco horas al día.')}
${eq('kWh al año = potencia (W) · aparatos · horas al día · 365 / 1000')}
${eq('rebote (%) = (real − previsto) / (antes − previsto) · 100')}
<p><b>Ejemplo.</b> Antes: 50 · 5 · 3 · 0,365 = <b>273,75 kWh</b>. Previsto, con el mismo uso: 8 · 5 · 3 · 0,365 = <b>43,8 kWh</b>. Real: 8 · 15 · 5 · 0,365 = <b>219 kWh</b>. Rebote: (219 − 43,8)/(273,75 − 43,8) · 100 = <b>76,2 %</b>.</p>
<p>Se ahorra algo, pero se pierden tres cuartas partes de lo previsto. Si el rebote pasa del <b>100 %</b>, se gasta más que al principio.</p>
<h4>Otros rebotes</h4>
<ul><li>Coches que gastan menos, pero hacen más kilómetros.</li><li>Ropa barata que se compra más y se usa menos.</li><li>Vídeos más ligeros, que se ven más horas y con más calidad.</li></ul>
${tip('La eficiencia necesita un <b>hábito</b> al lado: apagar, medir y poner un límite.')}`,go:{tab:'impacto',l:'Medir el rebote en la Simulación 3',quiz:'impacto'}},
{id:'emergentesT',g:3,t:'Tecnologías emergentes',html:()=>`${sb(1,1,'qué son y para qué sirven')}
<p>Una tecnología es <b>emergente</b> cuando empieza a usarse, cambia deprisa y todavía no sabemos bien qué efectos tendrá.</p>
${tbl(['Tecnología','Puede ayudar a…','Hay que vigilar…'],[['Inteligencia artificial','Detectar enfermedades, traducir','Errores, sesgos, consumo de energía'],['Internet de las cosas','Regar solo lo necesario','Privacidad y aparatos sin actualizar'],['Impresión 3D','Prótesis y repuestos a medida','Piezas inútiles y residuos de plástico'],['Realidad aumentada','Aprender a reparar viendo los pasos','Distracciones'],['Drones','Rescates, vigilar incendios','Seguridad y grabaciones sin permiso'],['Biotecnología','Piel para quemaduras, nuevas medicinas','Seguridad y acceso para todos'],['Hidrógeno renovable','Guardar energía, mover barcos','Se pierde energía al fabricarlo y usarlo'],['Materiales inteligentes','Ventanas que ahorran energía','Precio y reciclaje difícil']])}
<p>Una misma necesidad puede tener una solución <b>sencilla</b>. Antes de poner sensores para ahorrar luz, prueba con un cartel y una persona encargada.</p>
${warn('«Inteligente» en un anuncio no significa mejor. Pregunta qué hace exactamente, qué datos recoge y qué pasa cuando falla.')}`,go:{tab:'emergentes',l:'Reconocerlas en la Simulación 4',quiz:'emergentes'}},
{id:'etica',g:3,t:'Ética: ¿se puede?, ¿se debe?',html:()=>`${sb(1,1,'usar la tecnología con responsabilidad')}
<p>La <b>ética</b> pregunta si algo está bien, no solo si funciona.</p>
${kf(FIG.eticaEj(),'Seis condiciones que ayudan a decidir.')}
<p><b>Ejemplo.</b> Un programa ordena las solicitudes de beca. Ahorra tiempo, pero aprende de decisiones antiguas y puede repetir injusticias. Condiciones: explicar cómo funciona, que <b>una persona revise y responda</b>, y comprobar que trata igual a todo el mundo.</p>
<h4>Líneas rojas</h4>
<p>Algunas cosas no se arreglan con condiciones. En la Unión Europea, el <b>Reglamento de Inteligencia Artificial</b> prohíbe, por ejemplo, usar IA para deducir las emociones de las personas en los centros educativos y en el trabajo, salvo por motivos médicos o de seguridad.</p>
<h4>Tu parte</h4>
<ul><li>No hagas con la imagen o la voz de nadie lo que no querrías para ti. Ni «de broma».</li><li>Si has usado IA en un trabajo, <b>dilo</b> y comprueba lo que dice.</li><li>No le cuentes datos personales, tuyos ni de otros.</li><li>Si una tecnología te hace daño, cuéntalo a una persona adulta de confianza.</li></ul>
${tip('Un buen argumento ético nombra a quién beneficia, a quién perjudica y qué alternativa hay.')}`,go:{tab:'emergentes',l:'Entrar en el consejo de ética',quiz:'emergentes'}},
{id:'brechaT',g:3,t:'Brecha digital: que nadie se quede fuera',html:()=>`${sb(1,3,'tecnología e igualdad')}
<p>La <b>brecha digital</b> es la diferencia entre quienes pueden aprovechar la tecnología y quienes no. Tiene varias capas.</p>
${tbl(['Barrera','Ejemplo','Una solución'],[['Cobertura','Una aldea sin señal','Antena o satélite'],['Aparato','Un móvil para toda la familia','Préstamo de equipos'],['Saber usarlo','Miedo a equivocarse','Talleres y ayuda de otras personas'],['Accesibilidad','Una web que no se puede leer en voz alta','Diseño accesible desde el principio']])}
${kf(FIG.puntosEj(),'Si la cita solo se puede pedir con la aplicación, 54 de cada 100 personas se quedan fuera.')}
<p>Las barreras se <b>acumulan</b>. Dar una tableta a quien no tiene cobertura no resuelve nada.</p>
${eq('con alguna barrera = barrera A + barrera B − las que tienen las dos')}
<p><b>Ejemplo.</b> En un pueblo, 30 personas no tienen cobertura y 24 no tienen aparato. A 6 les pasan las dos cosas: 30 + 24 − 6 = <b>48 personas</b> con alguna barrera.</p>
${kf(FIG.puntosBien(),'Talleres y ventanilla abierta: 6000 € y nadie se queda fuera.')}
<p>A veces la solución más justa y barata es <b>mantener también la atención en persona</b>.</p>
${tip('Lo que se diseña para quien más lo necesita suele ayudar a todos: los subtítulos sirven a las personas sordas y también a quien va en el autobús.')}`,go:{tab:'emergentes',l:'Reducir la brecha en la Simulación 4',quiz:'emergentes'}},
{id:'odsT',g:4,t:'Tecnología sostenible y ODS',html:()=>`${sb(2,1,'diecisiete objetivos para 2030')}
<p>Algo es <b>sostenible</b> si cubre lo que necesitamos hoy sin quitar a quienes vendrán la posibilidad de cubrir lo suyo.</p>
${kf(FIG.patasF(),'Las tres patas de la sostenibilidad.')}
<p>En 2015, los países de la ONU aprobaron la <b>Agenda 2030</b>, con 17 <b>Objetivos de Desarrollo Sostenible</b> (ODS).</p>
${kf(FIG.odsF(),'Los 17 objetivos, con nombres resumidos.')}
<h4>Un plan con metas</h4>
<p>«Vamos a ser más verdes» no se puede comprobar. «Vamos a bajar la electricidad un 20 % en un año» sí.</p>
${eq('ahorro (%) = lo que se ahorra / lo que se gastaba · 100')}
<p><b>Ejemplo.</b> El instituto gasta 60 000 kWh. Las luces led ahorran 9000 y apagar los equipos, 3000: 12 000/60 000 · 100 = <b>20 %</b>.</p>
${kf(FIG.planEj(),'Un plan de 9200 € que cumple las tres metas.')}
${tip('Empieza por lo barato: hábitos y pequeñas mejoras. Después, las grandes inversiones.')}`,go:{tab:'ods',l:'Preparar el plan en la Simulación 5',quiz:'ods'}},
{id:'metas',g:4,t:'Valorar con datos: ¿llegaremos?',html:()=>`${sb(2,3,'de la promesa a la prueba')}
<p>Una valoración <b>crítica</b> no es una opinión negativa: es comprobar con datos qué se ha conseguido y a qué precio.</p>
${kf(FIG.ritEj(),'Del 20 % en 2018 al 44 % en 2026. A este ritmo, en 2030 será el 56 % y la meta es el 60 %.')}
${eq('ritmo = (último valor − primer valor) / años entre los dos')}
${eq('ritmo necesario = (meta − último valor) / años que quedan')}
<p><b>Ejemplo.</b> Ritmo: (44 − 20)/8 = <b>3 puntos por año</b>. Para llegar al 60 % en 2030 harían falta (60 − 44)/4 = <b>4 puntos por año</b>.</p>
<h4>Un caso real</h4>
${kf(FIG.ritMal(),'Aparatos eléctricos reciclados en el mundo, en %: el porcentaje baja.')}
<p>Se recicla más que antes: 8 millones de toneladas en 2010 y casi 14 en 2022. Pero los residuos crecen aún más deprisa, y el <b>porcentaje</b> baja. Fíjate siempre en si un dato es una cantidad o un porcentaje.</p>
<h4>Cinco preguntas ante una noticia «sostenible»</h4>
<ol><li>¿Mide el <b>resultado</b> o solo la actividad? «Hemos dado 10 charlas» no dice si algo ha cambiado.</li><li>¿Con qué se <b>compara</b> y desde qué año?</li><li>¿Quién da el dato? ¿Se puede comprobar?</li><li>¿Ayuda a un objetivo y <b>perjudica</b> a otro?</li><li>¿Llega a quien más lo necesita?</li></ol>
${warn('Un cultivo para biocombustible puede ayudar al clima (ODS 13) y encarecer la comida (ODS 2) o gastar demasiada agua (ODS 6).')}`,go:{tab:'ods',l:'Calcular el ritmo en la Simulación 5',quiz:'ods'}},
{id:'resueltos',g:5,t:'Cuestiones resueltas',html:()=>`
${det('1 · ¿Qué diferencia hay entre invento e innovación? (1.º)',`<p>Un <b>invento</b> es algo nuevo que funciona. Es <b>innovación</b> cuando llega a usarse y resuelve una necesidad.</p>`)}
${det('2 · Cambias a la vez el color y la tapa del horno y sube 30 °C. ¿A qué se debe? (1.º)',`<p><b>No se puede saber</b>. Hay que ensayar los dos cambios por separado.</p>`)}
${det('3 · Unos auriculares de 40 € duran 2 años y otros de 90 € duran 6. ¿Cuáles salen mejor? (1.º)',`<div class="eqb">40/2 = <b>20 € al año</b> · 90/6 = <b>15 € al año</b>: los segundos</div>`)}
${det('4 · Un coche emite 170 g/km. Van 4 personas a 6 km. ¿Cuánto CO₂ corresponde a cada una, ida y vuelta? (1.º)',`<div class="eqb">170 · 6 · 2/4 = <b>510 g</b></div>`)}
${det('5 · Se preveía ahorrar 200 kWh y se han ahorrado 150. ¿Cuál es el efecto rebote? (3.º)',`<div class="eqb">(200 − 150)/200 · 100 = <b>25 %</b></div>`)}
${det('6 · 600 personas con móviles que duran 4 años. ¿Cuántos se compran al año? ¿Y si duran 6? (3.º)',`<div class="eqb">600/4 = <b>150</b> · 600/6 = <b>100</b></div>`)}
${det('7 · Una web solo se puede usar con ratón. ¿A quién deja fuera? (3.º)',`<p>A quien no puede manejarlo y usa el <b>teclado, la voz o un lector de pantalla</b>. Es una barrera de accesibilidad.</p>`)}
${det('8 · El papel reciclado sube del 30 % al 45 % en 5 años. ¿Llegará al 60 % en otros 5? (3.º)',`<div class="eqb">Ritmo: 15/5 = 3 puntos por año · 45 + 3 · 5 = <b>60 %</b>: sí, justo</div>`)}`},
{id:'banco',g:5,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:5,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Tecnología','resuelve necesidades y cambia el entorno'],
['Innovar','que un invento llegue a usarse'],
['Prueba justa','cambiar una sola cosa cada vez'],
['Difusión','nuevos = (p + q · N/total) · (total − N)'],
['Obsolescencia','tecnológica, de software, sin repuestos, por diseño, percibida'],
['Coste por año','precio/años de uso'],
['Garantía legal en España','3 años en productos nuevos'],
['Orden','no comprar, cuidar, reparar, segunda mano, reciclar'],
['Aparatos nuevos al año','personas/años que duran'],
['Impacto','social, ambiental y económico; a favor y en contra'],
['CO₂ por persona','g/km · km · 2/personas'],
['Energía','kWh al año = W · aparatos · h · 365/1000'],
['Rebote','(real − previsto)/(antes − previsto) · 100'],
['Ética','permiso, pocos datos, decide una persona, igualdad, seguridad, otra vía'],
['Brecha digital','cobertura, aparato, saber usarlo, accesibilidad'],
['Ritmo','(último − primero)/años'],
['Ritmo necesario','(meta − último)/años que quedan']])}`}
];
return {GRP,SABERES,SEC};
};
