/* ===== Recorrido teórico RA2 · Tecnologías habilitadoras digitales ===== */
LAB.theory=function(h){
const {eq,tip,warn,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const cr=(l,t)=>`<p class="muted"><b>Criterio 2.${l}</b> · ${t}</p>`;
const GRP=['Punto de partida','Las tecnologías','Productos, sostenibilidad y mercados','Empresa e informe','Práctica y consulta'];
const SABERES=[
 ['2.a · Qué son las tecnologías habilitadoras','concepto','mapa','mapa','t'],
 ['2.a · Mapa de las principales tecnologías','mapa','mapa','mapa','p'],
 ['2.a y 2.f · Conectar máquinas: IIoT, 5G y nube','conectar','iiot','iiot','p'],
 ['2.b · Fabricar: aditiva y robótica colaborativa','fabricar','aditiva','aditiva','p'],
 ['2.b · Desarrollo de productos y servicios','productos','aditiva','aditiva','p'],
 ['2.c · Economía sostenible y eficiente','sostenible','mercados','mercados','p'],
 ['2.d · Nuevos mercados','mercados','mercados','mercados','p'],
 ['2.e y 2.f · Planta, negocio y mejoras IT/OT','empresa','cobots','cobots','p'],
 ['2.g · El informe de tecnologías','informe','mapa','mapa','p']];
const SEC=[
{id:'inicio',g:0,t:'Ficha del RA2 y ruta de estudio',html:()=>`
<p>Este laboratorio trabaja el <b>resultado de aprendizaje 2</b> del módulo profesional <b>1665 · Digitalización aplicada a los sectores productivos</b> (Real Decreto 659/2023, anexo VII): caracterizar las tecnologías habilitadoras digitales que una empresa necesita para transformarse, con sus características y aplicaciones.</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Los ejemplos son de mecatrónica industrial. <b>Las empresas son ficticias</b> y los costes, alcances y consumos, orientativos.</li>
<li>El entorno IT/OT, la disponibilidad, la segmentación de redes y el software de planta y de gestión están en el laboratorio del <b>RA1</b>.</li>
<li>La nube (RA3), la inteligencia artificial (RA4) y la protección de los datos (RA5) se presentan aquí y se estudian a fondo en sus laboratorios.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Qué es una tecnología habilitadora y mapa de las principales (simulación 1).</li><li>Conectar máquinas y sensores (simulación 2).</li><li>Fabricar de otra manera: aditiva y cobots (simulaciones 3 y 4).</li><li>Productos, sostenibilidad y mercados nuevos (simulación 5).</li><li>Efectos en planta y en negocio, e informe (simulación 1B).</li><li>Cuestiones resueltas, banco de problemas y test.</li></ol>
<h4>Mapa del RA2</h4><!--MAPA-->`,go:{tab:'mapa',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'concepto',g:1,t:'Qué es una tecnología habilitadora digital',html:()=>`${cr('a','identificar las principales tecnologías habilitadoras digitales')}
<p>Una <b>tecnología habilitadora digital</b> (THD) es una tecnología que, aplicada a distintos sectores, <b>permite</b> crear productos, servicios y procesos que antes no eran posibles o no eran rentables. Lo que importa no es el aparato, sino la capacidad que añade.</p>
${tbl(['Rasgo','Qué significa','Ejemplo'],[
['Transversal','Sirve en muchos sectores','La fabricación aditiva se usa en moldes, prótesis y aviación'],
['Combinable','Gana valor junto a otras','Sensores + analítica + gemelo digital'],
['Intensiva en conocimiento','Exige formación','Un cobot se instala en días; diseñar bien su célula lleva más'],
['Evoluciona deprisa','Lo que hoy es caro puede no serlo en unos años','Los sensores inalámbricos']])}
${tip('Para reconocer una THD, completa la frase: «gracias a ella, ahora podemos…». Si solo puedes decir «ahora tenemos…», has descrito una compra, no una mejora.')}
${warn('No existe una lista única y cerrada. Cada organismo agrupa las tecnologías a su manera. En este laboratorio se trabajan diez que aparecen habitualmente en la industria.')}`,go:{tab:'mapa',l:'Relacionar necesidades y tecnologías en la Simulación 1',quiz:'mapa'}},
{id:'mapa',g:1,t:'Mapa de las principales tecnologías',html:()=>`${cr('a','identificar las principales tecnologías y sus características')}
<p>Una forma práctica de ordenarlas es mirar <b>qué hacen con el dato</b>: captarlo, transmitirlo, analizarlo o convertirlo en una acción.</p>
${kf(FIG.cicloEj(),'El dato se capta, se transmite, se analiza y acaba en una acción. La cadena de bloques registra lo ocurrido.')}
${tbl(['Tecnología','Características','Límite principal'],Object.values(THD.TEC).map(t=>[t.n,t.c,t.l]))}
<p>La <b>ciberseguridad</b> no es una pieza más de la lista: acompaña a todas, porque cada conexión nueva es también una puerta nueva.</p>`,go:{tab:'mapa',l:'Clasificar diez necesidades en la Simulación 1',quiz:'mapa'}},
{id:'conectar',g:1,t:'Conectar: IIoT, redes y nube',html:()=>`${cr('a y 2.f','características de las tecnologías de conexión y mejoras que producen en la planta')}
<p>Un <b>nodo IIoT</b> reúne un sensor, un pequeño procesador, una radio y, a menudo, una batería. Para que dure años, duerme casi todo el tiempo:</p>
${eq('I<sub>media</sub> = (I<sub>encendido</sub>·t + I<sub>reposo</sub>·(T − t))/T &nbsp;·&nbsp; autonomía = carga útil/I<sub>media</sub>')}
${eq('tiempo en el aire = bytes · 8/caudal &nbsp;·&nbsp; ocupación = tiempo en el aire/periodo')}
${kf(FIG.autoEj(),'Sensor a 40 m, mensajes de 20 bytes cada 10 minutos y batería de 2400 mAh. Sin cable, gana el Bluetooth de baja energía.')}
${tbl(['Comunicación','Punto fuerte','Punto débil','Uso típico'],[
['Cable Ethernet','Rápida y fiable; alimenta o no depende de baterías','Instalación y movilidad','Máquinas fijas'],
['Wifi','Mucho caudal','Consumo','Tabletas, cámaras'],
['Bluetooth de baja energía','Consumo muy bajo','Poco alcance','Sensores cerca de una pasarela'],
['LoRaWAN','Kilómetros con muy poca energía','Mensajes pequeños y escasos','Contadores, depósitos, fincas'],
['Red móvil para IoT','Cobertura del operador','Cuota y consumo','Equipos repartidos por la provincia'],
['5G','Latencia baja y muchos equipos','Coste de una red propia','Vehículos autoguiados']])}
<p>Los datos se procesan en la <b>nube</b> o en el <b>borde</b> (<i>edge</i>), junto a la máquina, cuando no hay tiempo o no conviene enviarlo todo.</p>
${warn('Un nodo olvidado con su contraseña de fábrica es una entrada a la red. Conectar obliga a inventariar, actualizar y retirar los equipos.')}`,go:{tab:'iiot',l:'Elegir la comunicación en la Simulación 2',quiz:'iiot'}},
{id:'analizar',g:1,t:'Analizar: big data, inteligencia artificial y gemelo digital',html:()=>`${cr('a','características de las tecnologías de análisis')}
${tbl(['Tecnología','Pregunta que responde','Ejemplo en planta'],[
['Big data y analítica','¿Qué ha pasado y con qué se relaciona?','Los defectos aumentan los lunes con el material de un proveedor'],
['Inteligencia artificial','¿Qué es esto? ¿Qué pasará?','Esta pieza tiene una grieta; este rodamiento fallará'],
['Gemelo digital','¿Qué pasaría si…?','Si subo la velocidad un 10 %, se atasca la encajadora']])}
<h4>No todo modelo es un gemelo digital</h4>
<ul><li><b>Modelo</b> digital: un plano o una simulación sin conexión con el equipo.</li><li><b>Sombra</b> digital: recibe datos del equipo real, en un solo sentido.</li><li><b>Gemelo</b> digital: intercambia datos en los dos sentidos. Lo que se ensaya puede aplicarse al equipo.</li></ul>
${tip('En la industria se llama «gemelo digital» a casi todo. Pregunta siempre: ¿recibe datos reales?, ¿puede devolver cambios a la máquina?')}
${warn('Estas tecnologías dependen de los datos de partida. Un sensor mal calibrado produce una conclusión equivocada con muchos decimales.')}`,go:{tab:'mapa',l:'Buscar estas tecnologías en la Simulación 1',quiz:'mapa'}},
{id:'fabricar',g:1,t:'Actuar: fabricación aditiva y robótica colaborativa',html:()=>`${cr('b','tecnologías que cambian la forma de desarrollar y fabricar productos')}
<h4>Fabricación aditiva</h4>
<p>Construye la pieza <b>capa a capa</b> a partir de un modelo digital. No necesita molde ni utillaje, admite formas imposibles de mecanizar y permite que cada pieza sea distinta. A cambio, es lenta y su coste por pieza casi no baja al aumentar el lote.</p>
${eq('c<sub>aditiva</sub> = masa · 1,05 · precio + tiempo · coste máquina &nbsp;·&nbsp; n<sub>equilibrio</sub> = utillaje/(c<sub>aditiva</sub> − c<sub>unitario</sub>)')}
${kf(FIG.loteEj(),'Soporte de 40 cm³ en nailon con un utillaje de 4000 €: la aditiva es más barata hasta unas 306 piezas.')}
<h4>Robótica colaborativa</h4>
<p>Un <b>cobot</b> está preparado para compartir espacio con personas. Lo colaborativo no es el robot, sino la <b>aplicación</b>: con una herramienta cortante, el mismo cobot puede necesitar una valla.</p>
${eq('ciclo = máx(tarea manual, tarea del cobot) + entrega')}
${kf(FIG.cronoEj(),'La persona sola tarda 55 s. Con el cobot en paralelo, el ciclo baja a 40 s.')}
${eq('S = v<sub>persona</sub>·(T<sub>r</sub> + T<sub>s</sub>) + v<sub>robot</sub>·T<sub>r</sub> + v<sub>robot</sub>·T<sub>s</sub>/2 + C')}
${warn('La distancia de separación de este laboratorio es un modelo para entender el problema. En una instalación real se hace una evaluación de riesgos y se aplican las normas de seguridad de robots.')}`,go:{tab:'cobots',l:'Repartir el trabajo en la Simulación 4',quiz:'cobots'}},
{id:'asistir',g:1,t:'Ver y certificar: realidad aumentada y cadena de bloques',html:()=>`${cr('a','características y aplicaciones de otras tecnologías habilitadoras')}
<h4>Realidad aumentada y realidad virtual</h4>
<ul><li><b>Aumentada</b>: añade información a lo que ves. El visor señala el tornillo que toca aflojar.</li><li><b>Virtual</b>: sustituye lo que ves por un entorno simulado. Permite practicar un bloqueo de energías sin peligro.</li></ul>
<h4>Cadena de bloques</h4>
<p>Es un registro compartido por varias empresas. Cada bloque guarda un <b>resumen</b> (<i>hash</i>) del anterior. Si alguien cambia un dato antiguo, su resumen ya no coincide con el que guardó el bloque siguiente, y el cambio se descubre.</p>
${kf(FIG.bloques(),'Si se modifica el lote 101, su resumen deja de ser a3f1 y el lote 102 lo delata.')}
${warn('Demuestra que el registro no se ha alterado, no que el dato fuera cierto. Si se anotó mal la temperatura, quedará mal anotada para siempre. Además, si todas las empresas confían en una base de datos común, suele ser más sencilla y barata.')}`,go:{tab:'mapa',l:'Volver al mapa en la Simulación 1',quiz:'teoria'}},
{id:'productos',g:2,t:'Desarrollo de productos y servicios',html:()=>`${cr('b','relacionar las THD con el desarrollo de productos y servicios')}
${tbl(['Fase','Sin THD','Con THD'],[
['Idea','Opiniones y catálogos','Datos de uso de los equipos ya vendidos'],
['Diseño','Planos y revisiones','Modelo 3D compartido y simulación'],
['Prototipo','Semanas y un utillaje','Pieza impresa en horas'],
['Puesta en marcha','Ajustes en la línea parada','Ensayo previo con un gemelo digital'],
['Servicio','Esperar a que llame el cliente','Aviso del equipo y asistencia remota'],
['Mejora','Reclamaciones','Actualizaciones a partir de los datos']])}
<h4>Producto, producto conectado y servicio</h4>
<ol><li>Un <b>compresor</b> es un producto.</li><li>Un compresor que informa de su estado es un <b>producto conectado</b>.</li><li>«Aire comprimido a 7 bar, garantizado» es un <b>servicio</b>, y solo es posible porque el compresor está conectado.</li></ol>
${tip('Hacer prototipos baratos cambia la forma de diseñar: se prueba antes, se falla antes y se corrige cuando todavía cuesta poco.')}`,go:{tab:'aditiva',l:'Calcular cuándo imprimir en la Simulación 3',quiz:'aditiva'}},
{id:'sostenible',g:2,t:'Economía sostenible y eficiente',html:()=>`${cr('c','relacionar la importancia de las THD con la economía sostenible y eficiente')}
<p>Las THD ayudan a producir lo mismo con <b>menos energía, menos material y menos transporte</b>. El ejemplo más claro está en bombas y ventiladores: su potencia varía con el <b>cubo</b> de la velocidad.</p>
${eq('P₂ = P₁·(n₂/n₁)³')}
${kf(FIG.potEj(),'Extractor de 15 kW al 60 % de caudal: 12,6 kW con compuerta y 3,38 kW con variador.')}
${tbl(['Objetivo','Cómo ayuda una THD'],[
['Menos energía','Medir con IIoT y ajustar la velocidad a la necesidad'],
['Menos material','Aditiva: solo se deposita lo necesario'],
['Menos rechazos','Inspección con visión e IA'],
['Más vida útil','Mantenimiento según el estado y repuestos bajo demanda'],
['Menos viajes','Asistencia remota con realidad aumentada'],
['Circularidad','Trazabilidad de materiales para reutilizar y reciclar']])}
${warn('También consumen: centros de datos, baterías y equipos que se quedan viejos. Una tecnología es sostenible si el ahorro que produce supera lo que cuesta fabricarla, usarla y reciclarla.')}`,go:{tab:'mercados',l:'Calcular el ahorro en la Simulación 5',quiz:'mercados'}},
{id:'mercados',g:2,t:'Nuevos mercados',html:()=>`${cr('d','identificar nuevos mercados generados por las THD')}
${tbl(['Mercado','Qué se vende','Tecnologías que lo permiten'],[
['Pago por uso (servitización)','Horas de máquina, aire o piezas fabricadas','IIoT, nube, analítica'],
['Fabricación bajo demanda','Piezas a partir de un archivo del cliente','Aditiva, nube'],
['Mantenimiento a distancia','Vigilancia y diagnóstico','IIoT, IA, realidad aumentada'],
['Datos e informes','Comparativas de consumo o de rendimiento','Big data, nube'],
['Formación simulada','Horas de práctica sin riesgo','Realidad virtual, gemelo digital'],
['Certificación de origen','Trazabilidad verificable','Cadena de bloques, IIoT']])}
<h4>El caso del pago por uso</h4>
${eq('margen mensual = consumo · tarifa − mantenimiento &nbsp;·&nbsp; meses para igualar la venta = precio/margen')}
${kf(FIG.servEj(),'El fabricante empieza perdiendo el coste del equipo y supera a la venta a partir del mes 34,7.')}
<p>El <b>cliente</b> no adelanta dinero y no se preocupa de las averías, aunque a la larga suele pagar más. El <b>fabricante</b> gana ingresos estables, pero financia los equipos y carga con el riesgo. Si las averías las paga él, le interesa fabricar máquinas que duren: por eso se relaciona también con la sostenibilidad.</p>`,go:{tab:'mercados',l:'Vender o prestar servicio en la Simulación 5',quiz:'mercados'}},
{id:'empresa',g:3,t:'Planta, negocio y mejoras en IT y OT',html:()=>`${cr('e y 2.f','implicación de las THD en negocio y en planta, y mejoras en los entornos IT y OT')}
${tbl(['Tecnología','En la planta','En el negocio'],Object.values(THD.TEC).map(t=>[t.n,t.p,t.g]))}
<h4>Mejoras que se pueden medir</h4>
${tbl(['Entorno','Mejora','Indicador'],[
['OT','Menos paradas imprevistas','Horas de parada al mes'],
['OT','Más ritmo y mejor ergonomía','Piezas por turno; bajas por sobreesfuerzo'],
['OT','Menos rechazos','Porcentaje de piezas defectuosas'],
['IT','Información al momento','Retraso entre el hecho y el dato'],
['IT','Menos tareas repetidas','Horas de transcripción'],
['IT y OT','Un solo dato para todos','Diferencias entre el almacén real y el informático']])}
${tip('Mide <b>antes</b> de implantar. Sin el valor de partida, nadie podrá demostrar después que la tecnología ha servido.')}
${warn('Una mejora de ritmo solo vale si hay demanda. Producir más de lo que se vende llena el almacén, no la caja.')}`,go:{tab:'cobots',l:'Medir la mejora de una célula en la Simulación 4',quiz:'cobots'}},
{id:'informe',g:3,t:'Cómo elaborar el informe',html:()=>`${cr('g','elaborar un informe que relacione las tecnologías con sus características y áreas de aplicación')}
<ol><li><b>Contexto</b>: qué empresa es y qué problema tiene. Una frase con un dato vale más que un párrafo sin él.</li>
<li><b>Objetivo</b>: uno, concreto y medible.</li>
<li><b>Tecnologías</b>: entre dos y cuatro que ayuden a ese objetivo.</li>
<li><b>Tabla</b>: características, aplicación en planta, aplicación en negocio y límites de cada una.</li>
<li><b>Conclusión</b>: qué mejora en planta, qué mejora en negocio, por dónde se empieza y cómo se sabrá si ha funcionado.</li></ol>
${tbl(['Frase débil','Frase mejor'],[
['«Pondremos IA porque es el futuro»','«La IA clasificará las imágenes de soldadura; hoy se revisa solo el 10 %»'],
['«Mejorará mucho la eficiencia»','«Esperamos bajar las paradas de 12 a 8 horas al mes»'],
['«Conectaremos todo»','«Empezaremos por los 6 motores que causan la mayoría de las paradas»']])}
${warn('La tabla que prepara la simulación es un punto de partida común. Lo que se evalúa es tu <b>criterio</b>: por qué esas tecnologías, en esa empresa y con qué límites.')}`,go:{tab:'mapa',l:'Escribir el informe en la Simulación 1',quiz:'mapa'}},
{id:'resueltos',g:4,t:'Cuestiones resueltas',html:()=>`
${det('1 · Un nodo tiene 1920 mAh útiles. En reposo consume 10 µA y, cada 600 s, se enciende 0,5 s a 40 mA. ¿Cuánto dura?',`<div class="eqb">I<sub>media</sub> = (40·0,5 + 0,01·599,5)/600 = <b>0,04332 mA</b> · autonomía = 1920/0,04332 = 44 316 h = <b>5,06 años</b></div>`)}
${det('2 · ¿Cuánto ocupa el aire un mensaje de 50 bytes a 5000 bit/s?',`<div class="eqb">50·8/5000 = <b>80 ms</b></div>`)}
${det('3 · Un utillaje cuesta 4000 €. La pieza cuesta 14,55 € en aditiva y 1,5 € con utillaje. ¿Hasta qué lote compensa imprimir?',`<div class="eqb">4000/(14,55 − 1,5) = 306,5: hasta <b>306 piezas</b></div>`)}
${det('4 · Tarea manual de 25 s y compartible de 30 s. El cobot tarda 1,2 veces más y la entrega, 4 s. ¿Cuánto mejora la producción?',`<div class="eqb">Sola: 55 s · con cobot: máx(25; 36) + 4 = <b>40 s</b> · mejora = 55/40 − 1 = <b>37,5 %</b></div>`)}
${det('5 · Persona a 1600 mm/s, robot a 1000 mm/s, reacción de 0,1 s, frenado de 0,3 s y margen de 200 mm. ¿Qué separación hace falta?',`<div class="eqb">1600·0,4 + 1000·0,1 + 1000·0,3/2 + 200 = <b>1090 mm</b></div>`)}
${det('6 · Un ventilador pasa al 60 % de velocidad. ¿Qué parte de la potencia necesita, sin contar las pérdidas del variador?',`<div class="eqb">0,6³ = 0,216: el <b>21,6 %</b></div>`)}
${det('7 · Un equipo cuesta 18 000 € y se vende por 26 000 €. Como servicio deja 750 € al mes. ¿Cuándo se recupera y cuándo iguala a la venta?',`<div class="eqb">18 000/750 = <b>24 meses</b> · 26 000/750 = <b>34,67 meses</b></div>`)}
${det('8 · Dos empresas con una base de datos común y de confianza, ¿necesitan una cadena de bloques?',`<p>Normalmente <b>no</b>. Aporta valor cuando varias partes que no confían entre sí necesitan un registro que nadie pueda cambiar sin que se note.</p>`)}`},
{id:'banco',g:4,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:4,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['THD','Capacidad transversal que permite crear productos, servicios y procesos nuevos'],
['Mapa','captar (IIoT) → transmitir (5G, nube) → analizar (big data, IA, gemelo) → actuar (cobots, aditiva, RA)'],
['Nodo IIoT','I<sub>media</sub> = (I·t + I₀·(T − t))/T · autonomía = carga/I<sub>media</sub>'],
['Radio','tiempo en el aire = bytes · 8/caudal'],
['Gemelo digital','modelo (sin datos) → sombra (un sentido) → gemelo (dos sentidos)'],
['Aditiva','n<sub>equilibrio</sub> = utillaje/(c<sub>aditiva</sub> − c<sub>unitario</sub>)'],
['Cobot','ciclo = máx(manual, cobot) + entrega · takt = tiempo útil/demanda'],
['Separación','S = v<sub>p</sub>·(T<sub>r</sub> + T<sub>s</sub>) + v<sub>r</sub>·T<sub>r</sub> + v<sub>r</sub>·T<sub>s</sub>/2 + C'],
['Ventiladores y bombas','P₂ = P₁·(n₂/n₁)³'],
['Pago por uso','margen = consumo · tarifa − mantenimiento · iguala la venta en precio/margen'],
['Informe','contexto, objetivo, tecnologías, tabla y conclusión']])}`}
];
return {GRP,SABERES,SEC};
};
