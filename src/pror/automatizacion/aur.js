/* ===== Motor del laboratorio de automatización y robótica (funciones puras, sin DOM) =====
   Sensores, robot de dos ruedas, brazo, clasificador por vecinos y comunicaciones: propios. Los automatismos (circuito y programa) usan la copia
   de EducAppMotor 1.0 (educapp-motor.js), que no se edita. */
const AUR=(function(){
function rnd(seed){let a=seed>>>0;return ()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
const aciertos=(l,r)=>l.reduce((n,c,i)=>n+(r[i]===c[1]?1:0),0),RAD=Math.PI/180;
/* ---------- 1 · Sensores y actuadores ---------- */
const PIEZA=[['Saber a qué distancia está la pared sin tocarla','us','Mide el tiempo que tarda un eco.'],['Seguir una cinta negra en el suelo','ir','Distingue superficies claras y oscuras por la luz que reflejan.'],['Notar que el brazo ha llegado al tope','fc','Es un contacto: pulsado o no.'],['Contar vueltas de una rueda','en','Da un número fijo de pulsos por vuelta.'],['Poner la pinza en un ángulo concreto','se','Va al ángulo que se le pide y lo mantiene.'],['Hacer girar las ruedas sin parar','dc','Gira mientras tiene tensión; la velocidad se regula con PWM.'],['Mover el cabezal de una impresora paso a paso','pp','Avanza un ángulo fijo con cada pulso.'],['Avisar con un sonido','zu','Transforma la señal eléctrica en sonido.']];
const NPIEZA=[['en','codificador de rueda (encoder)'],['fc','final de carrera'],['dc','motor de continua con reductora'],['pp','motor paso a paso'],['ir','sensor infrarrojo reflexivo'],['us','sensor de ultrasonidos'],['se','servomotor'],['zu','zumbador']];
const US={min:2,max:400,ang:15,k:343}; /* alcance y haz orientativos de un HC-SR04; 343 m/s es el valor a 20 °C que suele llevar el programa */
const vson=T=>331.3+.606*T;
/* d en cm, T en °C, a en grados: tiempo de ida y vuelta en µs y distancia que calcula el programa */
function eco({d,T,a,comp}){const v=vson(T),t=2*d/100/v*1e6,ve=a<=US.ang&&d>=US.min&&d<=US.max,m=t*1e-6*(comp?v:US.k)/2*100;return {v,t,ve,m,e:m-d,por:d<US.min?'cerca':d>US.max?'lejos':a>US.ang?'ang':''}}
function rueda({D,N,n,s}){const p=Math.PI*D;return {p,res:p/N,d:n/N*p,vu:n/N,v:n/N*p/s,rpm:n/N/s*60}} /* D en mm, N pulsos por vuelta, n pulsos en s segundos */
/* ---------- 2 · Automatismos: circuito + programa ---------- */
const PROG={
faros:`// Faros automáticos con margen
const int LUZ = A0;
const int FARO = 9;
const int UMBRAL = 400;
const int MARGEN = 80;
bool encendido = false;

void setup() {
  pinMode(FARO, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int luz = analogRead(LUZ);
  if (luz < UMBRAL) {
    encendido = true;
  } else if (luz > UMBRAL + MARGEN) {
    encendido = false;
  }
  digitalWrite(FARO, encendido);
  Serial.println(luz);
  delay(200);
}
`,
vent:`// Ventilador: más calor, más velocidad
const int SENSOR = A0;
const int VENTILADOR = 5;
const int FRIO = 560;
const int CALOR = 760;

void setup() {
  pinMode(VENTILADOR, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int lectura = analogRead(SENSOR);
  int dentro = constrain(lectura, FRIO, CALOR);
  int fuerza = map(dentro, FRIO, CALOR, 0, 255);
  analogWrite(VENTILADOR, fuerza);
  Serial.println(lectura);
  delay(200);
}
`,
barrera:`// Barrera: se abre al pulsar y se cierra sola
#include <Servo.h>
const int BOTON = 2;
const int PIN_SERVO = 9;
const int CERRADA = 0;
const int ABIERTA = 90;
Servo barrera;
unsigned long desde = 0;
bool abierta = false;

void setup() {
  pinMode(BOTON, INPUT_PULLUP);
  barrera.attach(PIN_SERVO);
  barrera.write(CERRADA);
}

void loop() {
  if (digitalRead(BOTON) == LOW) {
    abierta = true;
    desde = millis();
    barrera.write(ABIERTA);
  }
  if (abierta && millis() - desde >= 3000) {
    abierta = false;
    barrera.write(CERRADA);
  }
  delay(20);
}
`};
const SIS={
 faros:{n:'Faros automáticos',d:'Una LDR y una resistencia de 10 kΩ dan la lectura. El faro es un LED con 220 Ω en el pin 9.',ave:[['no','ninguna'],['led','LED al revés'],['sensor','cable del sensor suelto'],['res','resistencia de 22 kΩ en lugar de 220 Ω']]},
 vent:{n:'Ventilador del motor',d:'Una NTC y 10 kΩ dan la lectura. Un transistor manda en el motor de 6 V, que tiene su propia pila.',ave:[['no','ninguna'],['masa','la pila y la placa no comparten masa'],['sensor','cable del sensor suelto'],['res','resistencia de base de 47 kΩ en lugar de 470 Ω']]},
 barrera:{n:'Barrera del almacén',d:'Un pulsador une el pin 2 con masa. Un servomotor en el pin 9 mueve la barrera.',ave:[['no','ninguna'],['sensor','cable del pulsador suelto'],['pila','servo alimentado con una pila de 3 V']]}};
const PISTA={led:'La lectura es correcta y el pin da 5 V, pero no pasa corriente por el LED.',sensor:'La entrada no cambia aunque cambie el ambiente: no le llega nada.',res:'Todo obedece, pero con muy poca corriente.',masa:'El pin manda y la pila está cargada, pero el motor no recibe corriente: falta el camino de vuelta.',pila:'La señal del servo es buena, pero la tensión de alimentación no llega a los 4 V que necesita.'};
/* piezas y cables de cada automatismo; x: lux, °C o pulsador (0 o 1); a: avería */
function circuito(s,x,a){const F=['source','F',{voltage:5,waveform:'dc',frequency:50}],pin=(n,p)=>['pin',n,{state:'input'},{pin:p}];let parts,wires;
 if(s==='faros'){const o=a==='led';parts=[F,['ldr','LDR1',{illuminance:x}],['resistor','R1',{resistance:1e4}],pin('PA0','A0'),pin('P9','D9'),['resistor','R2',{resistance:a==='res'?22000:220}],['led','D1',{forwardVoltage:1.8}]];wires=[['F:0','LDR1:0'],['LDR1:1','R1:0'],['R1:1','F:1'],['P9:0','R2:0'],['R2:1','D1:'+(o?1:0)],['D1:'+(o?0:1),'F:1']];if(a!=='sensor')wires.push(['LDR1:1','PA0:0'])}
 else if(s==='vent'){parts=[F,['ntc','NTC1',{temperature:x}],['resistor','R1',{resistance:1e4}],pin('PA0','A0'),pin('P5','D5'),['resistor','R2',{resistance:a==='res'?47000:470}],['transistor','Q1',{gain:100}],['motor','M1',{ratedVoltage:6,ratedCurrent:.3}],['supply','PILA',{voltage:6}]];wires=[['F:0','NTC1:0'],['NTC1:1','R1:0'],['R1:1','F:1'],['P5:0','R2:0'],['R2:1','Q1:2'],['PILA:0','M1:0'],['M1:1','Q1:0']];
  if(a==='masa')wires.push(['Q1:1','PILA:1']);else wires.push(['Q1:1','F:1'],['PILA:1','F:1']);if(a!=='sensor')wires.push(['NTC1:1','PA0:0'])}
 else{parts=[F,pin('P2','D2'),['button','B1',{closed:!!x}],pin('P9','D9'),['servo','S1',{}]];wires=[['B1:1','F:1'],['P9:0','S1:2'],['S1:1','F:1']];if(a!=='sensor')wires.push(['P2:0','B1:0']);if(a==='pila'){parts.push(['supply','PILA',{voltage:3}]);wires.push(['PILA:0','S1:0'],['PILA:1','F:1'])}else wires.push(['F:0','S1:0'])}
 return EducAppMotor.E1Circuit.composeCircuit({name:SIS[s].n,parts,wires})}
const PLACA=()=>EducAppMotor.A1Boards.getBoardProfile('arduino.uno.rev3').profile;
function carga(txt){const r=EducAppMotor.A1Program.check(txt);return {ok:r.ok,avisos:r.diagnostics.map(d=>({linea:d.line,texto:d.message,grave:d.severity==='error'})),placa:r.ok?EducAppMotor.A1Runtime.create({program:r.program,board:PLACA()}):null}}
const une=(s,x,a)=>EducAppMotor.BoardLink.create({circuit:circuito(s,x,a).circuit,board:PLACA()});
/* ---------- 3 · Robot de dos ruedas (distancias en cm, velocidades en cm/s) ---------- */
function ruedas({vi,vd,L,t}){const w=(vd-vi)/L,v=(vi+vd)/2,g=w*t,R=Math.abs(w)<1e-12?Infinity:v/w;const p=q=>{const a=w*q;return Math.abs(w)<1e-12?[0,v*q,0]:[-R*(1-Math.cos(a)),R*Math.sin(a),a]};return {w,v,R,g,p,f:p(t),s:Math.abs(v)*t}}
const METAS=[{n:'Todo recto',x:0,y:90},{n:'Curva a la derecha',x:60,y:60},{n:'Curva a la izquierda',x:-40,y:40},{n:'Media vuelta',x:50,y:0}],TOL=4;
/* ---------- 4 · Brazo plano con dos articulaciones ---------- */
const brazo=({a,b,p,q})=>{const x1=p*Math.cos(a*RAD),y1=p*Math.sin(a*RAD),c=(a+b)*RAD;return {x1,y1,x:x1+q*Math.cos(c),y:y1+q*Math.sin(c)}};
/* ángulos (grados) que llevan la pinza a (x, y); s = 1 o −1 elige la postura del codo. null si no llega */
function angulos({x,y,p,q,s}){const r2=x*x+y*y,c=(r2-p*p-q*q)/(2*p*q);if(c>1+1e-9||c<-1-1e-9)return null;const b=s*Math.acos(Math.min(1,Math.max(-1,c))),a=Math.atan2(y,x)-Math.atan2(q*Math.sin(b),p+q*Math.cos(b));return {a:a/RAD,b:b/RAD}}
const GDL=[['Una puerta con bisagras','1','Un solo giro.'],['El cajón de un mueble','1','Un solo desplazamiento.'],['Un robot con ruedas sobre el suelo: dónde está y hacia dónde mira','3','Dos para la posición y uno para la orientación.'],['Un brazo con base giratoria, hombro y codo','3','Una articulación, un grado.'],['El cabezal de una impresora 3D (ejes X, Y y Z)','3','Tres desplazamientos.'],['Un dron en el aire: posición y orientación','6','Tres desplazamientos y tres giros: el máximo de un cuerpo rígido.'],['Un brazo industrial que coloca una pieza en cualquier postura','6','Necesita al menos seis.']];
const NGDL=[['1','1 grado de libertad'],['2','2 grados de libertad'],['3','3 grados de libertad'],['4','4 grados de libertad'],['6','6 grados de libertad']];
const POSI=[['Saber cuánto ha avanzado contando vueltas de rueda','od','Fácil y barato, pero el error se acumula si la rueda patina.'],['Situar un tractor en el campo','gp','Con buen cielo, unos metros de error; dentro de un edificio no sirve.'],['Recorrer siempre el mismo pasillo del almacén','li','Muy fiable, pero solo va por donde hay línea.'],['Saber hacia dónde mira el robot al girar','gi','Mide la velocidad de giro; con el tiempo también se desvía.'],['Saber en qué estantería está al pasar por delante','ma','Un código o una etiqueta corrige de golpe el error acumulado.']];
const NPOSI=[['gi','giroscopio'],['gp','GPS'],['li','línea en el suelo'],['ma','marcas o códigos QR'],['od','odometría (encoder)']];
/* ---------- 5 · Aprender de ejemplos y comunicar ---------- */
/* cajas: [peso en kg, lado en cm, clase]; 0 = ropa (ligera y grande), 1 = libros (pesada y pequeña) */
function cajas(n,seed){const g=rnd(seed),u=()=>(g()+g()+g())/1.5-1,l=[];for(let k=0;k<n;k++){const c=k%2,w=c?6.4+2.8*u():3.8+2.8*u(),h=c?27+13*u():35+13*u();l.push([Math.round(Math.min(10,Math.max(.5,w))*10)/10,Math.round(Math.min(50,Math.max(10,h))),c])}return l}
const ENT=cajas(24,5),PRU=cajas(60,77),MALA=[3,8,14,21];
const entreno=e=>ENT.map((c,i)=>e&&MALA.includes(i)?[c[0],c[1],1-c[2]]:c);
const dist=(a,b)=>Math.hypot((a[0]-b[0])/10,(a[1]-b[1])/40); /* cada medida, dividida entre su margen: 10 kg y 40 cm */
function vecinos(E,x,k){const o=E.map((e,i)=>[dist(e,x),i]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).slice(0,k),v=o.filter(q=>E[q[1]][2]===1).length;return {i:o.map(q=>q[1]),libros:v,ropa:k-v,c:v*2>k?1:0}}
const acierta=(E,k)=>PRU.filter(p=>vecinos(E,p,k).c===p[2]).length;
/* alcance en m, velocidad útil en kbit/s, ¿cable?, ¿gasta poco? Valores orientativos para decidir, no límites de un producto */
const TEC=[['usb','Cable USB',5,10000,1,1],['ir','Infrarrojos (mando)',8,2,0,1],['bt','Bluetooth de bajo consumo',30,200,0,1],['wf','Wi-Fi',50,20000,0,0],['lo','LoRa',5000,1,0,1],['mo','Red móvil (4G o 5G)',Infinity,10000,0,0]];
function sirve(t,{d,v,ca,pi}){const m=[];if(d>t[2])m.push('no llega');if(v>t[3])m.push('va lento');if(ca&&t[4])m.push('lleva cable');if(pi&&!t[5])m.push('gasta mucho');return m}
const telem=({n,b,s})=>{const m=n*86400/s;return {m,dia:m*b/1e6,ano:m*b*365/1e9,kb:n*b*8/s/1000}};
const IA=[['Reconocer una señal de tráfico en una foto','ia','No hay una regla corta para describir todas las fotos: se aprende de ejemplos.'],['Encender el ventilador a más de 28 °C','re','Basta una comparación.'],['Entender una orden hablada','ia','Cada voz es distinta: se entrena con muchas grabaciones.'],['Parar si se pulsa la seta de emergencia','re','Tiene que ser simple y seguro.'],['Prever qué motor fallará, con años de medidas de miles de robots','bd','Muchos datos, variados y que llegan sin parar.'],['Ordenar cajas según un código de barras','re','El código ya dice a qué estante va.']];
const NIA=[['bd','big data y aprendizaje'],['ia','aprendizaje con ejemplos'],['re','una regla programada']];
/* ---------- Calculadora ---------- */
const autonomia=(c,i,s,d)=>{const m=i*d+s*(1-d);return {m,h:c/m}};
return {rnd,aciertos,RAD,PIEZA,NPIEZA,US,vson,eco,rueda,PROG,SIS,PISTA,circuito,carga,une,ruedas,METAS,TOL,brazo,angulos,GDL,NGDL,POSI,NPOSI,ENT,PRU,MALA,entreno,dist,vecinos,acierta,TEC,sirve,telem,IA,NIA,autonomia}})();
