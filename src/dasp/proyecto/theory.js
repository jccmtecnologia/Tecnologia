/* ===== Recorrido teórico RA6 · Proyecto de transformación digital ===== */
LAB.theory=function(h){
const {eq,tip,warn,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const cr=(l,t)=>`<p class="muted"><b>Criterio 6.${l}</b> · ${t}</p>`;
const GRP=['Punto de partida','Para qué y dónde','Que todo encaje','Hacerlo realidad','Práctica y consulta'];
const SABERES=[
 ['6.a · Objetivos estratégicos','objetivos','objetivos','objetivos','p'],
 ['6.b · Producción, negocio y comunicaciones','areas','encaje','encaje','t'],
 ['6.c · Áreas que se pueden digitalizar','diagnostico','objetivos','objetivos','p'],
 ['6.d · Encaje de las áreas digitalizadas','encaje','encaje','encaje','p'],
 ['6.e · Necesidades presentes y futuras','futuro','encaje','encaje','p'],
 ['6.f · Tecnologías para cada área','tecnologias','plan','plan','t'],
 ['6.g · Brechas de seguridad por área','brechas','riesgos','riesgos','p'],
 ['6.h · Tratamiento y análisis de los datos','datos','riesgos','riesgos','t'],
 ['6.i · Integración de datos, aplicaciones y plataformas','integracion','encaje','encaje','p'],
 ['6.j · Documentar los cambios','memoria','memoria','memoria','p'],
 ['6.k · Idoneidad de los recursos humanos','personas','memoria','memoria','p']];
const SEC=[
{id:'inicio',g:0,t:'Ficha del RA6 y ruta de estudio',html:()=>`
<p>Este laboratorio trabaja el <b>resultado de aprendizaje 6</b> del módulo profesional <b>1665 · Digitalización aplicada a los sectores productivos</b> (Real Decreto 659/2023, anexo VII): desarrollar un proyecto de transformación digital de una empresa del sector, con los cambios que exijan sus objetivos.</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li><b>Transmisiones Júcar es una empresa ficticia</b>, igual que sus trabajadores. Costes, ahorros, niveles y riesgos están inventados para el ejercicio.</li>
<li>Es un laboratorio <b>integrador</b>: aplica lo tratado del RA1 al RA5 y funciona por sí solo.</li>
<li>La memoria que genera es un punto de partida. Tu proyecto debe explicar <b>por qué</b> has decidido cada cosa.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Objetivos y áreas prioritarias (simulación 1).</li><li>Encaje e integración (simulación 2).</li><li>Plan y cuentas (simulación 3).</li><li>Datos y brechas de seguridad (simulación 4).</li><li>Equipo y memoria (simulación 5).</li><li>Cuestiones resueltas, banco de problemas y test.</li></ol>
<h4>Mapa del RA6</h4><!--MAPA-->`,go:{tab:'objetivos',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'proyecto',g:1,t:'Qué es un proyecto de transformación digital',html:()=>`${cr('a','punto de partida del proyecto')}
<p>Pasar un parte de papel a una tableta es <b>digitalizar</b> un documento. La <b>transformación digital</b> va más allá: cambia <b>cómo trabaja</b> la empresa para conseguir algo que antes no podía.</p>
${kf(FIG.camino(),'Seis fases. No se recorren una sola vez: cada etapa enseña algo para la siguiente.')}
${tbl(['','Comprar tecnología','Transformar la empresa'],[
['Empieza por','Un catálogo','Un objetivo'],
['Pregunta','¿Qué podemos instalar?','¿Qué queremos mejorar?'],
['Lo lleva','Informática','Dirección, con todas las áreas'],
['Termina','Cuando se instala','Cuando se usa y se mide la mejora']])}
${warn('Digitalizar un proceso mal pensado solo consigue hacer mal las cosas más deprisa. Antes de elegir un programa, quita los pasos que sobran.')}`,go:{tab:'objetivos',l:'Ir a la Simulación 1',quiz:'teoria'}},
{id:'objetivos',g:1,t:'Los objetivos estratégicos',html:()=>`${cr('a','identificar los objetivos estratégicos de la empresa')}
<p>Un <b>objetivo estratégico</b> dice hacia dónde quiere ir la empresa. Para que sirva, debe poder comprobarse. Una regla conocida es <b>SMART</b>:</p>
${tbl(['Letra','Significa','Pregunta'],[
['S','Específico','¿Qué se mejora exactamente?'],['M','Medible','¿Cuánto?'],['A','Alcanzable','¿Es posible con nuestros medios?'],['R','Relevante','¿Le importa al negocio?'],['T','Con plazo','¿Para cuándo?']])}
<p>De «queremos ser más rápidos» a «<b>reducir el plazo de entrega de 30 a 22 días antes de diciembre de 2027</b>».</p>
<h4>Del objetivo al indicador</h4>
${tbl(['Objetivo','Indicador','Cómo se mide'],[
['Entregar antes','Plazo medio (días)','Del pedido a la expedición'],
['Menos defectos','Piezas rechazadas (%)','Rechazadas/fabricadas'],
['Menos coste','Coste por reductor (€)','Material, máquina y horas'],
['Menos energía','kWh por reductor','Contador/producción']])}
${tip('Mide <b>antes</b> de empezar. Sin el valor inicial nunca podrás demostrar que el proyecto ha servido.')}`,go:{tab:'objetivos',l:'Distinguir objetivos en la Simulación 1',quiz:'objetivos'}},
{id:'areas',g:1,t:'Producción, negocio y comunicaciones: que miren al mismo sitio',html:()=>`${cr('b','identificar y alinear las áreas de producción/negocio y de comunicaciones')}
${tbl(['Bloque','Áreas','Qué aporta'],[
['Negocio','Ventas, compras, administración, dirección','Pedidos, precios, plazos, dinero'],
['Producción','Oficina técnica, fabricación, calidad, mantenimiento','Planos, piezas, tiempos, estado de las máquinas'],
['Comunicaciones','Red de oficina, red de planta, accesos remotos, nube','El camino por el que viaja todo lo anterior']])}
<p><b>Alinear</b> es conseguir que los tres persigan lo mismo. Si ventas promete 15 días, fabricación planifica a 30 y la red de planta se corta cada tarde, el objetivo de plazo es imposible.</p>
${kf(FIG.capas(),'Cada capa se apoya en la de abajo. Un cuadro de mando brillante sobre una red que falla no sirve.')}
${tip('Prueba rápida: pide a tres áreas el plazo del mismo pedido. Si dan tres fechas, no están alineadas.')}`,go:{tab:'encaje',l:'Ver los documentos entre áreas en la Simulación 2',quiz:'encaje'}},
{id:'diagnostico',g:1,t:'Qué áreas se pueden digitalizar y por cuál empezar',html:()=>`${cr('c','identificar las áreas susceptibles de ser digitalizadas')}
<p>Señales de que un área lo necesita: papeles que van y vienen, hojas de cálculo personales, el mismo dato escrito varias veces, decisiones «a ojo» o averías que sorprenden.</p>
${tbl(['Nivel','Cómo trabaja el área'],[['0','Papel y memoria'],['1','Archivos sueltos'],['2','Programa propio'],['3','Conectada con otras áreas'],['4','Conectada y con análisis para decidir']])}
${eq('importancia = Σ(peso del objetivo · influencia)/(3 · Σ pesos)')}
${eq('prioridad = importancia · (nivel deseado − nivel actual)/4')}
${kf(FIG.prEj(),'Fabricación es la más importante, pero mantenimiento parte de más abajo y pasa delante.')}
${warn('Digitalizar un área <b>no</b> es siempre la respuesta. Si una tarea ocurre dos veces al año, déjala en papel.')}`,go:{tab:'objetivos',l:'Ordenar las áreas en la Simulación 1',quiz:'objetivos'}},
{id:'tecnologias',g:2,t:'Qué tecnología para cada área',html:()=>`${cr('f','relacionar cada área con la implantación de las tecnologías')}
${tbl(['Área','Tecnologías habituales','Qué mejora'],[
['Ventas','CRM, configurador de producto, web','Ofertas rápidas y sin errores'],
['Compras y almacén','ERP, códigos de barras o RFID','Saber qué hay y qué falta'],
['Oficina técnica','CAD/CAM, gestión de planos, simulación','Una sola versión del plano'],
['Fabricación','Sensores, MES, robots colaborativos','Saber qué pasa en cada máquina'],
['Calidad','Medición digital, visión artificial','Detectar antes el defecto'],
['Mantenimiento','GMAO, vibración y temperatura','Reparar antes de que se rompa'],
['Administración','ERP, factura electrónica, firma digital','Menos papeleo y cobros antes'],
['Dirección','Cuadro de mando, análisis de datos','Decidir con datos de hoy']])}
<p>Orden recomendado: <b>objetivo → proceso → tecnología</b>. Si empiezas por el final, acabarás buscándole un problema a tu solución.</p>
${tip('Pregunta siempre al proveedor: ¿con qué se conecta?, ¿puedo llevarme mis datos si me voy?, ¿cuánto cuesta el segundo año?')}`,go:{tab:'plan',l:'Ver el plan en la Simulación 3',quiz:'plan'}},
{id:'encaje',g:2,t:'El encaje entre áreas digitalizadas y las que no lo están',html:()=>`${cr('d','analizar el encaje de las áreas digitalizadas entre sí y con las que no lo están')}
${kf(FIG.redEj(),'Cuatro áreas bien conectadas. Los pasos rojos siguen siendo papel: alguien tiene que copiarlos.')}
${tbl(['Paso entre dos áreas','Qué ocurre','Riesgo'],[
['Digital y conectada → digital y conectada','El dato se escribe una vez','Que nadie lo revise'],
['Digital → digital sin conectar','<b>Isla</b>: se copia de una pantalla a otra','Dos versiones del mismo dato'],
['Digital → papel','Se imprime','Quedarse con una copia antigua'],
['Papel → digital','Se vuelve a escribir','Errores y retrasos']])}
${eq('horas al mes = documentos · minutos/60 &nbsp;·&nbsp; errores = documentos · % de error')}
<p>Digitaliza primero áreas que <b>se pasan muchos documentos entre sí</b>. Dos áreas digitales que no se hablan aportan poco; dos que intercambian 400 documentos al mes, mucho.</p>
${tip('En la frontera con un área en papel, facilita el paso: un código QR en la hoja, una tableta compartida o una plantilla única.')}`,go:{tab:'encaje',l:'Conectar las áreas en la Simulación 2',quiz:'encaje'}},
{id:'integracion',g:2,t:'Integrar datos, aplicaciones y plataformas',html:()=>`${cr('i','tener en cuenta la integración entre datos, aplicaciones y plataformas')}
${tbl(['Qué se integra','Cómo','Ejemplo'],[
['Datos','Mismos códigos y unidades en todas partes','El reductor RJ-40 se llama igual en ventas y en planta'],
['Aplicaciones','Interfaces entre programas (API)','El ERP envía la orden al MES'],
['Plataformas','Dónde funciona todo y con qué permisos','Servidor propio, nube o mezcla'],
['Máquinas','Protocolos abiertos como OPC UA o MQTT','El torno publica su estado']])}
<h4>¿Una a una o plataforma común?</h4>
${eq('una a una = conexiones · precio &nbsp;·&nbsp; plataforma = coste fijo + áreas · precio por área')}
<ul><li><b>Una a una</b>: barata al principio. Con muchas conexiones se convierte en una maraña que nadie se atreve a tocar.</li><li><b>Plataforma común</b>: cara de entrada, pero cada área nueva se conecta una sola vez.</li></ul>
${warn('Antes de conectar, limpia los <b>datos maestros</b>: clientes repetidos, piezas con dos códigos, proveedores que ya no existen. Conectar datos sucios reparte la suciedad.')}`,go:{tab:'encaje',l:'Comparar las dos opciones en la Simulación 2',quiz:'encaje'}},
{id:'futuro',g:2,t:'Necesidades de hoy y de mañana',html:()=>`${cr('e','tener en cuenta las necesidades presentes y futuras de la empresa')}
${eq('dentro de n años = valor actual · (1 + crecimiento)<sup>n</sup>')}
<p>Un sistema que hoy va justo se quedará pequeño antes de amortizarse. Con un crecimiento del 10 % anual, el trabajo aumenta un 33 % en tres años.</p>
${tbl(['Pregunta','Si la respuesta es no…'],[
['¿Admite el doble de pedidos?','Habrá que cambiarlo pronto'],
['¿Se puede añadir un área sin rehacerlo?','Cada ampliación será un proyecto nuevo'],
['¿Usa formatos y protocolos abiertos?','Dependerás de un solo proveedor'],
['¿Sabrá mantenerlo alguien dentro de tres años?','Se quedará sin actualizar'],
['¿Cumplirá lo que exijan los clientes y la ley?','Quizá no puedas vender']])}
${tip('Diseña para el futuro, pero compra para hoy: elige algo que <b>pueda crecer</b> y empieza por lo que ya necesitas.')}`,go:{tab:'encaje',l:'Mover el crecimiento en la Simulación 2',quiz:'encaje'}},
{id:'plan',g:3,t:'El plan: orden, camino crítico y dinero',html:()=>`${cr('e','organizar la implantación según las necesidades')}
${kf(FIG.ganEj(),'En rojo, las tareas críticas. La barra gris es el margen de las demás.')}
<ol><li>Haz la lista de tareas con su duración.</li><li>Anota qué necesita cada una antes de empezar.</li><li>Calcula hacia delante: cada tarea empieza cuando acaba la <b>última</b> de las que necesita.</li><li>Calcula hacia atrás: hasta cuándo puede acabar sin mover el final.</li></ol>
${eq('margen = fin más tardío − fin previsto &nbsp;·&nbsp; margen 0 → tarea crítica')}
${eq('duración esperada (PERT) = (optimista + 4 · probable + pesimista)/6')}
<h4>Las cuentas</h4>
${eq('ahorro neto = ahorro · % de uso − mantenimiento &nbsp;·&nbsp; recuperación = inversión/ahorro neto')}
<p>El dinero sale al principio y vuelve despacio. Hay que saber cuánto habrá que <b>adelantar</b> en el peor momento, además de si el proyecto es rentable.</p>
${tip('Empieza con un <b>piloto</b>: una línea, un área, pocas semanas. Si falla, falla barato; si funciona, convence a los demás.')}`,go:{tab:'plan',l:'Retrasar tareas en la Simulación 3',quiz:'plan'}},
{id:'brechas',g:3,t:'Brechas de seguridad en cada área',html:()=>`${cr('g','analizar las posibles brechas de seguridad en cada una de las áreas')}
${eq('riesgo = probabilidad (1 a 5) · impacto (1 a 5)')}
${kf(FIG.matEj(),'Antes de tomar medidas. Mantenimiento está en la peor zona.')}
${tbl(['Área','Brecha típica','Primera medida'],[
['Ventas','Portátil perdido','Cifrado y verificación en dos pasos'],
['Compras','Cambio falso de cuenta bancaria','Confirmar por teléfono'],
['Oficina técnica','Planos accesibles para todos','Permisos por proyecto'],
['Fabricación','Virus que llega a los autómatas','Separar la red de planta'],
['Calidad','Certificados cambiados sin rastro','Firma y registro de cambios'],
['Mantenimiento','Acceso remoto siempre abierto','Abrirlo solo cuando haga falta'],
['Administración','Secuestro de datos','Copias desconectadas y probadas']])}
<p>Con cada riesgo se puede hacer una de cuatro cosas: <b>reducirlo</b>, <b>evitarlo</b> (no hacer esa actividad), <b>traspasarlo</b> (un seguro) o <b>aceptarlo</b>, por escrito y con un responsable.</p>
${warn('Al conectar áreas aparecen riesgos nuevos: la máquina que antes estaba aislada ahora se puede alcanzar desde la oficina. La seguridad se diseña <b>a la vez</b> que la conexión, no después.')}`,go:{tab:'riesgos',l:'Tratar los riesgos en la Simulación 4',quiz:'riesgos'}},
{id:'datos',g:3,t:'Qué hacer con los datos',html:()=>`${cr('h','definir el tratamiento de los datos y su análisis')}
<p>Para cada dato importante, rellena una línea como estas:</p>
${tbl(['Dato','Para qué','Dónde y cuánto tiempo','Quién lo usa'],[
['Temperatura del husillo','Parar a tiempo','En la máquina; medias por minuto, 1 año','Mantenimiento'],
['Rechazos por referencia','Decidir mejoras','Base de datos, 3 años','Calidad'],
['Certificados','Responder al cliente','Archivo, lo que fije el contrato','Calidad y ventas'],
['Horas de trabajo','Nóminas','Con acceso limitado, lo que fije la ley','Administración']])}
<h4>Del dato a la mejora</h4>
<ol><li><b>Recoger</b> solo lo que tenga un uso.</li><li><b>Limpiar</b> y unificar códigos.</li><li><b>Analizar</b>: ¿qué ha pasado?, ¿por qué?, ¿qué pasará?</li><li><b>Decidir</b> y anotar qué se ha cambiado.</li><li><b>Comprobar</b> si el indicador mejora.</li></ol>
${warn('Los datos de las personas necesitan una finalidad, un plazo y, en el trabajo, información previa a la plantilla. Medir máquinas no da permiso para vigilar a quienes las manejan.')}`,go:{tab:'riesgos',l:'Decidir qué hacer con cada dato en la Simulación 4',quiz:'riesgos'}},
{id:'personas',g:3,t:'Las personas: lo que más cuesta y más importa',html:()=>`${cr('k','tener en cuenta la idoneidad de los recursos humanos')}
<p>Para cada función del proyecto hay que preguntarse dos cosas: ¿<b>sabe</b> hacerlo? y ¿<b>tiene tiempo</b>?</p>
${eq('formación = Σ(nivel pedido − nivel actual) · horas por nivel')}
${tbl(['Si falta…','Opciones'],[
['Conocimiento','Formar, contratar o pedir ayuda externa'],
['Tiempo','Quitar tareas habituales, repartir o alargar el plan'],
['Ganas','Explicar el motivo, escuchar y empezar por algo que les ayude']])}
<h4>La resistencia al cambio tiene razones</h4>
<ul><li>«Me van a sustituir»: di con claridad qué cambia en cada puesto.</li><li>«Es más trabajo»: suele ser verdad al principio. Quita el papel cuando funcione lo digital.</li><li>«Nadie me ha preguntado»: quien usa la máquina sabe cosas que no salen en ningún plano. <b>Invítale</b> desde el diseño.</li></ul>
${warn('No dejes todo en manos de una sola persona. Si se pone enferma o se marcha, el proyecto se para. Documenta y forma siempre a una segunda.')}`,go:{tab:'memoria',l:'Formar el equipo en la Simulación 5',quiz:'memoria'}},
{id:'memoria',g:3,t:'Documentar: la memoria del proyecto',html:()=>`${cr('j','documentar los cambios realizados en función de la estrategia')}
${tbl(['Apartado','Debe responder'],[
['1 · Empresa y objetivos','¿Qué se quiere mejorar, cuánto y cuándo?'],
['2 · Situación inicial','¿Cómo se trabaja hoy? Con cifras'],
['3 · Áreas y tecnologías','¿Qué se digitaliza y por qué eso primero?'],
['4 · Encaje e integración','¿Cómo viajan los datos entre áreas?'],
['5 · Plan y presupuesto','¿En qué orden, cuánto cuesta y cuándo se recupera?'],
['6 · Seguridad y datos','¿Qué puede salir mal y cómo se evita?'],
['7 · Personas','¿Quién lo hace y qué formación necesita?'],
['8 · Resultados','¿Se ha cumplido el objetivo?']])}
<h4>Registrar cada cambio</h4>
${tbl(['Antes','Ahora','Motivo (objetivo)','Responsable y fecha'],[['Averías en una libreta','Aviso desde el móvil con foto','Plazo: menos paradas','Mantenimiento, marzo']])}
${tip('Escribe la memoria para alguien que no estuvo en las reuniones. Si un apartado no se relaciona con ningún objetivo, sobra o falta explicarlo.')}`,go:{tab:'memoria',l:'Generar la memoria en la Simulación 5',quiz:'memoria'}},
{id:'resueltos',g:4,t:'Cuestiones resueltas',html:()=>`
${det('1 · «Instalar 20 sensores antes de junio». ¿Es un objetivo estratégico?',`<p><b>No</b>: es una acción. El objetivo sería lo que mejora, por ejemplo «reducir un 30 % las horas de parada antes de junio».</p>`)}
${det('2 · Un área tiene una importancia del 60 %, está en el nivel 1 y debe llegar al 3. ¿Qué prioridad tiene?',`<div class="eqb">60 · (3 − 1)/4 = <b>30</b></div>`)}
${det('3 · Cada mes se copian a mano 300 documentos y cada uno lleva 5 minutos. ¿Cuánto cuesta al año a 22 €/h?',`<div class="eqb">300·5/60 = 25 h/mes · ·22·12 = <b>6600 €/año</b></div>`)}
${det('4 · La tarea A dura 4 semanas; B, 6, y necesita A; C dura 3 y no necesita ninguna; D necesita B y C. ¿Cuándo puede empezar D?',`<p>B acaba en la semana 10 y C, en la 3. D espera a la última: empieza en la <b>semana 10</b>. C tiene <b>7 semanas</b> de margen.</p>`)}
${det('5 · Las estimaciones de una tarea son 6, 9 y 18 semanas. ¿Qué duración se espera?',`<div class="eqb">(6 + 4·9 + 18)/6 = <b>10 semanas</b></div>`)}
${det('6 · Una brecha tiene probabilidad 3 e impacto 5. Una medida baja el impacto 3 puntos. ¿Qué riesgo queda?',`<div class="eqb">Antes: 3·5 = <b>15</b> · después: 3·2 = <b>6</b></div>`)}
${det('7 · El sistema nuevo funciona, pero la mitad del taller sigue usando la libreta. ¿Ha terminado el proyecto?',`<p><b>No</b>. Solo se consigue la mitad del ahorro y ahora hay dos registros distintos. Falta averiguar por qué no se usa, formar, corregir lo que moleste y <b>retirar la libreta</b>.</p>`)}
${det('8 · Dos programas guardan el mismo cliente con nombres distintos. ¿Qué se hace antes de conectarlos?',`<p>Limpiar los <b>datos maestros</b>: decidir qué programa manda, unificar códigos y borrar repetidos.</p>`)}`},
{id:'banco',g:4,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:4,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Objetivo','qué, cuánto y cuándo; con su valor inicial'],
['Prioridad','importancia · (nivel deseado − actual)/4'],
['Encaje','escribir una vez y usar muchas; evitar islas'],
['Copiar a mano','horas = documentos · minutos/60'],
['Integración','una a una: n · precio; plataforma: fijo + áreas · precio'],
['Futuro','valor · (1 + crecimiento)<sup>años</sup>'],
['Plan','empieza cuando acaba la última que necesita; margen 0 = crítica'],
['PERT','(optimista + 4 · probable + pesimista)/6'],
['Cuentas','ahorro neto = ahorro · uso − mantenimiento'],
['Riesgo','probabilidad · impacto: reducir, evitar, traspasar o aceptar'],
['Datos','para qué, dónde, cuánto tiempo y quién'],
['Personas','¿sabe? ¿tiene tiempo? ¿le hemos preguntado?'],
['Memoria','cada cambio, unido a un objetivo']])}`}
];
return {GRP,SABERES,SEC};
};
