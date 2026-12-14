/* ===== Recorrido teórico B · Sistemas interconectados · internet, redes locales e IoT ===== */
LAB.theory=function(h){
const {eq,tip,warn,ev,tbl,fig,det}=h;
const ej=(t,b)=>`<div class="tip">📝 <b>${t}.</b> ${b}</div>`;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const GRP=['Punto de partida','Internet y servicios en línea','Direcciones y subredes','Redes locales y conexión','Velocidad e IoT','Práctica y consulta'];
const SABERES=[
 ['Fundamentos de internet: red de redes, paquetes y modelo TCP/IP','internet','vel','teoria','t'],
 ['Servicios en línea: web, streaming de vídeo, correo web, medios sociales y aplicaciones','servicios','vel','vel','t'],
 ['Direcciones IP, máscaras, direcciones privadas y NAT','direcciones','ip','ip','p'],
 ['Cálculo de subredes y de la máscara para N equipos','subredes','calculos','calculos','p'],
 ['Redes locales y domésticas: tipos y dispositivos','lan','casa','casa','t'],
 ['Tipos de conexión y salida a internet','medios','casa','casa','t'],
 ['Configuración del router: DHCP, puerta de enlace, Wi-Fi y seguridad','router','casa','casa','p'],
 ['Velocidad, latencia y consumo de los servicios en línea','velocidad','vel','vel','p'],
 ['Dispositivos IoT: conexión, almacenamiento y monitorización de datos','iot','iot','iot','p']];
const SEC=[
{id:'inicio',g:0,t:'Ficha de la materia y ruta de estudio',html:()=>`
<p>Este recorrido cubre el bloque B, <b>Sistemas interconectados</b>, de <b>Desarrollo Digital</b>, materia optativa de 1.º de Bachillerato en Castilla-La Mancha (Decreto 83/2022). Se relaciona sobre todo con el criterio de evaluación <b>2.1</b>: diseñar y planificar redes locales aplicando los conocimientos de los sistemas de comunicación alámbrica e inalámbrica, y con el <b>1.2</b>: conectar y gestionar dispositivos en línea siguiendo las normas básicas de seguridad.</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Saberes del bloque B: <b>B.01</b> fundamentos de internet y servicios en línea; <b>B.02</b> redes de dispositivos: configuración local y doméstica, tipos de conexión y salida a internet; <b>B.03</b> dispositivos IoT: conexión, almacenamiento y monitorización de datos.</li>
<li>Es una materia de 1.º de Bachillerato sin prueba de acceso asociada: el laboratorio no incluye simulacro.</li>
<li>Las tasas de los servicios en línea y algunos datos técnicos son <b>orientativos</b>: cambian con la tecnología y con cada proveedor.</li>
<li>El catálogo curricular de la materia está en <b>borrador</b>, pendiente de la conformidad docente. El laboratorio no depende de él.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Internet, sus capas y sus servicios.</li><li>Direcciones IP y máscaras (simulación 1).</li><li>Redes locales, tipos de conexión y configuración del router (simulación 2).</li><li>Velocidad y servicios en línea (simulación 3).</li><li>Internet de las cosas (simulación 4).</li><li>Calculadora, cuestiones resueltas, banco de problemas y test.</li></ol>
<h4>Mapa de saberes</h4><!--MAPA-->`,go:{tab:'ip',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'internet',g:1,t:'Internet: una red de redes',html:()=>`
<p><b>Internet</b> es una red mundial formada por millones de redes interconectadas que usan los mismos protocolos, la familia <b>TCP/IP</b>. Tu red de casa se une a la de tu <b>proveedor de servicios de internet</b> (ISP), y esta a otras redes mediante routers y enlaces de fibra, incluidos cables submarinos.</p>
<p>La información no viaja de una pieza: se divide en <b>paquetes</b>. Cada paquete lleva las direcciones de origen y destino, y los <b>routers</b> lo encaminan salto a salto. Los paquetes de un mismo mensaje pueden seguir caminos distintos y se ordenan al llegar.</p>
${kf(FIG.capas(),'Las cuatro capas del modelo TCP/IP.')}
${tbl(['Capa','Qué hace','Ejemplos'],[
['Aplicación','Servicios que usa la persona','HTTP y HTTPS (web), DNS (nombres), SMTP e IMAP (correo), MQTT (IoT)'],
['Transporte','Comunica dos programas; trocea y reordena','TCP: fiable, reenvía lo perdido · UDP: rápido, sin reenvíos (vídeo en directo, juegos)'],
['Internet','Direcciona y encamina los paquetes','IP (IPv4, IPv6)'],
['Acceso a la red','Envía los bits por el medio físico','Ethernet, Wi-Fi, fibra, 4G y 5G']])}
${tip('Una comparación útil: IP es la dirección postal del edificio y el <b>puerto</b> (80 para la web, 443 para la web segura) es el buzón de cada programa dentro del edificio.')}`,go:{tab:'vel',l:'Ver cómo se reparten los servicios',quiz:'teoria'},k:'B.01'},
{id:'servicios',g:1,t:'Servicios en línea',html:()=>`
<p>Casi todos los servicios de internet siguen el modelo <b>cliente-servidor</b>: un programa cliente (el navegador o una app) pide algo a un servidor, que responde. Antes, el cliente pregunta a un servidor <b>DNS</b> qué dirección IP corresponde al nombre (por ejemplo, <i>www.ejemplo.es</i>).</p>
${kf(FIG.cliente(),'Cliente, DNS y servidor.')}
${tbl(['Servicio','Cómo funciona','Protocolos'],[
['Web','El navegador pide páginas a un servidor; HTTPS cifra la comunicación','HTTP, HTTPS, DNS'],
['Streaming de vídeo','El vídeo llega en trozos y se reproduce mientras se descarga; un búfer guarda unos segundos y la calidad se adapta a la velocidad disponible','HTTPS (vídeo bajo demanda), UDP en directo'],
['Correo web','Se lee en el navegador; los mensajes se guardan en el servidor','SMTP (envío), IMAP (lectura), HTTPS'],
['Medios sociales','Plataformas en las que los usuarios publican y comparten; los datos se guardan en los servidores de la empresa','HTTPS, API'],
['Aplicaciones y nube','Apps que guardan datos y hacen cálculos en servidores remotos; se sincronizan entre dispositivos','HTTPS, API']])}
${warn('Que un servicio sea gratuito no significa que no tenga coste: muchos se financian con los datos y la publicidad. Se trata en los bloques de seguridad y ciudadanía digital.')}`,go:{tab:'vel',l:'Probar los servicios en la Simulación 3',quiz:'vel'},k:'B.01'},
{id:'direcciones',g:2,t:'Direcciones IP, máscaras y NAT',html:()=>`
<p>Una dirección <b>IPv4</b> tiene 32 bits que se escriben como cuatro números de 0 a 255 (cada uno es un octeto de 8 bits). La <b>máscara</b> marca con unos los bits de la parte de <b>red</b> y con ceros los de la parte de <b>equipo</b>. Se escribe con puntos (255.255.255.0) o como <b>prefijo</b>: el número de unos (/24).</p>
${kf(FIG.ipbitsEj(),'192.168.1.37/24: 24 bits de red y 8 de equipo.')}
${tbl(['Dirección','Cómo se obtiene','En 192.168.1.37/24'],[
['De red','IP AND máscara (bits de equipo a 0)','192.168.1.0'],
['De difusión (broadcast)','Bits de equipo a 1: llega a todos los equipos de la red','192.168.1.255'],
['De equipos','Todas las de en medio','192.168.1.1 a 192.168.1.254 (254)']])}
${eq('equipos = 2<sup>32 − prefijo</sup> − 2')}
<p>Dos equipos están en la <b>misma red</b> si su parte de red coincide; entonces se comunican directamente. Si no, necesitan un router.</p>
<h4>Privadas, públicas y NAT</h4>
<p>Las direcciones <b>privadas</b> (10.0.0.0/8, 172.16.0.0/12 y 192.168.0.0/16) solo valen dentro de una red local y se repiten en millones de casas. El router tiene una dirección <b>pública</b>, única en internet, y traduce las privadas a la suya con la <b>NAT</b>. También hay direcciones especiales: 127.0.0.1 (el propio equipo) y 169.254.x.x (un equipo que no ha recibido IP del DHCP).</p>
<h4>IPv6, MAC y puertos</h4>
<ul><li><b>IPv6</b>: 128 bits en ocho grupos hexadecimales (2001:db8::1). Hay direcciones para todos los dispositivos sin necesidad de NAT.</li>
<li><b>MAC</b>: 48 bits grabados en cada tarjeta de red (6 bytes en hexadecimal, como 3C:52:82:1A:F0:07). Identifica la tarjeta dentro de la red local.</li>
<li><b>Puerto</b>: número que identifica el programa (80 HTTP, 443 HTTPS, 53 DNS, 1883 MQTT).</li></ul>`,go:{tab:'ip',l:'Practicar en la Simulación 1',quiz:'ip'},k:'B.02'},
{id:'subredes',g:2,t:'Calcular subredes',html:()=>`
<p>Para calcular la red, la difusión y el rango de una dirección basta con mirar el octeto en el que corta la máscara. El tamaño de cada bloque es 2<sup>bits de equipo</sup>.</p>
${tbl(['Prefijo','Máscara','Bloque','Equipos'],[[24,'255.255.255.0',256,254],[25,'255.255.255.128',128,126],[26,'255.255.255.192',64,62],[27,'255.255.255.224',32,30],[28,'255.255.255.240',16,14],[29,'255.255.255.248',8,6],[30,'255.255.255.252',4,2]].map(r=>['/'+r[0],r[1],String(r[2]),String(r[3])]))}
${ej('Ejemplo: 192.168.10.77/26',`<p>El bloque es 2⁶ = 64: las redes empiezan en .0, .64, .128 y .192. 77 está entre 64 y 127.</p><div class="eqb">red 192.168.10.64 · difusión 192.168.10.127 · equipos .65 a .126 (62)</div>`)}
${ej('Ejemplo: 172.16.45.200/20',`<p>La máscara corta en el tercer octeto: 255.255.240.0. El bloque del tercer octeto es 2⁴ = 16 y 45 está entre 32 y 47.</p><div class="eqb">red 172.16.32.0 · difusión 172.16.47.255 · 4094 equipos</div>`)}
<h4>Máscara para un número de equipos</h4>
<p>Se busca el menor número de bits de equipo h que cumpla 2<sup>h</sup> − 2 ≥ N. El prefijo es 32 − h. Para 50 equipos: 2⁶ − 2 = 62 ≥ 50, así que h = 6 y el prefijo es <b>/26</b>.</p>`,go:{tab:'calculos',l:'Calcular en la calculadora',quiz:'calculos'},k:'B.02'},
{id:'lan',g:3,t:'Redes locales y dispositivos de red',html:()=>`
${tbl(['Tipo','Alcance','Ejemplo'],[
['PAN','Unos metros, dispositivos personales','Auriculares y reloj por Bluetooth'],
['LAN y WLAN','Una casa, un aula o una empresa; con cable o inalámbrica','La red del instituto'],
['WAN','Ciudades, países o el mundo entero','La red del proveedor o internet']])}
${tbl(['Dispositivo','Función'],[
['Router','Une dos redes (la de casa con la del proveedor) y encamina los paquetes; en casa incluye DHCP, NAT, cortafuegos y Wi-Fi'],
['Switch (conmutador)','Conecta equipos por cable dentro de la LAN y envía cada trama solo a su destino'],
['Punto de acceso','Crea la red Wi-Fi y la une a la red de cable'],
['Repetidor, PLC y sistema mesh','Llevan la señal más lejos: el repetidor la reemite, el PLC usa la instalación eléctrica y el mesh coordina varios nodos con una sola red'],
['ONT','Convierte la luz de la fibra en señal eléctrica a la entrada de casa']])}
<p>Casi todas las redes locales tienen <b>topología en estrella</b>: cada equipo se conecta a un switch o a un punto de acceso.</p>`,go:{tab:'casa',l:'Ver una red en la Simulación 2',quiz:'casa'},k:'B.02'},
{id:'medios',g:3,t:'Tipos de conexión y salida a internet',html:()=>`
${tbl(['Medio','Velocidad orientativa','Ventajas e inconvenientes'],[
['Par trenzado Cat 5e','1 Gbit/s hasta 100 m','Barato y estable; el más común en casa'],
['Par trenzado Cat 6 y Cat 6A','Cat 6: 1 Gbit/s (10 Gbit/s hasta unos 55 m) · Cat 6A: 10 Gbit/s hasta 100 m','Para redes más rápidas'],
['Fibra óptica (FTTH)','Cientos de Mbit/s a varios Gbit/s','Luz por vidrio: gran velocidad y distancia, inmune a interferencias'],
['Wi-Fi 2,4 GHz','Decenas a cientos de Mbit/s','Más alcance y atraviesa mejor las paredes; más interferencias'],
['Wi-Fi 5 GHz y 6 GHz','Cientos de Mbit/s a Gbit/s','Más rápida y menos saturada; menos alcance'],
['Datos móviles 4G y 5G','Decenas a cientos de Mbit/s','Movilidad; el contrato limita los datos'],
['Satélite','Decenas a cientos de Mbit/s','Llega a zonas aisladas; más latencia (mucha en órbita geoestacionaria)']])}
<p><b>Salida a internet en casa:</b> la fibra llega a la <b>ONT</b>, el <b>router</b> hace NAT y reparte la conexión por cable y por Wi-Fi. Si un equipo no tiene internet, se revisa por capas: ¿hay enlace (cable o Wi-Fi)?, ¿tiene IP válida?, ¿responde la puerta de enlace?, ¿funciona el DNS?</p>
${tip('Las órdenes <b>ipconfig</b> (Windows) o <b>ip a</b> (Linux) muestran la IP, la máscara y la puerta de enlace; <b>ping</b> comprueba si responde un equipo, y <b>tracert</b> o <b>traceroute</b>, los routers por los que pasa un paquete.')}`,go:{tab:'casa',l:'Diagnosticar en la Simulación 2',quiz:'casa'},k:'B.02'},
{id:'router',g:3,t:'Configurar el router de casa',html:()=>`
<p>El servidor <b>DHCP</b> del router presta a cada dispositivo que lo pide una IP libre de su <b>rango</b>, la máscara, la <b>puerta de enlace</b> (la IP del router) y los servidores <b>DNS</b>. Los equipos que conviene encontrar siempre en la misma dirección (impresoras, cámaras, servidores) llevan una <b>IP fija</b> o una <b>reserva DHCP</b>.</p>
${kf(FIG.casaEj(),'Portátil por DHCP, impresora con IP fija correcta y cámara con una IP de otra red.')}
${tbl(['Error','Síntoma'],[
['IP fija en otra red (192.168.2.30 con el router en 192.168.1.1/24)','Sin red: no ve al router'],
['Puerta de enlace equivocada','Ve la red local, pero no sale a internet'],
['IP repetida','Conflicto: los dos equipos fallan a ratos'],
['IP fija dentro del rango DHCP','Funciona hasta que el router presta esa misma dirección a otro equipo'],
['Rango DHCP demasiado pequeño','Los últimos dispositivos no reciben dirección (aparecen con 169.254.x.x)']])}
<h4>Lista de comprobación de seguridad</h4>
<ul><li>Cambiar la contraseña de administración del router que viene de fábrica.</li>
<li>Cifrado <b>WPA3</b> (o WPA2 si algún equipo no admite WPA3) con una clave larga; nunca WEP ni la red abierta. Desactivar el <b>WPS</b>.</li>
<li>Nombre de red (<b>SSID</b>) que no identifique a la familia ni el modelo del router.</li>
<li><b>Red de invitados</b> separada para las visitas y para los dispositivos IoT.</li>
<li>Actualizar el firmware, desactivar la gestión remota y abrir puertos solo si hace falta.</li></ul>`,go:{tab:'casa',l:'Configurar en la Simulación 2',quiz:'casa'},k:'B.02'},
{id:'velocidad',g:4,t:'Velocidad, latencia y consumo',html:()=>`
<p>La <b>velocidad</b> (ancho de banda) se mide en <b>bits por segundo</b>: kbit/s, Mbit/s, Gbit/s. El tamaño de los archivos, en <b>bytes</b>: 1 byte = 8 bits. Los contratos indican la velocidad de <b>bajada</b> (de internet a ti) y la de <b>subida</b> (de ti a internet), que importa al enviar archivos, en las videollamadas y al publicar contenido.</p>
${eq('t = tamaño (bytes) · 8 / velocidad (bit/s)')}
${ej('2,5 GB a 50 Mbit/s',`<div class="eqb">t = 2,5 · 10⁹ · 8 / (50 · 10⁶) = <b>400 s</b> = 6 min 40 s</div>`)}
<p>La <b>latencia</b> es el tiempo que tarda un paquete en ir y volver (se mide en milisegundos con <i>ping</i>). Importa más que la velocidad en los juegos en línea y en las videollamadas. La <b>fluctuación</b> (jitter) es cuánto varía la latencia.</p>
${kf(FIG.barrasEj(),'Dos vídeos HD, uno 4K y dos videollamadas en una conexión de 100 Mbit/s.')}
${tbl(['Servicio','Tasa orientativa','Datos por hora'],Object.keys(NET.SERV).map(k=>[NET.SERV[k][0],nf(NET.SERV[k][1],2)+' Mbit/s',nf(NET.consumo(NET.SERV[k][1],1),3)+' GB']))}
${eq('datos (GB) = tasa (Mbit/s) · 10⁶ · horas · 3600 / 8 / 10⁹')}
${warn('Cuidado con las unidades: 1 MB = 10⁶ bytes (SI), pero los sistemas operativos suelen contar en MiB (2²⁰ = 1 048 576 bytes). Por eso un disco de 1 TB aparece como unos 931 GiB.')}`,go:{tab:'vel',l:'Repartir la conexión en la Simulación 3',quiz:'vel'},k:'B.01'},
{id:'iot',g:4,t:'Internet de las cosas (IoT)',html:()=>`
<p>El <b>IoT</b> conecta a internet objetos con <b>sensores</b> (temperatura, humedad, movimiento, consumo) y <b>actuadores</b> (relés, motores, válvulas). Los datos siguen una cadena:</p>
${kf(FIG.cadena(),'Del sensor al panel de monitorización.')}
${tbl(['Conexión','Alcance y consumo','Uso típico'],[
['Wi-Fi','Decenas de metros; consumo alto','Cámaras, enchufes inteligentes'],
['Bluetooth de baja energía (BLE)','Unos metros; consumo muy bajo','Pulseras, balizas, sensores del móvil'],
['Zigbee y Thread','Red en malla dentro de casa; bajo consumo','Domótica: luces, termostatos'],
['LoRaWAN y NB-IoT','Kilómetros; muy bajo consumo y poca velocidad','Agricultura, contadores, ciudades']])}
<p>Muchos sistemas usan el protocolo <b>MQTT</b>: los sensores <b>publican</b> sus lecturas en un tema (por ejemplo, <i>invernadero/sensor3/temperatura</i>) en un servidor intermediario (<i>broker</i>), y el panel o la app se <b>suscriben</b> a los temas que les interesan.</p>
<h4>Almacenamiento y monitorización</h4>
<p>Las lecturas se guardan como <b>series temporales</b> (valor y hora) en la nube. Un <b>panel</b> (dashboard) las muestra en gráficas y genera <b>alarmas</b> cuando un valor supera un <b>umbral</b>. El volumen de datos se calcula así:</p>
${eq('mensajes/día = sensores · 86 400 / intervalo (s) · datos/día = mensajes · bytes')}
${kf(FIG.serieEj(),'Lecturas de 24 h con lectura cada 15 min y umbral de 24 ºC.')}
${warn('Los dispositivos IoT son una puerta de entrada habitual para los ataques: cambia sus contraseñas por defecto, actualízalos y conéctalos a una red de invitados separada.')}`,go:{tab:'iot',l:'Monitorizar en la Simulación 4',quiz:'iot'},k:'B.03'},
{id:'resueltos',g:5,t:'Cuestiones resueltas',html:()=>`
${det('1 · Calcula la red, la difusión y el número de equipos de 192.168.10.77/26.',`<div class="eqb">Bloque 2⁶ = 64 ⇒ red <b>192.168.10.64</b> · difusión <b>192.168.10.127</b> · equipos .65 a .126: <b>62</b></div>`)}
${det('2 · ¿Están en la misma red 192.168.1.130/25 y 192.168.1.100/25?',`<div class="eqb">Con /25 hay dos redes: .0 a .127 y .128 a .255. <b>No</b>: 130 está en la segunda y 100 en la primera; necesitan un router.</div>`)}
${det('3 · ¿Cuánto tarda en descargarse un archivo de 2,5 GB a 50 Mbit/s?',`<div class="eqb">t = 2,5 · 10⁹ · 8 / 50 · 10⁶ = <b>400 s</b> (6 min 40 s)</div>`)}
${det('4 · ¿Cuántos datos gasta una película 4K de 2 horas a 25 Mbit/s?',`<div class="eqb">25 · 10⁶ · 7200 / 8 = 22,5 · 10⁹ B = <b>22,5 GB</b></div>`)}
${det('5 · 30 sensores envían 120 bytes cada 5 minutos. ¿Cuántos mensajes y datos generan al día?',`<div class="eqb">mensajes = 30 · 86 400 / 300 = <b>8640</b> · datos = 8640 · 120 = 1 036 800 B ≈ <b>1,04 MB</b> al día</div>`)}
${det('6 · ¿Qué máscara necesita una red de 100 equipos?',`<div class="eqb">2⁷ − 2 = 126 ≥ 100 ⇒ 7 bits de equipo ⇒ <b>/25</b> = 255.255.255.128</div>`)}`},
{id:'banco',g:5,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:5,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Capas TCP/IP','Aplicación · transporte (TCP, UDP) · internet (IP) · acceso a la red'],
['Dirección IPv4','32 bits · red = IP AND máscara · difusión: bits de equipo a 1'],
['Equipos de una red','2<sup>32 − p</sup> − 2 · para N equipos: menor h con 2<sup>h</sup> − 2 ≥ N, prefijo 32 − h'],
['Privadas','10.0.0.0/8 · 172.16.0.0/12 · 192.168.0.0/16 · salen a internet con NAT'],
['Salir a internet','IP válida y única en la red + puerta de enlace = router + DNS'],
['Unidades','1 B = 8 bit · 1 MB = 10⁶ B · 1 MiB = 2²⁰ B'],
['Transferencia','t = bytes · 8 / velocidad'],
['Streaming','GB = Mbit/s · horas · 0,45'],
['IoT','mensajes/día = N · 86 400 / Δt · datos = mensajes · bytes']])}`}
];
return {GRP,SABERES,SEC};
};
