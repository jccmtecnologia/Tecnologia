/* ===== Ayuda didáctica · textos del laboratorio de redes y sistemas interconectados ===== */
LAB.help=(function(){
const V={
 ipIn:{n:'Dirección IP del equipo',s:'IP',u:'—',c:'n',t:'Cuatro números de 0 a 255 separados por puntos (32 bits). Identifica al equipo dentro de su red.'},
 ipP:{n:'Prefijo de la máscara',s:'/p',u:'bits',c:'p',t:'Cuántos bits de la izquierda forman la parte de red. /24 equivale a la máscara 255.255.255.0. Cuanto mayor es el prefijo, más pequeña es la red.'},
 ip2:{n:'Dirección de otro equipo',s:'IP₂',u:'—',c:'n',t:'Se compara su parte de red con la del primer equipo para saber si se comunican directamente.'},
 rtIp:{n:'IP del router',s:'GW',u:'—',c:'e',t:'Dirección del router en la red local. Es la puerta de enlace que deben usar los equipos para salir a internet.'},
 rtP:{n:'Máscara de la red local',s:'/p',u:'bits',c:'p',t:'Tamaño de la red doméstica. Con /24 caben 254 equipos; con /28, solo 14.'},
 rtIni:{n:'Inicio del rango DHCP',s:'—',u:'—',c:'t',t:'Último número de la primera dirección que reparte automáticamente el router.'},
 rtFin:{n:'Fin del rango DHCP',s:'—',u:'—',c:'t',t:'Último número de la última dirección que reparte el router. Las IP fijas conviene ponerlas fuera de este rango.'},
 csEsc:{n:'Escenario de partida',s:'—',u:'—',c:'n',t:'Carga una configuración completa: una correcta, otra con cuatro errores típicos y una red /28 casi sin direcciones.'},
 vlB:{n:'Velocidad de bajada contratada',s:'B',u:'Mbit/s',c:'e',t:'Velocidad máxima de bajada de la conexión. Se reparte entre todos los servicios que se usan a la vez.'},
 vlSd:{n:'Vídeos SD',s:'—',u:'—',c:'p',t:'Vídeos en definición estándar a la vez (unos 3 Mbit/s cada uno).'},
 vlHd:{n:'Vídeos HD',s:'—',u:'—',c:'p',t:'Vídeos en alta definición a la vez (unos 5 Mbit/s cada uno).'},
 vlUhd:{n:'Vídeos 4K',s:'—',u:'—',c:'p',t:'Vídeos en ultra alta definición a la vez (unos 25 Mbit/s cada uno).'},
 vlLl:{n:'Videollamadas',s:'—',u:'—',c:'p',t:'Videollamadas en grupo a la vez (unos 3 Mbit/s de bajada cada una).'},
 vlJu:{n:'Juegos en línea',s:'—',u:'—',c:'p',t:'Partidas en línea a la vez. Gastan poca velocidad (unos 3 Mbit/s), pero necesitan poca latencia.'},
 vlMu:{n:'Música',s:'—',u:'—',c:'p',t:'Reproducciones de música a la vez (unos 0,32 Mbit/s cada una).'},
 vlA:{n:'Archivo que se descarga',s:'—',u:'GB',c:'t',t:'Tamaño del archivo que se descarga mientras se usan los demás servicios. 1 GB son 8 Gbit.'},
 itS:{n:'Sensores',s:'N',u:'—',c:'p',t:'Número de sensores que envían lecturas al servidor.'},
 itInt:{n:'Intervalo entre lecturas',s:'Δt',u:'s',c:'t',t:'Cada cuánto envía cada sensor una lectura. Intervalos cortos dan más detalle, pero más datos y más consumo de batería.'},
 itB:{n:'Tamaño de cada mensaje',s:'b',u:'bytes',c:'p',t:'Bytes de cada envío: el dato, la hora, el identificador del sensor y las cabeceras del protocolo.'},
 itBase:{n:'Temperatura media',s:'T',u:'ºC',c:'e',t:'Temperatura media del lugar donde está el sensor 1.'},
 itA:{n:'Variación diaria',s:'A',u:'ºC',c:'e',t:'Cuánto sube la temperatura en las horas de más calor y cuánto baja de madrugada respecto a la media.'},
 itU:{n:'Umbral de alarma',s:'U',u:'ºC',c:'q',t:'Si una lectura lo supera, el panel genera una alarma.'},
 c1v:{n:'Valor',s:'—',u:'—',c:'e',t:'Cantidad de datos que quieres convertir.'},c1de:{n:'Unidad de partida',s:'—',u:'—',c:'n',t:'bit, byte o sus múltiplos decimales (kB, MB…) o binarios (KiB, MiB…).'},c1a:{n:'Unidad de llegada',s:'—',u:'—',c:'n',t:'Unidad a la que se convierte.'},
 c2t:{n:'Tamaño del archivo',s:'—',u:'—',c:'e',t:'Tamaño de lo que se transfiere.'},c2u:{n:'Unidad del tamaño',s:'—',u:'—',c:'n',t:'MB y GB son decimales; MiB y GiB, binarias.'},c2v:{n:'Velocidad',s:'v',u:'Mbit/s',c:'t',t:'Velocidad de la transferencia en megabits por segundo.'},
 c3ip:{n:'Dirección IP',s:'IP',u:'—',c:'n',t:'Dirección de la que se calcula la subred.'},c3p:{n:'Prefijo o máscara',s:'/p',u:'—',c:'p',t:'Escribe el prefijo (20) o la máscara con puntos (255.255.240.0).'},
 c4n:{n:'Equipos',s:'N',u:'—',c:'p',t:'Número de equipos que tiene que admitir la red.'},
 c5r:{n:'Tasa del vídeo',s:'r',u:'Mbit/s',c:'t',t:'Tasa de bits del vídeo o servicio.'},c5h:{n:'Horas al día',s:'h',u:'h',c:'t',t:'Horas de uso al día.'},c5d:{n:'Días',s:'d',u:'—',c:'t',t:'Días de uso.'},
 c6s:{n:'Sensores',s:'N',u:'—',c:'p',t:'Sensores del sistema.'},c6i:{n:'Intervalo',s:'Δt',u:'s',c:'t',t:'Segundos entre dos envíos de un mismo sensor.'},c6b:{n:'Bytes por mensaje',s:'b',u:'B',c:'p',t:'Tamaño de cada envío.'}};
['0','1','2','3'].forEach(i=>{V['dvM'+i]={n:'Modo de configuración',s:'—',u:'—',c:'n',t:'Automática: el DHCP del router le da IP, máscara, puerta de enlace y DNS. Fija: se escribe a mano.'};
 V['dvI'+i]={n:'IP fija',s:'IP',u:'—',c:'e',t:'Dirección escrita a mano. Debe estar en la red del router, no repetirse y quedar fuera del rango DHCP.'};
 V['dvG'+i]={n:'Puerta de enlace',s:'GW',u:'—',c:'p',t:'Dirección del router. Si está mal, el equipo ve la red local, pero no sale a internet.'}});
const KPI={};
const THEO={ip:'direcciones',casa:'router',vel:'velocidad',iot:'iot',calculos:'formulario'};
const H={
ip:{icon:'🔢',title:'Simulación 1 · Direcciones IP y máscaras',intro:`<p>Escribe una dirección IPv4 y elige el prefijo de la máscara. Verás sus 32 bits separados en parte de red y parte de equipo, la dirección de red, la de difusión, el rango de equipos y si un segundo equipo está en la misma red.</p>`,vars:['ipIn','ipP','ip2'],tech:`<div class="eqb">red = IP AND máscara · difusión = red con todos los bits de equipo a 1 · equipos = 2<sup>32 − p</sup> − 2 · misma red ⇔ (IP₁ AND máscara) = (IP₂ AND máscara)</div>`},
casa:{icon:'🏠',title:'Simulación 2 · Red doméstica',intro:`<p>Configura el router (su IP, la máscara y el rango DHCP) y cuatro dispositivos. Cada uno puede pedir la IP por DHCP o llevar una IP fija con su puerta de enlace. El diagnóstico explica por qué un equipo no sale a internet.</p>`,vars:['rtIp','rtP','rtIni','rtFin','csEsc','dvM0','dvI0','dvG0'],tech:`<div class="eqb">internet ⇔ IP en la red del router · ni de red ni de difusión · no repetida · puerta de enlace = IP del router · IP fija fuera del rango DHCP para evitar choques</div>`},
vel:{icon:'📶',title:'Simulación 3 · Servicios y velocidad',intro:`<p>Los servicios que se usan a la vez se reparten la velocidad de bajada. Elige cuántos hay de cada tipo, mira si la conexión se satura y cuánto tarda una descarga con la velocidad que queda libre.</p>`,vars:['vlB','vlSd','vlHd','vlUhd','vlLl','vlJu','vlMu','vlA'],tech:`<div class="eqb">ocupada = Σ nᵢ·tasaᵢ · uso = ocupada / contratada · t = tamaño (B) · 8 / velocidad libre (bit/s) · datos por hora (GB) = tasa (Mbit/s) · 3600 / 8 / 1000</div>`},
iot:{icon:'🌡️',title:'Simulación 4 · IoT: datos y monitorización',intro:`<p>Una red de sensores envía lecturas a la nube. Se calcula cuántos mensajes y cuántos datos genera, y el panel muestra las lecturas de un día del sensor 1 con las que superan el umbral de alarma.</p>`,vars:['itS','itInt','itB','itBase','itA','itU'],tech:`<div class="eqb">mensajes/día = N · 86 400 / Δt · datos/día = mensajes · b · tasa media = N · b · 8 / Δt · alarma si T &gt; umbral</div>`},
calculos:{icon:'🧮',title:'Calculadora',intro:`<p>Seis cálculos con su desarrollo: unidades de datos, tiempo de transferencia, subred de una dirección, máscara para N equipos, consumo de streaming y datos de un sistema IoT.</p>`,vars:['c1v','c1de','c1a','c2t','c2u','c2v','c3ip','c3p','c4n','c5r','c5h','c5d','c6s','c6i','c6b'],tech:`<div class="eqb">1 B = 8 bit · 1 MB = 10⁶ B · 1 MiB = 2²⁰ B · t = bits / velocidad · /p ⇒ 2<sup>32 − p</sup> − 2 equipos</div>`},
teoria:{icon:'📖',title:'Recorrido teórico B',intro:`<p>Teoría del bloque B de Desarrollo Digital: internet y sus servicios, direcciones y subredes, redes locales y medios de conexión, configuración del router, velocidad e internet de las cosas, con cuestiones resueltas y banco de problemas.</p>`,vars:[],tech:''},
retos:{icon:'🏆',title:'Retos y test',intro:`<p>Tests de al menos 10 preguntas y retos con datos aleatorios por simulación, y una prueba general que mezcla todo.</p>`,vars:[],tech:''}};
return {V,KPI,THEO,H};
})();
