/* ===== Recorrido teórico RA3 · Sistemas en la nube ===== */
LAB.theory=function(h){
const {eq,tip,warn,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const cr=(l,t)=>`<p class="muted"><b>Criterio 3.${l}</b> · ${t}</p>`;
const GRP=['Punto de partida','La nube','Cerca de la máquina','Sistemas conectados','Práctica y consulta'];
const SABERES=[
 ['3.a · Qué es la nube','concepto','servicios','servicios','t'],
 ['3.a · Niveles de servicio: IaaS, PaaS y SaaS','servicios','servicios','servicios','p'],
 ['3.a · Nube pública, privada e híbrida','despliegue','servicios','servicios','t'],
 ['3.b · Funciones de la nube','funciones','conectados','conectados','t'],
 ['3.b · Elasticidad y pago por uso','elasticidad','coste','coste','p'],
 ['3.c · Edge computing y su relación con la nube','edge','capas','capas','p'],
 ['3.d · Fog y mist: zonas de aplicación','niebla','capas','capas','p'],
 ['3.c y 3.d · Filtrar y decidir en el borde','decidir','borde','borde','p'],
 ['3.e · Ventajas en los sistemas conectados','conectados','conectados','conectados','p']];
const SEC=[
{id:'inicio',g:0,t:'Ficha del RA3 y ruta de estudio',html:()=>`
<p>Este laboratorio trabaja el <b>resultado de aprendizaje 3</b> del módulo profesional <b>1665 · Digitalización aplicada a los sectores productivos</b> (Real Decreto 659/2023, anexo VII): identificar los sistemas basados en la nube y su influencia en el desarrollo de los sistemas digitales.</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li><b>Las empresas son ficticias</b> y los precios, potencias y latencias, orientativos. Cambian con el proveedor y con el tiempo.</li>
<li>La pirámide de la automatización y la segmentación de redes están en el laboratorio del <b>RA1</b>; los nodos IIoT, en el del <b>RA2</b>.</li>
<li>El almacenamiento en la nube, las copias y la normativa de datos se estudian en el laboratorio del <b>RA5</b>.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Qué es la nube y qué niveles de servicio tiene (simulación 1).</li><li>Qué funciones da y cuánto cuesta (simulación 2).</li><li>Edge, fog y mist: dónde procesar (simulación 3).</li><li>Filtrar datos y aguantar cortes (simulación 4).</li><li>Ventajas e inconvenientes al conectar sistemas (simulación 5).</li><li>Cuestiones resueltas, banco de problemas y test.</li></ol>
<h4>Mapa del RA3</h4><!--MAPA-->`,go:{tab:'servicios',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'concepto',g:1,t:'Qué es la nube',html:()=>`${cr('a','identificar los diferentes niveles de la nube')}
<p>La <b>computación en la nube</b> (<i>cloud computing</i>) es el uso, a través de la red, de recursos informáticos compartidos (servidores, almacenamiento, aplicaciones) que se contratan y se liberan <b>con rapidez</b>. El NIST, en su publicación SP 800-145, la define con cinco características:</p>
${tbl(['Característica','Qué significa','Ejemplo en una fábrica'],[
['Autoservicio a demanda','Lo contratas tú, sin llamar a nadie','Crear un servidor de pruebas en minutos'],
['Acceso por la red','Desde equipos distintos','Ver el estado de la línea desde el móvil'],
['Recursos compartidos','El proveedor reparte sus máquinas entre clientes','No sabes en qué servidor exacto estás'],
['Elasticidad rápida','Crece y encoge según la necesidad','Más potencia en el cierre de mes'],
['Servicio medido','Se mide y se paga lo que se usa','Factura por horas y por gigabytes']])}
${tip('Alquilar un servidor fijo por un año en otro edificio no cumple las cinco. Es alojamiento, no nube en sentido estricto.')}
${warn('La nube no está en el aire: son centros de datos con edificios, electricidad y refrigeración, sujetos a las leyes del país donde están.')}`,go:{tab:'servicios',l:'Clasificar servicios en la Simulación 1',quiz:'servicios'}},
{id:'servicios',g:1,t:'Niveles de servicio: IaaS, PaaS y SaaS',html:()=>`${cr('a','niveles de servicio')}
${tbl(['Nivel','Qué contratas','Qué haces tú','Comparación'],[
['IaaS · infraestructura','Máquinas virtuales, discos y redes','Instalar y mantener todo lo demás','Alquilar una nave vacía'],
['PaaS · plataforma','Un entorno para ejecutar tu programa','Programar y cuidar tus datos','Alquilar una nave con máquinas'],
['SaaS · aplicación','Un programa terminado','Configurar y usar','Encargar la pieza hecha']])}
${kf(FIG.capasEj(),'Las siete capas de una aplicación. Al subir de nivel, el proveedor se encarga de más.')}
<h4>Responsabilidad compartida</h4>
<p>En los tres niveles, <b>los datos, los usuarios y los permisos son siempre cosa tuya</b>. Si alguien deja una carpeta abierta a todo internet, no ha fallado la nube: ha fallado la configuración.</p>
${tip('Pregunta rápida: ¿quién instala las actualizaciones del sistema operativo? En IaaS, tú. En PaaS y SaaS, el proveedor.')}`,go:{tab:'servicios',l:'Ver el reparto en la Simulación 1',quiz:'servicios'}},
{id:'despliegue',g:1,t:'Pública, privada, híbrida y multinube',html:()=>`${cr('a','niveles de despliegue')}
${tbl(['Tipo','Cómo es','Cuándo encaja'],[
['Pública','Compartida entre muchos clientes','Demanda variable, empezar rápido'],
['Privada','Dedicada a una sola organización','Requisitos estrictos o uso alto y constante'],
['Comunitaria','Compartida por entidades con necesidades comunes','Administraciones, centros de investigación'],
['Híbrida','Combina una privada (o servidores propios) con una pública','Control en planta y análisis fuera']])}
<p>Se habla de <b>multinube</b> cuando se usan varios proveedores a la vez, para no depender de uno o para aprovechar lo mejor de cada uno. A cambio, es más complicado de gestionar.</p>
${tip('En la industria, la opción más frecuente es la <b>híbrida</b>: lo que no puede parar se queda en la planta; lo que necesita potencia o datos de varios sitios sube a la nube.')}`,go:{tab:'servicios',l:'Volver a la Simulación 1',quiz:'teoria'}},
{id:'funciones',g:1,t:'Para qué se usa la nube: sus funciones',html:()=>`${cr('b','identificar las principales funciones de la nube')}
${tbl(['Función','Qué hace','Ejemplo en mecatrónica'],[
['Procesamiento de datos','Cálculo a demanda','Simular el esfuerzo de un bastidor; entrenar un modelo de visión'],
['Intercambio de información','Punto común entre sistemas y personas','El taller y el proveedor consultan el mismo plano'],
['Ejecución de aplicaciones','Programas que se usan desde el navegador','GMAO, ERP o CAD en línea'],
['Almacenamiento','Archivos, históricos y copias','Diez años de datos de una línea'],
['Conexión de dispositivos','Recibir, registrar y ordenar mensajes','Compresores vendidos en toda España'],
['Desarrollo y pruebas','Entornos que se crean y se borran','Probar una versión nueva sin tocar la real']])}
<h4>Publicar y suscribirse</h4>
<p>Para intercambiar información se usa mucho un <b>intermediario</b> (<i>broker</i>). Cada máquina <b>publica</b> sus datos en un tema, como «planta1/linea2/temperatura», y quien los necesita se <b>suscribe</b>. Nadie tiene que saber quién hay al otro lado.</p>`,go:{tab:'conectados',l:'Conectar sistemas en la Simulación 5',quiz:'conectados'}},
{id:'elasticidad',g:1,t:'Elasticidad y pago por uso',html:()=>`${cr('b y 3.e','procesamiento a demanda y sus ventajas')}
<p>Un servidor propio se compra para el momento de <b>más</b> trabajo y el resto del tiempo está casi parado. En la nube se paga lo que se usa:</p>
${eq('coste mensual = unidades · horas al día · 30 · precio &nbsp;·&nbsp; uso medio = consumo diario/(24 · servidores)')}
${kf(FIG.demandaEj(),'Con 10 horas de pico hacen falta 12 servidores, que de media se usan al 44 %.')}
${tbl(['','Servidor propio','Nube'],[
['Inversión inicial','Alta','Casi nula'],
['Coste mensual','Bajo y estable','Según el uso'],
['Crecer','Comprar e instalar','Minutos'],
['Demanda constante','Suele salir mejor','Suele salir más cara'],
['Demanda con picos','Mucha capacidad parada','Suele salir mejor']])}
${warn('Lo que no se apaga, se paga. Un servidor de pruebas olvidado factura cada hora: hay que poner límites y avisos de gasto.')}`,go:{tab:'coste',l:'Comparar costes en la Simulación 2',quiz:'coste'}},
{id:'edge',g:2,t:'Edge computing y su relación con la nube',html:()=>`${cr('c','describir el concepto de edge computing y su relación con la nube')}
<p>La <b>computación en el borde</b> (<i>edge computing</i>) procesa los datos <b>cerca de donde se producen</b>: en una pasarela, en un ordenador industrial o en el propio autómata. No sustituye a la nube: se reparten el trabajo.</p>
${eq('tiempo de respuesta = latencia + datos · 8/velocidad + cálculo')}
${kf(FIG.nivelesEj(),'Imagen de 200 kB con un plazo de 100 ms: la nube tarda 121 ms; el servidor de planta, 46 ms.')}
${tbl(['','En el borde','En la nube'],[
['Respuesta','Milisegundos','Decenas o cientos de milisegundos'],
['Sin internet','Sigue funcionando','Se detiene'],
['Visión','Una máquina o una línea','Todas las plantas'],
['Potencia','Limitada','Casi ilimitada'],
['Datos que salen de la planta','Pocos','Todos los que se envíen'],
['Mantenimiento','Muchos equipos repartidos','Un solo lugar']])}
<h4>Un reparto típico</h4>
<ol><li>La nube <b>entrena</b> un modelo con imágenes de todas las plantas.</li><li>El borde lo <b>ejecuta</b> junto a cada línea, en milisegundos.</li><li>El borde envía los casos dudosos, y la nube mejora el modelo.</li></ol>
${tip('Hay un límite que ningún dinero compra: la luz en la fibra recorre unos 200 000 km/s. A 1500 km, la ida y vuelta ya cuesta 15 ms.')}`,go:{tab:'capas',l:'Elegir dónde procesar en la Simulación 3',quiz:'capas'}},
{id:'niebla',g:2,t:'Fog y mist: del servidor de planta al sensor',html:()=>`${cr('d','definir los conceptos de fog y mist y sus zonas de aplicación')}
<p>Entre la nube y la máquina hay varios escalones. Los nombres siguen la misma metáfora: la <b>niebla</b> (<i>fog</i>) es una nube a ras de suelo, y la <b>neblina</b> (<i>mist</i>), la capa más fina, pegada a las cosas.</p>
${kf(FIG.zonas(),'Al subir hay más potencia y más datos; al bajar, respuestas más rápidas.')}
${tbl(['Nivel','Dónde está','Qué hace','Zona de aplicación'],[
['Mist','En el sensor o el actuador, con un microcontrolador','Filtrar, comparar con un límite, avisar','Un punto de la máquina'],
['Edge','Junto a la máquina','Analizar una señal o una imagen; decidir rápido','Una máquina o una línea'],
['Fog','En la red de la planta','Coordinar, combinar datos, guardar temporalmente','Una planta o un edificio'],
['Nube','En un centro de datos','Históricos, comparaciones, entrenamiento de modelos','Toda la empresa']])}
${warn('Las fronteras no son rígidas. Muchos fabricantes llaman «edge» a todo lo que no es la nube, incluido lo que aquí se llama fog. Pregunta siempre <b>dónde está</b> el equipo, no cómo lo llaman.')}`,go:{tab:'capas',l:'Comparar los cuatro niveles en la Simulación 3',quiz:'capas'}},
{id:'decidir',g:2,t:'Qué se filtra, qué se envía y qué se guarda',html:()=>`${cr('c y 3.d','aplicación del borde: filtrado y funcionamiento sin conexión')}
<p>Mil lecturas iguales dicen lo mismo que una. El equipo de borde <b>resume</b> lo normal y envía <b>completo</b> lo extraño:</p>
${eq('caudal filtrado = sensores · 4 valores · bytes/periodo + excepciones · caudal bruto')}
${kf(FIG.filtroEj(),'Con un resumen por minuto y un 1 % de excepciones, el envío baja de 12,4 GB a 0,21 GB al mes.')}
<h4>Cuando se corta la conexión</h4>
${eq('cola = caudal filtrado · duración &nbsp;·&nbsp; aguante = memoria/caudal filtrado &nbsp;·&nbsp; recuperación = cola/(velocidad de subida − caudal filtrado)')}
<p>Esta técnica se llama <b>almacenar y reenviar</b>. Los datos deben llevar la <b>hora en que se tomaron</b>; si no, al llegar todos de golpe parecería que todo ocurrió a la vez.</p>
${warn('Lo que se filtra se pierde. Antes de tirar datos, piensa si hará falta investigar una avería: muchas instalaciones guardan el detalle unos días en el borde, por si acaso.')}`,go:{tab:'borde',l:'Filtrar y cortar la conexión en la Simulación 4',quiz:'borde'}},
{id:'conectados',g:3,t:'Ventajas en los sistemas conectados',html:()=>`${cr('e','identificar las ventajas que proporciona la nube en los sistemas conectados')}
${tbl(['Ventaja','Por qué'],[
['Acceso desde cualquier lugar','Basta una conexión y un permiso'],
['Un solo punto de intercambio','Cada sistema se conecta una vez'],
['Crece con la empresa','Añadir la máquina 101 no obliga a cambiar de servidor'],
['Compara instalaciones','Datos de varias plantas juntos'],
['Actualización central','Se corrige una vez para todos'],
['Equipos en casa del cliente','Se vigilan sin desplazarse'],
['Menos inversión inicial','Se empieza pequeño']])}
<h4>Menos conexiones</h4>
${eq('directas = m · k &nbsp;·&nbsp; con intermediario = m + k')}
${kf(FIG.redEj(),'Cinco sistemas que publican y cuatro que consultan: 9 conexiones en lugar de 20.')}
<p>Con 3 sistemas da igual. Con 30, las conexiones directas se convierten en una maraña que nadie se atreve a tocar.</p>`,go:{tab:'conectados',l:'Contar conexiones en la Simulación 5',quiz:'conectados'}},
{id:'riesgos',g:3,t:'Inconvenientes y preguntas antes de contratar',html:()=>`${cr('e','valorar las ventajas frente a los riesgos')}
${tbl(['Inconveniente','Cómo se reduce'],[
['Sin internet no hay servicio','Segunda línea y funciones críticas en el borde'],
['Dependencia del proveedor','Formatos abiertos y un plan de salida'],
['Gasto que crece sin control','Límites, avisos y revisión mensual'],
['Latencia','Edge o fog para lo urgente'],
['Datos en manos de otro','Cifrado, contrato y ubicación conocida'],
['Errores de configuración','Permisos mínimos y verificación en dos pasos']])}
${eq('disponibilidad = [1 − (1 − A<sub>línea 1</sub>)·(1 − A<sub>línea 2</sub>)] · A<sub>proveedor</sub>')}
<h4>Cinco preguntas antes de conectar una máquina</h4>
<ol><li>¿Qué hace si se queda sin conexión?</li><li>¿Qué datos salen y dónde se guardan?</li><li>¿Quién puede entrar y con qué permisos?</li><li>¿Cuánto cuesta si los datos se multiplican por diez?</li><li>¿Cómo recupero mis datos si cambio de proveedor?</li></ol>
${tip('Si el vendedor no sabe responder a la primera, la máquina no está preparada para trabajar en una fábrica.')}`,go:{tab:'conectados',l:'Calcular la disponibilidad en la Simulación 5',quiz:'conectados'}},
{id:'resueltos',g:4,t:'Cuestiones resueltas',html:()=>`
${det('1 · Una empresa usa una base de datos gestionada. ¿Qué nivel es? ¿Quién la actualiza?',`<p>Es <b>PaaS</b>. El proveedor actualiza el motor de la base de datos; la empresa se ocupa de sus tablas, sus usuarios y sus permisos.</p>`)}
${det('2 · Cuatro unidades de cálculo se usan 8 h al día a 0,12 €/h. ¿Cuánto cuestan al mes? ¿Y si nadie las apaga?',`<div class="eqb">4·8·30·0,12 = <b>115,2 €</b> · encendidas siempre: 4·24·30·0,12 = <b>345,6 €</b></div>`)}
${det('3 · ¿Cuánto se tarda en subir 25 GB a 50 Mbit/s?',`<div class="eqb">25·8000/50 = <b>4000 s</b> = <b>66,67 min</b></div>`)}
${det('4 · Un centro de datos está a 1500 km por fibra. ¿Cuál es la latencia mínima de ida y vuelta?',`<div class="eqb">2·1500/200 000 = 0,015 s = <b>15 ms</b></div>`)}
${det('5 · Imagen de 200 kB, subida de 20 Mbit/s, latencia de 40 ms y 1 ms de cálculo. ¿Llega antes de 100 ms?',`<div class="eqb">40 + 200·8/20 + 1 = <b>121 ms</b>: no. Con un servidor de planta a 100 Mbit/s: 5 + 16 + 25 = <b>46 ms</b></div>`)}
${det('6 · Un conjunto de sensores produce 4800 B/s. ¿Cuántos gigabytes son al mes? ¿Y filtrando el 98 %?',`<div class="eqb">4800·2 592 000/10⁹ = <b>12,44 GB</b> · filtrado: <b>0,25 GB</b></div>`)}
${det('7 · Dos líneas independientes del 99 % y del 97 %. ¿Qué disponibilidad dan juntas?',`<div class="eqb">1 − 0,01·0,03 = <b>99,97 %</b>: unas <b>2,63 h</b> sin conexión al año</div>`)}
${det('8 · ¿Edge y nube compiten?',`<p>No: se <b>complementan</b>. El borde da rapidez y autonomía; la nube, potencia y visión de conjunto. Un diseño habitual entrena en la nube y ejecuta en el borde.</p>`)}`},
{id:'banco',g:4,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:4,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Nube','autoservicio, acceso por red, recursos compartidos, elasticidad y servicio medido'],
['Niveles','IaaS (máquinas) → PaaS (entorno) → SaaS (aplicación)'],
['Siempre del cliente','datos, usuarios y permisos'],
['Despliegue','pública, privada, comunitaria, híbrida; multinube: varios proveedores'],
['Funciones','procesar, intercambiar, ejecutar, almacenar, conectar y probar'],
['Coste','unidades · horas · 30 · precio · uso medio = consumo/(24 · servidores)'],
['Respuesta','latencia + datos · 8/velocidad + cálculo'],
['Escalones','mist (sensor) → edge (máquina) → fog (planta) → nube (empresa)'],
['Subida','t (s) = GB · 8000/(Mbit/s)'],
['Corte','cola = caudal · tiempo · aguante = memoria/caudal'],
['Conexiones','m · k directas · m + k con intermediario'],
['Disponibilidad','[1 − (1 − A₁)(1 − A₂)] · A<sub>proveedor</sub>']])}`}
];
return {GRP,SABERES,SEC};
};
