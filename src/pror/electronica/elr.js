/* ===== Motor del laboratorio de electrónica para robots (funciones puras, sin DOM) =====
   Modelos simplificados de 4.º ESO: LED con caída fija, transistor con VBE = 0,7 V y VCE = 0,2 V en saturación, sensores con curvas típicas. */
const ELR=(function(){
function rnd(seed){let a=seed>>>0;return ()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
const aciertos=(l,r)=>l.reduce((n,c,i)=>n+(r[i]===c[1]?1:0),0);
/* ---------- 0 · Resistencias comerciales (serie E12) y código de colores ---------- */
const M12=[10,12,15,18,22,27,33,39,47,56,68,82];
const E12=[];for(let k=0;k<5;k++)M12.forEach(m=>E12.push(m*10**k));E12.push(1e6); /* 10 Ω … 820 kΩ y 1 MΩ */
const sube=R=>E12.find(x=>x>=R-1e-6)||1e6,baja=R=>E12.filter(x=>x<=R+1e-6).pop()||10;
const COL=[['negro','#1b1b1b'],['marrón','#7a4a21'],['rojo','#d83a3a'],['naranja','#f08a24'],['amarillo','#f2d024'],['verde','#2f9e57'],['azul','#2f6fd6'],['violeta','#8a4fc9'],['gris','#8d939b'],['blanco','#f4f4f4']];
const bandas=R=>{const s=String(Math.round(R));return [+s[0],+s[1],s.length-2]}; /* dos cifras y número de ceros, para R ≥ 10 Ω */
/* ---------- 1 · Señales y conversión analógico-digital ---------- */
const SENAL=[
 ['La tensión que da un potenciómetro al girarlo poco a poco','a','Pasa por todos los valores intermedios.'],
 ['Un pulsador: 0 V sin pulsar y 5 V al pulsarlo','d','Solo tiene dos estados.'],
 ['La temperatura del motor del robot a lo largo de la mañana','a','Cambia de forma continua.'],
 ['El aviso de un final de carrera cuando el brazo llega al tope','d','Ha llegado o no ha llegado.'],
 ['La luz ambiente que recibe una LDR','a','Entre la oscuridad y el sol hay infinitos valores.'],
 ['Los mensajes de 0 y 1 que envía un mando por Bluetooth','d','La información viaja en bits.'],
 ['El sonido que recoge un micrófono antes de grabarlo','a','La tensión copia la forma de la onda.'],
 ['Un sensor de línea que solo responde «negro» o «blanco»','d','Da dos respuestas posibles.']];
const codigo=(v,n,vr)=>Math.min(2**n-1,Math.max(0,Math.floor(v/vr*2**n+1e-9)));
function adc(v,n,vr){const lsb=vr/2**n,c=codigo(v,n,vr);return {N:2**n,lsb,c,vq:c*lsb,e:v-c*lsb,b:c.toString(2).padStart(n,'0')}}
const onda=(t,f,vr)=>vr/2+vr*.4*Math.sin(2*Math.PI*f*t);
/* frecuencia que parece tener una señal de f hercios con m muestras por segundo */
const aparente=(f,m)=>Math.abs(f-m*Math.round(f/m));
/* ---------- 2 · LED con resistencia ---------- */
const LEDS={r:['rojo',1.8,'#ff5a5a'],am:['amarillo',2,'#ffd84d'],ve:['verde',2.1,'#58e08a'],az:['azul',3,'#5aa7ff'],bl:['blanco',3,'#f3f8ff']};
function led({V,vf,n,R,I,D}){const vr=V-n*vf,si=vr>1e-9,i=si?vr/R:0,id=si?vr/I:null;return {vr:si?vr:0,i,id,rec:si?sube(id):null,pr:i*i*R,im:i*D}}
const luz=i=>{const m=i*1000+1e-9;return m<.5?'no':m<5?'deb':i*1000<=20+1e-9?'ok':i*1000<=30+1e-9?'pel':'que'};
const SIMB=[['res','re','Rectángulo: limita la corriente.'],['led','le','Un diodo con dos flechas que salen: emite luz.'],['npn','tr','Base, colector y emisor; la flecha del emisor sale.'],['ldr','ld','Resistencia con flechas que entran: depende de la luz.'],['pul','pu','Un contacto que se cierra al empujar.'],['dio','di','Triángulo y barra: deja pasar la corriente en un sentido.'],['mot','mo','Un círculo con una M.'],['con','co','Dos placas separadas: guarda carga.']];
const NSIM=[['co','condensador'],['di','diodo'],['ld','LDR (sensor de luz)'],['le','LED'],['mo','motor'],['pu','pulsador'],['re','resistencia'],['tr','transistor NPN']];
/* ---------- 3 · Sensor en un divisor de tensión (5 V, convertidor de 10 bits) ---------- */
const VC=5,SENS={
 ldr:{n:'LDR',u:'lux',a:500,b:5,R:x=>10000*Math.pow(x/10,-.7)},             /* 10 kΩ a 10 lux, pendiente 0,7 */
 ntc:{n:'NTC',u:'°C',a:40,b:10,R:t=>10000*Math.exp(3950*(1/(t+273.15)-1/298.15))}}; /* 10 kΩ a 25 °C, B = 3950 K */
const RF=E12.filter(r=>r>=100&&r<=1e5);
const vout=(Rs,R,p)=>VC*(p==='ab'?R:Rs)/(R+Rs); /* p: posición de la resistencia fija (ab = abajo, a masa; ar = arriba, a 5 V) */
const lee=v=>codigo(v,10,VC);
function divisor({s,x,R,p}){const q=SENS[s],Rs=q.R(x),v=vout(Rs,R,p),va=vout(q.R(q.a),R,p),vb=vout(q.R(q.b),R,p);return {Rs,v,l:lee(v),i:VC/(R+Rs),la:lee(va),lb:lee(vb),dif:Math.abs(va-vb)}}
const mejorR=s=>{const q=SENS[s],d=R=>Math.abs(vout(q.R(q.a),R,'ab')-vout(q.R(q.b),R,'ab'));return RF.reduce((m,R)=>d(R)>d(m)+1e-12?R:m)};
/* paso gradual del valor alto al bajo (atardecer o enfriamiento) con ruido; 80 lecturas */
function pasa({s,R,p,N,seed}){const q=SENS[s],g=rnd(seed),l=[];for(let k=0;k<80;k++){const z=k/79,x=s==='ldr'?q.a*Math.pow(q.b/q.a,z):q.a+(q.b-q.a)*z;l.push(Math.min(1023,Math.max(0,Math.round(lee(vout(q.R(x),R,p))+N*(2*g()-1)))))}return l}
/* salida con umbral U y margen H: actúa si la lectura es menor (m) o mayor (M) que U y se desactiva al pasar U ± H */
function salida(l,U,H,a){let e=false;return l.map(v=>{const on=a==='m'?v<U:v>U,off=a==='m'?v>=U+H:v<=U-H;if(!e&&on)e=true;else if(e&&off)e=false;return e})}
const cambios=e=>e.reduce((n,x,k)=>n+(k&&x!==e[k-1]?1:0),0);
/* ---------- 4 · Transistor NPN como interruptor de un motor ---------- */
const VBE=.7,VCS=.2,MAR=3,PIN=.02;
function trans({V,I,Rb,g,vp}){const Rm=V/I,ib=(vp-VBE)/Rb,is=(V-VCS)/Rm,ia=g*ib,sat=ia>=is-1e-12,ic=sat?is:ia,vce=V-ic*Rm,rm=(vp-VBE)/(MAR*is/g);return {Rm,ib,is,ic,sat,vce,vm:V-vce,P:vce*ic,rec:baja(rm),ibr:(vp-VBE)/baja(rm)}}
/* ---------- 5 · Puertas lógicas: X = (A op1 B) op2 C, con negación opcional en cada entrada ---------- */
const OPS=[['and','Y (AND)'],['or','O (OR)'],['nand','NO-Y (NAND)'],['nor','NO-O (NOR)'],['xor','O exclusiva (XOR)']];
const op=(o,x,y)=>{const r={and:x&y,or:x|y,nand:1-(x&y),nor:1-(x|y),xor:x^y}[o];return r};
const sal=(c,A,B,C)=>op(c.o2,op(c.o1,c.na?1-A:A,c.nb?1-B:B),c.nc?1-C:C);
const FILAS=[...Array(8)].map((_,k)=>[k>>2&1,k>>1&1,k&1]);
const tabla=c=>FILAS.map(f=>sal(c,...f));
const MIS=[
 {n:'Avanzar con seguridad',t:'El robot avanza (X = 1) solo si está pulsada la marcha (A = 1), no hay obstáculo (B = 0) y la batería no está baja (C = 0).',f:(a,b,c)=>a&(1-b)&(1-c)},
 {n:'Alarma del almacén',t:'La alarma suena si se detecta movimiento en la puerta (A = 1) o en la ventana (B = 1), y solo cuando está conectada (C = 1).',f:(a,b,c)=>(a|b)&c},
 {n:'Dos interruptores y una emergencia',t:'La luz se enciende si uno de los dos interruptores está a 1 y el otro a 0 (A y B distintos). También se enciende siempre que haya emergencia (C = 1).',f:(a,b,c)=>(a^b)|c},
 {n:'Parada de la máquina',t:'La máquina se para (X = 1) si alguna de las dos puertas de protección no está cerrada (A = 0 o B = 0) o si se pulsa la seta (C = 1).',f:(a,b,c)=>(1-(a&b))|c}];
const pedida=k=>FILAS.map(f=>MIS[k].f(...f));
const AVE=[
 ['El LED no luce. La tensión llega bien y la resistencia es correcta; al darle la vuelta al LED, luce.','inv','El LED solo conduce en un sentido: la pata larga va hacia el positivo.'],
 ['La entrada del pulsador da 0 y 1 al azar cuando nadie lo toca.','flo','La entrada queda al aire: falta la resistencia de 10 kΩ a masa o a 5 V.'],
 ['El motor tiene su propia pila y la placa manda la orden, pero el transistor no responde. No hay ningún cable entre los negativos.','gnd','Sin masa común, la tensión del pin no tiene referencia en el circuito del motor.'],
 ['El LED luce muchísimo un instante y no vuelve a encenderse.','sin','Sin resistencia en serie, la corriente crece hasta destruirlo.'],
 ['La placa se reinicia cada vez que el motor se para de golpe. El transistor funciona.','dio','La bobina del motor crea un pico de tensión: falta el diodo en paralelo.'],
 ['La fuente se apaga al conectar el circuito. Los dos carriles de alimentación se tocan con un cable suelto.','cor','Es un cortocircuito: hay que desconectar y revisar el cableado.']];
const CAU=[['cor','cortocircuito'],['flo','entrada sin conectar (flotante)'],['dio','falta el diodo de protección'],['gnd','falta la masa común'],['sin','falta la resistencia del LED'],['inv','LED al revés']];
return {aciertos,E12,sube,baja,COL,bandas,SENAL,adc,onda,aparente,LEDS,led,luz,SIMB,NSIM,VC,SENS,RF,vout,lee,divisor,mejorR,pasa,salida,cambios,VBE,VCS,MAR,PIN,trans,OPS,op,sal,FILAS,tabla,MIS,pedida,AVE,CAU}})();
