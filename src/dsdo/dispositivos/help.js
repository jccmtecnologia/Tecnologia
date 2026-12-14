/* ===== Ayuda didáctica · textos del laboratorio de dispositivos y sistemas operativos ===== */
LAB.help=(function(){
const V={
 arGhz:{n:'Frecuencia del procesador',s:'f',u:'GHz',c:'t',t:'Ciclos de reloj por segundo. 1 GHz son mil millones de ciclos por segundo.'},
 arN:{n:'Núcleos',s:'N',u:'—',c:'p',t:'Procesadores independientes dentro del mismo chip. Solo ayudan si el programa reparte el trabajo entre ellos.'},
 arIpc:{n:'Instrucciones por ciclo',s:'IPC',u:'—',c:'p',t:'Cuántas instrucciones completa cada núcleo en un ciclo, de media. Depende del diseño del procesador.'},
 arMts:{n:'Memoria RAM',s:'—',u:'MT/s',c:'n',t:'Tipo y velocidad de la memoria: DDR5-5600 hace 5600 millones de transferencias por segundo.'},
 arCan:{n:'Canales de memoria',s:'—',u:'—',c:'n',t:'Con dos módulos iguales la memoria trabaja en doble canal y duplica el ancho de banda.'},
 daN:{n:'Número decimal',s:'n',u:'—',c:'e',t:'Número entero de 0 a 65 535 (16 bits) que se pasa a binario, hexadecimal y octal.'},
 daRes:{n:'Resolución de la foto',s:'—',u:'px',c:'n',t:'Píxeles de ancho por píxeles de alto.'},
 daBpp:{n:'Profundidad de color',s:'bpp',u:'bits',c:'p',t:'Bits que se guardan por píxel. Con 24 bits (8 por canal rojo, verde y azul) hay más de 16 millones de colores.'},
 daCap:{n:'Capacidad de la memoria',s:'—',u:'GB',c:'n',t:'Capacidad anunciada por el fabricante, en GB decimales.'},
 daRsv:{n:'Reservado por el sistema',s:'—',u:'GB',c:'t',t:'Espacio ocupado por el sistema operativo y las aplicaciones.'},
 daIf:{n:'Interfaz de la copia',s:'—',u:'MB/s',c:'n',t:'Conexión por la que se copian los datos. La velocidad real orientativa limita la copia.'},
 daGb:{n:'Datos que se copian',s:'—',u:'GB',c:'e',t:'Cantidad de datos de la copia.'},
 mtCpu:{n:'Procesador',s:'—',u:'—',c:'n',t:'Modelos ficticios con su zócalo, su consumo (TDP) y la memoria que admiten.'},
 mtPlaca:{n:'Placa base',s:'—',u:'—',c:'n',t:'Su zócalo debe coincidir con el del procesador y sus ranuras admiten un tipo de memoria.'},
 mtRam:{n:'Memoria RAM',s:'—',u:'—',c:'n',t:'DDR4 y DDR5 tienen muescas distintas: no encajan en la ranura de la otra.'},
 mtGpu:{n:'Tarjeta gráfica',s:'—',u:'W',c:'n',t:'Una gráfica dedicada consume mucho; los procesadores con gráfica integrada no la necesitan para el uso básico.'},
 mtFuente:{n:'Fuente de alimentación',s:'—',u:'W',c:'e',t:'Potencia máxima que entrega. Conviene un margen de al menos un 30 % sobre el consumo.'},
 avSint:{n:'Síntoma',s:'—',u:'—',c:'n',t:'Lo que se observa al encender el equipo.'},
 avCausa:{n:'Causa',s:'—',u:'—',c:'n',t:'Elige la causa más probable antes de ver el orden de comprobación.'},
 soGhz:{n:'Frecuencia del procesador',s:'f',u:'GHz',c:'t',t:'Frecuencia base del procesador del equipo.'},
 soN:{n:'Núcleos',s:'N',u:'—',c:'p',t:'Núcleos del procesador del equipo.'},
 soRam:{n:'RAM',s:'—',u:'GB',c:'p',t:'Memoria RAM instalada.'},
 soDisco:{n:'Disco libre',s:'—',u:'GB',c:'p',t:'Espacio libre para instalar el sistema.'},
 soTpm:{n:'TPM 2.0',s:'—',u:'—',c:'n',t:'Chip de seguridad que guarda claves de cifrado. Windows 11 lo exige.'},
 soUefi:{n:'UEFI con arranque seguro',s:'—',u:'—',c:'n',t:'Firmware moderno que sustituye a la BIOS y solo arranca cargadores firmados.'},
 fsTam:{n:'Archivo más grande',s:'—',u:'GB',c:'e',t:'Tamaño del archivo mayor que se va a guardar. FAT32 no admite archivos de 4 GiB o más.'},
 fsWin:{n:'Windows',s:'—',u:'—',c:'n',t:'La unidad debe leerse y escribirse en Windows.'},fsMac:{n:'macOS',s:'—',u:'—',c:'n',t:'La unidad debe leerse y escribirse en macOS.'},fsLin:{n:'Linux',s:'—',u:'—',c:'n',t:'La unidad debe leerse y escribirse en Linux.'},
 c1n:{n:'Número decimal',s:'n',u:'—',c:'e',t:'Entero que se pasa a binario, hexadecimal y octal.'},
 c2w:{n:'Ancho',s:'w',u:'px',c:'p',t:'Píxeles de ancho.'},c2h:{n:'Alto',s:'h',u:'px',c:'p',t:'Píxeles de alto.'},c2b:{n:'Bits por píxel',s:'bpp',u:'bits',c:'p',t:'Profundidad de color.'},
 c3m:{n:'Velocidad de la memoria',s:'—',u:'MT/s',c:'t',t:'Millones de transferencias por segundo (el número que acompaña a DDR4 o DDR5).'},c3c:{n:'Canales',s:'—',u:'—',c:'p',t:'1 con un módulo; 2 con dos módulos iguales.'},
 c4m:{n:'Capacidad de la batería',s:'Q',u:'mAh',c:'e',t:'Carga que almacena la batería.'},c4v:{n:'Tensión nominal',s:'V',u:'V',c:'e',t:'Tensión de la batería (3,7 a 3,85 V en un móvil).'},c4w:{n:'Consumo medio',s:'P',u:'W',c:'t',t:'Potencia media que gasta el dispositivo.'},
 c5c:{n:'Procesador',s:'—',u:'W',c:'p',t:'Consumo del procesador (TDP).'},c5g:{n:'Gráfica',s:'—',u:'W',c:'p',t:'Consumo de la tarjeta gráfica.'},c5o2:{n:'Resto',s:'—',u:'W',c:'p',t:'Placa, memoria, discos y ventiladores.'},
 c6p:{n:'Permisos',s:'—',u:'—',c:'n',t:'Tres cifras octales (754) o nueve caracteres (rwxr-xr--).'}};
['U','G','O'].forEach((q,i)=>['r','w','x'].forEach(b=>{V['pm'+q+b]={n:['Propietario','Grupo','Otros'][i]+': '+{r:'leer',w:'escribir',x:'ejecutar'}[b],s:b,u:'—',c:'n',t:{r:'Permite leer el archivo (r = 4).',w:'Permite modificarlo (w = 2).',x:'Permite ejecutarlo como programa; en una carpeta, entrar en ella (x = 1).'}[b]}}));
const KPI={};
const THEO={arq:'arquitectura',datos:'datos',montaje:'montaje',so:'so',calculos:'formulario'};
const H={
arq:{icon:'🧠',title:'Simulación 1 · Arquitectura y rendimiento',intro:`<p>Sigue el ciclo de instrucción en la arquitectura de Von Neumann y calcula el rendimiento teórico del procesador y el ancho de banda de la memoria RAM.</p>`,vars:['arGhz','arN','arIpc','arMts','arCan'],tech:`<div class="eqb">ciclo: búsqueda → decodificación → ejecución → escritura · t<sub>ciclo</sub> = 1/f · GIPS = GHz · núcleos · IPC · ancho de banda = MT/s · 8 B · canales</div>`},
datos:{icon:'💾',title:'Simulación 2 · Datos y almacenamiento',intro:`<p>Convierte un número a binario y hexadecimal, calcula el tamaño de una foto sin comprimir, cuántas caben en una memoria y cuánto tarda una copia según la interfaz.</p>`,vars:['daN','daRes','daBpp','daCap','daRsv','daIf','daGb'],tech:`<div class="eqb">bits = ⌊log₂ n⌋ + 1 · bytes = ancho · alto · bpp / 8 · GiB = GB · 10⁹ / 2³⁰ · t = datos / velocidad real</div>`},
montaje:{icon:'🔧',title:'Simulación 3 · Montaje y averías',intro:`<p>Elige los componentes y comprueba el zócalo, la memoria y la potencia de la fuente. Después diagnostica averías típicas por su síntoma.</p>`,vars:['mtCpu','mtPlaca','mtRam','mtGpu','mtFuente','avSint','avCausa'],tech:`<div class="eqb">zócalo CPU = zócalo placa · tipo de RAM = el de la placa · consumo = CPU + gráfica + ${DEV.OTROS} W · fuente ≥ consumo · 1,3</div>`},
so:{icon:'🐧',title:'Simulación 4 · Sistemas operativos',intro:`<p>Comprueba si un equipo cumple los requisitos mínimos de tres sistemas operativos, elige el sistema de archivos de un pendrive y calcula los permisos de un archivo en Linux.</p>`,vars:['soGhz','soN','soRam','soDisco','soTpm','soUefi','fsTam','fsWin','fsMac','fsLin','pmUr','pmUw','pmUx'],tech:`<div class="eqb">FAT32: archivos &lt; 4 GiB · exFAT: sin límite práctico y compatible · permisos: r = 4, w = 2, x = 1 por propietario, grupo y otros</div>`},
calculos:{icon:'🧮',title:'Calculadora',intro:`<p>Seis cálculos con su desarrollo: cambio de base, tamaño de una imagen, ancho de banda de la RAM, autonomía de una batería, fuente de alimentación y permisos de Linux.</p>`,vars:['c1n','c2w','c2h','c2b','c3m','c3c','c4m','c4v','c4w','c5c','c5g','c5o2','c6p'],tech:`<div class="eqb">Wh = mAh · V / 1000 · horas = Wh / W · bytes = w · h · bpp / 8</div>`},
teoria:{icon:'📖',title:'Recorrido teórico A',intro:`<p>Teoría del bloque A de Desarrollo Digital: arquitectura de ordenadores, representación de la información, memoria y almacenamiento, montaje y averías, dispositivos móviles e IoT, y sistemas operativos, con cuestiones resueltas y banco de problemas.</p>`,vars:[],tech:''},
retos:{icon:'🏆',title:'Retos y test',intro:`<p>Tests de al menos 10 preguntas y retos con datos aleatorios por simulación, y una prueba general que mezcla todo.</p>`,vars:[],tech:''}};
return {V,KPI,THEO,H};
})();
