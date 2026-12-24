/* ===== Recorrido teórico RA5 · Datos y su protección ===== */
LAB.theory=function(h){
const {eq,tip,warn,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const cr=(l,t)=>`<p class="muted"><b>Criterio 5.${l}</b> · ${t}</p>`;
const GRP=['Punto de partida','El dato','Big data y ciencia de datos','Nube y seguridad','Práctica y consulta'];
const SABERES=[
 ['5.a · Dato e información','dato','informacion','informacion','p'],
 ['5.b · Ciclo de vida del dato','ciclo','informacion','informacion','t'],
 ['5.c · Big data, análisis, aprendizaje automático e IA','relacion','bigdata','bigdata','t'],
 ['5.d · Características del big data','bigdata','bigdata','bigdata','p'],
 ['5.e · Etapas de la ciencia de datos','ciencia','ciencia','ciencia','p'],
 ['5.h · Objetivos de la ciencia de datos en las empresas','objetivos','ciencia','ciencia','t'],
 ['5.f · Almacenaje de datos en la nube','nube','guardar','guardar','p'],
 ['5.g · Importancia del cloud computing','cloud','guardar','guardar','t'],
 ['5.i · Seguridad: equipo, sistema y global','proteger','seguridad','seguridad','p'],
 ['5.i · Regulación de los datos','norma','seguridad','seguridad','t']];
const SEC=[
{id:'inicio',g:0,t:'Ficha del RA5 y ruta de estudio',html:()=>`
<p>Este laboratorio trabaja el <b>resultado de aprendizaje 5</b> del módulo profesional <b>1665 · Digitalización aplicada a los sectores productivos</b> (Real Decreto 659/2023, anexo VII): evaluar la importancia de los datos y su protección, y definir sistemas de seguridad y ciberseguridad de equipo, de sistema y globales.</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li><b>Las empresas y los datos son ficticios.</b> Precios, probabilidades y pérdidas son orientativos.</li>
<li>El apartado de normativa es un resumen consultado en <b>diciembre de 2026</b>. La normativa cambia: comprueba el texto vigente. No es asesoramiento jurídico.</li>
<li>La segmentación de redes IT/OT está en el <b>RA1</b>; IaaS, PaaS, SaaS y el borde, en el <b>RA3</b>; los algoritmos de inteligencia artificial, en el <b>RA4</b>.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Del dato a la información, y su ciclo de vida (simulación 1).</li><li>Big data y su relación con la IA (simulación 2).</li><li>Un proyecto de ciencia de datos (simulación 3).</li><li>Guardar y recuperar en la nube (simulación 4).</li><li>Ciberseguridad y regulación (simulación 5).</li><li>Cuestiones resueltas, banco de problemas y test.</li></ol>
<h4>Mapa del RA5</h4><!--MAPA-->`,go:{tab:'informacion',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'dato',g:1,t:'Dato e información',html:()=>`${cr('a','establecer la diferencia entre dato e información')}
<p>Un <b>dato</b> es un valor suelto: «82». Es <b>información</b> cuando tiene contexto y significa algo para alguien: «82 °C en el rodamiento 3 a las 10:15». Si además se compara con la experiencia, se convierte en <b>conocimiento</b> y permite <b>decidir</b>.</p>
${kf(FIG.escalera(),'Cada escalón añade contexto, comparación y, al final, una acción.')}
<h4>Datos en los que se puede confiar</h4>
${tbl(['Cualidad','Pregunta','Fallo típico'],[
['Exactitud','¿Coincide con la realidad?','Sensor mal calibrado'],
['Completitud','¿Faltan valores?','Cortes de comunicación'],
['Unicidad','¿Está repetido?','Mensajes enviados dos veces'],
['Validez','¿Es posible ese valor?','999 °C como código de error'],
['Actualidad','¿Sigue siendo cierto?','Existencias de la semana pasada'],
['Coherencia','¿Dos sistemas dicen lo mismo?','Grados en uno y fahrenheit en otro']])}
${kf(FIG.lecEj(),'Un horno a 180 °C. Los ceros y los 999 no son temperaturas: son fallos.')}
${eq('completitud = minutos con dato válido/minutos esperados · 100')}
${warn('Quitar datos también puede engañar. Un valor raro puede ser un error… o la primera señal de una avería. Antes de borrarlo, pregúntate por qué está ahí y deja anotada la regla que has usado.')}`,go:{tab:'informacion',l:'Limpiar las lecturas en la Simulación 1',quiz:'informacion'}},
{id:'ciclo',g:1,t:'El ciclo de vida del dato',html:()=>`${cr('b','describir el ciclo de vida del dato')}
${kf(FIG.ciclo(),'Siete fases. La calidad y la protección no son una fase más: están en todas.')}
${tbl(['Fase','Qué ocurre','Pregunta de seguridad'],[
['1 · Captura','Se mide o se registra','¿Necesito este dato?'],
['2 · Almacenamiento','Se guarda con fecha y origen','¿Quién puede verlo?'],
['3 · Tratamiento','Se limpia, se convierte y se combina','¿Queda constancia de los cambios?'],
['4 · Uso','Se analiza y se decide','¿Se usa para lo que se recogió?'],
['5 · Compartición','Se envía a otros','¿Va cifrado? ¿Hay contrato?'],
['6 · Archivo','Se conserva por obligación o por si acaso','¿Hasta cuándo?'],
['7 · Eliminación','Se destruye de verdad','¿También en las copias?']])}
${tip('La fase que más se olvida es la última. Los datos que ya no sirven solo aportan dos cosas: gasto y riesgo.')}
<p>Cada fase debería dejar rastro: de dónde salió el dato, quién lo cambió y cuándo. A eso se le llama <b>trazabilidad</b> o linaje del dato.</p>`,go:{tab:'informacion',l:'Reconocer las fases en la Simulación 1',quiz:'informacion'}},
{id:'bigdata',g:2,t:'Qué es el big data',html:()=>`${cr('d','describir las características que definen el big data')}
<p>Se habla de <b>big data</b> cuando el volumen, la velocidad o la variedad de los datos superan lo que un sistema corriente puede tratar. Empezó describiéndose con tres uves y después se añadieron otras:</p>
${tbl(['Característica','Qué significa','En una fábrica'],[
['Volumen','Mucha cantidad','Terabytes de imágenes de control de calidad'],
['Velocidad','Llegan sin parar y hay que responder','Miles de lecturas por segundo'],
['Variedad','Tipos distintos','Números, fotos, sonidos, partes escritos'],
['Veracidad','Se puede confiar en ellos','Sensores calibrados, sin duplicados'],
['Valor','Sirven para algo','Menos rechazos, menos energía']])}
<h4>Estructurados, semiestructurados y no estructurados</h4>
<ul><li><b>Estructurados</b>: caben en una tabla (lecturas, pedidos).</li><li><b>Semiestructurados</b>: tienen etiquetas, pero no una tabla fija (mensajes JSON, registros de una máquina).</li><li><b>No estructurados</b>: fotos, vídeos, audios y textos.</li></ul>
${eq('tiempo de lectura = volumen/(velocidad del disco · n.º de equipos)')}
<p>La idea técnica clave es <b>repartir</b>: si un equipo tarda 8 horas en leer los datos, muchos en paralelo tardan minutos.</p>
${warn('Tener muchos datos no es un objetivo. Si nadie sabe qué pregunta quiere responder, lo que crece es la factura del almacenamiento.')}`,go:{tab:'bigdata',l:'Medir las tres uves en la Simulación 2',quiz:'bigdata'}},
{id:'relacion',g:2,t:'Big data, análisis, aprendizaje automático e IA',html:()=>`${cr('c','identificar la relación entre big data, análisis de datos, machine learning, deep learning e inteligencia artificial')}
${kf(FIG.conjuntos(),'El aprendizaje profundo es parte del automático, y este, de la IA. El big data es la materia prima que muchas veces los alimenta.')}
${tbl(['Término','Qué es','Ejemplo'],[
['Análisis de datos','Examinar datos para responder preguntas','¿Qué turno tiene más rechazos?'],
['Big data','Datos que exigen sistemas repartidos','Todas las imágenes de diez líneas'],
['Inteligencia artificial','Sistemas que hacen tareas que asociamos a la inteligencia','Planificar, reconocer, conversar'],
['Aprendizaje automático (<i>machine learning</i>)','IA que aprende reglas a partir de ejemplos','Predecir un consumo con datos pasados'],
['Aprendizaje profundo (<i>deep learning</i>)','Aprendizaje automático con redes neuronales de muchas capas','Detectar grietas en una foto']])}
<h4>Cómo encajan</h4>
<ol><li>Los sensores y las cámaras generan <b>muchos datos</b>.</li><li>El <b>análisis</b> los ordena y los entiende.</li><li>El <b>aprendizaje automático</b> encuentra patrones en ellos.</li><li>La <b>aplicación</b> usa ese patrón para avisar, clasificar o decidir.</li></ol>
${tip('No todo análisis necesita IA, ni toda IA necesita big data. Una media bien calculada resuelve muchos problemas de taller.')}`,go:{tab:'bigdata',l:'Volver a la Simulación 2',quiz:'bigdata'}},
{id:'ciencia',g:2,t:'Las etapas de la ciencia de datos',html:()=>`${cr('e','describir las etapas típicas de la ciencia de datos y su relación en el proceso')}
<p>La <b>ciencia de datos</b> combina estadística, informática y conocimiento del oficio para sacar conclusiones útiles.</p>
${tbl(['Etapa','Qué se hace','En el caso de la fuga de aire'],[
['1 · Definir la pregunta','Qué se quiere decidir','¿Gastamos más porque fabricamos más?'],
['2 · Reunir los datos','Buscar y juntar fuentes','Contador eléctrico y partes de producción'],
['3 · Limpiar y preparar','Corregir, quitar, unir','Apartar los días con la línea parada'],
['4 · Explorar','Gráficas y primeras sospechas','El consumo sube con las piezas'],
['5 · Construir el modelo','Ajustar una regla a los datos','kWh = 300 + 0,5 · piezas'],
['6 · Evaluar el modelo','Probarlo con datos que no ha visto','¿Se cumple en los días siguientes?'],
['7 · Poner en marcha y vigilar','Usarlo y comprobar que sigue siendo válido','Aviso si se gasta más de lo esperado']])}
${kf(FIG.nubeEj(),'En rojo, los días que gastan más de lo que explica su producción.')}
${eq('esperado = a + b · piezas &nbsp;·&nbsp; exceso = real − esperado &nbsp;·&nbsp; aviso si exceso &gt; k · error típico')}
<p>No es una línea recta: al explorar aparecen datos sucios y hay que volver atrás. Es habitual dedicar más tiempo a <b>preparar</b> los datos que a construir el modelo.</p>
${warn('El modelo dice que algo ha cambiado, no <b>por qué</b>. Que dos cosas suban a la vez no demuestra que una cause la otra. La causa la encuentra quien conoce la máquina.')}`,go:{tab:'ciencia',l:'Encontrar la fuga en la Simulación 3',quiz:'ciencia'}},
{id:'objetivos',g:2,t:'Para qué usan las empresas la ciencia de datos',html:()=>`${cr('h','identificar los principales objetivos de la ciencia de datos en las diferentes empresas')}
${tbl(['Objetivo','Pregunta','Empresa'],[
['Describir','¿Qué ha pasado?','Cualquiera: informes de ventas y de producción'],
['Diagnosticar','¿Por qué?','Fábrica: causa de los rechazos'],
['Predecir','¿Qué pasará?','Eléctrica: demanda de mañana; taller: próxima avería'],
['Recomendar','¿Qué conviene hacer?','Transporte: mejor ruta; tienda: cuánto pedir']])}
<h4>Según el sector</h4>
<ul><li><b>Industria</b>: menos averías, menos energía, menos defectos.</li><li><b>Comercio</b>: ajustar existencias y precios.</li><li><b>Banca y seguros</b>: detectar fraudes y estimar riesgos.</li><li><b>Sanidad</b>: ayudar al diagnóstico y organizar recursos.</li><li><b>Agricultura</b>: regar y abonar solo donde hace falta.</li><li><b>Administración</b>: planificar servicios y detectar irregularidades.</li></ul>
${tip('Un buen objetivo se escribe con un verbo, una cifra y un plazo: «reducir un 10 % el consumo del compresor antes de junio».')}`,go:{tab:'ciencia',l:'Ordenar las etapas en la Simulación 3',quiz:'ciencia'}},
{id:'nube',g:3,t:'Almacenar datos en la nube',html:()=>`${cr('f','describir los procedimientos de almacenaje de datos en la nube')}
${tbl(['Tipo','Para qué','Ejemplo'],[
['De archivos','Carpetas compartidas','Planos y documentos'],
['De objetos','Muchos ficheros sueltos con etiquetas','Millones de fotos de control'],
['De bloques','Discos para máquinas virtuales','El disco de un servidor'],
['Bases de datos','Datos en tablas o series temporales','Lecturas de sensores'],
['Lago de datos (<i>data lake</i>)','Todo en bruto, para analizar después','Histórico de la planta']])}
<h4>Procedimiento</h4>
<ol><li><b>Clasificar</b>: qué datos son, si son sensibles y cuánto deben durar.</li><li><b>Elegir el nivel</b>: frecuente, esporádico o archivo.</li><li><b>Cifrar</b> en el envío y en el almacenamiento.</li><li><b>Dar permisos</b> mínimos, a personas y no a «todos».</li><li><b>Copiar</b> y probar la recuperación.</li><li><b>Programar</b> el paso a archivo y el borrado.</li></ol>
${eq('coste mensual = GB · copias · precio + GB leídos · precio de lectura')}
<h4>Copias: la regla 3-2-1, ampliada</h4>
<p><b>3</b> copias de los datos, en <b>2</b> soportes, <b>1</b> fuera de la empresa, <b>1</b> desconectada o no modificable y <b>0</b> errores al probarlas.</p>
${eq('RPO = tiempo entre copias (lo que se pierde) &nbsp;·&nbsp; RTO = tiempo en volver a funcionar')}
${warn('<b>Sincronizar no es hacer una copia.</b> Si borras o se cifra un archivo en tu ordenador, la carpeta sincronizada repite el desastre en la nube en unos segundos.')}`,go:{tab:'guardar',l:'Elegir nivel y copias en la Simulación 4',quiz:'guardar'}},
{id:'cloud',g:3,t:'Por qué importa la computación en la nube',html:()=>`${cr('g','describir la importancia del cloud computing')}
<p>La nube ha hecho posible que una empresa pequeña trabaje con datos como una grande:</p>
${tbl(['Antes','Con la nube'],[
['Comprar servidores para el máximo','Pagar por lo que se usa'],
['Meses para empezar un proyecto de datos','Horas para probar una idea'],
['Un disco que se llena','Capacidad que crece'],
['Copias en el mismo edificio','Copias en otra ciudad'],
['Cada sede con sus datos','Los mismos datos para todas'],
['Programas de análisis inalcanzables','Herramientas de IA alquiladas por horas']])}
<h4>En los datos, tres aportaciones</h4>
<ul><li><b>Almacenar</b> sin prever hoy cuánto hará falta dentro de cinco años.</li><li><b>Procesar</b> en paralelo durante unos minutos y apagar.</li><li><b>Compartir</b> con clientes y proveedores, con permisos.</li></ul>
${warn('A cambio, los datos están en manos de un tercero y, a veces, en otro país. La empresa <b>sigue siendo responsable</b> de ellos: debe saber dónde están, quién accede y cómo recuperarlos.')}`,go:{tab:'guardar',l:'Calcular el crecimiento en la Simulación 4',quiz:'guardar'}},
{id:'amenazas',g:3,t:'Qué puede pasarles a los datos',html:()=>`${cr('i','valorar la importancia de la seguridad')}
<p>La seguridad protege tres propiedades: <b>confidencialidad</b> (solo lo ve quien debe), <b>integridad</b> (nadie lo altera sin permiso) y <b>disponibilidad</b> (está cuando se necesita).</p>
${tbl(['Amenaza','Cómo llega','Qué daña'],[
['Programa de secuestro (<i>ransomware</i>)','Un adjunto, un acceso remoto mal protegido','Disponibilidad y, si roban datos, confidencialidad'],
['Correo fraudulento (<i>phishing</i>)','Un mensaje urgente que imita a otro','Confidencialidad: entregas tu contraseña'],
['Cambio de cuenta bancaria','Un falso proveedor pide pagar en otra cuenta','Dinero e integridad'],
['Pérdida o robo','Un portátil o un USB','Confidencialidad'],
['Error humano','Borrar, enviar a quien no es','Las tres'],
['Avería o desastre','Disco roto, incendio, inundación','Disponibilidad']])}
${eq('pérdida anual esperada = pérdida por incidente · veces al año')}
${tip('Ante un mensaje que mete prisa, cambia de canal: llama al número que ya tenías, no al que aparece en el mensaje.')}`,go:{tab:'seguridad',l:'Valorar las amenazas en la Simulación 5',quiz:'seguridad'}},
{id:'proteger',g:3,t:'Seguridad de equipo, de sistema y global',html:()=>`${cr('i','sistemas de seguridad y ciberseguridad de equipo, de sistema y globales')}
${kf(FIG.ambitos(),'Tres ámbitos que se refuerzan: si uno falla, quedan los otros.')}
${tbl(['Ámbito','Medidas','Ejemplo en planta'],[
['Equipo','Actualizar, antivirus, cifrar el disco, verificación en dos pasos, bloquear puertos USB','El portátil con el que se programan los autómatas'],
['Sistema','Cortafuegos y segmentación, copias, registro de accesos, redundancia','La red de la planta y sus servidores'],
['Global','Formación, permisos mínimos, plan de respuesta, control de proveedores, cumplimiento de la ley','Toda la empresa, incluidos quienes entran a mantener']])}
${kf(FIG.riesgoEj(),'Tres medidas asequibles reducen mucho el riesgo. Ninguna lo deja en cero.')}
<h4>Si ocurre un incidente</h4>
<ol><li><b>Avisar</b> enseguida, aunque el fallo sea tuyo. Ocultarlo empeora todo.</li><li><b>Aislar</b> el equipo de la red siguiendo el plan. En planta, consultar antes: cortar una comunicación puede parar una máquina de forma peligrosa.</li><li><b>Conservar</b> las pruebas: no borrar ni reinstalar sin instrucciones.</li><li><b>Recuperar</b> desde una copia limpia.</li><li><b>Notificar</b> si la ley lo exige, y aprender de lo ocurrido.</li></ol>
${tip('INCIBE, el Instituto Nacional de Ciberseguridad, ofrece en el teléfono 017 una línea gratuita de ayuda en ciberseguridad.')}`,go:{tab:'seguridad',l:'Repartir el presupuesto en la Simulación 5',quiz:'seguridad'}},
{id:'norma',g:3,t:'La regulación de los datos',html:()=>`${cr('i','valorar la importancia de la regulación en relación con los datos')}
<p>Un <b>dato personal</b> es cualquier información sobre una persona física identificada o <b>identificable</b>. No hace falta el nombre: «la operaria del puesto 4 del turno de noche» ya identifica a alguien. Algunos datos forman <b>categorías especiales</b> con más protección: salud, biométricos que identifican, afiliación sindical, ideología, religión, origen étnico o vida sexual.</p>
${tbl(['Norma','De qué trata'],[
['Reglamento (UE) 2016/679 (RGPD)','Protección de datos personales en toda la Unión Europea'],
['Ley Orgánica 3/2018 (LOPDGDD)','Adapta y completa el RGPD en España, e incluye derechos digitales en el trabajo'],
['Directiva (UE) 2022/2555 (NIS2)','Ciberseguridad de entidades esenciales e importantes, entre ellas parte de la industria'],
['Reglamento (UE) 2023/2854 (Reglamento de Datos)','Acceso a los datos que generan los productos conectados, como una máquina'],
['Reglamento (UE) 2024/1689 (Reglamento de IA)','Usos de la inteligencia artificial según su riesgo (RA4)']])}
<h4>Principios que conviene recordar</h4>
<ul><li>Recoger <b>solo lo necesario</b>, para un fin claro y con una base legal.</li><li>Informar a las personas y atender sus derechos: acceso, rectificación, supresión, oposición, limitación y portabilidad.</li><li>No guardar más tiempo del necesario.</li><li>Poder <b>demostrar</b> que se cumple.</li></ul>
<h4>Si hay una brecha de datos personales</h4>
<p>Cuando pueda suponer un riesgo para las personas, la empresa debe notificarla a la autoridad de control (en España, la AEPD) <b>sin demora y, como máximo, en 72 horas</b> desde que tiene constancia. Si el riesgo es alto, también debe avisar a las personas afectadas.</p>
${warn('Situación consultada en diciembre de 2026: la ley española que incorpora la directiva NIS2 <b>seguía en tramitación</b> según las últimas fuentes localizadas (octubre de 2026). Comprueba el texto vigente antes de aplicar nada.')}`,go:{tab:'seguridad',l:'Reconocer datos personales en la Simulación 5',quiz:'seguridad'}},
{id:'resueltos',g:4,t:'Cuestiones resueltas',html:()=>`
${det('1 · «37», «37 °C en el reductor 2 a las 9:00». ¿Cuál es dato y cuál información?',`<p>«37» es un <b>dato</b>: sin unidad ni lugar, no significa nada. Lo segundo es <b>información</b>: tiene contexto y permite comparar.</p>`)}
${det('2 · 50 sensores envían 16 bytes 10 veces por segundo. ¿Cuánto ocupan al día?',`<div class="eqb">50·16·10 = <b>8000 B/s</b> · ·86 400 s = <b>0,6912 GB</b></div>`)}
${det('3 · Un disco lee 200 MB/s. ¿Cuánto tarda en leer 6 TB? ¿Cuántos equipos hacen falta para tardar 1 h?',`<div class="eqb">6·10⁶/200 = 30 000 s = <b>8,33 h</b> · <b>9 equipos</b></div>`)}
${det('4 · El modelo es kWh = 300 + 0,5 · piezas. Un día con 800 piezas se gastan 790 kWh. ¿Hay exceso?',`<div class="eqb">Esperado = 300 + 0,5·800 = 700 kWh · exceso = <b>90 kWh</b></div>`)}
${det('5 · Una empresa tiene 3000 GB y crece un 20 % al año. ¿Cuánto tendrá en 4 años?',`<div class="eqb">3000·1,2⁴ = <b>6220,8 GB</b>: más del doble</div>`)}
${det('6 · Se hacen copias cada 12 h. A las 11 h de la última, un disco falla. ¿Cuánto se pierde?',`<p>El trabajo de esas <b>11 horas</b>. El máximo posible es 12 h: ese es el RPO.</p>`)}
${det('7 · Un secuestro de datos costaría 60 000 € y se espera 0,2 veces al año. Unas copias de 1800 €/año reducen la pérdida un 70 %. ¿Compensa?',`<div class="eqb">Antes: <b>12 000 €/año</b> · después: 3600 € · ahorro = 8400 − 1800 = <b>6600 €/año</b></div>`)}
${det('8 · Un mensaje del «director» pide pagar hoy una factura en una cuenta nueva. ¿Qué haces?',`<p>No pagar ni responder. <b>Comprobarlo por otro canal</b>, llamando a un número conocido, y avisar a la persona responsable. La prisa y el cambio de cuenta son las señales típicas del fraude.</p>`)}`},
{id:'banco',g:4,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:4,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Dato e información','dato + contexto = información → conocimiento → decisión'],
['Ciclo de vida','captura, almacenamiento, tratamiento, uso, compartición, archivo y eliminación'],
['Big data','volumen, velocidad, variedad, veracidad y valor'],
['Relación','aprendizaje profundo ⊂ automático ⊂ IA; el big data los alimenta'],
['Ciencia de datos','pregunta → datos → limpieza → exploración → modelo → evaluación → puesta en marcha'],
['Objetivos','describir, diagnosticar, predecir y recomendar'],
['Volumen','B/s = sensores · bytes · frecuencia; GB/día = B/s · 86 400/10⁹'],
['Crecimiento','GB · (1 + r)<sup>años</sup>'],
['Copias','3-2-1, una desconectada y 0 errores · RPO: lo que se pierde · RTO: lo que se tarda'],
['Seguridad','confidencialidad, integridad y disponibilidad · equipo, sistema y global'],
['Riesgo','pérdida por incidente · veces al año'],
['Datos personales','solo los necesarios, con un fin y un plazo · brecha con riesgo: 72 h']])}`}
];
return {GRP,SABERES,SEC};
};
