/* ===== Recorrido teórico RA4 · Inteligencia artificial en el sector ===== */
LAB.theory=function(h){
const {eq,tip,warn,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const cr=(l,t)=>`<p class="muted"><b>Criterio 4.${l}</b> · ${t}</p>`;
const GRP=['Punto de partida','Qué es y cómo aprende','Para qué sirve','Con qué se hace y hacia dónde va','Práctica y consulta'];
const SABERES=[
 ['4.a · La IA en la automatización','automatizar','inspeccion','inspeccion','p'],
 ['4.a · La IA en la optimización','optimizar','optimizar','optimizar','p'],
 ['4.a · Cómo aprende una máquina','aprende','aprender','aprender','p'],
 ['4.b · IA, big data y análisis','bigdata','rentable','rentable','t'],
 ['4.b · Rentabilidad','rentabilidad','rentable','rentable','p'],
 ['4.c · Importancia presente y futura','futuro','lenguaje','lenguaje','t'],
 ['4.c · IA generativa','generativa','lenguaje','lenguaje','p'],
 ['4.d · Sectores con más implantación','sectores','aprender','aprender','t'],
 ['4.e · Lenguajes de programación','lenguajes','lenguaje','lenguaje','p'],
 ['4.f · La IA en la mecatrónica industrial','mecatronica','inspeccion','inspeccion','t']];
const SEC=[
{id:'inicio',g:0,t:'Ficha del RA4 y ruta de estudio',html:()=>`
<p>Este laboratorio trabaja el <b>resultado de aprendizaje 4</b> del módulo profesional <b>1665 · Digitalización aplicada a los sectores productivos</b> (Real Decreto 659/2023, anexo VII): identificar aplicaciones de la inteligencia artificial en el sector del título y describir las mejoras que aporta.</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li><b>Las empresas, los datos y los textos son ficticios.</b> Precios y rendimientos son orientativos.</li>
<li>Las cifras de implantación y la normativa se consultaron en <b>diciembre de 2026</b>. Cambian deprisa: comprueba las actuales.</li>
<li>El big data, las etapas de la ciencia de datos y la protección de datos están en el <b>RA5</b>.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Cómo aprende una máquina (simulación 1).</li><li>Automatizar la inspección (simulación 2).</li><li>Optimizar un proceso (simulación 3).</li><li>Datos y rentabilidad (simulación 4).</li><li>Lenguajes de programación y modelos de lenguaje (simulación 5).</li><li>Cuestiones resueltas, banco de problemas y test.</li></ol>
<h4>Mapa del RA4</h4><!--MAPA-->`,go:{tab:'aprender',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'concepto',g:1,t:'Qué es (y qué no es) la inteligencia artificial',html:()=>`${cr('a','identificar la importancia de la IA')}
<p>La <b>inteligencia artificial</b> reúne técnicas que permiten a una máquina hacer tareas que asociamos a la inteligencia: reconocer, predecir, elegir, entender un texto. La que existe hoy es <b>específica</b>: cada sistema hace bien aquello para lo que se preparó y no comprende lo que hace.</p>
${tbl(['','Programa clásico','IA que aprende'],[
['Quién pone la regla','Una persona la escribe','La extrae de los ejemplos'],
['Ejemplo','Si T &gt; 80 °C, avisar','Aprende qué vibración precede a una avería'],
['Ventaja','Se entiende y se puede comprobar','Resuelve lo que nadie sabe escribir como regla'],
['Inconveniente','No sirve para una foto o una voz','Puede fallar sin explicar por qué']])}
${tip('Si puedes escribir la regla en una línea, no necesitas IA. Un «si la temperatura supera 80 °C, para» es más barato, más claro y más seguro.')}
<h4>Tres formas de aprender</h4>
<ul><li><b>Supervisada</b>: con ejemplos que llevan la respuesta (pieza buena o mala).</li><li><b>No supervisada</b>: sin respuestas; busca grupos o casos raros.</li><li><b>Por refuerzo</b>: prueba acciones y recibe premios o castigos, como un robot que aprende a agarrar.</li></ul>`,go:{tab:'aprender',l:'Ver usos por sector en la Simulación 1',quiz:'aprender'}},
{id:'aprende',g:1,t:'Cómo aprende una neurona artificial',html:()=>`${cr('a','base de la automatización con IA')}
${kf(FIG.neurona(),'Cada medida se multiplica por un peso. Aprender es cambiar esos pesos.')}
${eq('suma = peso₁ · brillo + peso₂ · rugosidad + peso₃ &nbsp;·&nbsp; si suma ≥ 0 → defectuosa')}
<p>Al principio los pesos no valen para nada. Se le muestra un ejemplo, responde y, <b>si falla</b>, se corrigen:</p>
${eq('peso nuevo = peso + (correcto − respuesta) · medida')}
${kf(FIG.mapaEj(),'La frontera aprendida separa las buenas de las defectuosas.')}
<h4>Muchas neuronas: las redes</h4>
<p>Una neurona solo traza una <b>recta</b>. Con muchas, en capas, se forman fronteras tan complicadas como haga falta: es el <b>aprendizaje profundo</b>. Las primeras capas de una red que mira fotos detectan bordes; las siguientes, formas; las últimas, «grieta» o «no grieta».</p>
${warn('Acertar el 100 % con las piezas de entrenar no demuestra nada: ya se sabía las respuestas. Lo que cuenta es el acierto con piezas <b>nuevas</b>.')}`,go:{tab:'aprender',l:'Entrenar la neurona en la Simulación 1',quiz:'aprender'}},
{id:'ciclo',g:1,t:'De los ejemplos a la máquina: el ciclo de un modelo',html:()=>`${cr('a','implantar la IA en un proceso')}
${kf(FIG.ciclo(),'Un modelo no se termina: se vigila y se vuelve a entrenar.')}
${tbl(['Fase','Qué puede salir mal'],[
['Datos','Pocos defectos en las fotos, etiquetas mal puestas, siempre la misma luz'],
['Entrenar','<b>Sobreajuste</b>: memoriza en vez de aprender'],
['Probar','Usar las mismas piezas que para entrenar'],
['Usar','Aplicarlo a una pieza que nunca vio'],
['Vigilar','<b>Deriva</b>: cambia el proveedor, la lente se ensucia y el acierto baja sin avisar']])}
${eq('exactitud = (VP + VN)/total &nbsp;·&nbsp; precisión = VP/(VP + FP) &nbsp;·&nbsp; sensibilidad = VP/(VP + FN)')}
${warn('Si solo el 1 % de las piezas son malas, un programa que diga siempre «buena» tiene un 99 % de exactitud… y no sirve para nada. Mira siempre la sensibilidad.')}`,go:{tab:'aprender',l:'Probar con piezas nuevas en la Simulación 1',quiz:'aprender'}},
{id:'automatizar',g:2,t:'La IA en la automatización de procesos',html:()=>`${cr('a','importancia de la IA en la automatización de procesos')}
<p>La automatización clásica repite movimientos iguales. La IA permite automatizar tareas con <b>variaciones</b>: piezas desordenadas, defectos que nunca son idénticos, pedidos escritos de mil maneras.</p>
${kf(FIG.campEj(),'La cámara puntúa y el umbral decide. Mover el umbral cambia un error por otro.')}
${eq('coste de los errores = falsas alarmas · coste₁ + defectos que se escapan · coste₂')}
<ul><li><b>Falso positivo</b>: se rechaza una pieza buena. Cuesta material o una segunda revisión.</li><li><b>Falso negativo</b>: se escapa un defecto. Cuesta una reclamación o algo peor.</li></ul>
<p>Cuanto más caro es el segundo, más bajo conviene el umbral. Mejorar la <b>iluminación</b> separa las dos campanas y reduce los dos errores a la vez: a menudo es más barato que un modelo mejor.</p>
${tip('Muchas empresas empiezan con la IA como <b>segunda opinión</b>: aparta las piezas dudosas y una persona decide. Así se reúnen, de paso, los ejemplos más útiles.')}`,go:{tab:'inspeccion',l:'Ajustar el umbral en la Simulación 2',quiz:'inspeccion'}},
{id:'optimizar',g:2,t:'La IA en la optimización',html:()=>`${cr('a','importancia de la IA en la optimización de procesos')}
<p><b>Optimizar</b> es encontrar los valores que dan el mejor resultado: menos coste, menos energía o más calidad, sin salirse de los límites.</p>
${kf(FIG.corteEj(),'Despacio se paga máquina; deprisa se pagan filos. El mínimo está en medio.')}
${eq('v · T<sup>n</sup> = C (Taylor) &nbsp;·&nbsp; coste = máquina · tiempo + (tiempo de corte/T) · coste de cambiar el filo')}
<p>Un buscador automático no necesita la fórmula: prueba, mide, descarta la zona peor y repite. Con diez variables a la vez, una persona no puede; ahí la IA ahorra de verdad.</p>
${tbl(['Qué se optimiza','Con qué variables'],[
['Mecanizado','Velocidad, avance, profundidad'],['Inyección de plástico','Temperatura, presión, tiempo de enfriado'],['Climatización y aire comprimido','Horarios, consignas, número de máquinas'],['Producción','Orden de los trabajos y cambios de utillaje']])}
${warn('Un optimizador hace exactamente lo que le pides. Si solo le pides velocidad, sacrificará la calidad. Hay que decirle también los <b>límites</b> que no puede cruzar.')}`,go:{tab:'optimizar',l:'Competir con el buscador en la Simulación 3',quiz:'optimizar'}},
{id:'bigdata',g:2,t:'IA, big data y análisis: de dónde sale el valor',html:()=>`${cr('b','relacionar la IA con la recogida masiva de datos y su tratamiento')}
<p>La cadena tiene tres eslabones y, si falta uno, no hay beneficio:</p>
${tbl(['Eslabón','Qué aporta','Si falta'],[
['Recogida masiva de datos','La experiencia de la que se aprende','El modelo no tiene ejemplos'],
['Tratamiento y análisis','Datos limpios, etiquetados y entendidos','Aprende errores'],
['IA aplicada a una decisión','Una acción mejor','Un informe que nadie usa']])}
${kf(FIG.apEj(),'Cada ejemplo nuevo aporta menos que el anterior. Las etiquetas mal puestas bajan toda la curva.')}
<ul><li><b>Cantidad</b>: pasar de 100 a 1000 ejemplos se nota mucho; de 10 000 a 11 000, apenas.</li><li><b>Calidad</b>: si las etiquetas están mal, más datos no lo arreglan.</li><li><b>Variedad</b>: mil fotos iguales valen como una.</li></ul>`,go:{tab:'rentable',l:'Recorrer la curva en la Simulación 4',quiz:'rentable'}},
{id:'rentabilidad',g:2,t:'Cuándo es rentable la IA',html:()=>`${cr('b','relacionar la IA y los datos con la rentabilidad de las empresas')}
${eq('resultado = mejora · valor · años − datos − proyecto − mantenimiento')}
${eq('recuperación (meses) = inversión/ahorro anual neto · 12')}
${tbl(['Por dónde gana dinero la empresa','Ejemplo'],[
['Menos desperdicio','Detectar el defecto al principio de la línea'],['Menos paradas','Cambiar el rodamiento antes de que falle'],['Menos energía','Apagar compresores que sobran'],['Más ventas','Responder a un presupuesto en minutos'],['Menos tiempo administrativo','Leer albaranes automáticamente']])}
<h4>Costes que se olvidan</h4>
<ul><li>Reunir y etiquetar los datos.</li><li>Cámaras, luces e integración con la máquina.</li><li>Formar a la plantilla.</li><li>Vigilar y volver a entrenar cada año.</li><li>Energía y servicios en la nube.</li></ul>
${tip('Antes de empezar, pregunta: si el modelo fuera perfecto, ¿cuánto ahorraría? Si esa cifra ya es pequeña, el proyecto no merece la pena.')}`,go:{tab:'rentable',l:'Hacer las cuentas en la Simulación 4',quiz:'rentable'}},
{id:'sectores',g:2,t:'Sectores con más implantación',html:()=>`${cr('d','identificar los sectores con implantación más relevante de IA')}
<p>Según el Instituto Nacional de Estadística, en el <b>primer trimestre de 2026</b> usaba alguna tecnología de IA este porcentaje de las empresas españolas de 10 o más personas empleadas:</p>
${tbl(['Sector','Empresas que usan IA'],[['Servicios','38,2 %'],['Industria','29,1 %'],['Construcción','22,6 %'],['<b>Total</b>','<b>33,6 %</b>']])}
<p class="muted">Fuente: INE, Encuesta sobre el uso de TIC y del comercio electrónico en las empresas, nota de prensa del 22 de octubre de 2026. Que una empresa use IA no indica cuánto la usa.</p>
${tbl(['Sector','Usos habituales'],[
['Información y comunicaciones','Programar, atender, recomendar contenidos'],
['Banca y seguros','Detectar fraudes, estimar riesgos'],
['Sanidad','Apoyo al diagnóstico por imagen'],
['Industria','Visión artificial, mantenimiento, energía, planificación'],
['Comercio y logística','Previsión de la demanda, rutas, almacenes'],
['Energía','Prever consumo y producción renovable'],
['Agricultura','Riego, plagas, clasificación de fruta']])}
${tip('¿Por qué van delante la información, la banca o el comercio? Porque sus datos ya nacían digitales. En una fábrica primero hay que instalar los sensores (RA1).')}`,go:{tab:'aprender',l:'Clasificar usos en la Simulación 1',quiz:'aprender'}},
{id:'mecatronica',g:2,t:'Cómo influye en la mecatrónica industrial',html:()=>`${cr('f','describir cómo influye la IA en el sector del título')}
${tbl(['Tarea','Sin IA','Con IA'],[
['Control de calidad','Una muestra cada hora','Todas las piezas, con aviso de las dudosas'],
['Mantenimiento','Por calendario o cuando se rompe','Según el estado real de la máquina'],
['Robótica','Piezas siempre en la misma posición','Coge piezas desordenadas de un cajón'],
['Puesta a punto','Prueba y error de una persona experta','Propuesta de parámetros para empezar cerca'],
['Diagnóstico','Buscar en manuales y partes','Asistente que encuentra casos parecidos'],
['Programación','Escribir todo a mano','Borrador de código que se revisa y se prueba']])}
<h4>Cómo cambia el trabajo</h4>
<ul><li><b>Aparecen</b> tareas: etiquetar, comprobar modelos, cuidar cámaras y sensores, decidir cuándo no hacer caso.</li><li><b>Se reducen</b> tareas repetitivas: mirar piezas durante horas, transcribir partes.</li><li><b>Siguen siendo imprescindibles</b> el oficio y el criterio: el modelo dice «vibra raro»; una persona encuentra el perno flojo.</li></ul>
${warn('Las funciones de <b>seguridad</b> (paradas de emergencia, resguardos, barreras) se hacen con equipos y métodos certificados. Un modelo que acierta el 99 % falla una de cada cien veces. Y el código que propone un asistente se prueba <b>sin</b> la máquina en marcha.')}`,go:{tab:'inspeccion',l:'Comparar la inspección en la Simulación 2',quiz:'inspeccion'}},
{id:'lenguajes',g:3,t:'Lenguajes de programación en la IA',html:()=>`${cr('e','identificar los lenguajes de programación en IA')}
${tbl(['Lenguaje','Para qué se usa','Por qué'],[
['Python','Preparar datos, entrenar y probar modelos','Sencillo y con muchas bibliotecas'],
['C++','Ejecutar el modelo en robots, cámaras y microcontroladores','Rápido y con control de la memoria'],
['SQL','Pedir y combinar datos','Lo entienden casi todas las bases de datos'],
['R','Estadística y gráficas','Nació para eso'],
['JavaScript','Páginas y paneles en el navegador','Es el lenguaje de la web'],
['Java','Grandes aplicaciones de empresa','Estable y muy extendido'],
['Julia','Cálculo científico','Rápido y con sintaxis matemática'],
['Texto estructurado (ST)','Que el autómata actúe con el resultado','Norma IEC 61131-3']])}
<h4>Las bibliotecas hacen el trabajo pesado</h4>
<p>En Python casi nadie programa una red desde cero: se usan bibliotecas como <b>NumPy</b> (cálculo), <b>pandas</b> (tablas), <b>scikit-learn</b> (modelos clásicos), <b>OpenCV</b> (imágenes), <b>PyTorch</b> y <b>TensorFlow</b> (redes neuronales).</p>
<p>La neurona de la simulación 1, en Python:</p>
<pre class="code">pesos = [0.0, 0.0, 0.0]
for pasada in range(10):
    for brillo, rugosidad, correcto in piezas:
        suma = pesos[0]*brillo + pesos[1]*rugosidad + pesos[2]
        respuesta = 1 if suma &gt;= 0 else 0
        error = correcto - respuesta
        pesos[0] += error * brillo
        pesos[1] += error * rugosidad
        pesos[2] += error</pre>
${tip('Un formato común, como <b>ONNX</b>, permite entrenar en Python y ejecutar el mismo modelo en otro lenguaje o en otro equipo.')}`,go:{tab:'lenguaje',l:'Elegir lenguaje en la Simulación 5',quiz:'lenguaje'}},
{id:'generativa',g:3,t:'IA generativa y modelos de lenguaje',html:()=>`${cr('c','valorar la importancia presente de la IA')}
<p>La <b>IA generativa</b> crea textos, imágenes, sonidos o programas nuevos. Los <b>modelos de lenguaje</b> lo hacen eligiendo, una y otra vez, una palabra siguiente probable.</p>
${kf(FIG.palEj(),'Detrás de «el», en los partes de la simulación 5.')}
${eq('probabilidad ∝ (veces que aparece)<sup>1/temperatura</sup>')}
<p>Con temperatura baja repite lo más frecuente; con temperatura alta se arriesga más. Un modelo real tiene en cuenta mucho texto anterior y por eso parece razonar, pero su objetivo sigue siendo que el texto sea <b>probable</b>, no que sea <b>cierto</b>. De ahí las <b>alucinaciones</b>: respuestas falsas escritas con total seguridad.</p>
<h4>Usarla bien en el trabajo</h4>
<ol><li>Da contexto: máquina, modelo, síntomas, formato de la respuesta.</li><li>Pide que indique sus fuentes y <b>ábrelas</b>.</li><li>Comprueba pares de apriete, tensiones y referencias en el manual del fabricante.</li><li>No pegues datos personales ni secretos de la empresa sin autorización.</li><li>Tú firmas el trabajo: la responsabilidad es tuya.</li></ol>`,go:{tab:'lenguaje',l:'Ver cómo inventa en la Simulación 5',quiz:'lenguaje'}},
{id:'futuro',g:3,t:'Presente y futuro de la IA',html:()=>`${cr('c','valorar la importancia presente y futura de la IA')}
<p>La adopción crece deprisa: entre las empresas españolas de 10 o más personas empleadas pasó del <b>21,1 %</b> en el primer trimestre de 2025 al <b>33,6 %</b> un año después, según el INE.</p>
${tbl(['Ya se usa','En desarrollo','Preguntas abiertas'],[
['Visión para calidad','Robots que aprenden viendo una tarea','¿Quién responde de un error?'],
['Previsión y mantenimiento','Agentes que encadenan varios pasos','¿Qué empleos cambian y a qué ritmo?'],
['Asistentes de texto y código','Modelos pequeños dentro de la propia máquina','¿Cuánta energía y agua consume?']])}
<p>Nadie sabe con certeza hasta dónde llegará. Una buena actitud profesional evita los dos extremos: ni «lo hará todo» ni «es una moda».</p>
${tip('Una pregunta útil ante cualquier anuncio: ¿en qué tarea concreta, con qué datos, comparado con qué y medido por quién?')}`,go:{tab:'lenguaje',l:'Volver a la Simulación 5',quiz:'lenguaje'}},
{id:'limites',g:3,t:'Límites, sesgos y normativa',html:()=>`${cr('c','valorar la IA con espíritu crítico')}
<ul><li><b>Sesgo</b>: si los ejemplos no representan a todos, el modelo falla más con los que faltan.</li><li><b>Poca explicación</b>: muchas redes no dicen por qué responden lo que responden.</li><li><b>Dependencia</b>: si nadie recuerda cómo se hacía sin el modelo, una avería para la empresa.</li><li><b>Consumo</b>: entrenar y usar modelos grandes gasta energía.</li></ul>
<h4>El Reglamento europeo de IA, por niveles de riesgo</h4>
${tbl(['Nivel','Qué implica','Ejemplo en una empresa'],[
['Inaceptable','Prohibido','Deducir las emociones de la plantilla en el trabajo, salvo por motivos médicos o de seguridad'],
['Alto','Requisitos estrictos y supervisión humana','Filtrar candidaturas a un empleo; ciertos componentes de seguridad de máquinas'],
['Transparencia','Informar a las personas','Un asistente de chat debe avisar de que es una máquina'],
['Mínimo','Sin obligaciones específicas','Optimizar el orden de los trabajos del taller']])}
${warn('Es el Reglamento (UE) 2024/1689, modificado en 2026 por el Reglamento (UE) 2026/1744, que cambió, entre otras cosas, el calendario de los sistemas de alto riesgo. Comprueba el texto vigente antes de aplicar nada. No es asesoramiento jurídico.')}`,go:{tab:'inspeccion',l:'Volver a la Simulación 2',quiz:'teoria'}},
{id:'resueltos',g:4,t:'Cuestiones resueltas',html:()=>`
${det('1 · Una neurona tiene pesos 4 y 3, y umbral −3,5. ¿Qué dice de una pieza con brillo 0,8 y rugosidad 0,7?',`<div class="eqb">4·0,8 + 3·0,7 − 3,5 = <b>1,8</b> ≥ 0 → <b>defectuosa</b></div>`)}
${det('2 · En 1000 piezas hay 38 aciertos con defecto, 12 falsas alarmas, 2 defectos que se escapan y 948 buenas aceptadas. Calcula las tres medidas.',`<div class="eqb">Exactitud = 986/1000 = <b>98,6 %</b> · precisión = 38/50 = <b>76 %</b> · sensibilidad = 38/40 = <b>95 %</b></div>`)}
${det('3 · Un programa dice siempre «buena» y el 4 % de las piezas son malas. ¿Qué exactitud tiene? ¿Sirve?',`<p>Acierta el <b>96 %</b>, pero su sensibilidad es <b>0 %</b>: no detecta ninguna mala. No sirve.</p>`)}
${det('4 · Con C = 240 m/min y n = 0,25, ¿cuánto dura el filo a 120 m/min? ¿Y a 160 m/min?',`<div class="eqb">T = (240/120)⁴ = <b>16 min</b> · T = (240/160)⁴ = <b>5,06 min</b></div><p>Un 33 % más de velocidad deja la vida en menos de un tercio.</p>`)}
${det('5 · Un sistema cuesta 24 000 €, ahorra 25 000 €/año y su mantenimiento cuesta 3000 €/año. ¿Cuándo se recupera?',`<div class="eqb">24 000/(25 000 − 3000)·12 = <b>13,09 meses</b></div>`)}
${det('6 · Detrás de una palabra aparecen otras tres 4, 4 y 3 veces. ¿Qué probabilidad tiene cada una con temperatura 1?',`<div class="eqb">4/11 = <b>36,36 %</b> · 4/11 = 36,36 % · 3/11 = <b>27,27 %</b></div>`)}
${det('7 · El acierto de una cámara baja del 96 % al 85 % en seis meses sin tocar nada. ¿Qué ha podido pasar?',`<p>Es una <b>deriva</b>: lente sucia, lámpara envejecida, otro proveedor de material o un defecto nuevo. Se revisa la instalación y se entrena de nuevo con ejemplos recientes.</p>`)}
${det('8 · Un asistente de texto te da el par de apriete de un tornillo. ¿Lo aplicas?',`<p><b>No sin comprobarlo</b> en el manual del fabricante. El modelo escribe lo probable, no lo comprobado, y un par equivocado puede causar un accidente.</p>`)}`},
{id:'banco',g:4,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:4,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Neurona','suma = Σ peso · medida + umbral; si ≥ 0, «sí»'],
['Aprender','peso + (correcto − respuesta) · medida'],
['Evaluar','exactitud, precisión y sensibilidad, con datos nuevos'],
['Errores','coste = falsas alarmas · coste₁ + defectos que se escapan · coste₂'],
['Optimizar','mejor resultado dentro de unos límites; Taylor: v · Tⁿ = C'],
['Datos','cantidad con rendimiento decreciente; la calidad manda'],
['Rentabilidad','mejora · valor · años − datos − proyecto − mantenimiento'],
['Sectores','servicios, industria y construcción, por ese orden (INE, 2026)'],
['Lenguajes','Python, C++, SQL, R, JavaScript y, en el autómata, ST'],
['Modelo de lenguaje','elige palabras probables: puede inventar'],
['Riesgo','inaceptable, alto, transparencia y mínimo'],
['Seguridad','nunca depende solo de un modelo que acierta casi siempre']])}`}
];
return {GRP,SABERES,SEC};
};
