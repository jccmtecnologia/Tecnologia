/* ===== Motor del laboratorio de programación de robots (funciones puras, sin DOM) =====
   Cuadrícula y bloques, diagramas de flujo, programas de ejemplo, pulsaciones y canal serie: propios.
   Lo que ejecuta código de Arduino usa la copia de EducAppMotor 1.0 (educapp-motor.js), que no se edita. */
const PRR=(function(){
function rnd(seed){let a=seed>>>0;return ()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
const aciertos=(l,r)=>l.reduce((n,c,i)=>n+(r[i]===c[1]?1:0),0);
/* ---------- 1 · Bloques: Rocinante en una cuadrícula ----------
   Programa = {main:[…], fn:[…]}. Bloque = {t, n?, c?, a?, b?}: av avanza · iz/de gira · fn llama a la función · re repite n · mi mientras c · si c (a) si no (b). */
const DIR=[[1,0],[0,1],[-1,0],[0,-1]]; /* 0 derecha, 1 abajo, 2 izquierda, 3 arriba */
const MISB=[
 {n:'El pasillo',t:'Lleva a Rocinante hasta la bandera. No hay trampa: escribe las órdenes una detrás de otra.',max:8,pista:'Cuenta las casillas de cada tramo. Al girar, el robot no se mueve de su casilla.',
  mapas:[{d:0,m:['#######','#S..###','###.###','###..M#','#######']}]},
 {n:'La ronda',t:'Da una vuelta completa al almacén: pasa por los tres puntos de control y vuelve a la casilla de salida.',max:5,pista:'Los cuatro lados son iguales. ¿Qué se repite cuatro veces?',
  mapas:[{d:0,m:['######','#S..o#','#.##.#','#.##.#','#o..o#','######']}]},
 {n:'La escalera',t:'Sube dos peldaños, cruza el rellano y sube otros dos. El mismo peldaño aparece en dos sitios: ponlo en la función.',max:11,pista:'Un peldaño es: avanza, gira a la izquierda, avanza, gira a la derecha.',
  mapas:[{d:0,m:['##########','########M#','#######..#','###.....##','##..######','#S.#######','##########']}]},
 {n:'El almacén desconocido',t:'El mismo programa debe funcionar en los tres almacenes. No puedes contar casillas: el robot tiene que mirar y decidir.',max:5,pista:'Mientras no haya llegado: si hay pared delante, gira; si no, avanza.',
  mapas:[{d:0,m:['#######','#S...##','####.##','#M...##','#######']},{d:0,m:['########','#S....##','#####.##','#####.##','#####M##','########']},{d:3,m:['#######','#....##','#.##.##','#S##.##','###M.##','#######']}]}];
const CONB=[['pared','hay pared delante','paredDelante()'],['libre','el camino está libre','!paredDelante()'],['nometa','no ha llegado a la meta','!enLaMeta()'],['derlibre','hay hueco a la derecha','huecoDerecha()'],['izlibre','hay hueco a la izquierda','huecoIzquierda()']];
const ETB={av:'avanza',iz:'gira a la izquierda',de:'gira a la derecha',fn:'escalon( )'};
function leeMapa(q){const g=q.m.map(f=>[...f]),p=[];let s,m;g.forEach((f,y)=>f.forEach((c,x)=>{if(c==='S')s=[x,y];if(c==='M')m=[x,y];if(c==='o')p.push(x+','+y)}));return {g,s,m:m||s,p,d:q.d,w:g[0].length,h:g.length}}
const cuenta=l=>(l||[]).reduce((n,b)=>n+1+cuenta(b.a)+cuenta(b.b),0);
const total=P=>cuenta(P.main)+cuenta(P.fn);
const TOPE=400; /* acciones y preguntas antes de declarar un bucle sin fin */
function corre(P,q){const M=leeMapa(q),tr=[],v=new Set();let [x,y]=M.s,d=M.d,n=0,ev=0;const STOP={};let est=null;
 const pared=(a,b)=>!M.g[b]||!M.g[b][a]||M.g[b][a]==='#',hue=k=>{const e=DIR[(d+k+4)%4];return !pared(x+e[0],y+e[1])},meta=()=>x===M.m[0]&&y===M.m[1]&&M.p.every(k=>v.has(k));
 const con={pared:()=>!hue(0),libre:()=>hue(0),nometa:()=>!meta(),derlibre:()=>hue(1),izlibre:()=>hue(-1)};
 const pon=(id,k)=>tr.push({x,y,d,id,k,v:v.size});
 const tic=()=>{if(++ev>TOPE){est='bucle';throw STOP}};
 function lista(l,pre,hondo){(l||[]).forEach((b,i)=>{const id=pre+i;tic();
  if(b.t==='av'){if(!hue(0)){est='choque';pon(id,'choque');throw STOP}x+=DIR[d][0];y+=DIR[d][1];v.add(x+','+y);n++;pon(id,'av')}
  else if(b.t==='iz'||b.t==='de'){d=(d+(b.t==='de'?1:3))%4;n++;pon(id,b.t)}
  else if(b.t==='fn'){if(hondo>20){est='bucle';throw STOP}pon(id,'fn');lista(P.fn,'f.',hondo+1)}
  else if(b.t==='re'){for(let k=0;k<b.n;k++){tic();pon(id,'re');lista(b.a,id+'.a.',hondo)}}
  else if(b.t==='mi'){while(con[b.c]()){tic();pon(id,'mi');lista(b.a,id+'.a.',hondo)}}
  else if(b.t==='si'){const s=con[b.c]();pon(id,'si');lista(s?b.a:b.b,id+(s?'.a.':'.b.'),hondo)}})}
 pon(null,'ini');try{lista(P.main,'m.',0)}catch(e){if(e!==STOP)throw e}
 if(!est)est=meta()?'ok':'lejos';return {est,n,tr,x,y,d}}
/* el mismo programa escrito como código: [texto, identificador del bloque] por línea */
function codigo(P){const L=[],V='ijklmn',cn=c=>CONB.find(k=>k[0]===c)[2];
 function lis(l,pre,s,h){(l||[]).forEach((b,i)=>{const id=pre+i,t='  '.repeat(s);
  if(b.t==='re'){const v=V[h]||'q';L.push([`${t}for (int ${v} = 0; ${v} < ${b.n}; ${v}++) {`,id]);lis(b.a,id+'.a.',s+1,h+1);L.push([t+'}',null])}
  else if(b.t==='mi'){L.push([`${t}while (${cn(b.c)}) {`,id]);lis(b.a,id+'.a.',s+1,h);L.push([t+'}',null])}
  else if(b.t==='si'){L.push([`${t}if (${cn(b.c)}) {`,id]);lis(b.a,id+'.a.',s+1,h);if((b.b||[]).length){L.push([t+'} else {',null]);lis(b.b,id+'.b.',s+1,h)}L.push([t+'}',null])}
  else L.push([t+{av:'avanza();',iz:'giraIzquierda();',de:'giraDerecha();',fn:'escalon();'}[b.t],id])})}
 if(P.fn.length){L.push(['void escalon() {',null]);lis(P.fn,'f.',1,0);L.push(['}',null],['',null])}
 L.push(['void mision() {',null]);lis(P.main,'m.',1,0);L.push(['}',null]);return L}
/* ---------- 2 · Algoritmos y diagramas de flujo ---------- */
const SIMF=[['Empieza el programa del ventilador','fin','El principio y el final van en un óvalo.'],['Leer la temperatura del sensor','es','Entra un dato: paralelogramo.'],['¿La temperatura pasa de 28 °C?','de','Una pregunta con dos salidas: rombo.'],['total = total + peso','pr','Un cálculo o una orden: rectángulo.'],['Enseñar el resultado en la pantalla','es','Sale un dato: paralelogramo.'],['Qué paso va después de otro','fl','El orden lo marcan las flechas.']];
const NSF=[['de','rombo (decisión)'],['es','paralelogramo (entrada o salida)'],['fl','flecha (línea de flujo)'],['fin','óvalo (inicio o fin)'],['pr','rectángulo (proceso)']];
/* nodo: [clase, x, y, ancho, alto, texto con | para partir líneas]; enlace: [puntos, etiqueta, x, y] */
const DIA=[
 {n:'Ventilador de dos velocidades',e:[{id:'flT',v:'T'}],nodos:{i:['fin',150,24,96,30,'Inicio'],l:['es',150,78,150,36,'Leer T'],d1:['de',150,146,150,66,'¿T > 28?'],d2:['de',150,236,150,66,'¿T > 24?'],a:['pr',390,146,150,38,'motor = 255'],b:['pr',390,236,150,38,'motor = 120'],c:['pr',150,316,150,38,'motor = 0'],f:['fin',390,316,96,30,'Fin']},
  fl:[[[150,39],[150,60]],[[150,96],[150,113]],[[225,146],[315,146]],[[150,179],[150,203]],[[225,236],[315,236]],[[150,269],[150,297]],[[225,316],[342,316]],[[465,236],[500,236],[500,316],[438,316]],[[465,146],[500,146],[500,236]]],et:[[250,139,'sí'],[164,196,'no'],[250,229,'sí'],[164,288,'no']]},
 {n:'Seguir una línea negra',e:[{id:'flI',v:'I'},{id:'flD',v:'D'}],nodos:{i:['fin',120,24,96,30,'Inicio'],l:['es',120,78,170,36,'Leer I y D'],d1:['de',120,146,160,66,'¿I y D negro?'],d2:['de',120,236,160,66,'¿I negro?'],d3:['de',120,326,160,66,'¿D negro?'],a:['pr',380,146,170,38,'parar: hay cruce'],b:['pr',380,236,170,38,'girar a la izquierda'],c:['pr',380,326,170,38,'girar a la derecha'],e:['pr',120,406,160,38,'avanzar recto'],f:['fin',380,406,96,30,'Fin']},
  fl:[[[120,39],[120,60]],[[120,96],[120,113]],[[200,146],[295,146]],[[120,179],[120,203]],[[200,236],[295,236]],[[120,269],[120,293]],[[200,326],[295,326]],[[120,359],[120,387]],[[200,406],[332,406]],[[465,326],[510,326],[510,406],[428,406]],[[465,236],[510,236],[510,326]],[[465,146],[510,146],[510,236]]],et:[[226,139,'sí'],[134,196,'no'],[226,229,'sí'],[134,286,'no'],[226,319,'sí'],[134,378,'no']]},
 {n:'Cargar cajas sin pasarse',e:[{id:'flP',v:'peso'},{id:'flX',v:'max'}],nodos:{i:['fin',160,24,96,30,'Inicio'],l:['es',160,78,190,36,'Leer peso y máximo'],p:['pr',160,138,190,38,'total = 0, cajas = 0'],d1:['de',160,216,210,76,'¿total + peso|≤ máximo?'],a:['pr',410,186,190,38,'total = total + peso'],b:['pr',410,246,190,38,'cajas = cajas + 1'],s:['es',160,306,170,36,'Enseñar cajas'],f:['fin',160,362,96,30,'Fin']},
  fl:[[[160,39],[160,60]],[[160,96],[160,119]],[[160,157],[160,178]],[[265,216],[290,216],[290,186],[315,186]],[[410,205],[410,227]],[[410,265],[410,286],[534,286],[534,161],[166,161]],[[160,254],[160,288]],[[160,324],[160,347]]],et:[[280,208,'sí'],[174,274,'no']]}];
function flujo(k,e){const s=[];const p=(n,v,t)=>s.push({n,v:{...v},t});
 if(k===0){const v={};p('i',v,'Empieza.');v.T=e.T;p('l',v,`T vale ${String(e.T).replace('.',',')}.`);p('d1',v,e.T>28?'Sí: hace mucho calor.':'No: se sigue preguntando.');if(e.T>28)v.motor=255;else{p('d2',v,e.T>24?'Sí: hace algo de calor.':'No: se está bien.');v.motor=e.T>24?120:0}p(v.motor===255?'a':v.motor?'b':'c',v,'Se fija la velocidad.');p('f',v,'Termina.');return {s,r:v.motor}}
 if(k===1){const v={};p('i',v,'Empieza.');v.I=e.I;v.D=e.D;p('l',v,'1 es negro y 0 es blanco.');const q=e.I&&e.D?'a':e.I?'b':e.D?'c':'e';p('d1',v,e.I&&e.D?'Sí: los dos ven negro.':'No.');if(q!=='a'){p('d2',v,e.I?'Sí: la línea queda a la izquierda.':'No.');if(q!=='b')p('d3',v,e.D?'Sí: la línea queda a la derecha.':'No: la línea está en medio.')}p(q,v,'Se da la orden a los motores.');p('f',v,'Termina y vuelve a empezar en la siguiente lectura.');return {s,r:{a:'parar',b:'izquierda',c:'derecha',e:'recto'}[q]}}
 const v={peso:e.peso,max:e.max};p('i',{},'Empieza.');p('l',v,'Se leen los dos datos.');v.total=0;v.cajas=0;p('p',v,'Las dos variables empiezan en 0.');
 while(v.total+v.peso<=v.max){p('d1',v,`Sí: ${v.total} + ${v.peso} ≤ ${v.max}.`);v.total+=v.peso;p('a',v,'Sube una caja.');v.cajas++;p('b',v,'Se cuenta la caja y se vuelve a preguntar.')}
 p('d1',v,`No: ${v.total} + ${v.peso} > ${v.max}.`);p('s',v,`Resultado: ${v.cajas} cajas.`);p('f',v,'Termina.');return {s,r:v.cajas}}
/* ---------- 3 · Datos y operadores ---------- */
const TIP={byte:['byte',1,0,255],int:['int',2,-32768,32767],uint:['unsigned int',2,0,65535],long:['long',4,-2147483648,2147483647],float:['float',4,-3.4028235e38,3.4028235e38]};
const lit=(x,t)=>t==='float'&&Number.isInteger(x)?x+'.0':String(x);
const progTipos=({t,a,b,o})=>`void setup() {\n  Serial.begin(9600);\n  ${TIP[t][0]} a = ${lit(a,t)};\n  ${TIP[t][0]} b = ${lit(b,t)};\n  ${TIP[t][0]} r = a ${o} b;\n  Serial.println(r${t==='float'?', 4':''});\n}\n\nvoid loop() {\n}\n`;
const exacto=(a,b,o)=>o==='+'?a+b:o==='-'?a-b:o==='*'?a*b:o==='/'?a/b:a%b;
const cmpo=(x,o,y)=>({'<':x<y,'>':x>y,'<=':x<=y,'>=':x>=y,'==':x===y,'!=':x!==y})[o];
const COND=[['Frena si el obstáculo está a menos de 20 cm.','a','«Menos de» es <, sin incluir el 20.'],['Enciende los faros si hay poca luz y la marcha está puesta.','b','Las dos cosas a la vez: Y (&&).'],['Para si hay un obstáculo cerca o se pulsa la seta.','c','Basta una de las dos: O (||).'],['Avanza si no hay obstáculo cerca.','d','«No» invierte la condición (!).'],['Avisa si la temperatura está entre 20 y 30 °C, los dos incluidos.','e','Hay que comparar dos veces: en el código no se escribe 20 <= t <= 30.'],['Pita si el contador vale exactamente 5.','f','Comparar se escribe con dos iguales; uno solo asigna.']];
const NCON=[['d','!(distancia < 20)'],['f','contador == 5'],['a','distancia < 20'],['c','distancia < 20 || seta'],['b','luz < 300 && marcha'],['e','t >= 20 && t <= 30']];
/* ---------- 4 · La placa ---------- */
const EJA={
parp:['Parpadeo',`// Luz de aviso de Rocinante
const int AVISO = 11;

void setup() {
  pinMode(AVISO, OUTPUT);
}

void loop() {
  digitalWrite(AVISO, HIGH);
  delay(500);
  digitalWrite(AVISO, LOW);
  delay(500);
}
`,'Cambia los tiempos. ¿Con qué valores da tres destellos por segundo?'],
sema:['Semáforo con una función',`// Semáforo del pasillo
const int ROJO = 11;
const int AMBAR = 10;
const int VERDE = 9;

void setup() {
  pinMode(ROJO, OUTPUT);
  pinMode(AMBAR, OUTPUT);
  pinMode(VERDE, OUTPUT);
}

void luz(int pin, int segundos) {
  digitalWrite(pin, HIGH);
  delay(segundos * 1000L);
  digitalWrite(pin, LOW);
}

void loop() {
  luz(VERDE, 3);
  luz(AMBAR, 1);
  luz(ROJO, 3);
}
`,'La función luz( ) se escribe una vez y se usa tres. Añade un ámbar intermitente.'],
puls:['Contador de cajas',`// Cada pulsación cuenta una caja; con 5, luz verde
const int BOTON = 2;
const int VERDE = 9;
int cajas = 0;
int antes = HIGH;

void setup() {
  pinMode(BOTON, INPUT_PULLUP);
  pinMode(VERDE, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int ahora = digitalRead(BOTON);
  if (ahora == LOW && antes == HIGH) {
    cajas = cajas + 1;
    Serial.println(cajas);
  }
  antes = ahora;
  if (cajas >= 5) {
    digitalWrite(VERDE, HIGH);
  }
  delay(10);
}
`,'Aprieta y suelta el pulsador. ¿Por qué hace falta recordar cómo estaba antes?'],
pot:['Faro con mando',`// El mando regula el brillo del faro
const int MANDO = A0;
const int FARO = 11;

void setup() {
  pinMode(FARO, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int lectura = analogRead(MANDO);
  int brillo = map(lectura, 0, 1023, 0, 255);
  analogWrite(FARO, brillo);
  Serial.println(brillo);
  delay(200);
}
`,'Mueve el mando y compara la lectura con el brillo. ¿Cómo lo harías al revés: más mando, menos luz?'],
roto:['Programa con tres errores',`// Este programa no funciona: arréglalo
const int AVISO = 11;

void setup() {
  pinMode(AVISO, OUTPUT)
}

void loop() {
  digitalwrite(AVISO, HIGH);
  delay(300);
  digitalWrite(AVISO, LOW);
  delay(tiempo);
}
`,'Corrige los errores de uno en uno, empezando por el primero: a veces los demás desaparecen.']};
const INS=[['Encender del todo un LED','dw','Una salida con dos estados: digitalWrite(pin, HIGH).'],['Saber si un pulsador está apretado','dr','Una entrada con dos estados.'],['Leer un sensor de luz','ar','Devuelve de 0 a 1023.'],['Regular la velocidad de un motor','aw','PWM, de 0 a 255, en los pines que lo admiten.'],['Decir que el pin 9 será una salida','pm','Se escribe una vez, en setup( ).'],['Saber cuántos milisegundos lleva encendida la placa','mi','Es un reloj: no detiene el programa.'],['Parar medio segundo sin hacer nada más','de','La placa espera y no atiende a nada.'],['Enviar una lectura al ordenador','se','Sale por el puerto serie.']];
const NINS=[['ar','analogRead( )'],['aw','analogWrite( )'],['de','delay( )'],['dr','digitalRead( )'],['dw','digitalWrite( )'],['mi','millis( )'],['pm','pinMode( )'],['se','Serial.println( )']];
const PESP=T=>`const int LED = 13;
const int BOTON = 2;
int cuenta = 0;
int antes = HIGH;

void setup() {
  pinMode(LED, OUTPUT);
  pinMode(BOTON, INPUT_PULLUP);
}

void mira() {
  int ahora = digitalRead(BOTON);
  if (ahora == LOW && antes == HIGH) {
    cuenta = cuenta + 1;
  }
  antes = ahora;
}

void loop() {
  digitalWrite(LED, HIGH);
  delay(${T});
  digitalWrite(LED, LOW);
  delay(${T});
  mira();
}
`,PMIL=T=>`const int LED = 13;
const int BOTON = 2;
int cuenta = 0;
int antes = HIGH;
int luz = LOW;
unsigned long cambio = 0;

void setup() {
  pinMode(LED, OUTPUT);
  pinMode(BOTON, INPUT_PULLUP);
}

void mira() {
  int ahora = digitalRead(BOTON);
  if (ahora == LOW && antes == HIGH) {
    cuenta = cuenta + 1;
  }
  antes = ahora;
}

void loop() {
  if (millis() - cambio >= ${T}) {
    cambio = cambio + ${T};
    luz = !luz;
    digitalWrite(LED, luz);
  }
  mira();
  delay(10);
}
`;
const PLACA=()=>EducAppMotor.A1Boards.getBoardProfile('arduino.uno.rev3').profile;
/* comprueba un programa y crea su placa virtual: {ok, placa, avisos:[{linea, texto, grave}]} */
function carga(txt){const r=EducAppMotor.A1Program.check(txt);return {ok:r.ok,avisos:r.diagnostics.map(d=>({linea:d.line,texto:d.message,grave:d.severity==='error'})),placa:r.ok?EducAppMotor.A1Runtime.create({program:r.program,board:PLACA()}):null}}
/* ejecuta un programa durante ms milisegundos y devuelve lo que envía por el puerto serie */
function salida(txt,ms){const c=carga(txt);if(!c.ok)return {...c,out:''};const a=c.placa.advance({micros:ms*1000});return {...c,out:c.placa.takeOutput(),est:a.status,fallo:c.placa.fault}}
/* diez pulsaciones de d milisegundos en 20 s, sin solaparse: una en cada tramo de 2 s */
function pulsa(d,seed){const g=rnd(seed),l=[];for(let k=0;k<10;k++)l.push(Math.round(k*2000+20+g()*(1960-d)));return l}
const cuentas={};
function cuentaPuls(tipo,T,d,seed){const k=[tipo,T,d,seed].join();if(k in cuentas)return cuentas[k];const c=carga((tipo==='delay'?PESP:PMIL)(T)),p=c.placa;let t=0;const va=x=>{const m=x*1000-p.micros();if(m>0)p.advance({micros:m})};p.setInput('D2',5);
 pulsa(d,seed).forEach(x=>{va(x);p.setInput('D2',0);va(x+d);p.setInput('D2',5)});va(20000+(tipo==='delay'?2*T:20));const v=p.snapshot().globals.find(z=>z.name==='cuenta');return cuentas[k]=+v.value}
/* ---------- 5 · La app y el mensaje ---------- */
const APP=[['Dar la orden de avanzar','bo','Un toque: el evento es «al hacer clic».'],['Elegir una velocidad entre 0 y 255','de','Se arrastra: el evento es «al cambiar de posición».'],['Enseñar la temperatura que envía el robot','et','Solo muestra un texto.'],['Pedir la temperatura cada segundo','te','Un evento que se repite solo, sin que nadie toque.'],['Hablar sin cables con la placa','bl','Conecta, envía y recibe.'],['Escribir el nombre del robot','ca','El usuario teclea un texto.'],['Dirigir el robot inclinando el móvil','ac','Es un sensor del propio teléfono.']];
const NAPP=[['ac','acelerómetro'],['bo','botón'],['ca','campo de texto'],['bl','cliente Bluetooth'],['de','deslizador'],['et','etiqueta'],['te','temporizador']];
const ROBOT=`const int IZQUIERDO = 5;
const int DERECHO = 6;
String orden = "";

void setup() {
  Serial.begin(9600);
  pinMode(IZQUIERDO, OUTPUT);
  pinMode(DERECHO, OUTPUT);
}

void mueve(int izq, int der) {
  analogWrite(IZQUIERDO, izq);
  analogWrite(DERECHO, der);
}

void obedece(String o) {
  char letra = o.charAt(0);
  String numero = o.substring(1);
  int v = constrain(numero.toInt(), 0, 255);
  if (letra == 'A') {
    mueve(v, v);
  } else if (letra == 'I') {
    mueve(0, v);
  } else if (letra == 'D') {
    mueve(v, 0);
  } else if (letra == 'P') {
    mueve(0, 0);
  } else {
    Serial.println("No entiendo");
    return;
  }
  Serial.println("OK " + o);
}

void loop() {
  if (Serial.available() > 0) {
    char c = Serial.read();
    if (c == ';') {
      obedece(orden);
      orden = "";
    } else {
      orden += c;
    }
  }
}
`;
/* canal serie: 10 bits por carácter (inicio, 8 de datos y parada); cola sin límite */
function canal({B,L,T,p}){const tm=L*10/B*1000,lle=1000/T,ser=1000/Math.max(tm,p),ac=Math.max(0,10*(lle-ser));return {tm,oc:tm/T,lle,ser,ac,re:ac/ser}}
/* ---------- Calculadora ---------- */
const entero=x=>x<0?Math.ceil(x):Math.floor(x);
const mapa=(x,a,b,c,d)=>entero((x-a)*(d-c)/(b-a))+c;
const rango=(n,s)=>s?[-(2**(n-1)),2**(n-1)-1]:[0,2**n-1];
function vueltas(i,o,f,p){let n=0,x=i,u=null;while(n<100000&&(o==='<'?x<f:o==='<='?x<=f:o==='>'?x>f:x>=f)){n++;u=x;x+=p}return {n:n>=100000?Infinity:n,u,s:x}}
return {rnd,aciertos,DIR,MISB,CONB,ETB,leeMapa,cuenta,total,TOPE,corre,codigo,SIMF,NSF,DIA,flujo,TIP,progTipos,exacto,cmpo,COND,NCON,EJA,INS,NINS,PESP,PMIL,carga,salida,pulsa,cuentaPuls,APP,NAPP,ROBOT,canal,entero,mapa,rango,vueltas}})();
