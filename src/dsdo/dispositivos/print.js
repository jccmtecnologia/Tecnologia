/* ===== Impresión · contenido propio del laboratorio de dispositivos y sistemas operativos ===== */
LAB.print=function(h){
const {eq,tip,warn,ev,tbl2,FIGS}=h;
const RES={
arquitectura:()=>`${FIGS('vonNeumannEj')}${eq('GIPS = GHz · núcleos · IPC · t<sub>ciclo</sub> = 1/f')}<p>UC, ALU, registros y caché. Ciclo: búsqueda, decodificación, ejecución, escritura.</p>`,
datos:()=>`${FIGS('bitsEj')}${eq('n bits ⇒ 2<sup>n</sup> valores · bytes = ancho · alto · bpp / 8')}<p>Binario, hexadecimal (4 bits por cifra) y octal. 1 MB = 10⁶ B; 1 MiB = 2²⁰ B.</p>`,
memoria:()=>`${FIGS('jerarquia')}${eq('GB/s = MT/s · 8 · canales')}<p>RAM volátil; firmware en ROM; HDD, SSD SATA y NVMe.</p>`,
placa:()=>`<p>Zócalo, chipset, ranuras DIMM, PCIe, M.2 y SATA, alimentación y panel trasero. Periféricos de entrada, salida, entrada y salida, y almacenamiento.</p>`,
montaje:()=>`${FIGS('montajeEj')}${eq('fuente ≥ (CPU + gráfica + resto) · 1,3')}<p>Sin corriente y sin estática. Averías: describir el síntoma, empezar por lo sencillo y cambiar una sola cosa cada vez.</p>`,
moviles:()=>`${FIGS('movil')}${eq('Wh = mAh · V / 1000 · h = Wh / W')}`,
so:()=>`${FIGS('capasSO')}<p>Procesos, memoria, archivos, E/S, usuarios e interfaz. Escritorio, móviles, servidores y empotrados; libres y propietarios.</p>`,
instalacion:()=>`${FIGS('particiones')}<p>Requisitos, USB de instalación, UEFI, GPT, arranque dual. FAT32 &lt; 4 GiB, exFAT, NTFS, ext4, APFS.</p>`,
configuracion:()=>`<p>Cuenta estándar, actualizaciones, controladores, copias 3-2-1. Permisos: r = 4, w = 2, x = 1.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['200 en binario','11001000 = C8'],['Foto 4000 × 3000 a 24 bits','36 MB'],['3,5 GHz · 8 núcleos · IPC 4','112 GIPS'],['DDR4-3200 doble canal','51,2 GB/s'],['5000 mAh, 3,85 V, 1,5 W','12,83 h'],['Permisos 640','rw-r-----']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Desarrollo Digital · A · Dispositivos digitales y sistemas operativos</div><h1>Dispositivos y sistemas operativos</h1><p class="pr-sub">Arquitectura de ordenadores, datos y almacenamiento, montaje y averías, dispositivos móviles e IoT, y sistemas operativos.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.vonNeumann(-1)}<div class="pr-strip"><div><b>CPU</b>GHz · núcleos · IPC</div><div><b>Datos</b>n bits = 2<sup>n</sup></div><div><b>Permisos</b>r 4 · w 2 · x 1</div></div></div>
 <div class="pr-foot">Material didáctico original del laboratorio de dispositivos de Desarrollo Digital (1.º Bachillerato, Castilla-La Mancha). Catálogo curricular en borrador, pendiente de la conformidad docente. Componentes ficticios; requisitos y velocidades orientativos.</div></div>`};
return {RES,cover,figCaps:{vonNeumannEj:'Fase de búsqueda en la arquitectura de Von Neumann.',bitsEj:'El número 200 en binario.',jerarquia:'Jerarquía de memoria.',montajeEj:'Montaje con memoria incompatible y fuente justa.',movil:'Elementos de un dispositivo móvil.',capasSO:'Capas de un sistema operativo.',particiones:'Particiones con arranque dual.'},
 resIntro:'<h2>Ficha · Dispositivos y sistemas operativos</h2><p>Bloque A de Desarrollo Digital (1.º Bachillerato), criterios 1.1 y 1.3.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Dispositivos y sistemas operativos · Desarrollo Digital · Castilla-La Mancha',mapHead:'Saber básico'};
};
