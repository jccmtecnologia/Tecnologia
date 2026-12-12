/* ===== Motor del laboratorio de dispositivos: numeración, rendimiento, almacenamiento, montaje, energía y sistemas operativos =====
   Funciones puras: las usan las simulaciones, la calculadora, los retos y el banco. tools/test_dsdo_dispositivos.py las compara
   con modelos independientes en Python. */
const DEV=(function(){
/* ---------- numeración ---------- */
const bits=n=>n<=0?1:Math.floor(Math.log2(n))+1;
function base(n){return {dec:n,bin:n.toString(2),hex:n.toString(16).toUpperCase(),oct:n.toString(8),bits:bits(n),bytes:Math.ceil(bits(n)/8)}}
/* número de valores distintos con b bits y valor máximo */
const valores=b=>2**b;
/* ---------- rendimiento ---------- */
/* instrucciones por segundo teóricas (miles de millones): frecuencia (GHz) · núcleos · instrucciones por ciclo */
const gips=(ghz,nucleos,ipc)=>ghz*nucleos*ipc;
/* ancho de banda de la RAM (GB/s): MT/s · 8 bytes (bus de 64 bits) · canales */
const ramBW=(mts,canales)=>mts*1e6*8*canales/1e9;
/* ---------- almacenamiento ---------- */
const imagen=(w,h,bpp)=>w*h*bpp/8;   // bytes de una imagen sin comprimir
/* interfaces: [nombre, velocidad nominal (Gbit/s), velocidad real orientativa (MB/s)] */
const IF={usb2:['USB 2.0',0.48,35],usb5:['USB 3.2 Gen 1 (5 Gbit/s)',5,400],usb10:['USB 3.2 Gen 2 (10 Gbit/s)',10,900],hdd:['Disco duro HDD (SATA)',6,150],sata:['SSD SATA III',6,550],nvme3:['SSD NVMe PCIe 3.0 ×4',31.5,3500],nvme4:['SSD NVMe PCIe 4.0 ×4',63,7000]};
const copia=(bytes,k)=>bytes/(IF[k][2]*1e6);   // segundos
/* cuántos archivos caben: capacidad anunciada en GB (decimal), parte reservada por el sistema en GB */
const caben=(capGB,reservaGB,bytes)=>Math.max(0,Math.floor((capGB-reservaGB)*1e9/bytes));
const gib=gb=>gb*1e9/2**30;   // lo que muestra el sistema operativo
/* ---------- montaje ---------- */
const CPU={a:['Procesador A · AM5 · 65 W','AM5',65,'DDR5'],b:['Procesador B · AM5 · 120 W','AM5',120,'DDR5'],c:['Procesador C · LGA1700 · 65 W','LGA1700',65,'DDR4/DDR5'],d:['Procesador D · LGA1851 · 125 W','LGA1851',125,'DDR5']};
const PLACA={a:['Placa AM5 · DDR5','AM5','DDR5'],b:['Placa LGA1700 · DDR4','LGA1700','DDR4'],c:['Placa LGA1700 · DDR5','LGA1700','DDR5'],d:['Placa LGA1851 · DDR5','LGA1851','DDR5']};
const RAM={ddr4:'DDR4',ddr5:'DDR5'};
const GPU={no:['Sin gráfica dedicada (integrada)',0],baja:['Gráfica de gama media · 160 W',160],alta:['Gráfica de gama alta · 320 W',320]};
const FUENTES=[350,450,550,650,750,850,1000,1200];
const OTROS=60;   // placa, memoria, discos, ventiladores y USB (W, orientativo)
/* potencia total y fuente recomendada (margen del 30 % y tamaño comercial siguiente) */
function potencia(cpuW,gpuW){const t=cpuW+gpuW+OTROS,m=t*1.3;return {total:t,margen:m,recomendada:FUENTES.find(f=>f>=m)||null}}
/* comprobación de un montaje: c = {cpu, placa, ram, gpu, fuente} → lista de [nivel, texto] y nivel global */
function montaje(c){const cp=CPU[c.cpu],pl=PLACA[c.placa],g=GPU[c.gpu],p=potencia(cp[2],g[1]),r=[];
 r.push(cp[1]===pl[1]?['ok',`Zócalo compatible: ${cp[1]}.`]:['error',`El procesador es ${cp[1]} y la placa ${pl[1]}: el zócalo no coincide.`]);
 r.push(RAM[c.ram]===pl[2]?['ok',`La memoria ${RAM[c.ram]} es la que admite la placa.`]:['error',`La placa admite ${pl[2]} y la memoria es ${RAM[c.ram]}: no encaja en las ranuras.`]);
 if(cp[3].indexOf(pl[2])<0)r.push(['error',`El procesador no trabaja con memoria ${pl[2]}.`]);
 r.push(c.fuente<p.total?['error',`La fuente de ${c.fuente} W no llega al consumo estimado (${p.total} W): el equipo se apagará con carga.`]:
  c.fuente<p.margen?['aviso',`La fuente de ${c.fuente} W cubre el consumo (${p.total} W), pero sin el margen del 30 % (${Math.round(p.margen)} W).`]:['ok',`Fuente suficiente: ${c.fuente} W para ${p.total} W de consumo estimado.`]);
 const nivel=r.some(x=>x[0]==='error')?'error':r.some(x=>x[0]==='aviso')?'aviso':'ok';
 return {r,nivel,p}}
/* ---------- averías: síntoma → causa más probable y orden de comprobación ---------- */
const AVERIA={
 nada:{s:'No enciende: ni luces ni ventiladores',c:'fuente',p:['Comprobar el enchufe, el interruptor de la fuente y el cable.','Probar con otra fuente o con otro cargador.','Revisar el conector de 24 pines de la placa.']},
 pitidos:{s:'Enciende, pita y no da imagen',c:'ram',p:['Consultar el código de pitidos en el manual de la placa.','Quitar y volver a colocar la memoria RAM, módulo a módulo.','Probar con un solo módulo en la ranura indicada.']},
 imagen:{s:'Enciende sin pitidos, pero la pantalla está negra',c:'video',p:['Comprobar que el cable va a la salida de la gráfica y no a la de la placa.','Probar otro cable o monitor.','Volver a asentar la tarjeta gráfica y su alimentación.']},
 sinso:{s:'Dice que no encuentra el sistema operativo',c:'disco',p:['Entrar en la UEFI y comprobar que el disco aparece.','Revisar el orden de arranque.','Comprobar cables o el SSD M.2; si el disco falla, reinstalar el sistema y recuperar la copia de seguridad.']},
 apaga:{s:'Se apaga solo al jugar o con mucha carga',c:'calor',p:['Medir la temperatura del procesador.','Limpiar el polvo de ventiladores y disipador.','Renovar la pasta térmica y comprobar que la fuente es suficiente.']},
 lento:{s:'Arranca, pero va muy lento',c:'software',p:['Mirar en el administrador de tareas qué consume CPU, memoria o disco.','Quitar programas del inicio y analizar en busca de malware.','Comprobar el espacio libre del disco y valorar más RAM o un SSD.']}};
const CAUSA={fuente:'Alimentación (fuente, cargador o cable)',ram:'Memoria RAM',video:'Salida de vídeo o tarjeta gráfica',disco:'Disco o arranque',calor:'Temperatura (refrigeración)',software:'Software: programas, malware o falta de recursos'};
/* ---------- energía de dispositivos móviles e IoT ---------- */
const wh=(mah,v)=>mah*v/1000;
const autonomia=(mah,v,w)=>wh(mah,v)/w;   // horas
/* ---------- sistemas operativos ---------- */
/* requisitos mínimos oficiales (consultados en diciembre de 2026; orientativos) */
const SO={
 win11:{n:'Windows 11',ghz:1,nucleos:2,ram:4,disco:64,tpm:true,uefi:true,arq:'x86-64 o ARM64'},
 ubuntu:{n:'Ubuntu Desktop 26.04 LTS',ghz:2,nucleos:2,ram:6,disco:25,tpm:false,uefi:false,arq:'x86-64'},
 flex:{n:'ChromeOS Flex',ghz:0,nucleos:1,ram:4,disco:16,tpm:false,uefi:false,arq:'x86-64'}};
/* equipo: {ghz, nucleos, ram, disco (GB libres), tpm, uefi} → lista de requisitos incumplidos */
function requisitos(so,e){const r=SO[so],f=[];
 if(e.ghz<r.ghz)f.push(`procesador de ${String(e.ghz).replace('.',',')} GHz (pide ${r.ghz} GHz)`);
 if(e.nucleos<r.nucleos)f.push(`${e.nucleos} núcleo${e.nucleos>1?'s':''} (pide ${r.nucleos})`);
 if(e.ram<r.ram)f.push(`${e.ram} GB de RAM (pide ${r.ram} GB)`);
 if(e.disco<r.disco)f.push(`${e.disco} GB libres (pide ${r.disco} GB)`);
 if(r.tpm&&!e.tpm)f.push('sin TPM 2.0');
 if(r.uefi&&!e.uefi)f.push('sin UEFI con arranque seguro');
 return f}
/* sistemas de archivos: tamaño máximo de archivo (bytes) y compatibilidad nativa de lectura y escritura */
const FS={fat32:{n:'FAT32',max:2**32-1,win:'sí',mac:'sí',lin:'sí'},exfat:{n:'exFAT',max:Infinity,win:'sí',mac:'sí',lin:'sí'},ntfs:{n:'NTFS',max:Infinity,win:'sí',mac:'solo lectura',lin:'sí'},ext4:{n:'ext4',max:16*2**40,win:'no',mac:'no',lin:'sí'},apfs:{n:'APFS',max:Infinity,win:'no',mac:'sí',lin:'no'}};
/* sistemas que admiten un archivo de 'bytes' y se leen y escriben en todos los sistemas pedidos (sis: ['win','mac','lin']) */
const fsValidos=(bytes,sis)=>Object.keys(FS).filter(k=>bytes<=FS[k].max&&sis.every(s=>FS[k][s]==='sí'));
/* permisos de Linux: [u,g,o] cada uno {r,w,x} → octal y simbólico */
const oct=p=>p.map(t=>(t.r?4:0)+(t.w?2:0)+(t.x?1:0)).join('');
const sim=o=>String(o).split('').map(d=>{d=+d;return (d&4?'r':'-')+(d&2?'w':'-')+(d&1?'x':'-')}).join('');
const desdeSim=s=>s.match(/.{3}/g).map(t=>(t[0]==='r'?4:0)+(t[1]==='w'?2:0)+(t[2]==='x'?1:0)).join('');
return {bits,base,valores,gips,ramBW,imagen,IF,copia,caben,gib,CPU,PLACA,RAM,GPU,FUENTES,OTROS,potencia,montaje,AVERIA,CAUSA,wh,autonomia,SO,requisitos,FS,fsValidos,oct,sim,desdeSim}})();
