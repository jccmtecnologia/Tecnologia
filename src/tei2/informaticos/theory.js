/* ===== Recorrido teórico E · Sistemas informáticos emergentes · contenido ===== */
LAB.theory=function(h){
const {eq,tip,warn,ev,tbl,fig,det}=h;
const nf=KIT.nf,kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const GRP=['Punto de partida','Inteligencia artificial','Ciberseguridad','Big data','Bases de datos','Práctica y consulta'];
/* [saber, apartado, laboratorio, test, tipo] */
const SABERES=[
 ['Inteligencia artificial: qué es y qué no es; usos, límites y ética','ia','ia','teoria','t'],
 ['Aprendizaje automático: definición y tipos (supervisado, no supervisado, semisupervisado y por refuerzo)','aprendizaje','ia','ia','t'],
 ['Aprendizaje profundo: definición y tipos de datos de entrenamiento','profundo','ia','ia','t'],
 ['Procesamiento del lenguaje natural: definición y ejemplo de chatbot','pln','ia','ia','t'],
 ['Ciberseguridad: definición y amenazas habituales (denegación de servicio, phishing, malware, ingeniería social y ransomware)','ciber','ciber','ciber','t'],
 ['Herramientas de protección: antivirus, cortafuegos, servidor proxy, cifrado de extremo a extremo y escáner de vulnerabilidades','proteccion','ciber','ciber','t'],
 ['Contraseñas, cifrado y huellas digitales (ampliación)','cripto','ciber','ciber','p'],
 ['Big data: concepto y las cinco V (volumen, velocidad, variedad, valor y veracidad)','bigdata','bigdata','bigdata','t'],
 ['Internet de las cosas','iot','bigdata','bigdata','t'],
 ['Bases de datos: concepto; centralizadas y distribuidas','bbdd','bdd','bdd','t'],
 ['Bases de datos distribuidas: almacenamiento (fragmentación y replicación) y niveles de transparencia','distribuidas','bdd','bdd','t'],
 ['Réplicas, consistencia y cadena de bloques (ampliación)','replicas','bdd','bdd','p'],
 ['Las cuestiones del bloque E en la PAU','metodo','calculos','evau','p']];
/* datos de los ejemplos (los números salen del motor) */
const pw=EM.pwAnalyze('verano2024'),pw2=EM.pwAnalyze('Tortuga-Lápiz-Nube-73'),R=EM.rsa(5,11,3);
const SEC=[
/* ---------- 0 ---------- */
{id:'inicio',g:0,t:'Ficha de la materia y ruta de estudio',html:()=>`
<p>Este recorrido cubre el saber básico <b>«Inteligencia artificial, big data, bases de datos distribuidas y ciberseguridad»</b> del bloque E (Sistemas informáticos emergentes) de <b>Tecnología e Ingeniería II</b> en Castilla-La Mancha. Se relaciona con el criterio de evaluación <b>5.2</b>: conocer y evaluar sistemas informáticos emergentes y sus implicaciones en la seguridad de los datos, analizando modelos existentes.</p>
<div class="evaubox evau2627"><b>📌 PAU 2026-27</b> (documento informativo de la UCLM para el curso 2026-27; más abajo, cómo era en 2025-26)
<ul>
<li><b>Bloque 8 · Proyectos, sistemas informáticos emergentes y tecnología sostenible (A.1, E.1 y G.1):</b> peso orientativo de <b>5 sobre 100</b>.</li>
<li><b>Solo teoría:</b> amenazas y herramientas de ciberseguridad; aprendizaje automático, aprendizaje profundo y procesamiento del lenguaje natural; big data e internet de las cosas; bases de datos centralizadas y distribuidas.</li>
<li><b>En el simulacro:</b> este bloque no entra en el sorteo de la convocatoria 2026-27; se practica en este laboratorio.</li>
</ul></div>
<div class="evaubox"><b>📌 Cómo se evalúa en la PAU de Castilla-La Mancha</b> (según el documento informativo de la UCLM)
<ul>
<li><b>Peso:</b> los bloques A, E y G van juntos en el último bloque de la tabla de pesos, con <b>5 sobre 100</b> entre los tres. Es poco, pero son preguntas de teoría que se responden en pocas líneas.</li>
<li><b>Solo teoría:</b> el documento no da orientaciones para ejercicios prácticos de este bloque. El modelo de 2025-26 no trae ninguna cuestión, pero puede aparecer una pregunta corta dentro de un ejercicio. En 2026-27 sigue siendo solo teoría.</li>
<li><b>Ciberseguridad:</b> definición, amenazas habituales (denegación de servicio, phishing, malware, ingeniería social y ransomware) y herramientas de protección (antivirus, cortafuegos, servidor proxy, cifrado de extremo a extremo y escáner de vulnerabilidades).</li>
<li><b>Inteligencia artificial:</b> aprendizaje automático (definición y tipos: supervisado, no supervisado, semisupervisado y por refuerzo), aprendizaje profundo (definición y tipos de datos de entrenamiento) y procesamiento del lenguaje natural (definición y ejemplo de chatbot).</li>
<li><b>Big data:</b> concepto y las cinco V (volumen, velocidad, variedad, valor y veracidad), e Internet de las cosas.</li>
<li><b>Bases de datos:</b> concepto, diferencias entre centralizadas y distribuidas, y características de las distribuidas: almacenamiento y niveles de transparencia.</li>
<li><b>Ampliación en este laboratorio:</b> cálculo de la fuerza de una contraseña, cifrado César y RSA, huellas digitales, réplicas con quórum y cadena de bloques. Ayudan a entender la teoría con números.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Inteligencia artificial: qué es aprender de los datos y los cuatro tipos de aprendizaje (simulación 1).</li><li>Ciberseguridad: amenazas y herramientas (simulación 2).</li><li>Big data e Internet de las cosas (simulación 3).</li><li>Bases de datos centralizadas y distribuidas (simulación 4).</li><li>Cuestiones resueltas, banco de problemas y simulacro.</li></ol>
<h4>Mapa de saberes</h4><!--MAPA-->`,go:{tab:'ia',l:'Empezar por la Simulación 1',quiz:'teoria'}},
/* ---------- 1 ---------- */
{id:'ia',g:1,t:'Inteligencia artificial: qué es, usos y límites',html:()=>`
<p>La <b>inteligencia artificial</b> (IA) es la rama de la informática que construye sistemas capaces de hacer tareas que asociamos a la inteligencia humana: reconocer imágenes y voz, entender y producir textos, tomar decisiones o aprender de la experiencia. Todas las IA actuales son <b>específicas</b> (débiles): hacen muy bien una tarea concreta, pero no tienen comprensión general del mundo.</p>
${tbl(['Enfoque','Cómo funciona','Ejemplo'],[['IA basada en reglas (sistemas expertos)','Una persona escribe las reglas «si… entonces…»','Un programa que diagnostica averías de un coche con 500 reglas'],['Aprendizaje automático','El sistema saca las reglas de los datos','Un filtro de spam que aprende de correos marcados'],['Aprendizaje profundo','Redes neuronales de muchas capas que aprenden solas qué rasgos importan','Reconocimiento facial del móvil, traductores, asistentes de voz']])}
<p>Cada enfoque está contenido en el anterior: el aprendizaje profundo es un tipo de aprendizaje automático, y este es una parte de la IA.</p>
<h4>Usos</h4><p>Medicina (detectar tumores en imágenes), industria (mantenimiento predictivo de máquinas), transporte (conducción asistida), banca (detectar fraudes), agricultura (riego según sensores), educación (tutores y traductores) o atención al cliente (chatbots).</p>
<h4>Límites y ética</h4>
<ul><li><b>Sesgos:</b> un modelo aprende lo que hay en sus datos. Si en ellos hay pocos ejemplos de un grupo, o reflejan discriminaciones pasadas, el modelo las repite.</li><li><b>Opacidad:</b> muchas redes neuronales son «cajas negras»: aciertan, pero no explican por qué.</li><li><b>Privacidad:</b> se entrenan con enormes cantidades de datos, a veces personales.</li><li><b>Errores con apariencia de verdad:</b> un modelo de lenguaje puede inventar datos con total seguridad («alucinaciones»).</li><li><b>Responsabilidad:</b> ¿quién responde si se equivoca un coche autónomo o un sistema de selección de personal?</li></ul>
${tip('El Reglamento europeo de inteligencia artificial (2024) clasifica los sistemas por su riesgo: <b>inaceptable</b> (prohibidos, como la puntuación social de la ciudadanía), <b>alto</b> (con requisitos estrictos, como los que deciden en educación, empleo o sanidad), <b>limitado</b> (con obligación de transparencia: avisar de que hablas con una máquina o de que una imagen está generada) y <b>mínimo</b>.')}`,go:{tab:'ia',l:'Simulación 1 · Inteligencia artificial',quiz:'teoria'}},
/* ---------- 2 ---------- */
{id:'aprendizaje',g:1,t:'Aprendizaje automático: definición y tipos',html:()=>`
<p>El <b>aprendizaje automático</b> (<i>machine learning</i>) es la parte de la IA en la que un sistema <b>aprende a partir de datos</b>, sin que nadie programe las reglas: a partir de muchos ejemplos encuentra patrones y los usa para hacer predicciones o tomar decisiones con datos nuevos. Cuantos más ejemplos (y mejores), mejor aprende.</p>
${kf(FIG.mlTipos(),'Los cuatro tipos de aprendizaje automático.')}
${tbl(['Tipo','Datos','Qué aprende','Ejemplos'],[['<b>Supervisado</b>','Etiquetados: cada ejemplo lleva la respuesta correcta','A predecir la etiqueta de un dato nuevo: una clase (clasificación) o un número (regresión)','Spam o no spam; precio de una vivienda; reconocer dígitos'],['<b>No supervisado</b>','Sin etiquetar','Estructura oculta: grupos de datos parecidos (agrupamiento) o datos raros','Segmentar clientes; detectar fraudes; agrupar noticias'],['<b>Semisupervisado</b>','Unos pocos etiquetados y muchos sin etiquetar','Como el supervisado, aprovechando también los datos sin etiqueta, que son baratos','Clasificar millones de fotos o textos habiendo etiquetado unos pocos'],['<b>Por refuerzo</b>','No hay ejemplos: un agente actúa en un entorno','Qué acciones dan más recompensa, por prueba y error','Robots que aprenden a andar; programas que juegan; control de tráfico']])}
<h4>Cómo se comprueba si ha aprendido</h4>
<p>Los datos se separan en un conjunto de <b>entrenamiento</b> (para aprender) y otro de <b>prueba</b> (datos que el modelo no ha visto). La <b>exactitud</b> es la proporción de aciertos con los de prueba; la <b>matriz de confusión</b> cuenta los aciertos y los fallos de cada clase.</p>
${eq('exactitud = aciertos / total de ejemplos de prueba')}
${warn('Si acierta casi todo con los datos de entrenamiento pero falla con los nuevos, el modelo está <b>sobreajustado</b>: ha memorizado en vez de generalizar. Y si los datos están desequilibrados (95 % de una clase), un modelo que siempre dice esa clase ya tiene un 95 % de exactitud sin servir para nada.')}
${ev('Si preguntan los tipos, da para cada uno <b>qué datos usa</b> y <b>un ejemplo</b>. La clave para distinguirlos: ¿los datos llevan la respuesta? (supervisado), ¿no la llevan? (no supervisado), ¿solo unos pocos? (semisupervisado), ¿aprende con recompensas? (refuerzo).')}`,go:{tab:'ia',l:'Simulación 1 · Clasificar y agrupar',quiz:'ia'}},
/* ---------- 3 ---------- */
{id:'profundo',g:1,t:'Aprendizaje profundo: redes neuronales y datos de entrenamiento',html:()=>`
<p>El <b>aprendizaje profundo</b> (<i>deep learning</i>) es un tipo de aprendizaje automático que usa <b>redes neuronales artificiales con muchas capas</b>. Cada neurona hace una operación sencilla: multiplica sus entradas por unos pesos, las suma y decide si se «activa». Aprender consiste en ajustar millones de pesos hasta que la red acierta.</p>
${kf(FIG.neurona(),'Una neurona artificial (perceptrón): suma ponderada de las entradas y decisión.')}
<p>Las primeras capas detectan rasgos simples (bordes, sonidos, letras) y las siguientes los combinan en rasgos cada vez más complejos (ojos, caras, palabras, frases). Por eso no hace falta decirle qué rasgos mirar: los descubre solo. A cambio, necesita <b>muchísimos datos</b> y mucha potencia de cálculo (tarjetas gráficas), y es difícil saber por qué decide lo que decide.</p>
<h4>Tipos de datos de entrenamiento</h4>
${tbl(['Según…','Tipos','Ejemplos'],[['Su forma','<b>Estructurados</b> (tablas de números y categorías) y <b>no estructurados</b> (imágenes, audio, vídeo y texto)','Lecturas de un sensor · fotos, grabaciones de voz, mensajes'],['Si llevan la respuesta','<b>Etiquetados</b> y <b>sin etiquetar</b>','Fotos con «gato» o «perro» · millones de fotos sin nombre'],['Para qué se usan','Datos de <b>entrenamiento</b>, de <b>validación</b> (para ajustar el modelo) y de <b>prueba</b> (para evaluarlo al final)','Por ejemplo, 70 %, 15 % y 15 % de los datos']])}
<p>El aprendizaje profundo destaca precisamente con los datos <b>no estructurados</b>: visión artificial, reconocimiento de voz, traducción y modelos de lenguaje.</p>
${tip('En la simulación 1, el perceptrón (una sola neurona) solo traza fronteras rectas: con los datos de «frontera circular» no puede. Una red con varias capas sí podría: esa es la ventaja de la profundidad.')}`,go:{tab:'ia',l:'Simulación 1 · Perceptrón',quiz:'ia'}},
/* ---------- 4 ---------- */
{id:'pln',g:1,t:'Procesamiento del lenguaje natural y chatbots',html:()=>`
<p>El <b>procesamiento del lenguaje natural</b> (PLN) es la parte de la IA que permite a los ordenadores <b>entender, interpretar y generar el lenguaje humano</b>, escrito o hablado. Lo usan los traductores automáticos, los correctores, los asistentes de voz, los buscadores, los resúmenes automáticos o el análisis de opiniones en redes sociales.</p>
<h4>Ejemplo: un chatbot</h4>
<p>Un <b>chatbot</b> es un programa que conversa con personas por texto o por voz. El de la simulación 1 sigue los pasos clásicos:</p>
<ol><li><b>Tokenización:</b> separa la frase en palabras.</li><li><b>Limpieza:</b> pasa a minúsculas, quita tildes y elimina las <b>palabras vacías</b> («el», «de», «que»…).</li><li><b>Normalización:</b> reduce cada palabra a su raíz («matriculo», «matricular» → «matricul»).</li><li><b>Detección de la intención:</b> compara las palabras con el vocabulario de cada intención (horario, matrícula, becas…) y elige la que más coincide.</li><li><b>Respuesta:</b> devuelve la respuesta asociada o pide que se reformule la pregunta.</li></ol>
<p>Los chatbots actuales (asistentes como los de las compañías telefónicas o los modelos de lenguaje generativos) usan aprendizaje profundo: han aprendido de enormes cantidades de texto, tienen en cuenta el contexto y los sinónimos y <b>generan</b> la respuesta palabra a palabra, en lugar de elegirla de una lista.</p>
${warn('Un chatbot generativo puede responder con seguridad algo falso. Para información importante (salud, trámites, exámenes) hay que contrastarla con la fuente oficial.')}`,go:{tab:'ia',l:'Simulación 1 · Chatbot',quiz:'ia'}},
/* ---------- 5 ---------- */
{id:'ciber',g:2,t:'Ciberseguridad: definición y amenazas habituales',html:()=>`
<p>La <b>ciberseguridad</b> es el conjunto de técnicas, herramientas y buenas prácticas que protegen los sistemas informáticos, las redes y los datos frente a ataques, accesos no autorizados, daños o robos. Persigue tres objetivos:</p>
${kf(FIG.cia(),'Tríada de la seguridad de la información.')}
<h4>Amenazas habituales</h4>
${tbl(['Amenaza','Qué es','Ejemplo'],[
['<b>Malware</b>','Software malicioso que se instala sin permiso para dañar, espiar o tomar el control. Tipos: virus (se adjunta a archivos), gusano (se propaga solo por la red), troyano (se disfraza de programa útil), spyware (espía), adware (anuncios)','Un «crack» de un videojuego que instala un troyano'],
['<b>Ransomware</b>','Malware que <b>cifra los archivos</b> de la víctima y pide un rescate (normalmente en criptomonedas) para devolver la clave','Ataques a hospitales y ayuntamientos que paralizan sus servicios'],
['<b>Phishing</b>','Suplantar a una entidad de confianza (banco, empresa de paquetería, red social) con correos o webs falsas para robar contraseñas o datos de pago. Por SMS se llama <i>smishing</i>; por teléfono, <i>vishing</i>','«Tu cuenta será bloqueada: verifica tus datos en este enlace»'],
['<b>Ingeniería social</b>','Manipular a las personas (prisa, miedo, confianza, autoridad) para que den información o hagan algo que no deben. El phishing es una de sus formas','Llamar haciéndose pasar por el servicio técnico para pedir una contraseña'],
['<b>Denegación de servicio (DoS)</b>','Saturar un servidor con peticiones para que deje de atender a los usuarios legítimos. Si el ataque llega desde miles de equipos infectados (una <i>botnet</i>) es <b>distribuido (DDoS)</b>','Tirar la web de venta de entradas de un concierto']])}
${ev('Si te piden definir una amenaza, di <b>qué hace</b>, <b>qué busca el atacante</b> y <b>cómo protegerse</b>. Por ejemplo: ransomware → cifra los datos para pedir un rescate → copias de seguridad desconectadas, antivirus y actualizaciones.')}`,go:{tab:'ciber',l:'Simulación 2 · Amenazas',quiz:'ciber'}},
/* ---------- 6 ---------- */
{id:'proteccion',g:2,t:'Herramientas de protección y buenas prácticas',html:()=>`
${tbl(['Herramienta','Qué hace','Frente a qué protege'],[
['<b>Antivirus</b> (antimalware)','Analiza archivos y procesos y los compara con firmas de malware conocido y con comportamientos sospechosos; bloquea, pone en cuarentena o elimina','Malware y ransomware conocidos'],
['<b>Cortafuegos</b> (firewall)','Filtra el tráfico que entra y sale de un equipo o de una red según unas reglas (direcciones, puertos, servicios). Puede ser un programa o un aparato','Accesos no autorizados desde Internet; limita la propagación de gusanos; ayuda frente a DoS'],
['<b>Servidor proxy</b>','Intermediario entre los equipos de una red e Internet: hace las peticiones en su nombre. Oculta las direcciones internas, puede filtrar contenidos y guardar en caché las páginas','Webs peligrosas o no permitidas; exposición directa de los equipos'],
['<b>Cifrado de extremo a extremo</b>','El mensaje se cifra en el dispositivo del emisor y solo se descifra en el del receptor: los servidores intermedios no pueden leerlo','Espionaje de las comunicaciones, incluso si asaltan el servidor'],
['<b>Escáner de vulnerabilidades</b>','Revisa equipos y redes buscando fallos conocidos: programas sin actualizar, puertos abiertos, configuraciones débiles, contraseñas por defecto','Ataques que aprovechan fallos antes de que se corrijan']])}
<h4>Buenas prácticas</h4>
<ul><li><b>Actualizar</b> el sistema y los programas: la mayoría de los ataques aprovechan fallos ya corregidos.</li><li><b>Contraseñas</b> largas y distintas en cada servicio, con un gestor de contraseñas, y <b>verificación en dos pasos</b>.</li><li><b>Copias de seguridad</b> periódicas (regla 3-2-1: tres copias, en dos soportes distintos y una fuera de casa o desconectada).</li><li>Desconfiar de mensajes urgentes, revisar la dirección real de los enlaces y no instalar programas de origen dudoso.</li><li>Navegar por webs con <b>HTTPS</b> (el candado indica conexión cifrada, no que la web sea de fiar).</li></ul>
${tip('En la simulación 2 puedes montar un cortafuegos: con «bloquear por defecto» y solo los puertos web abiertos, el escritorio remoto y la base de datos quedan fuera del alcance de Internet.')}`,go:{tab:'ciber',l:'Simulación 2 · Cortafuegos',quiz:'ciber'}},
/* ---------- 7 ---------- */
{id:'cripto',g:2,ext:true,t:'Contraseñas, cifrado y huellas digitales',html:()=>`
<h4>Fuerza de una contraseña</h4>
<p>Si una contraseña tiene L caracteres elegidos entre N posibles, un ataque de <b>fuerza bruta</b> tiene que probar hasta N<sup>L</sup> combinaciones. La <b>entropía</b> mide esa dificultad en bits:</p>
${eq('combinaciones = N<sup>L</sup> · entropía = L·log₂ N bits · tiempo máximo = N<sup>L</sup> / intentos por segundo')}
<p>Ejemplo: «verano2024» tiene L = ${pw.L} y N = ${pw.N} (minúsculas y cifras) ⇒ ${nf(pw.bits,1)} bits; con 10 000 millones de intentos por segundo se prueban todas en ${EM.human(EM.bruteTime(pw.comb,1e10))}. Y en la práctica cae antes, porque una palabra con un año está en todos los diccionarios de ataque. «Tortuga-Lápiz-Nube-73» (L = ${pw2.L}, N = ${pw2.N}) tiene ${nf(pw2.bits,0)} bits: es larga, fácil de recordar y prácticamente imposible de adivinar.</p>
<h4>Cifrado simétrico y asimétrico</h4>
${tbl(['','Simétrico','Asimétrico (de clave pública)'],[['Claves','Una sola clave, compartida','Un par: pública (para cifrar) y privada (para descifrar)'],['Ventaja','Muy rápido','No hace falta compartir un secreto'],['Problema','¿Cómo se envía la clave sin que la intercepten?','Más lento'],['Ejemplos','César (histórico), AES','RSA, curvas elípticas']])}
<p>En la práctica se combinan: con cifrado asimétrico se acuerda una clave simétrica, y con ella se cifra la conversación. Así funcionan HTTPS y la mensajería con cifrado de extremo a extremo. En RSA, la clave pública es (n, e) con n = p·q, y la privada, d. Con p = 5, q = 11 y e = 3: n = ${R.n}, φ = ${R.phi} y d = ${R.d}.</p>
<h4>Huellas digitales (hash)</h4>
<p>Una <b>función hash</b> (como SHA-256) convierte cualquier dato en una huella de tamaño fijo. Es de un solo sentido (no se puede volver atrás) y un cambio mínimo en el dato cambia por completo la huella. Se usa para guardar contraseñas, comprobar que un archivo no se ha alterado (integridad) y en las firmas digitales y las cadenas de bloques.</p>`,go:{tab:'ciber',l:'Simulación 2 · Contraseñas y cifrado',quiz:'ciber'}},
/* ---------- 8 ---------- */
{id:'bigdata',g:3,t:'Big data: concepto y las cinco V',html:()=>`
<p><b>Big data</b> (datos masivos) es el conjunto de datos tan grandes, que llegan tan deprisa o que son tan variados que no se pueden guardar ni analizar con las herramientas tradicionales, y también las técnicas para hacerlo: almacenamiento y cálculo repartidos entre muchos ordenadores, bases de datos distribuidas y análisis con estadística e IA. El objetivo es extraer información útil para tomar decisiones.</p>
${kf(FIG.cincoV(),'Las cinco V del big data.')}
${tbl(['V','Significado','Ejemplo con los contadores de la luz'],[['<b>Volumen</b>','Cantidad enorme de datos (terabytes, petabytes)','Millones de contadores que envían una lectura cada hora'],['<b>Velocidad</b>','Los datos se generan y hay que procesarlos de forma continua, a veces en tiempo real','Detectar una avería en la red en cuanto se produce'],['<b>Variedad</b>','Datos de muchos tipos y formatos: estructurados (tablas), semiestructurados y no estructurados (texto, imágenes, vídeo)','Lecturas numéricas, partes de averías escritos, fotos de las instalaciones'],['<b>Veracidad</b>','Fiabilidad y calidad de los datos: puede haber errores, huecos o datos falsos','Un contador averiado que marca 0 o un pico imposible'],['<b>Valor</b>','Utilidad: los datos solo valen si permiten tomar mejores decisiones','Ajustar la producción eléctrica a la hora punta; ofertas de tarifas']])}
<h4>Del dato a la decisión</h4>
<p>Captura (sensores, apps, webs) → almacenamiento (distribuido) → limpieza (quitar errores: veracidad) → análisis (estadística, IA) → visualización → decisión. Ojo con dos trampas: una <b>correlación</b> no demuestra causalidad, y los datos personales están protegidos por el <b>Reglamento General de Protección de Datos</b> (RGPD): hay que informar, pedir consentimiento cuando corresponda y usar solo los datos necesarios.</p>
${ev('Las cinco V se suelen preguntar como lista: escribe cada V con una frase y un ejemplo. Son volumen, velocidad, variedad, valor y veracidad (en ese modelo de cinco).')}`,go:{tab:'bigdata',l:'Simulación 3 · Big data',quiz:'bigdata'}},
/* ---------- 9 ---------- */
{id:'iot',g:3,t:'Internet de las cosas',html:()=>`
<p>El <b>Internet de las cosas</b> (IoT, <i>Internet of Things</i>) es la red de objetos físicos con <b>sensores, actuadores y conexión</b> que recogen datos del entorno, los envían por Internet y pueden recibir órdenes, sin que intervenga una persona: contadores inteligentes, relojes deportivos, termostatos, semáforos, sensores de humedad en un cultivo o máquinas de una fábrica (industria 4.0).</p>
${tbl(['Elemento','Función'],[['Sensores','Miden (temperatura, consumo, posición, luz…)'],['Actuadores','Actúan (abren una válvula, encienden una luz)'],['Conectividad','Wifi, Bluetooth, redes móviles 4G/5G o redes de bajo consumo y largo alcance'],['Plataforma en la nube','Almacena y analiza los datos y envía órdenes'],['Aplicación','Lo que ve y usa la persona (gráficas, alertas, control)']])}
<p>El IoT es una de las grandes fuentes de big data: miles de millones de objetos midiendo sin parar. También es un riesgo de seguridad: muchos dispositivos baratos llevan contraseñas por defecto y no se actualizan, y se han usado para formar <i>botnets</i> que lanzan ataques DDoS.</p>
${tip('En la simulación 3, quince contadores que leen cada hora generan más de diez mil registros al mes. Sube el número de contadores al de toda una provincia y mira el volumen.')}`,go:{tab:'bigdata',l:'Simulación 3 · Contadores',quiz:'bigdata'}},
/* ---------- 10 ---------- */
{id:'bbdd',g:4,t:'Bases de datos: centralizadas y distribuidas',html:()=>`
<p>Una <b>base de datos</b> es un conjunto de datos relacionados, organizados y guardados de forma que se puedan consultar y modificar de manera eficiente y segura. La gestiona un programa llamado <b>sistema gestor de bases de datos</b> (SGBD), que controla el acceso, la integridad y las copias. En las bases de datos relacionales los datos se guardan en <b>tablas</b>: cada fila es un <b>registro</b> y cada columna un <b>campo</b>; la <b>clave primaria</b> identifica cada registro. Se consultan con el lenguaje <b>SQL</b>.</p>
${kf(FIG.centDist(),'Base de datos centralizada y distribuida.')}
${tbl(['','Centralizada','Distribuida'],[['Definición','Todos los datos están en un único equipo (servidor) y los usuarios acceden a él por la red','Los datos se reparten entre varios equipos (nodos o sedes) conectados en red, que funcionan como una sola base de datos'],['Ventajas','Sencilla de diseñar y administrar; datos siempre coherentes; más fácil de proteger','Más disponibilidad (si cae un nodo, el resto sigue); consultas locales más rápidas; crece añadiendo nodos (escalabilidad); se adapta a organizaciones repartidas'],['Inconvenientes','Punto único de fallo; cuello de botella con muchos usuarios; lenta para usuarios lejanos','Más compleja: hay que coordinar los nodos, mantener las copias iguales y proteger más puntos; consultas globales más lentas']])}
${ev('Para diferenciarlas, empieza por la definición de cada una (un equipo frente a varios equipos en red que se ven como uno solo) y añade una ventaja y un inconveniente de cada una.')}`,go:{tab:'bdd',l:'Simulación 4 · Centralizada o distribuida',quiz:'bdd'}},
/* ---------- 11 ---------- */
{id:'distribuidas',g:4,t:'Bases de datos distribuidas: almacenamiento y transparencia',html:()=>`
<h4>Almacenamiento: cómo se reparten los datos</h4>
${tbl(['Técnica','Qué se hace','Ejemplo con la tabla del alumnado'],[['<b>Fragmentación horizontal</b>','La tabla se parte por <b>filas</b>: cada nodo guarda los registros que más usa','Cada provincia guarda las filas de su alumnado'],['<b>Fragmentación vertical</b>','La tabla se parte por <b>columnas</b> (repitiendo la clave para poder unirlas)','Datos personales en un nodo y académicos en otro'],['<b>Fragmentación mixta</b>','Combinación de las dos','Columnas académicas de cada provincia en su sede'],['<b>Replicación</b>','Se guardan <b>copias</b> de los datos (de toda la tabla o de algunos fragmentos) en varios nodos','Una copia completa en cada provincia, o copia de seguridad de cada fragmento en Toledo']])}
<p>La fragmentación acerca los datos a quien los usa; la replicación mejora la disponibilidad y la velocidad de lectura, a cambio de que cada escritura se repita en todas las copias. El <b>diccionario de datos</b> (catálogo) del SGBD distribuido guarda dónde está cada fragmento y cada copia.</p>
<h4>Niveles de transparencia</h4>
<p>La <b>transparencia</b> significa que el usuario trabaja como si la base de datos fuera centralizada: el sistema oculta cómo y dónde están los datos. De más a menos transparencia:</p>
${tbl(['Nivel','El usuario…'],[['<b>De fragmentación</b> (el más alto)','consulta la tabla completa sin saber que está partida'],['<b>De localización</b> (ubicación)','sabe que hay fragmentos, pero no en qué nodo está cada uno'],['<b>De correspondencia local</b>','sabe en qué nodo está cada fragmento, pero no necesita conocer cómo lo guarda el SGBD de ese nodo']])}
<p>Además, la <b>transparencia de replicación</b> oculta cuántas copias hay y cuál se usa, y la de <b>fallos</b> permite que todo siga funcionando aunque caiga un nodo.</p>
${tip('En la simulación 4, la consulta SQL es la misma con los cuatro diseños: eso es la transparencia. Lo que cambia es qué sedes trabajan, cuántos mensajes viajan por la red y qué pasa cuando cae una sede.')}`,go:{tab:'bdd',l:'Simulación 4 · Fragmentación',quiz:'bdd'}},
/* ---------- 12 ---------- */
{id:'replicas',g:4,ext:true,t:'Réplicas, consistencia y cadena de bloques',html:()=>`
<p>Con varias copias de un dato aparece un problema: si se modifica una, las demás quedan desactualizadas hasta que se sincronizan. Una solución es el <b>quórum</b>: con N réplicas, una escritura se confirma en W de ellas y una lectura consulta R y se queda con la versión más reciente.</p>
${eq('W + R &gt; N ⇒ cada lectura toca al menos una réplica con la última escritura (consistencia)')}
<p>Ejemplo: N = 3, W = 2 y R = 2 (2 + 2 &gt; 3): se tolera una réplica caída al escribir y otra al leer, y nunca se lee un dato viejo.</p>
${kf(FIG.cap(),'Teorema CAP.')}
<p>El <b>teorema CAP</b> dice que, si la red se parte en trozos que no se comunican (partición), una base de datos distribuida tiene que elegir entre <b>consistencia</b> (rechazar operaciones para no dar datos distintos) y <b>disponibilidad</b> (responder siempre, aunque sea con datos que quizá no son los últimos).</p>
<h4>Cadena de bloques</h4>
${kf(FIG.cadena(),'Cada bloque guarda la huella del anterior.')}
<p>Una <b>cadena de bloques</b> (<i>blockchain</i>) es un registro distribuido en el que cada bloque contiene datos y la huella (hash) del bloque anterior. Cambiar un bloque cambia su huella y rompe todos los siguientes; además, añadir bloques cuesta trabajo de cálculo (minería) o requiere el acuerdo de los nodos, y miles de nodos guardan copias. Por eso es muy difícil de falsificar sin necesidad de una autoridad central. Se usa en criptomonedas, trazabilidad de productos o certificados.</p>`,go:{tab:'bdd',l:'Simulación 4 · Réplicas y cadena de bloques',quiz:'bdd'}},
/* ---------- 13 ---------- */
{id:'metodo',g:5,t:'Las cuestiones del bloque E en la PAU',html:()=>`
<p>Las preguntas de este bloque son de <b>teoría</b> y suelen valer poco (dentro de un ejercicio de 2,5 puntos). Se responden bien con un esquema fijo:</p>
<ol><li><b>Definición</b> precisa, en una o dos frases.</li><li><b>Clasificación o características</b> que pida el enunciado (los tipos, las cinco V, las herramientas…).</li><li><b>Un ejemplo</b> concreto de cada cosa.</li><li>Si piden comparar: una tabla o frases paralelas con <b>ventajas e inconvenientes</b>.</li></ol>
${tbl(['Si preguntan…','No olvides'],[['Tipos de aprendizaje','Los cuatro, con qué datos usa cada uno y un ejemplo'],['Aprendizaje profundo','Redes neuronales con muchas capas; datos no estructurados y en gran cantidad'],['PLN','Definición y el chatbot como ejemplo, con sus pasos'],['Amenazas','Qué hace cada una y cómo protegerse'],['Herramientas','Qué hace y frente a qué protege'],['Big data','Definición y las cinco V con un ejemplo'],['IoT','Objetos con sensores y conexión; relación con big data'],['BBDD distribuidas','Definición, fragmentación y replicación, niveles de transparencia']])}
${warn('No confundas: phishing (engaño para robar datos) con malware (programa); cortafuegos (filtra tráfico) con antivirus (detecta programas maliciosos); fragmentar (repartir sin copiar) con replicar (copiar).')}`,go:{tab:'retos',l:'Ir a Retos y test',quiz:'evau'}},
/* ---------- 14 ---------- */
{id:'resueltos',g:5,t:'Cuestiones resueltas',html:()=>`
${det('Cuestión 1 · Tipos de aprendizaje automático (0,75 p)',`<p>Define aprendizaje automático y explica la diferencia entre aprendizaje supervisado y no supervisado con un ejemplo de cada uno.</p>${eq('Aprendizaje automático: parte de la IA en la que un sistema aprende patrones a partir de datos, sin programar las reglas, para predecir o decidir con datos nuevos.<br><b>Supervisado:</b> los datos de entrenamiento llevan la respuesta (etiqueta); aprende a predecirla. Ej.: filtro de spam entrenado con correos marcados.<br><b>No supervisado:</b> los datos no llevan etiqueta; busca grupos o estructuras. Ej.: agrupar clientes por sus compras.')}`)}
${det('Cuestión 2 · Ransomware y phishing (0,75 p)',`<p>Explica qué es el ransomware y qué es el phishing, y propón una medida de protección para cada uno.</p>${eq('<b>Ransomware:</b> malware que cifra los archivos de la víctima y exige un rescate por la clave. Protección: copias de seguridad desconectadas y actualizadas (y antivirus y actualizaciones).<br><b>Phishing:</b> suplantación de una entidad de confianza mediante correos, SMS o webs falsas para robar credenciales o datos de pago. Protección: no pulsar enlaces de mensajes urgentes, comprobar la dirección de la web y activar la verificación en dos pasos.')}`)}
${det('Cuestión 3 · Las cinco V (0,75 p)',`<p>¿Qué es el big data? Explica las cinco V.</p>${eq('Conjunto de datos tan voluminosos, rápidos o variados que no se pueden tratar con herramientas tradicionales, y técnicas para analizarlos.<br>Volumen (cantidad enorme) · Velocidad (llegan y se procesan de forma continua) · Variedad (formatos distintos: tablas, texto, imágenes) · Veracidad (fiabilidad, errores) · Valor (utilidad para decidir).')}`)}
${det('Cuestión 4 · Bases de datos distribuidas (1 p)',`<p>Diferencia una base de datos centralizada de una distribuida. ¿Qué es la fragmentación horizontal? ¿Qué significa la transparencia de localización?</p>${eq('Centralizada: todos los datos en un único servidor. Distribuida: los datos repartidos en varios nodos conectados en red que se comportan como una sola base de datos.<br>Fragmentación horizontal: repartir las filas de una tabla entre nodos (p. ej., cada sede guarda sus clientes).<br>Transparencia de localización: el usuario consulta sin saber en qué nodo está cada fragmento.')}`)}`,go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
/* ---------- 15 ---------- */
{id:'banco',g:5,t:'Banco de problemas tipo PAU (3 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'evau'}},
/* ---------- 16 ---------- */
{id:'formulario',g:5,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['IA','Aprendizaje automático ⊂ IA · aprendizaje profundo ⊂ aprendizaje automático'],
['Tipos de aprendizaje','Supervisado (con etiqueta) · no supervisado (sin etiqueta) · semisupervisado (pocos con etiqueta) · por refuerzo (recompensas)'],
['Evaluar un modelo','exactitud = aciertos / total (datos de prueba) · sobreajuste: bien en entrenamiento, mal en prueba'],
['PLN','Tokenizar → limpiar → raíces → intención → respuesta (chatbot)'],
['Amenazas','Malware · ransomware · phishing · ingeniería social · DoS/DDoS'],
['Protección','Antivirus · cortafuegos · proxy · cifrado de extremo a extremo · escáner de vulnerabilidades · copias · 2FA'],
['Contraseñas','N<sup>L</sup> combinaciones · L·log₂ N bits · tiempo = N<sup>L</sup> / velocidad'],
['Cifrado','Simétrico: una clave · asimétrico: pública y privada · RSA: n = p·q, φ = (p−1)(q−1), e·d ≡ 1 (mod φ), c = m<sup>e</sup> mod n'],
['Big data','Volumen · velocidad · variedad · veracidad · valor · volumen = sensores × lecturas × tamaño'],
['Unidades','1 B = 8 bits · kB, MB, GB, TB: ×1000 · KiB, MiB, GiB: ×1024 · t = bits / (bits/s)'],
['BBDD distribuidas','Fragmentación horizontal (filas), vertical (columnas), mixta · replicación (copias) · transparencia de fragmentación, localización y correspondencia local'],
['Quórum','W + R &gt; N ⇒ consistencia · tolera N − W caídas al escribir y N − R al leer']])}`}
];
return {GRP,SABERES,SEC};
};
