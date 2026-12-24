/* ===== Motor del laboratorio de programación y robótica (funciones puras, sin DOM) =====
   Ordenar algoritmos, diagramas con huecos, tortuga con bloques, app, clasificador de dibujos, control de una luz, averías de red,
   robot sigue-líneas y programas con errores: propios. El código de Arduino lo ejecuta la copia de EducAppMotor 1.0 (educapp-motor.js), que no se edita. */
const PRB=(function(){
const aciertos=(l,r)=>l.reduce((n,c,i)=>n+(r[i]===c[1]?1:0),0);
/* ---------- 1A · Ordenar un algoritmo: cada paso = [texto, pasos que tienen que ir antes, qué pasa si falta] ---------- */
const ORD=[
 {n:'Regar la jardinera',t:'La placa mide la humedad de la tierra y riega solo si hace falta.',ini:[3,1,5,0,4,2],p:[
  ['Leer el sensor de humedad',[],''],['Comparar la lectura con el 30 %',[0],'todavía no hay ninguna lectura que comparar'],['Si está por debajo, abrir la válvula',[1],'aún no se sabe si la tierra está seca'],
  ['Esperar 5 segundos',[2],'el agua todavía no está saliendo'],['Cerrar la válvula',[3],'el agua no ha tenido tiempo de salir'],['Apuntar la hora del riego',[4],'el riego no ha terminado']]},
 {n:'Dejar la casa cerrada',t:'Al salir la última persona, la casa se queda preparada. La alarma detecta cualquier movimiento, también el de las persianas.',ini:[4,3,0,2,1],p:[
  ['Comprobar que no queda nadie',[],''],['Apagar las luces',[0],'puede quedar alguien dentro, a oscuras'],['Bajar las persianas',[0],'puede quedar alguien dentro'],
  ['Encender la alarma',[0,2],'saltaría al moverse las persianas'],['Avisar en el móvil: «Casa cerrada»',[1,2,3],'todavía falta algo por hacer']]}];
/* recorre el orden y se detiene en el primer paso que no se puede dar */
function ordena(k,o){const h=new Set();for(let i=0;i<o.length;i++){const p=ORD[k].p[o[i]];if(p[1].some(r=>!h.has(r)))return {ok:false,i,m:p[2]};h.add(o[i])}return {ok:true,i:o.length,m:''}}
/* ---------- 1B · Diagramas con tres huecos. Opción = [texto, función] ----------
   nodo: [clase, x, y, ancho, alto, texto o letra del hueco]; enlace: puntos; etiqueta: [x, y, texto] */
const lu=[['encender la luz',()=>1],['apagar la luz',()=>0],['no hacer nada',(v)=>v.luzAntes]];
const HUE=[
 {n:'La luz del pasillo',niv:1,t:'La luz se enciende <b>solo</b> si está oscuro (luz menor que 300) <b>y</b> pasa alguien. En cualquier otro caso, se apaga.',
  g:[[['¿luz < 300?',v=>v.luz<300],['¿luz > 300?',v=>v.luz>300],['¿luz = 300?',v=>v.luz===300]],lu,lu],ini:[1,2,0],
  cab:['Luz','¿Pasa alguien?','Estaba'],casos:[[100,1,0],[100,0,1],[299,1,0],[300,1,1],[300,0,0],[700,1,0],[700,0,1],[299,0,0]],
  ver:c=>[c[0],c[1]?'sí':'no',c[2]?'encendida':'apagada'],dice:r=>r?'encendida':'apagada',bien:c=>c[0]<300&&c[1]?1:0,
  corre:(g,c)=>{const v={luz:c[0],mov:c[1],luzAntes:c[2]};return g[0](v)&&v.mov?g[1](v):g[2](v)},
  nod:{i:['fin',150,24,96,30,'Inicio'],l:['es',150,80,200,38,'Leer luz y movimiento'],a:['de',150,156,190,72,'A'],d:['de',150,256,190,72,'¿pasa alguien?'],b:['pr',150,340,190,38,'B'],c:['pr',420,206,190,38,'C'],f:['fin',420,340,96,30,'Fin']},
  fl:[[[150,39],[150,61]],[[150,99],[150,120]],[[150,192],[150,220]],[[245,156],[420,156],[420,187]],[[245,256],[420,256],[420,225]],[[150,292],[150,321]],[[245,340],[372,340]],[[515,206],[540,206],[540,340],[468,340]]],et:[[164,210,'sí'],[262,148,'no'],[262,248,'no'],[164,311,'sí']]},
 {n:'El contador de visitas',niv:1,t:'En la maqueta cabe un número de personas: el <b>aforo</b>. El cartel «Completo» se enciende cuando han entrado <b>exactamente</b> esas personas, y al final la variable <b>visitas</b> tiene que valer lo mismo que el aforo.',
  g:[[['visitas = 0',()=>0],['visitas = 1',()=>1],['visitas = aforo',v=>v.aforo]],[['¿visitas < aforo?',v=>v.n<v.aforo],['¿visitas ≤ aforo?',v=>v.n<=v.aforo],['¿visitas > aforo?',v=>v.n>v.aforo]],[['visitas = visitas + 1',v=>v.n+1],['visitas = visitas − 1',v=>v.n-1],['visitas = 1',()=>1]]],ini:[1,1,2],
  cab:['Aforo'],casos:[[1],[3],[5],[8]],ver:c=>[c[0]],dice:r=>r<0?'no se enciende nunca':[0,.5].includes(r)?'antes de que entre nadie':'tras '+Math.floor(r)+(Math.floor(r)===1?' entrada':' entradas')+(r%1?', pero visitas vale otro número':''),bien:c=>c[0],
  corre:(g,c)=>{const v={aforo:c[0]};v.n=g[0](v);let e=0;while(g[1](v)){if(++e>100)return -1;v.n=g[2](v)}return v.n===v.aforo?e:e+.5},
  nod:{i:['fin',160,24,96,30,'Inicio'],a:['pr',160,82,200,38,'A'],b:['de',160,170,210,76,'B'],e:['es',420,170,190,38,'Esperar a que entre alguien'],c:['pr',420,244,200,38,'C'],s:['es',160,264,200,38,'Encender «Completo»'],f:['fin',160,326,96,30,'Fin']},
  fl:[[[160,39],[160,63]],[[160,101],[160,132]],[[265,170],[331,170]],[[420,189],[420,225]],[[520,244],[542,244],[542,116],[166,116]],[[160,208],[160,245]],[[160,283],[160,311]]],et:[[288,162,'sí'],[174,232,'no']]},
 {n:'El termostato con margen',niv:3,t:'La calefacción se enciende por debajo de 19 °C y se apaga por encima de 21 °C. Entre las dos temperaturas <b>se queda como estaba</b>, para no encender y apagar sin parar.',
  g:[[['¿T < 19?',v=>v.T<19],['¿T > 19?',v=>v.T>19],['¿T < 21?',v=>v.T<21]],[['¿T > 21?',v=>v.T>21],['¿T < 21?',v=>v.T<21],['¿T > 19?',v=>v.T>19]],[['dejarla como está',v=>v.cal],['encenderla',()=>1],['apagarla',()=>0]]],ini:[2,2,1],
  cab:['T (°C)','Estaba'],casos:[[17,0],[17,1],[19,0],[19,1],[20,0],[20,1],[21,0],[21,1],[23,0],[23,1]],ver:c=>[c[0],c[1]?'encendida':'apagada'],dice:r=>r?'encendida':'apagada',bien:c=>c[0]<19?1:c[0]>21?0:c[1],
  corre:(g,c)=>{const v={T:c[0],cal:c[1]};return g[0](v)?1:g[1](v)?0:g[2](v)},
  nod:{i:['fin',150,24,96,30,'Inicio'],l:['es',150,80,150,38,'Leer T'],a:['de',150,156,170,72,'A'],b:['de',150,256,170,72,'B'],x:['pr',400,156,190,38,'encender calefacción'],y:['pr',400,256,190,38,'apagar calefacción'],c:['pr',150,340,190,38,'C'],f:['fin',400,340,96,30,'Fin']},
  fl:[[[150,39],[150,61]],[[150,99],[150,120]],[[235,156],[305,156]],[[235,256],[305,256]],[[150,192],[150,220]],[[150,292],[150,321]],[[245,340],[352,340]],[[495,256],[530,256],[530,340],[448,340]],[[495,156],[530,156],[530,256]]],et:[[256,148,'sí'],[256,248,'sí'],[164,210,'no'],[164,311,'no']]}];
const prueba=(k,r)=>{const H=HUE[k],g=r.map((x,i)=>H.g[i][x][1]);return H.casos.map(c=>{const s=H.corre(g,c),b=H.bien(c);return {c,s,b,ok:s===b}})};
/* ---------- 2 · Tortuga con bloques ----------
   {t:'av',d} avanza dibujando · {t:'sa',d} salta sin dibujar · {t:'de'|'iz',g} gira · {t:'mas'} lado = lado + 10 · {t:'re',n,a:[…]} repite. d = 0 significa «lado» (empieza en 10). */
const av=d=>({t:'av',d}),de=g=>({t:'de',g}),iz=g=>({t:'iz',g}),re=(n,...a)=>({t:'re',n,a});
const DIB=[
 {n:'La pared',niv:1,t:'Dibuja un cuadrado de 60 cm de lado.',max:3,pista:'Un lado y un giro. ¿Cuántas veces se repite eso?',sol:[re(4,av(60),de(90))]},
 {n:'El tejado',niv:1,t:'Dibuja un triángulo con los tres lados de 60 cm.',max:3,pista:'La tortuga gira por fuera de la figura. Al dar la vuelta entera gira 360° en total: repártelos entre tres esquinas.',sol:[re(3,av(60),de(120))]},
 {n:'La escalera',niv:1,t:'Sube cuatro peldaños de 20 cm de ancho y 20 cm de alto.',max:5,pista:'Un peldaño es: avanza, gira a la izquierda, avanza, gira a la derecha.',sol:[re(4,av(20),iz(90),av(20),de(90))]},
 {n:'El camino de baldosas',niv:1,t:'Dibuja cinco baldosas de 10 cm en línea, separadas 10 cm.',max:3,pista:'Dibuja una baldosa y salta el hueco.',sol:[re(5,av(10),{t:'sa',d:10})]},
 {n:'La veleta',niv:3,t:'Dibuja una estrella de cinco puntas con trazos de 60 cm.',max:3,pista:'En una estrella de cinco puntas la tortuga da dos vueltas enteras: 720° entre cinco giros.',sol:[re(5,av(60),de(144))]},
 {n:'El rosetón',niv:3,t:'Dibuja seis cuadrados de 40 cm girados 60° cada uno respecto al anterior.',max:5,pista:'Mete la repetición del cuadrado dentro de otra repetición. Después de cada cuadrado, gira.',sol:[re(6,re(4,av(40),de(90)),de(60))]},
 {n:'El caracol',niv:3,t:'Dibuja ocho trazos en ángulo recto. El primero mide 10 cm y cada uno mide 10 cm más que el anterior.',max:4,pista:'Usa la variable lado: avanza lado, gira y súmale 10.',sol:[re(8,av(0),de(90),{t:'mas'})]}];
const cuenta=l=>(l||[]).reduce((n,b)=>n+1+cuenta(b.a),0),TOPE=3000;
function tortuga(P){let x=0,y=0,h=0,lado=10,n=0,largo=false;const tr=[{x,y,h,id:null,lado}],pz=[],FIN={};
 const lista=(l,pre)=>l.forEach((b,i)=>{const id=pre+i;if(++n>TOPE){largo=true;throw FIN}
  if(b.t==='av'||b.t==='sa'){const d=b.d||lado,c=Math.cos(h*Math.PI/180),s=Math.sin(h*Math.PI/180),x0=x,y0=y;x+=d*c;y+=d*s;if(b.t==='av')for(let k=0;k<d/10;k++)pz.push([x0+10*k*c,y0+10*k*s,x0+10*(k+1)*c,y0+10*(k+1)*s]);tr.push({x,y,h,id,lado,s:b.t==='av'?[x0,y0,x,y]:null})}
  else if(b.t==='re')for(let k=0;k<b.n;k++)lista(b.a,id+'.a.');
  else{if(b.t==='mas')lado+=10;else h=(h+(b.t==='de'?b.g:-b.g)+3600)%360;tr.push({x,y,h,id,lado,s:null})}});
 try{lista(P,'m.')}catch(e){if(e!==FIN)throw e}
 return {tr,pz,largo}}
/* dos dibujos son iguales si cada trozo de 10 cm de uno está en el otro (a menos de 0,2 cm) */
const cerca=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.2&&Math.hypot(a[2]-b[2],a[3]-b[3])<.2,igual=(a,b)=>cerca(a,b)||cerca(a,[b[2],b[3],b[0],b[1]]);
const dentro=(A,B)=>A.every(a=>B.some(b=>igual(a,b)));
function compara(P,k){const a=tortuga(P),b=tortuga(DIB[k].sol),falta=!dentro(b.pz,a.pz),sobra=!dentro(a.pz,b.pz);return {falta,sobra,largo:a.largo,n:cuenta(P),ok:!falta&&!sobra&&!a.largo}}
/* el mismo programa en Python con la biblioteca turtle: [texto, bloque] */
function python(P){const L=[['from turtle import *',null]],usa=JSON.stringify(P).match(/"t":"mas"|"d":0/);if(usa)L.push(['lado = 10',null]);
 const lis=(l,pre,s)=>l.forEach((b,i)=>{const id=pre+i,t='    '.repeat(s);
  if(b.t==='re'){L.push([`${t}for ${'ijkl'[s]} in range(${b.n}):`,id]);if(b.a.length)lis(b.a,id+'.a.',s+1);else L.push([t+'    pass',null])}
  else if(b.t==='sa')L.push([t+'penup()',id],[t+`forward(${b.d||'lado'})`,id],[t+'pendown()',id]);
  else L.push([t+{av:`forward(${b.d||'lado'})`,de:`right(${b.g})`,iz:`left(${b.g})`,mas:'lado = lado + 10'}[b.t],id])});
 lis(P,'m.',0);return L}
/* ---------- 3A · Eventos de una app ---------- */
const EVE=[['Encender la luz al pulsar un dibujo de bombilla','to','Tocar es el evento más habitual.'],['Cambiar el brillo mientras se arrastra el dedo','ar','El evento se repite cada vez que cambia la posición.'],['Pedir la temperatura cada 10 segundos','re','Nadie toca nada: lo lanza un reloj.'],['Enseñar un aviso cuando la casa manda un mensaje','me','El evento viene de fuera del móvil.'],['Apagar todo al sacudir el teléfono','ag','Lo detecta el acelerómetro.'],['Poner el brillo guardado la última vez, nada más empezar','ab','Ocurre una sola vez, al principio.'],['Guardar el nombre de la habitación al terminar de escribirlo','es','El evento llega al aceptar el texto.']];
const NEVE=[['ab','al abrir la app'],['ag','al agitar el móvil'],['ar','al mover el deslizador'],['me','al recibir un mensaje'],['re','al pasar un tiempo'],['es','al terminar de escribir'],['to','al tocar']];
/* ---------- 3B · El mando de la luz: a cada evento, una acción ---------- */
const ACC=[['no hacer nada',b=>b],['brillo = 0',()=>0],['brillo = 100',()=>100],['brillo = 10',()=>10],['brillo = brillo + 10',b=>b+10],['brillo = brillo − 10',b=>b-10],['brillo = brillo + 10; si brillo > 100, brillo = 100',b=>Math.min(100,b+10)],['brillo = brillo − 10; si brillo < 0, brillo = 0',b=>Math.max(0,b-10)]];
const EVM=[['mas','Botón +','sube 10 y nunca pasa de 100',6],['men','Botón −','baja 10 y nunca es menor que 0',7],['off','Botón Apagar','deja el brillo a 0',1],['agi','Agitar el móvil','pone el brillo al máximo, 100',2]];
const PRM=[['+ una vez',[0]],['− una vez',[1]],['+ siete veces',[0,0,0,0,0,0,0]],['− siete veces',[1,1,1,1,1,1,1]],['Apagar',[2]],['Agitar',[3]],['Apagar y después +',[2,0]],['Agitar y después −',[3,1]]];
const mando=(r,l,b=50)=>l.reduce((x,e)=>ACC[r[e]][1](x),b);
const pruebaMando=r=>PRM.map(([t,l])=>{const s=mando(r,l),b=mando(EVM.map(e=>e[3]),l);return {t,s,b,ok:s===b}});
/* ---------- 3C · Clasificador de dibujos de 5 × 5 por el ejemplo más parecido ---------- */
const CLA=[['o','aro','enciende la luz'],['x','cruz','apaga la luz'],['r','raya','abre la puerta']];
const EJE=[
 {n:'Un ejemplo de cada',l:[['o','.###.#...##...##...#.###.'],['x','#...#.#.#...#...#.#.#...#'],['r','..#....#....#....#....#..']]},
 {n:'Nueve ejemplos, todos de la misma persona',l:[['o','.###.#...##...##...#.###.'],['o','######...##...##...######'],['o','.###.#...##...##...#####.'],['x','#...#.#.#...#...#.#.#...#'],['x','#...#.#.##..#...#.#.#...#'],['x','#...#.#.#...#..##.#.#...#'],['r','..#....#....#....#....#..'],['r','..#....#....#....#...##..'],['r','.##....#....#....#....#..']]},
 {n:'Nueve ejemplos variados, de nueve personas',l:[['o','.###.#...##...##...#.###.'],['o','.......#...#.#...#.......'],['o','.##..#..#.#..#..##.......'],['x','#...#.#.#...#...#.#.#...#'],['x','......#.#...#...#.#......'],['x','#.#...#...#.#............'],['r','..#....#....#....#....#..'],['r','.#....#....#....#....#...'],['r','....#...#...#...#...#....']]}];
const TES=[['o','.###.#...##...##..#..##..'],['o','......###..#.#..###......'],['o','.......##..#..#.#..#..##.'],['o','.##..#..#.#..#..##..#....'],['x','#...#.#.#..##...#.#.#...#'],['x','......#.#...#...#.#.....#'],['x','............#.#...#...#.#'],['x','#.#...#...#.##...........'],['r','..#....#....#....##...#..'],['r','.#....#....#....#.....#..'],['r','...#....#....#....#....#.'],['r','....#...#..##...#...#....']];
const dist=(a,b)=>{let n=0;for(let i=0;i<25;i++)if(a[i]!==b[i])n++;return n};
/* el ejemplo más parecido decide; si empatan clases distintas, la máquina duda */
function clasifica(E,d){let m=99,c=new Set(),q=null;E.forEach(e=>{const n=dist(e[1],d);if(n<m){m=n;c=new Set([e[0]]);q=e}else if(n===m)c.add(e[0])});return {c:c.size===1?[...c][0]:null,m,q}}
const evalua=E=>TES.map(t=>{const r=clasifica(E,t[1]);return {t,...r,ok:r.c===t[0]}});
/* ---------- 4A · La luz del porche durante un día: una lectura cada 5 minutos ---------- */
const DIA=(function(){const l=[];for(let k=0;k<288;k++){const t=k/12,b=t>7&&t<20?900*Math.sin(Math.PI*(t-7)/13):0;l.push({t,L:Math.max(0,Math.round(b+(b>0?60*Math.sin(2.7*k):0)+10)),hace:b<300})}return l})();
function regla({U,H,op}){let on=op==='<'?DIA[0].L<U:DIA[0].L>U,cam=0,mal=0,h=0;const s=DIA.map(d=>{const a=on;if(op==='<'){if(d.L<U)on=true;else if(d.L>=U+H)on=false}else{if(d.L>U)on=true;else if(d.L<=U-H)on=false}if(on!==a)cam++;if(on)h++;if(on!==d.hace)mal++;return on});
 return {s,cam,h:h/12,mal:mal/12,e:h===0?'nunca':h===288?'siempre':op==='>'?'reves':mal>9?'umbral':cam>2?'parpadea':'bien'}}
/* ---------- 4B · La placa: programas de Arduino que hay que arreglar. pru = [lista de entradas {b: pulsador, a: lectura}, luz esperada en el pin 9] ---------- */
const ARD={
timbre:['El timbre luminoso',`// La luz del pin 9 debe lucir solo mientras se aprieta el timbre
const int TIMBRE = 2;
const int LUZ = 9;

void setup() {
  pinMode(TIMBRE, INPUT_PULLUP);
  pinMode(LUZ, OUTPUT);
}

void loop() {
  if (digitalRead(TIMBRE) == HIGH) {
    digitalWrite(LUZ, HIGH);
  } else {
    digitalWrite(LUZ, LOW);
  }
}
`,'Funciona al revés. Con <code>INPUT_PULLUP</code>, el pulsador apretado se lee como <code>LOW</code>.',[[[{b:0,a:500}],0],[[{b:1,a:500}],1],[[{b:1,a:500},{b:0,a:500}],0]]],
porche:['La luz del porche',`// La luz debe encenderse cuando la lectura es menor que 300
const int SENSOR = A0;
const int LUZ = 9;
const int UMBRAL = 700;

void setup() {
  pinMode(LUZ, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int lectura = analogRead(SENSOR);
  Serial.println(lectura);
  if (lectura < UMBRAL) {
    digitalWrite(LUZ, HIGH);
  } else {
    digitalWrite(LUZ, LOW);
  }
  delay(200);
}
`,'Se enciende con demasiada luz. Cambia una sola línea.',[[[{b:0,a:100}],1],[[{b:0,a:299}],1],[[{b:0,a:300}],0],[[{b:0,a:650}],0],[[{b:0,a:900}],0]]],
margen:['La luz que no parpadea',`// Encender por debajo de 300 y apagar por encima de 400.
// Entre 300 y 400, dejar la luz como estaba.
const int SENSOR = A0;
const int LUZ = 9;

void setup() {
  pinMode(LUZ, OUTPUT);
}

void loop() {
  int lectura = analogRead(SENSOR);
  if (lectura < 300) {
    digitalWrite(LUZ, HIGH);
  } else {
    digitalWrite(LUZ, LOW);
  }
  delay(200);
}
`,'Falta una segunda pregunta. Cambia <code>else</code> por <code>else if (…)</code>.',[[[{b:0,a:200}],1],[[{b:0,a:200},{b:0,a:350}],1],[[{b:0,a:500}],0],[[{b:0,a:500},{b:0,a:350}],0]]],
errores:['Tres errores de escritura',`// La luz del salón debe estar siempre encendida
const int LUZ = 9;

void setup() {
  pinMode(LUZ, OUTPUT)
}

void loop() {
  digitalwrite(LUZ, HIGH);
  delay(espera);
}
`,'Corrige los errores de uno en uno, empezando por el primero. Fíjate en los puntos y coma, las mayúsculas y los nombres que no existen.',[[[{b:0,a:500}],1],[[{b:1,a:100}],1]]]};
const UNO=()=>EducAppMotor.A1Boards.getBoardProfile('arduino.uno.rev3').profile;
function carga(txt){const r=EducAppMotor.A1Program.check(txt);return {ok:r.ok,avisos:r.diagnostics.map(d=>({linea:d.line,texto:d.message,grave:d.severity==='error'})),placa:r.ok?EducAppMotor.A1Runtime.create({program:r.program,board:UNO()}):null}}
const entra=(p,e)=>{p.setInput('D2',e.b?0:5);p.setInput('A0',(e.a+.5)*5/1024)};
const nivel=(s,n)=>{const p=s.pins.find(q=>q.name===n);return !p||p.mode!=='OUTPUT'?0:p.duty!=null?p.duty:p.level?1:0};
/* prueba el programa con todas las entradas: cada una se mantiene 2 segundos */
function pruebaPlaca(txt,k){const c=carga(txt);if(!c.ok)return {...c,l:[]};
 return {...c,l:ARD[k][3].map(([es,b])=>{const p=carga(txt).placa;let mal=false;es.forEach(e=>{entra(p,e);if(p.advance({micros:2e6}).status==='error')mal=true});const s=mal?null:nivel(p.snapshot(),'D9')>.5?1:0;return {es,b,s,ok:s===b}})}}
/* ---------- 4C · ¿Qué deja de funcionar? Cada servicio necesita: w, wifi de casa · i, conexión a internet · n, servicio en la nube · e, enchufe ---------- */
const SER=[['El porche se enciende solo: sensor y placa, sin red','e','La decisión se toma en la propia placa.'],['Encender el salón con el móvil, desde el sofá, por el wifi de casa','we','El mensaje no sale de casa: va del móvil al router y del router a la lámpara.'],['Abrir la puerta con el móvil, desde el instituto','wien','El mensaje viaja por internet, pasa por la nube y entra en casa por el router.'],['Regar según la previsión del tiempo','wien','La previsión llega de un servicio de internet.'],['Dar órdenes de voz a un altavoz que reconoce la voz en la nube','wien','El sonido se envía a un ordenador lejano para entenderlo.'],['Detector de humo con pila y sirena propia','','No depende de nada más: por eso es así.']];
const FAL=[['i','Se corta internet, pero el router sigue encendido'],['w','El router se estropea'],['n','El servicio en la nube no responde'],['e','Se va la luz en toda la casa']];
/* si se va la luz, el router también se apaga */
const sigue=(s,f)=>!SER[s][1].includes(f);
/* ---------- 5A · Robot sigue-líneas ----------
   Línea negra de 2 cm sobre fondo blanco. Dos sensores 4 cm por delante del centro, separados `sep`. Lee 10 veces por segundo. Ruedas a 10 cm; al girar se para una. */
const PIS=[['El óvalo',a=>[40*Math.cos(a),24*Math.sin(a)]],['El trébol',a=>{const r=30+7*Math.cos(3*a);return [r*Math.cos(a),r*Math.sin(a)]}]];
const NP=240,traza=k=>Array.from({length:NP},(_,i)=>PIS[k][1](2*Math.PI*i/NP));
function alaLinea(T,x,y){let m=1e9,im=0;for(let i=0;i<NP;i++){const [ax,ay]=T[i],[bx,by]=T[(i+1)%NP],dx=bx-ax,dy=by-ay,u=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy))),d=Math.hypot(x-ax-u*dx,y-ay-u*dy);if(d<m){m=d;im=i}}return [m,im]}
/* regla[2·izq + der], con 1 = ve negro: 'r' recto, 'i' izquierda, 'd' derecha, 'p' parar */
function sigueLinea({k,regla,sep,v}){const T=traza(k),dt=.02,tr=[];let [x,y]=T[0],h=Math.atan2(T[1][1]-T[0][1],T[1][0]-T[0][0]),ac='p',av=0,ant=0,des=0,e='tiempo',s=[0,0],n=0;
 for(;n<6000;n++){
  if(n%5===0){s=[1,-1].map(q=>{const lx=x+4*Math.cos(h)+q*sep/2*Math.sin(h),ly=y+4*Math.sin(h)-q*sep/2*Math.cos(h);return alaLinea(T,lx,ly)[0]<=1?1:0});ac=regla[2*s[0]+s[1]];if(n%10===0)tr.push({x,y,h,s,ac})}
  if(ac==='p'){e='parado';break}
  const w=ac==='r'?0:ac==='d'?v/10:-v/10,u=ac==='r'?v:v/2;h+=w*dt;x+=u*Math.cos(h)*dt;y+=u*Math.sin(h)*dt;
  const [d,i]=alaLinea(T,x,y);des=Math.max(des,d);let q=i-ant;if(q>NP/2)q-=NP;if(q<-NP/2)q+=NP;av+=q;ant=i;
  if(d>8){e='fuera';break}if(av>=NP){e='vuelta';break}}
 tr.push({x,y,h,s,ac});return {e,t:(n+(e==='vuelta'||e==='fuera'?1:0))*dt,av:Math.max(0,Math.min(1,av/NP)),des,tr}}
/* ---------- 5B · La caza del error: programas en lenguaje sencillo ----------
   Línea = [sangría, texto, orden, …]. Órdenes: pon (variable, valor) · rep (veces) · cada (recorre los datos) · mie (condición) · si (condición) · sino · di (valor). */
const V=k=>v=>v[k];
const BUG=[
 {n:'La hucha',niv:1,t:'Se meten <b>cuatro monedas iguales</b>. El programa debe decir cuánto dinero hay.',ent:['moneda'],casos:[[1],[2],[5]],bien:c=>[4*c[0]],
  p:[[0,'total = 0','pon','total',()=>0],[0,'repetir 4 veces:','rep',()=>4],[1,'total = moneda','pon','total',V('moneda')],[0,'decir total','di',V('total')]],
  f:[[1,'total = 1','pon','total',()=>1],[2,'repetir 5 veces:','rep',()=>5],[3,'total = total + moneda','pon','total',v=>v.total+v.moneda],[4,'decir moneda','di',V('moneda')]],por:'Cada vuelta borraba lo que había. Para acumular hay que partir del valor anterior.'},
 {n:'La cuenta atrás',niv:1,t:'Antes de bajar la persiana, el programa dice los números desde el inicio <b>hasta 1</b>.',ent:['inicio'],casos:[[3],[1],[5]],bien:c=>Array.from({length:c[0]},(_,i)=>c[0]-i),
  p:[[0,'n = inicio','pon','n',V('inicio')],[0,'mientras n > 0:','mie',v=>v.n>0],[1,'decir n','di',V('n')],[1,'n = n + 1','pon','n',v=>v.n+1]],
  f:[[1,'n = 0','pon','n',()=>0],[2,'mientras n > 1:','mie',v=>v.n>1],[4,'n = n − 1','pon','n',v=>v.n-1],[2,'mientras n > 3:','mie',v=>v.n>3]],por:'El número se alejaba de 0 y la condición se cumplía siempre: un bucle sin fin.'},
 {n:'La puerta del taller',niv:1,t:'Al taller se puede entrar <b>a partir de 12 años, incluidos</b>.',ent:['edad'],casos:[[10],[11],[12],[13]],bien:c=>[c[0]>=12?'pasa':'espera'],
  p:[[0,'si edad > 12:','si',v=>v.edad>12],[1,'decir «pasa»','di',()=>'pasa'],[0,'si no:','sino'],[1,'decir «espera»','di',()=>'espera']],
  f:[[1,'si edad < 12:','si',v=>v.edad<12],[1,'si edad = 12:','si',v=>v.edad===12],[1,'si edad ≥ 12:','si',v=>v.edad>=12],[4,'decir «pasa»','di',()=>'pasa']],por:'Solo fallaba justo en el límite. Por eso siempre hay que probar los valores del borde.'},
 {n:'La temperatura media',niv:3,t:'El programa recibe varias temperaturas y dice su <b>media</b>.',ent:['datos'],casos:[[[18,20,22]],[[10,20]],[[16,18,20,26]]],bien:c=>[c[0].reduce((a,b)=>a+b,0)/c[0].length],
  p:[[0,'suma = 0','pon','suma',()=>0],[0,'para cada dato:','cada'],[1,'suma = suma + dato','pon','suma',v=>v.suma+v.dato],[0,'decir suma / 3','di',v=>v.suma/3]],
  f:[[1,'suma = 3','pon','suma',()=>3],[3,'suma = dato','pon','suma',V('dato')],[4,'decir suma / 2','di',v=>v.suma/2],[4,'decir suma / número de datos','di',v=>v.suma/v.datos.length]],por:'Funcionaba solo con tres datos. Un número fijo escondido en el programa falla en cuanto cambia el caso.'},
 {n:'La máxima del día',niv:3,t:'El programa recibe las temperaturas de un día y dice la <b>más alta</b>. En invierno todas pueden ser negativas.',ent:['datos'],casos:[[[4,9,7]],[[12,3]],[[-5,-2,-8]]],bien:c=>[Math.max(...c[0])],
  p:[[0,'mayor = 0','pon','mayor',()=>0],[0,'para cada dato:','cada'],[1,'si dato > mayor:','si',v=>v.dato>v.mayor],[2,'mayor = dato','pon','mayor',V('dato')],[0,'decir mayor','di',V('mayor')]],
  f:[[1,'mayor = primer dato','pon','mayor',v=>v.datos[0]],[1,'mayor = 100','pon','mayor',()=>100],[3,'si dato < mayor:','si',v=>v.dato<v.mayor],[5,'decir dato','di',V('dato')]],por:'El 0 inicial ganaba a todas las temperaturas negativas. Es mejor empezar con un dato de verdad.'},
 {n:'Las noches frías',niv:3,t:'El programa cuenta cuántas temperaturas están <b>por debajo de 5 °C</b>.',ent:['datos'],casos:[[[3,8,1]],[[2,4,3]],[[9,10]],[[1,5]]],bien:c=>[c[0].filter(x=>x<5).length],
  p:[[0,'para cada dato:','cada'],[1,'frías = 0','pon','frias',()=>0],[1,'si dato < 5:','si',v=>v.dato<5],[2,'frías = frías + 1','pon','frias',v=>v.frias+1],[0,'decir frías','di',V('frias')]],
  f:[[3,'si dato ≤ 5:','si',v=>v.dato<=5],[2,'sacar «frías = 0» del bucle y ponerlo al principio','sube'],[4,'frías = 1','pon','frias',()=>1],[2,'frías = 1','pon','frias',()=>1]],por:'La línea era correcta, pero estaba en mal sitio: el contador volvía a 0 en cada vuelta.'}];
/* programa con el cambio f aplicado (f = null: el original) */
function arregla(k,f){const p=BUG[k].p.map(l=>[...l]);if(f==null)return p;const [n,t,...o]=BUG[k].f[f],l=p[n-1];if(o[0]==='sube'){p.splice(n-1,1);p.unshift([0,...l.slice(1)]);return p}p[n-1]=[l[0],t,...o];return p}
function ejecuta(p,ent,c){const v=Object.fromEntries(ent.map((e,i)=>[e,c[i]])),out=[],FIN={};let n=0;
 const bloque=(i,s)=>{let j=i;while(j<p.length&&p[j][0]>s)j++;return j};
 function va(a,b){for(let i=a;i<b;){if(++n>200)throw FIN;const l=p[i],[s,,o]=l,f=bloque(i+1,s);
  if(o==='pon')v[l[3]]=l[4](v);else if(o==='di')out.push(l[3](v));else if(o==='rep'){for(let k=0,m=l[3](v);k<m;k++)va(i+1,f)}else if(o==='cada')v.datos.forEach(d=>{v.dato=d;va(i+1,f)});
  else if(o==='mie'){while(l[3](v)){if(++n>200)throw FIN;va(i+1,f)}}
  else if(o==='si'){const q=l[3](v),sn=p[f]&&p[f][0]===s&&p[f][2]==='sino',g=sn?bloque(f+1,s):f;if(q)va(i+1,f);else if(sn)va(f+1,g);i=g;continue}
  i=['rep','cada','mie'].includes(o)?f:i+1}}
 try{va(0,p.length)}catch(e){if(e!==FIN)throw e;return {out:out.slice(0,6),fin:false}}return {out,fin:true}}
const pruebaBug=(k,f)=>{const B=BUG[k],p=arregla(k,f);return B.casos.map(c=>{const r=ejecuta(p,B.ent,c),b=B.bien(c);return {c,b,...r,ok:r.fin&&r.out.length===b.length&&r.out.every((x,i)=>x===b[i])}})};
/* ---------- Calculadora ---------- */
const vueltas=(a,b,p)=>{const n=Math.floor((b-a)/p+1e-9)+1;return {n,u:a+(n-1)*p,s:n*(2*a+(n-1)*p)/2}};
return {aciertos,ORD,ordena,HUE,prueba,DIB,cuenta,tortuga,compara,python,EVE,NEVE,ACC,EVM,PRM,mando,pruebaMando,CLA,EJE,TES,dist,clasifica,evalua,DIA,regla,ARD,carga,entra,nivel,pruebaPlaca,SER,FAL,sigue,PIS,traza,sigueLinea,BUG,arregla,ejecuta,pruebaBug,vueltas}})();
