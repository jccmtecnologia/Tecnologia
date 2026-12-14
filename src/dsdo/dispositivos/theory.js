/* ===== Recorrido teórico A · Dispositivos digitales y sistemas operativos ===== */
LAB.theory=function(h){
const {eq,tip,warn,ev,tbl,fig,det}=h;
const ej=(t,b)=>`<div class="tip">📝 <b>${t}.</b> ${b}</div>`;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const GRP=['Punto de partida','Arquitectura y datos','Componentes y montaje','Dispositivos móviles e IoT','Sistemas operativos','Práctica y consulta'];
const SABERES=[
 ['Arquitectura de ordenadores: modelo de Von Neumann, procesador, buses y rendimiento','arquitectura','arq','arq','p'],
 ['Representación de la información: binario, hexadecimal y unidades','datos','datos','datos','p'],
 ['Memoria y almacenamiento: jerarquía, RAM, SSD y discos duros','memoria','datos','datos','t'],
 ['Elementos del ordenador: placa base, conectores y periféricos','placa','montaje','montaje','t'],
 ['Montaje y resolución de problemas','montaje','montaje','montaje','p'],
 ['Dispositivos móviles y conectados (IoT): elementos y aplicaciones','moviles','calculos','teoria','t'],
 ['Sistemas operativos: funciones y tipos','so','so','so','t'],
 ['Instalación: requisitos, firmware, particiones y sistemas de archivos','instalacion','so','so','p'],
 ['Configuración: usuarios, permisos, actualizaciones y copias de seguridad','configuracion','so','so','p']];
const SEC=[
{id:'inicio',g:0,t:'Ficha de la materia y ruta de estudio',html:()=>`
<p>Este recorrido cubre el bloque A, <b>Dispositivos digitales y sistemas operativos</b>, de <b>Desarrollo Digital</b>, materia optativa de 1.º de Bachillerato en Castilla-La Mancha (Decreto 83/2022). Se relaciona con los criterios <b>1.1</b> (identificar y resolver problemas técnicos sencillos analizando componentes y funciones de los dispositivos digitales) y <b>1.3</b> (instalar y mantener sistemas operativos configurando sus características).</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Saberes del bloque A: <b>A.01</b> arquitectura de ordenadores: elementos, montaje y resolución de problemas; <b>A.02</b> dispositivos móviles y conectados (IoT): elementos y aplicaciones; <b>A.03</b> sistemas operativos: tipos, instalación y configuración.</li>
<li>Materia sin prueba de acceso asociada: el laboratorio no incluye simulacro.</li>
<li>Los componentes de la simulación de montaje son <b>ficticios</b>; los requisitos de los sistemas operativos son los mínimos oficiales consultados en diciembre de 2026 y las velocidades, <b>orientativas</b>.</li>
<li>El catálogo curricular de la materia está en <b>borrador</b>, pendiente de la conformidad docente. El laboratorio no depende de él.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Arquitectura y rendimiento (simulación 1).</li><li>Datos, memoria y almacenamiento (simulación 2).</li><li>Componentes, montaje y averías (simulación 3).</li><li>Dispositivos móviles e IoT.</li><li>Sistemas operativos: tipos, instalación y configuración (simulación 4).</li><li>Calculadora, cuestiones resueltas, banco de problemas y test.</li></ol>
<h4>Mapa de saberes</h4><!--MAPA-->`,go:{tab:'arq',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'arquitectura',g:1,t:'Arquitectura de Von Neumann y rendimiento',html:()=>`
<p>Casi todos los ordenadores siguen el modelo de <b>Von Neumann</b>: un procesador, una memoria que guarda a la vez instrucciones y datos, unos dispositivos de entrada y salida, y unos <b>buses</b> que los comunican (de direcciones, de datos y de control).</p>
${kf(FIG.vonNeumannEj(),'Fase de búsqueda: la instrucción viaja de la memoria a la unidad de control.')}
${tbl(['Parte del procesador','Función'],[
['Unidad de control (UC)','Lee las instrucciones, las interpreta y coordina al resto'],
['Unidad aritmético-lógica (ALU)','Hace las operaciones: sumas, comparaciones, operaciones lógicas'],
['Registros','Memorias diminutas y muy rápidas dentro de la CPU; el contador de programa (PC) señala la siguiente instrucción'],
['Caché','Memoria rápida que guarda copias de lo que se usa a menudo, para no esperar a la RAM']])}
<p>Cada instrucción recorre el <b>ciclo de instrucción</b>: búsqueda, decodificación, ejecución y escritura del resultado. El ritmo lo marca el <b>reloj</b>: a 3 GHz hay 3 · 10⁹ ciclos por segundo y cada ciclo dura 1/3 de nanosegundo.</p>
${eq('rendimiento teórico (GIPS) = frecuencia (GHz) · núcleos · instrucciones por ciclo')}
${ej('Ejemplo','Un procesador de 3,5 GHz con 8 núcleos y 4 instrucciones por ciclo: 3,5 · 8 · 4 = <b>112 GIPS</b> como máximo. Una tarea que solo usa un núcleo aprovecha 14 GIPS.')}
${tip('Más GHz no siempre es más rápido: un procesador moderno a 3 GHz puede superar a uno antiguo a 4 GHz porque hace más instrucciones por ciclo y tiene más caché.')}`,go:{tab:'arq',l:'Probar en la Simulación 1',quiz:'arq'},k:'A.01'},
{id:'datos',g:1,t:'Representación de la información',html:()=>`
<p>El ordenador lo guarda todo con <b>bits</b> (0 o 1). Con n bits se forman 2<sup>n</sup> combinaciones: 8 bits (un <b>byte</b>) dan 256 valores, de 0 a 255.</p>
${kf(FIG.bitsEj(),'200 en binario: 11001000.')}
${tbl(['Sistema','Base','Cifras','Uso'],[['Binario','2','0 y 1','Lo que guarda y procesa el hardware'],['Hexadecimal','16','0-9 y A-F','Escribir binario de forma corta: cada cifra son 4 bits (colores #FF8800, direcciones MAC)'],['Octal','8','0-7','Permisos de Linux (754)'],['Decimal','10','0-9','El que usamos las personas']])}
${ej('Pasar 200 a binario','Se divide entre 2 y se leen los restos al revés: 200 → 100 → 50 → 25 → 12 → 6 → 3 → 1, con restos 0 0 0 1 0 0 1 1 ⇒ <b>11001000</b>. En hexadecimal, 1100 1000 = <b>C8</b>.')}
<p><b>Texto:</b> cada carácter tiene un código (ASCII usa 7 bits; <b>Unicode</b> codifica todos los alfabetos y emojis, normalmente con UTF-8, de 1 a 4 bytes por carácter). <b>Imágenes:</b> cada píxel guarda su color; con 24 bits por píxel hay 2²⁴ ≈ 16,7 millones de colores.</p>
${eq('tamaño sin comprimir (bytes) = ancho · alto · bits por píxel / 8')}
${tbl(['Unidad','Sistema internacional (decimal)','Binaria (IEC)'],[['kilo','1 kB = 1000 B','1 KiB = 1024 B'],['mega','1 MB = 10⁶ B','1 MiB = 2²⁰ = 1 048 576 B'],['giga','1 GB = 10⁹ B','1 GiB = 2³⁰ B'],['tera','1 TB = 10¹² B','1 TiB = 2⁴⁰ B']])}
${warn('Los fabricantes anuncian en GB decimales y muchos sistemas operativos cuentan en GiB: una memoria de 64 GB aparece como unos 59,6 GiB. No falta espacio: son unidades distintas.')}`,go:{tab:'datos',l:'Convertir en la Simulación 2',quiz:'datos'},k:'A.01'},
{id:'memoria',g:1,t:'Memoria y almacenamiento',html:()=>`
${kf(FIG.jerarquia(),'Cuanto más cerca de la CPU, más rápida, más cara y más pequeña.')}
${tbl(['Tipo','Características'],[
['RAM','Memoria principal: guarda los programas en ejecución y sus datos. Rápida, pero <b>volátil</b> (se borra al apagar). Tipos actuales: DDR4 y DDR5'],
['ROM y firmware','No volátil. Guarda el firmware (BIOS o UEFI) que arranca el equipo'],
['Disco duro (HDD)','Platos magnéticos que giran: gran capacidad y barato, pero lento y delicado ante golpes'],
['SSD SATA','Memoria flash con la interfaz de los discos: unas 4 veces más rápido que un HDD'],
['SSD NVMe (M.2)','Memoria flash conectada por PCI Express: varios GB/s'],
['Memoria flash externa','Pendrives y tarjetas SD; su velocidad depende también del puerto USB']])}
${eq('ancho de banda de la RAM (GB/s) = MT/s · 8 bytes · canales')}
${ej('DDR4-3200 en doble canal','3200 · 10⁶ · 8 · 2 = <b>51,2 GB/s</b>. Con un solo módulo, la mitad.')}`,go:{tab:'datos',l:'Calcular copias en la Simulación 2',quiz:'datos'},k:'A.01'},
{id:'placa',g:2,t:'Placa base, conectores y periféricos',html:()=>`
<p>La <b>placa base</b> une todos los componentes. Su <b>zócalo</b> (socket) fija qué procesadores admite y su <b>chipset</b>, qué funciones y cuántas conexiones tiene.</p>
${tbl(['Elemento','Para qué sirve'],[
['Zócalo del procesador','Aloja la CPU; cada familia tiene el suyo (AM5, LGA1700, LGA1851…)'],
['Ranuras de memoria (DIMM)','Admiten un único tipo de RAM (DDR4 o DDR5)'],
['Ranuras PCI Express','Tarjeta gráfica y otras tarjetas de ampliación'],
['Conectores M.2 y SATA','Unidades de almacenamiento'],
['Conector de 24 pines y de CPU','Alimentación desde la fuente'],
['Panel trasero','USB, red (RJ45), audio, vídeo (HDMI, DisplayPort)']])}
${tbl(['Periférico','Ejemplos'],[['Entrada','Teclado, ratón, micrófono, escáner, cámara'],['Salida','Monitor, impresora, altavoces'],['Entrada y salida','Pantalla táctil, memoria USB, tarjeta de red'],['Almacenamiento','Disco externo, tarjeta SD']])}
${tbl(['Puerto USB','Velocidad nominal'],[['USB 2.0','480 Mbit/s'],['USB 3.2 Gen 1','5 Gbit/s'],['USB 3.2 Gen 2','10 Gbit/s'],['USB4','40 Gbit/s o más']])}`,go:{tab:'montaje',l:'Montar en la Simulación 3',quiz:'montaje'},k:'A.01'},
{id:'montaje',g:2,t:'Montaje y resolución de problemas',html:()=>`
<h4>Montaje paso a paso</h4>
<ol><li>Trabajar sin corriente y descargar la electricidad estática (pulsera antiestática o tocar metal).</li><li>Colocar el procesador en el zócalo (sin forzar: encaja en una sola posición), la pasta térmica y el disipador.</li><li>Insertar la RAM en las ranuras que indica el manual para el doble canal.</li><li>Instalar el SSD M.2, atornillar la placa en la caja y conectar la fuente (24 pines y CPU).</li><li>Colocar la gráfica, conectar los cables del frontal y comprobar en la UEFI que todo se detecta.</li></ol>
${kf(FIG.montajeEj(),'La placa es DDR4 y la memoria DDR5, y la fuente queda justa.')}
${eq('consumo ≈ CPU + gráfica + resto · fuente ≥ consumo · 1,3')}
<h4>Método para resolver averías</h4>
<ol><li>Describir el síntoma con precisión (¿enciende?, ¿pita?, ¿da imagen?, ¿cuándo falla?).</li><li>Empezar por lo sencillo: cables, enchufes, conexiones.</li><li>Cambiar <b>una sola cosa</b> cada vez y probar.</li><li>Sustituir por una pieza que funciona para confirmar la causa.</li><li>Apuntar lo que se ha hecho y la solución.</li></ol>
${warn('Antes de abrir un portátil o un móvil, desconecta la batería si es posible: un cortocircuito puede dañar la placa o provocar un incendio.')}`,go:{tab:'montaje',l:'Diagnosticar en la Simulación 3',quiz:'montaje'},k:'A.01'},
{id:'moviles',g:3,t:'Dispositivos móviles y conectados (IoT)',html:()=>`
${kf(FIG.movil(),'Elementos de un móvil o una tableta.')}
<p>Un móvil integra en un solo chip (<b>SoC</b>) el procesador, la gráfica y, cada vez más, una <b>NPU</b> para inteligencia artificial. Usa memoria flash, conectividad inalámbrica y muchos <b>sensores</b>. Los dispositivos IoT (relojes, altavoces, enchufes, cámaras, sensores) son ordenadores muy pequeños, a menudo con un <b>microcontrolador</b>, que se conectan a la red para medir o actuar.</p>
${eq('energía (Wh) = capacidad (mAh) · tensión (V) / 1000 · autonomía (h) = Wh / consumo (W)')}
${ej('Batería de un móvil','5000 mAh a 3,85 V = <b>19,25 Wh</b>. Con 1,5 W de consumo medio dura 19,25 / 1,5 ≈ <b>12,8 h</b> de uso.')}
${tbl(['Aplicación','Ejemplos'],[['Hogar','Termostatos, luces, cerraduras, asistentes de voz'],['Salud y deporte','Pulseras, relojes, glucómetros conectados'],['Ciudad y transporte','Aparcamientos, semáforos, bicicletas compartidas'],['Industria y campo','Mantenimiento predictivo, riego, control de invernaderos']])}
${tip('La autonomía se alarga bajando el brillo, cerrando aplicaciones en segundo plano y desactivando la conectividad que no se usa (GPS, Bluetooth, datos móviles).')}`,go:{tab:'calculos',l:'Calcular una batería en la calculadora',quiz:'teoria'},k:'A.02'},
{id:'so',g:4,t:'Sistemas operativos: funciones y tipos',html:()=>`
${kf(FIG.capasSO(),'El sistema operativo hace de intermediario entre las aplicaciones y el hardware.')}
${tbl(['Función','Qué hace'],[['Procesos','Reparte el tiempo de CPU entre los programas'],['Memoria','Asigna RAM a cada programa y la protege'],['Archivos','Organiza los datos en carpetas y sistemas de archivos'],['Entrada y salida','Gestiona los periféricos mediante controladores (drivers)'],['Usuarios y seguridad','Cuentas, permisos, actualizaciones'],['Interfaz','Gráfica (ventanas) o de texto (terminal)']])}
${tbl(['Tipo','Ejemplos'],[['Escritorio','Windows, macOS, distribuciones GNU/Linux (Ubuntu, Debian), ChromeOS'],['Móviles','Android, iOS'],['Servidores','Linux, Windows Server'],['Empotrados y tiempo real','Routers, coches, electrodomésticos, robots']])}
<p>Según su licencia, hay sistemas <b>propietarios</b> (Windows, macOS, iOS) y <b>libres</b> (GNU/Linux), que se pueden usar, estudiar, modificar y compartir. Android parte de un proyecto de código abierto.</p>`,go:{tab:'so',l:'Ir a la Simulación 4',quiz:'so'},k:'A.03'},
{id:'instalacion',g:4,t:'Instalación: requisitos, particiones y sistemas de archivos',html:()=>`
${tbl(['Sistema (mínimos oficiales)','Procesador','RAM','Disco','Otros'],Object.values(DEV.SO).map(s=>[s.n,(s.ghz?nf(s.ghz,0)+' GHz, ':'')+s.nucleos+' núcleo'+(s.nucleos>1?'s':'')+', '+s.arq,s.ram+' GB',s.disco+' GB',(s.tpm?'TPM 2.0, UEFI con arranque seguro':'—')]))}
<p>Los pasos: copia de seguridad, crear un <b>USB de instalación</b>, arrancar desde él (menú de arranque o UEFI), <b>particionar</b>, instalar, y después controladores y actualizaciones.</p>
${kf(FIG.particiones(),'Arranque dual con una partición de datos compartida.')}
${tbl(['Concepto','Explicación'],[['BIOS y UEFI','Firmware que arranca el equipo. UEFI es el moderno: arranque seguro, discos grandes, interfaz gráfica'],['MBR y GPT','Tablas de particiones. GPT (la actual) admite discos de más de 2 TiB y hasta 128 particiones'],['Arranque dual','Dos sistemas en el mismo disco; un gestor de arranque permite elegir al encender'],['Máquina virtual','Un sistema dentro de otro (VirtualBox, Hyper-V): sirve para probar sin tocar el disco']])}
${tbl(['Sistema de archivos','Archivo máximo','Uso típico'],[['FAT32','4 GiB − 1 byte','Compatible con todo, pero no admite archivos grandes'],['exFAT','Sin límite práctico','Pendrives y tarjetas que van de un sistema a otro'],['NTFS','Sin límite práctico','Discos de Windows; macOS solo lo lee'],['ext4','16 TiB','Discos de Linux'],['APFS','Sin límite práctico','Discos de macOS']])}`,go:{tab:'so',l:'Comprobar requisitos en la Simulación 4',quiz:'so'},k:'A.03'},
{id:'configuracion',g:4,t:'Configuración y mantenimiento',html:()=>`
<ul><li><b>Cuentas de usuario:</b> usa una cuenta estándar para el día a día y la de administrador solo para instalar y configurar.</li>
<li><b>Actualizaciones:</b> corrigen fallos de seguridad; conviene dejarlas automáticas.</li>
<li><b>Controladores:</b> los del fabricante del componente suelen ir mejor que los genéricos.</li>
<li><b>Copias de seguridad:</b> regla 3-2-1: tres copias, en dos soportes distintos, una fuera de casa (por ejemplo, en la nube).</li>
<li><b>Espacio y rendimiento:</b> quitar programas del inicio, liberar espacio y vigilar en el administrador de tareas qué consume.</li></ul>
<h4>Permisos en Linux</h4>
<p>Cada archivo tiene permisos de lectura (<b>r</b> = 4), escritura (<b>w</b> = 2) y ejecución (<b>x</b> = 1) para el propietario, el grupo y el resto. Se suman por grupos: rwx = 7, r-x = 5, r-- = 4.</p>
${ej('chmod 754 informe.sh','El propietario lee, escribe y ejecuta (7); el grupo lee y ejecuta (5); el resto solo lee (4): <b>rwxr-xr--</b>.')}
${tip('Órdenes útiles de terminal: <b>ls -l</b> (lista con permisos), <b>chmod</b> (cambia permisos), <b>sudo</b> (ejecuta como administrador), <b>df -h</b> (espacio en disco), <b>top</b> (procesos).')}`,go:{tab:'so',l:'Calcular permisos en la Simulación 4',quiz:'so'},k:'A.03'},
{id:'resueltos',g:5,t:'Cuestiones resueltas',html:()=>`
${det('1 · Pasa 200 a binario y a hexadecimal.',`<div class="eqb">200 = 128 + 64 + 8 = <b>11001000</b>₂ = <b>C8</b>₁₆</div>`)}
${det('2 · ¿Cuánto ocupa sin comprimir una foto de 4000 × 3000 píxeles con 24 bits por píxel?',`<div class="eqb">4000 · 3000 · 24 / 8 = 36 000 000 B = <b>36 MB</b></div>`)}
${det('3 · ¿Cuál es el rendimiento teórico de un procesador de 3,5 GHz, 8 núcleos y 4 instrucciones por ciclo?',`<div class="eqb">3,5 · 8 · 4 = <b>112 GIPS</b></div>`)}
${det('4 · ¿Qué ancho de banda tiene la memoria DDR4-3200 en doble canal?',`<div class="eqb">3200 · 10⁶ · 8 · 2 = <b>51,2 GB/s</b></div>`)}
${det('5 · Una batería de 5000 mAh y 3,85 V alimenta un móvil que gasta 1,5 W. ¿Cuánto dura?',`<div class="eqb">5000 · 3,85 / 1000 = 19,25 Wh · 19,25 / 1,5 = <b>12,83 h</b></div>`)}
${det('6 · ¿Qué permisos son 640 en Linux?',`<div class="eqb">6 = rw-, 4 = r--, 0 = --- ⇒ <b>rw-r-----</b>: el propietario lee y escribe, el grupo solo lee y el resto no tiene acceso</div>`)}`},
{id:'banco',g:5,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:5,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Von Neumann','CPU (UC, ALU, registros) + memoria + E/S + buses · búsqueda, decodificación, ejecución, escritura'],
['Rendimiento','GIPS = GHz · núcleos · IPC · t<sub>ciclo</sub> = 1/f'],
['Bits','n bits ⇒ 2<sup>n</sup> valores · 1 byte = 8 bits · 1 cifra hexadecimal = 4 bits'],
['Unidades','1 MB = 10⁶ B · 1 MiB = 2²⁰ B · GiB = GB · 10⁹ / 2³⁰'],
['Imagen','bytes = ancho · alto · bpp / 8'],
['RAM','GB/s = MT/s · 8 · canales'],
['Fuente','consumo · 1,3 y tamaño comercial siguiente'],
['Batería','Wh = mAh · V / 1000 · h = Wh / W'],
['Permisos','r = 4 · w = 2 · x = 1 · propietario, grupo, otros'],
['Sistemas de archivos','FAT32 &lt; 4 GiB · exFAT para pendrives · NTFS Windows · ext4 Linux · APFS macOS']])}`}
];
return {GRP,SABERES,SEC};
};
