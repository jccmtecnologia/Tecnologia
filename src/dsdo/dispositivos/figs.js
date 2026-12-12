/* ===== Figuras del laboratorio de dispositivos (Von Neumann, bits, jerarquía de memoria, montaje y capas del sistema operativo) ===== */
const FIG=(function(){
const T=SV.TX,L=SV.L;
const box=(x,y,w,h,fill,stroke,r=8,sw=2)=>`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
/* fases del ciclo de instrucción: qué bloques y buses se iluminan */
const FASES=[
 {n:'1 · Búsqueda',t:'La unidad de control pone en el bus de direcciones el contenido del contador de programa (PC) y la memoria devuelve la instrucción por el bus de datos.',on:['uc','mem','bd','ba']},
 {n:'2 · Decodificación',t:'La unidad de control interpreta la instrucción: qué operación es y qué datos necesita.',on:['uc']},
 {n:'3 · Ejecución',t:'La ALU hace la operación (suma, comparación…) con los datos de los registros y, si hace falta, de la memoria.',on:['alu','reg','uc']},
 {n:'4 · Escritura',t:'El resultado se guarda en un registro, en la memoria o se envía a un dispositivo de salida. El PC avanza a la siguiente instrucción.',on:['reg','mem','es','bd']}];
function vonNeumann(f=-1){const W=600,H=260,on=f>=0?FASES[f].on:[],c=k=>on.includes(k)?KC.acc:KC.mu,fl=k=>on.includes(k)?'rgba(255,194,122,.18)':'rgba(10,21,36,.5)';let g='';
 g+=box(20,20,250,150,'rgba(108,196,255,.06)',KC.b,10)+T(145,40,'Procesador (CPU)',{c:KC.b,b:1,s:13});
 g+=box(35,52,105,48,fl('uc'),c('uc'))+T(87,72,'Unidad de',{c:KC.ln,s:12})+T(87,88,'control',{c:KC.ln,s:12});
 g+=box(150,52,105,48,fl('alu'),c('alu'))+T(202,81,'ALU',{c:KC.ln,s:13,b:1});
 g+=box(35,110,220,44,fl('reg'),c('reg'))+T(145,137,'Registros (PC, acumulador…)',{c:KC.ln,s:12});
 g+=box(360,20,220,150,fl('mem'),c('mem'),10)+T(470,82,'Memoria principal',{c:KC.ln,b:1,s:13})+T(470,102,'instrucciones y datos',{s:11});
 g+=box(360,200,220,46,fl('es'),c('es'))+T(470,228,'Entrada / salida',{c:KC.ln,s:13,b:1});
 g+=box(20,200,250,46,'rgba(10,21,36,.5)',KC.mu)+T(145,228,'Almacenamiento (SSD, HDD)',{c:KC.ln,s:12});
 const bus=(y,k,n)=>L(270,y,360,y,c(k),on.includes(k)?4:2.5)+T(315,y-6,n,{s:11,c:c(k)});
 g+=bus(70,'ba','direcciones')+bus(120,'bd','datos')+L(315,170,315,200,c('bd'),2)+L(270,223,360,223,KC.mu,2)+T(315,216,'bus del sistema',{s:10});
 return SV.svg(W,H,g,'Arquitectura de Von Neumann'+(f>=0?': '+FASES[f].n:''))}
/* bits de un número (hasta 16) */
function bits(n){const b=n.toString(2).padStart(n>255?16:8,'0'),k=b.length,W=600,H=130,cw=Math.min(34,(W-40)/k),x0=(W-cw*k)/2;let g='';
 for(let i=0;i<k;i++){const x=x0+i*cw,v=b[i]==='1';g+=box(x+1,30,cw-4,34,v?'rgba(126,232,180,.22)':'rgba(10,21,36,.5)',v?KC.g:KC.mu,4)+T(x+cw/2-1,53,b[i],{c:KC.ln,s:15,b:1})+T(x+cw/2-1,80,'2'+String(k-1-i).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]),{s:10})}
 g+=T(W/2,112,n+' = '+b.split('').map((d,i)=>d==='1'?String(2**(k-1-i)):'').filter(Boolean).join(' + ')||'0',{s:12,c:KC.acc});
 return SV.svg(W,H,g,'Bits del número '+n)}
/* jerarquía de memoria */
function jerarquia(){const W=560,H=230,c=[['Registros','< 1 ns · bytes',KC.r],['Caché L1, L2, L3','1 a 10 ns · MB',KC.acc],['RAM','≈ 50 a 100 ns · GB',KC.b],['SSD','≈ 0,1 ms · cientos de GB a TB',KC.g],['Disco duro','≈ 5 a 10 ms · TB',KC.v]];let g='';
 c.forEach((x,i)=>{const w=120+i*90,y=14+i*42;g+=box((W-w)/2,y,w,36,'rgba(10,21,36,.5)',x[2],6)+T(W/2,y+16,x[0],{c:x[2],b:1,s:12})+T(W/2,y+30,x[1],{s:10})});
 g+=T(16,40,'más rápido',{s:11,a:'start'})+T(16,56,'y caro',{s:11,a:'start'})+T(W-16,200,'más capacidad',{s:11,a:'end'})+T(W-16,216,'y más barato',{s:11,a:'end'});
 return SV.svg(W,H,g,'Jerarquía de memoria')}
/* informe del montaje: piezas con su estado */
function montaje(c,res){const W=560,H=150,r=res.r,s0=r[0][0],s1=r[1][0],cr=r.some(x=>x[1].indexOf('procesador no trabaja')>=0),sf=r[r.length-1][0];
 const col={ok:KC.g,aviso:KC.acc,error:KC.r},e=[s0,s0==='error'||s1==='error'?'error':'ok',s1==='error'||cr?'error':'ok',sf];
 const p=[['CPU',DEV.CPU[c.cpu][1]],['Placa',DEV.PLACA[c.placa][1]+' · '+DEV.PLACA[c.placa][2]],['RAM',DEV.RAM[c.ram]],['Fuente',c.fuente+' W']];let g='';
 p.forEach((x,i)=>{const xx=14+i*136;g+=box(xx,30,124,70,'rgba(10,21,36,.5)',col[e[i]])+T(xx+62,56,x[0],{c:KC.ln,b:1,s:13})+T(xx+62,76,x[1],{s:11})+T(xx+62,92,e[i]==='ok'?'✔':e[i]==='aviso'?'⚠':'✘',{c:col[e[i]],s:13,b:1})});
 g+=T(W/2,128,'Consumo estimado '+res.p.total+' W · con margen '+Math.round(res.p.margen)+' W',{s:12,c:KC.acc});
 return SV.svg(W,H,g,'Comprobación del montaje')}
/* capas: hardware, núcleo, servicios y aplicaciones */
function capasSO(){const W=520,H=200,c=[['Aplicaciones','navegador, ofimática, juegos',KC.v],['Interfaz y servicios','escritorio, terminal, controladores',KC.b],['Núcleo (kernel)','procesos, memoria, archivos, E/S',KC.acc],['Hardware','CPU, RAM, discos, periféricos',KC.g]];let g='';
 c.forEach((x,i)=>{const y=12+i*46;g+=box(20,y,480,40,'rgba(10,21,36,.5)',x[2])+T(40,y+25,x[0],{c:x[2],b:1,s:13,a:'start'})+T(480,y+25,x[1],{s:11,a:'end',c:KC.ln})});
 return SV.svg(W,H,g,'Capas de un sistema operativo')}
/* particiones de un disco con arranque dual */
function particiones(){const W=560,H=120,p=[['EFI',1,KC.acc],['Windows (NTFS)',200,KC.b],['Ubuntu (ext4)',180,KC.g],['Datos (exFAT)',119,KC.v]],tot=500;let g='',x=20;
 p.forEach(q=>{const w=Math.max(30,q[1]/tot*520);g+=box(x,30,w-3,42,'rgba(10,21,36,.5)',q[2],4)+T(x+w/2,56,q[0],{s:11,c:KC.ln});x+=w});
 g+=T(W/2,98,'Disco de 500 GB en GPT: partición EFI de arranque, dos sistemas y una de datos compartida',{s:11});
 return SV.svg(W,H,g,'Particiones de un disco con arranque dual')}
/* componentes de un móvil o dispositivo conectado */
function movil(){const W=560,H=170,c=[['SoC','CPU, GPU y NPU en un chip',KC.b],['Memoria','RAM y almacenamiento flash',KC.g],['Conectividad','5G, Wi-Fi, Bluetooth, NFC, GPS',KC.v],['Sensores','acelerómetro, giróscopo, cámara',KC.acc],['Batería','Li-ion: mAh · V = mWh',KC.r],['Pantalla','táctil capacitiva',KC.ln]];let g='';
 c.forEach((x,i)=>{const xx=14+(i%3)*182,y=14+Math.floor(i/3)*76;g+=box(xx,y,170,64,'rgba(10,21,36,.5)',x[2])+T(xx+85,y+28,x[0],{c:x[2],b:1,s:13})+T(xx+85,y+48,x[1],{s:10})});
 return SV.svg(W,H,g,'Componentes de un dispositivo móvil')}
return {FASES,vonNeumann,bits,jerarquia,montaje,capasSO,particiones,movil,vonNeumannEj:()=>vonNeumann(0),bitsEj:()=>bits(200),montajeEj:()=>{const c={cpu:'c',placa:'b',ram:'ddr5',gpu:'alta',fuente:450};return montaje(c,DEV.montaje(c))}}})();
