/* ===== Recorrido teórico RA1 · Digitalización y entornos IT/OT ===== */
LAB.theory=function(h){
const {eq,tip,warn,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const cr=(l,t)=>`<p class="muted"><b>Criterio 1.${l}</b> · ${t}</p>`;
const GRP=['Punto de partida','Digitalización y empresa','Entornos IT y OT','Conexión y extremo a extremo','Práctica y consulta'];
const SABERES=[
 ['1.a · Concepto de digitalización','concepto','proceso','proceso','t'],
 ['1.b · Tecnología digital y organización de la empresa','organizacion','proceso','proceso','p'],
 ['1.c · Diferencias y similitudes entre IT y OT','itot','entornos','entornos','t'],
 ['1.c · Disponibilidad de los sistemas','disponibilidad','entornos','entornos','p'],
 ['1.d · Departamentos que forman entornos IT','departamentos','entornos','entornos','t'],
 ['1.e · Tecnologías en planta y en negocio','tecnologias','tecnologias','tecnologias','p'],
 ['1.f · Conexión entre IT y OT: flujo de datos','conexion','conexion','conexion','p'],
 ['1.f · Conexión segura: segmentación','segmentacion','conexion','conexion','p'],
 ['1.g · Digitalizar de extremo a extremo','extremo','cadena','cadena','p']];
const SEC=[
{id:'inicio',g:0,t:'Ficha del módulo y ruta de estudio',html:()=>`
<p>Este laboratorio trabaja el <b>resultado de aprendizaje 1</b> del módulo profesional <b>1665 · Digitalización aplicada a los sectores productivos</b> (Real Decreto 659/2023, anexo VII): analizar qué es la digitalización y cómo repercute en los sectores productivos, e identificar los entornos IT y OT de una empresa.</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Es un módulo de <b>Formación Profesional</b>: se evalúa por resultados de aprendizaje y criterios de evaluación.</li>
<li>En el ciclo de <b>Mecatrónica Industrial</b> de Castilla-La Mancha tiene <b>50 horas</b> en 1.º (Decreto 80/2024). La referencia estatal del currículo básico es de 30 horas.</li>
<li>Los ejemplos son de planta: líneas de envasado, talleres de mecanizado y mantenimiento. <b>Las empresas son ficticias</b> y los costes y tasas, orientativos.</li>
<li>Las tecnologías habilitadoras, la nube, la protección de los datos, la inteligencia artificial y el proyecto se estudian en los laboratorios de los RA 2 a 6.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Qué es digitalizar y qué cambia en la organización (simulación 1).</li><li>Entornos IT y OT, departamentos y disponibilidad (simulación 2).</li><li>Tecnologías de planta y de negocio (simulación 3).</li><li>Conexión IT/OT: datos, retrasos y seguridad (simulación 4).</li><li>La empresa digitalizada de extremo a extremo (simulación 5).</li><li>Cuestiones resueltas, banco de problemas y test.</li></ol>
<h4>Mapa del RA1</h4><!--MAPA-->`,go:{tab:'proceso',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'concepto',g:1,t:'El concepto de digitalización',html:()=>`${cr('a','describir en qué consiste la digitalización')}
<p>La <b>digitalización</b> es el uso de datos y tecnologías digitales para cambiar la forma en que trabaja una organización. Conviene distinguir tres niveles que a menudo se confunden:</p>
${kf(FIG.niveles(),'Cada nivel incluye al anterior: sin datos digitales no hay proceso digital, y sin procesos digitales no hay transformación.')}
${tbl(['Nivel','Qué cambia','Ejemplo en un taller'],[
['Digitización','El soporte: de analógico a digital','Escanear los planos en papel'],
['Digitalización','El proceso, gracias a los datos','El parte se rellena en una tableta y avisa al técnico'],
['Transformación digital','La organización y el modelo de negocio','Vender horas de funcionamiento garantizadas en lugar de máquinas']])}
${tip('Pregunta para distinguirlos: <b>si mañana se va la luz y volvemos al papel, ¿trabajaríamos igual?</b> Si la respuesta es sí, solo se ha cambiado el soporte.')}
<h4>De la máquina de vapor a los datos</h4>
<p>Se habla de cuatro revoluciones industriales: la <b>mecanización</b> con vapor, la <b>producción en serie</b> con electricidad, la <b>automatización</b> con electrónica y autómatas, y la <b>industria 4.0</b>, en la que máquinas, productos y sistemas de gestión están conectados. La Comisión Europea usa además el término <b>industria 5.0</b> para subrayar que esa conexión debe ser también sostenible y centrada en las personas.</p>`,go:{tab:'proceso',l:'Clasificar situaciones en la Simulación 1',quiz:'proceso'}},
{id:'organizacion',g:1,t:'La tecnología digital y la organización de la empresa',html:()=>`${cr('b','relacionar la implantación de la tecnología digital con la organización de las empresas')}
<p>Implantar una tecnología sin cambiar la organización suele dar poco resultado. Al digitalizar un proceso cambian cuatro cosas:</p>
${tbl(['Aspecto','Antes','Después'],[
['Flujo de información','Por departamentos, con papeles y llamadas','Por procesos: un dato se registra una vez y lo usan todos'],
['Puestos y tareas','Transcribir, archivar, buscar','Analizar, prevenir, mejorar'],
['Decisiones','Con datos de ayer o de memoria','Con datos actuales, y más cerca de la máquina'],
['Formación','Conocer la máquina','Conocer la máquina y sus datos']])}
<h4>¿Compensa? El retorno de la inversión</h4>
${eq('horas/mes = N·(t<sub>parte</sub> + tasa de error · t<sub>corrección</sub>)/60')}
${eq('ahorro neto = horas liberadas · coste por hora − cuota &nbsp;·&nbsp; meses de recuperación = inversión/ahorro neto')}
${kf(FIG.retornoEj(),'Taller con 300 partes al mes: la inversión de 9000 € se recupera en 8,7 meses.')}
${warn('El ahorro de horas solo es real si ese tiempo se dedica a otra tarea útil. Y hay beneficios que no salen en la cuenta, como detectar antes una avería, y costes que se olvidan: formación, soporte y resistencia al cambio.')}`,go:{tab:'proceso',l:'Calcular el retorno en la Simulación 1',quiz:'proceso'}},
{id:'itot',g:2,t:'IT y OT: diferencias y similitudes',html:()=>`${cr('c','establecer las diferencias y similitudes entre los entornos IT y OT')}
<p><b>IT</b> (<i>Information Technology</i>) son los sistemas que tratan <b>información</b>: servidores, ordenadores, bases de datos, correo. <b>OT</b> (<i>Operation Technology</i>) son los que vigilan y gobiernan <b>procesos físicos</b>: autómatas, SCADA, variadores, robots.</p>
${kf(FIG.itot(),'IT y OT comparten una zona cada vez mayor.')}
${tbl(['Aspecto','IT','OT'],[
['Objetivo','Gestionar información','Controlar un proceso físico'],
['Prioridad habitual','Confidencialidad, integridad y disponibilidad','Seguridad de las personas y disponibilidad'],
['Tiempo de respuesta','Segundos: un retraso molesta','Milisegundos: un retraso puede causar daños'],
['Vida útil','De 3 a 5 años','De 15 a 20 años o más'],
['Actualizaciones','Frecuentes, a menudo automáticas','Pocas, probadas y en paradas programadas'],
['Entorno','Oficina o centro de datos','Polvo, vibración, temperatura'],
['Comunicaciones','Ethernet, wifi, protocolos de internet','PROFINET, EtherNet/IP, Modbus, OPC UA'],
['Un fallo provoca','Pérdida de datos o de servicio','Parada de la línea, daños o accidentes']])}
<h4>En qué se parecen</h4>
<ul><li>Los dos usan equipos programables, redes y sistemas operativos, cada vez más los mismos.</li><li>Los dos necesitan copias de seguridad, control de accesos y personal formado.</li><li>Los dos producen datos que tienen más valor juntos que separados.</li></ul>
${warn('No se actualiza ni se reinicia un equipo OT como un ordenador de oficina. Un reinicio en plena producción puede parar la línea o dejar una máquina en un estado peligroso.')}
<p class="muted">Los plazos de vida útil son valores habituales, no límites fijos.</p>`,go:{tab:'entornos',l:'Clasificar equipos en la Simulación 2',quiz:'entornos'}},
{id:'disponibilidad',g:2,t:'Disponibilidad de los sistemas de planta',html:()=>`${cr('c','por qué la disponibilidad es prioritaria en OT')}
<p>La <b>disponibilidad</b> es la fracción del tiempo en que un equipo está listo para funcionar. Depende del tiempo medio entre fallos (<b>MTBF</b>) y del tiempo medio de reparación (<b>MTTR</b>):</p>
${eq('A = MTBF/(MTBF + MTTR) &nbsp;·&nbsp; horas de parada = H·(1 − A)')}
<ul><li><b>En serie</b>: si hacen falta todos, se multiplican. A = A₁·A₂·A₃, siempre menor que la peor.</li>
<li><b>Duplicado</b>: si basta con uno de dos iguales, A = 1 − (1 − A₁)².</li></ul>
${kf(FIG.serie(DIG.cadenaDisp({eq:[{b:40000,r:8},{b:20000,r:4},{b:5000,r:24}],red:-1,H:6000,c:400}),-1,['Autómata','Red industrial','Servidor']),'El servidor, que es IT, es el punto débil de una línea OT que depende de él.')}
<p>Es una consecuencia importante de conectar los dos entornos: si la línea necesita el servidor para trabajar, <b>la disponibilidad de la planta pasa a depender también de la oficina</b>. Por eso los autómatas se diseñan para seguir funcionando aunque pierdan la conexión.</p>
${tip('Reparar antes también cuenta: bajar el MTTR de 24 h a 4 h, con un repuesto preparado, mejora mucho la disponibilidad sin comprar otro equipo.')}`,go:{tab:'entornos',l:'Duplicar equipos en la Simulación 2',quiz:'entornos'}},
{id:'departamentos',g:2,t:'Los departamentos de la empresa',html:()=>`${cr('d','identificar los departamentos típicos que pueden constituir entornos IT')}
${tbl(['Departamento','Entorno','Sistemas y datos'],[
['Dirección','IT','Cuadros de mando, presupuestos'],
['Administración y contabilidad','IT','ERP, facturas, nóminas'],
['Recursos humanos','IT','Contratos, turnos, formación'],
['Comercial y marketing','IT','CRM, ofertas, web'],
['Compras','IT','Pedidos a proveedores, precios'],
['Ingeniería y oficina técnica','IT, muy ligado a OT','CAD, CAM, programas de las máquinas'],
['Logística y almacén','IT y OT','Gestión de almacén; carretillas y transelevadores'],
['Calidad','IT y OT','Informes y trazabilidad; equipos de medida en línea'],
['Mantenimiento','OT con herramientas IT','Máquinas y sensores; GMAO'],
['Producción','OT','Autómatas, robots, SCADA']])}
<p>Los departamentos de gestión son los que forman típicamente el <b>entorno IT</b>. En los que aparecen los dos es donde más se gana al conectar los datos, y donde la persona técnica en mecatrónica hace de <b>puente</b>: entiende la máquina y sabe qué dato necesita la oficina.</p>
${tip('No te fijes en el edificio. Un ordenador situado en el taller que solo consulta el correo es IT; un servidor en la oficina que ejecuta el SCADA es OT.')}`,go:{tab:'entornos',l:'Clasificar departamentos en la Simulación 2',quiz:'entornos'}},
{id:'tecnologias',g:2,t:'Tecnologías de la digitalización en planta y en negocio',html:()=>`${cr('e','seleccionar las tecnologías típicas de la digitalización en planta y en negocio')}
${tbl(['Tecnología','Zona','Para qué sirve'],[
['Sensores IIoT','Planta','Medir y enviar vibración, temperatura o consumo'],
['SCADA','Planta','Supervisar, registrar y dar alarmas'],
['MES','Planta','Órdenes de trabajo, trazabilidad, rendimiento'],
['GMAO','Planta','Planificar y registrar el mantenimiento'],
['Gemelo digital','Planta','Probar cambios en un modelo conectado a la máquina'],
['ERP','Negocio','Compras, almacén, ventas y contabilidad en un sistema'],
['CRM','Negocio','Clientes, ofertas y servicio posventa'],
['BI (cuadro de mando)','Negocio','Analizar datos y mostrar indicadores']])}
${kf(FIG.requisitos(),'Una flecha significa «proporciona los datos que necesita».')}
<h4>Cómo seleccionar</h4>
<ol><li>Partir de un <b>problema</b> (averías, plazos, errores), no de una tecnología de moda.</li><li>Comprobar los <b>requisitos</b>: ¿existen ya los datos que necesita?</li><li>Comparar el <b>valor</b> en un plazo razonable con el coste total.</li><li>Empezar con un <b>piloto</b> pequeño y medir.</li></ol>
${eq('valor = años · beneficio anual − coste &nbsp;·&nbsp; recuperación = coste/beneficio anual')}
${warn('La cartera con más tecnologías no es la mejor. Una que no tiene de dónde leer los datos cuesta dinero y no aporta nada.')}`,go:{tab:'tecnologias',l:'Elegir una cartera en la Simulación 3',quiz:'tecnologias'}},
{id:'conexion',g:3,t:'Conectar IT y OT: el flujo de datos',html:()=>`${cr('f','analizar la importancia de la conexión entre entornos IT y OT')}
<p>Si la planta y la oficina no están conectadas, la oficina planifica con datos viejos y la planta fabrica sin saber qué es urgente. El modelo habitual para ordenar esa conexión es la <b>pirámide de la automatización</b>, relacionada con la norma IEC 62264 (ISA-95):</p>
${kf(FIG.piramide(null),'Los datos suben y se resumen; las órdenes bajan y se detallan.')}
${eq('caudal (bit/s) = n.º de variables · bytes · 8/periodo &nbsp;·&nbsp; retraso máximo = suma de los periodos de lectura')}
<h4>Cada decisión, en su nivel</h4>
<ul><li><b>Milisegundos</b> (parar un eje): en el autómata. Nunca debe depender de la red de la oficina.</li><li><b>Segundos o minutos</b> (avisar a un operario): en el SCADA.</li><li><b>Horas</b> (replanificar un turno): en el MES.</li><li><b>Días</b> (facturar, comprar): en el ERP.</li></ul>
<p>Para entenderse, los sistemas necesitan un <b>lenguaje común</b>. Dos muy usados son <b>OPC UA</b>, que describe los datos con su significado y su unidad, y <b>MQTT</b>, ligero y pensado para publicar mensajes de muchos sensores.</p>
${warn('Las funciones de seguridad de las personas, como la parada de emergencia, se resuelven con circuitos y equipos de seguridad específicos. No se confían a la red ni al SCADA.')}`,go:{tab:'conexion',l:'Seguir el dato en la Simulación 4',quiz:'conexion'}},
{id:'segmentacion',g:3,t:'Conectar con seguridad: segmentar la red',html:()=>`${cr('f','conexión entre IT y OT sin poner en peligro la planta')}
<p>Un autómata con 15 años no se diseñó pensando en internet. Si se conecta directamente a la red de la oficina, un correo fraudulento abierto en administración puede acabar parando la línea. La defensa básica es <b>segmentar</b>: dividir la red en zonas y controlar qué pasa de una a otra.</p>
${tbl(['Organización','Qué permite','Riesgo'],[
['Red plana','Todos los equipos se ven','Un solo salto hasta la planta'],
['Cortafuegos entre IT y OT','Solo conexiones concretas, como ERP ↔ SCADA','Quien controle el ERP puede seguir'],
['Zona intermedia (DMZ)','IT consulta una copia de los datos; OT la escribe','Ninguna conexión entra directamente en la planta']])}
${kf(FIG.dmzEj(),'Con una DMZ, el PC de oficina consulta los históricos, pero no llega a la planta.')}
${eq('probabilidad de llegar = p<sup>número de saltos</sup>')}
<p>Segmentar es una medida de las recomendadas en la guía NIST SP 800-82 para sistemas industriales. Se completa con contraseñas propias, accesos remotos vigilados, copias de los programas de los autómatas e inventario de equipos. La protección de los datos se estudia a fondo en el RA5.</p>`,go:{tab:'conexion',l:'Comparar redes en la Simulación 4',quiz:'conexion'}},
{id:'extremo',g:3,t:'La empresa digitalizada de extremo a extremo',html:()=>`${cr('g','analizar las ventajas de digitalizar una empresa industrial de extremo a extremo')}
<p>Digitalizar de <b>extremo a extremo</b> es que el dato del pedido llegue a la expedición y a la factura <b>sin volver a teclearse</b>. La alternativa son las <b>islas digitales</b>: cada departamento tiene su programa, pero se comunican con papeles o con hojas de cálculo.</p>
${kf(FIG.cadenaEj(),'Tres etapas seguidas digitalizadas: dos traspasos desaparecen y el plazo baja de 96 a 70,2 h.')}
${eq('eficiencia = trabajo útil/plazo &nbsp;·&nbsp; pedidos en curso = demanda · plazo (ley de Little) &nbsp;·&nbsp; P(error) = 1 − (1 − p₁)(1 − p₂)…')}
${tbl(['Ventaja','Por qué'],[
['Plazo más corto','Se eliminan esperas y traspasos, que suelen pesar más que el trabajo'],
['Menos producto en curso','Con menos plazo hay menos pedidos a medias: menos espacio y menos dinero parado'],
['Menos errores','Cada vez que se copia un dato hay una ocasión de equivocarse'],
['Trazabilidad','Se sabe con qué material, máquina y parámetros se hizo cada pieza'],
['Mejores decisiones','Dirección, producción y ventas miran los mismos datos'],
['Sostenibilidad','Menos rechazos, energía y transporte innecesarios']])}
${warn('También hay inconvenientes: inversión alta, dependencia de los proveedores, más superficie de ataque y necesidad de formación. Por eso se avanza por fases.')}`,go:{tab:'cadena',l:'Digitalizar la cadena en la Simulación 5',quiz:'cadena'}},
{id:'resueltos',g:4,t:'Cuestiones resueltas',html:()=>`
${det('1 · Un taller tramita 300 partes al mes. En papel: 8 min, 5 min de transcripción y un 8 % de errores. En digital: 4 min y un 2 %. Corregir cuesta 20 min. ¿Cuántas horas libera?',`<div class="eqb">Papel = 300·(8 + 5 + 0,08·20)/60 = <b>73 h</b> · digital = 300·(4 + 0,02·20)/60 = <b>22 h</b> · libera <b>51 h al mes</b></div>`)}
${det('2 · Con esos datos, 22 €/h, 90 €/mes de cuota y 9000 € de inversión, ¿cuándo se recupera?',`<div class="eqb">Ahorro = 51·22 − 90 = <b>1032 €/mes</b> · recuperación = 9000/1032 = <b>8,72 meses</b></div>`)}
${det('3 · Un servidor tiene un MTBF de 5000 h y un MTTR de 24 h. ¿Cuál es su disponibilidad? ¿Y si se duplica?',`<div class="eqb">A = 5000/5024 = <b>99,5223 %</b> · duplicado: 1 − 0,004777² = <b>99,9977 %</b></div>`)}
${det('4 · ¿Por qué un autómata no se actualiza en cuanto sale una versión nueva, como un móvil?',`<p>Porque en OT manda la <b>disponibilidad</b> y la seguridad de las personas. Una actualización puede exigir un reinicio o cambiar el comportamiento: se prueba antes y se instala en una <b>parada programada</b>.</p>`)}
${det('5 · Hay 12 máquinas con 20 variables de 8 bytes. ¿Qué caudal produce una lectura cada 10 ms? ¿Y cada segundo?',`<div class="eqb">12·20·8·8 = 15 360 bits por lectura · cada 10 ms: <b>1,536 Mbit/s</b> · cada segundo: <b>15,36 kbit/s</b>, 100 veces menos</div>`)}
${det('6 · En una red con cortafuegos, para ir del portátil del proveedor al autómata hacen falta 3 saltos. Si cada uno tiene éxito la mitad de las veces, ¿qué probabilidad hay de llegar?',`<div class="eqb">0,5³ = <b>12,5 %</b>. En una red plana, con un salto, sería del 50 %.</div>`)}
${det('7 · Un pedido tarda 96 h y solo 22 h son de trabajo útil. Con 10 pedidos al día y jornadas de 8 h, ¿cuántos hay en curso?',`<div class="eqb">Eficiencia = 22/96 = <b>22,92 %</b> · plazo = 96/8 = <b>12 jornadas</b> · en curso = 10·12 = <b>120 pedidos</b></div>`)}
${det('8 · Un dato se teclea 5 veces, con un 3 % de error cada vez. ¿Qué probabilidad hay de que acabe mal? ¿Y si se teclea una sola vez?',`<div class="eqb">1 − 0,97⁵ = <b>14,13 %</b> · una sola vez: <b>3 %</b></div>`)}`},
{id:'banco',g:4,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:4,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Tres niveles','digitización (soporte) → digitalización (proceso) → transformación digital (empresa)'],
['Organización','el dato se registra una vez y lo usan todos; cambian tareas, decisiones y formación'],
['Retorno','ahorro neto = horas · coste − cuota · recuperación = inversión/ahorro neto'],
['IT','información · departamentos de gestión · ERP, CRM, BI'],
['OT','proceso físico · producción y mantenimiento · PLC, SCADA, robots'],
['Disponibilidad','A = MTBF/(MTBF + MTTR) · serie: producto · duplicado: 1 − (1 − A)²'],
['Cartera','valor = años · beneficio − coste · comprobar los requisitos'],
['Flujo de datos','caudal = variables · bytes · 8/periodo · retraso máximo = suma de periodos'],
['Decisiones','ms: autómata · s: SCADA · horas: MES · días: ERP'],
['Segmentación','red plana &lt; cortafuegos &lt; DMZ · P = p<sup>saltos</sup>'],
['Extremo a extremo','eficiencia = útil/plazo · en curso = demanda · plazo · P(error) = 1 − (1 − p)<sup>n</sup>']])}`}
];
return {GRP,SABERES,SEC};
};
