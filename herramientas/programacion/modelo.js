/* ===== Banco de programación virtual · motor (funciones puras: sin página, red, almacenamiento, reloj ni azar) =====
   Un programa es una lista de instrucciones. De esa lista salen todas las versiones escritas y también la ejecución paso a paso,
   así que no pueden dejar de coincidir. Solo números enteros.
     {k:'cmd', f, a:[expresiones]}   orden del escenario (ORDENES)      {k:'set', v, e}   guardar un dato
     {k:'say', e}                    mostrar un dato                    {k:'rep', n, b}   repetir n veces
     {k:'while', c, b}               repetir mientras                   {k:'if', c, b, z} decidir (z, «si no», puede faltar)
   Expresiones: 5 · 'variable' · {p:'ajuste'} · {o:'+', a, b} (+ − < >) · {f:'libre'} (consulta) · {no: expresión} */
const BP=(()=>{
const LENG=[['bloques','Bloques'],['python','Python'],['arduino','Arduino (C++)'],['javascript','JavaScript']];
const MAX=5000,COL=6,FIL=5,RUMBO=['este','sur','oeste','norte'];
const COLOR={verde:'VERDE',ambar:'AMBAR',rojo:'ROJO'};
/* nombre de cada orden en [bloques, python, arduino y javascript] */
const ORDENES={
 encender:['encender luz','encender','encender'],esperar:['esperar','esperar','esperar'],
 avanzar:['avanzar una casilla','avanzar','avanzar'],girar:['girar a la derecha','girar_derecha','girarDerecha'],
 calentar:['encender el calefactor','encender_calefactor','encenderCalefactor'],enfriar:['apagar el calefactor','apagar_calefactor','apagarCalefactor'],
 pulsado:['el botón esté pulsado','pulsado','pulsado'],libre:['haya sitio delante','casilla_libre','casillaLibre'],temperatura:['temperatura','temperatura','temperatura']};
const nombre=(f,L)=>ORDENES[f][L==='python'?1:L==='bloques'?0:2];

/* ---------- identificadores: cada instrucción lleva el camino hasta ella ---------- */
function prepara(b,ruta=''){return b.map((s,i)=>{const id=ruta+i,o={...s,id};if(s.b)o.b=prepara(s.b,id+'.');if(s.z)o.z=prepara(s.z,id+'z');return o})}
const prog=P=>P._||(P._=prepara(P.b));
const ajustes=(P,A={})=>Object.fromEntries(P.p.map(([n,,min,max,ini])=>{const v=Number.isInteger(A[n])?A[n]:ini;return [n,Math.max(min,Math.min(max,v))]}));

/* ---------- escribir el programa en cada lenguaje: [{t: texto, id: instrucción}] ---------- */
function expr(e,L,A){
 if(typeof e==='number')return String(e);
 if(typeof e==='string')return COLOR[e]?(L==='bloques'?{verde:'verde',ambar:'ámbar',rojo:'roja'}[e]:L==='arduino'?COLOR[e]:`"${e}"`):e;
 if('p' in e)return String(A[e.p]);
 if('f' in e)return L==='bloques'?nombre(e.f,L):nombre(e.f,L)+'()';
 if('no' in e)return (L==='python'?'not ':'!')+expr(e.no,L,A);
 return `${expr(e.a,L,A)} ${L==='bloques'&&e.o==='-'?'−':e.o} ${expr(e.b,L,A)}`}
/* condición en los bloques: «repetir mientras…» pide otro tiempo verbal que «si…» */
const FRASE={pulsado:['el botón esté pulsado','el botón no esté pulsado','el botón está pulsado','el botón no está pulsado'],libre:['haya sitio delante','no haya sitio delante','hay sitio delante','no hay sitio delante']};
const condicion=(c,k,A)=>c.o?expr(c,'bloques',A):FRASE[(c.no||c).f][(k==='if'?2:0)+(c.no?1:0)];
function cabeza(s,L,A,nueva,i){const E=x=>expr(x,L,A),py=L==='python',bl=L==='bloques',fin=py||bl?'':';',int=L==='arduino'?'int':'let';
 if(s.k==='cmd'){const a=(s.a||[]).map(E).join(', ');if(bl)return nombre(s.f,L)+(a?' '+a:'')+(s.f==='esperar'?' s':'');
  return (L==='javascript'&&s.f==='esperar'?'await ':'')+`${nombre(s.f,L)}(${a})${fin}`}
 if(s.k==='set')return bl?`${s.v} = ${E(s.e)}`:(nueva&&!py?int+' ':'')+`${s.v} = ${E(s.e)}${fin}`;
 if(s.k==='say')return bl?'mostrar '+E(s.e):py?`print(${E(s.e)})`:L==='arduino'?`Serial.println(${E(s.e)});`:`console.log(${E(s.e)});`;
 if(s.k==='rep')return bl?`repetir ${E(s.n)} ${E(s.n)==='1'?'vez':'veces'}`:py?`for ${i} in range(${E(s.n)}):`:`for (${int} ${i} = 0; ${i} < ${E(s.n)}; ${i}++) {`;
 const c=bl?condicion(s.c,s.k,A):E(s.c);if(s.k==='while')return bl?'repetir mientras '+c:py?`while ${c}:`:`while (${c}) {`;
 return bl?'si '+c:py?`if ${c}:`:`if (${c}) {`}
function cuerpo(b,L,A,n,vistas,hondo){const t='  '.repeat(L==='python'?2*n:n),o=[],llave=L==='arduino'||L==='javascript';
 for(const s of b){const nueva=s.k==='set'&&!vistas.has(s.v);if(nueva)vistas.add(s.v);
  o.push({t:t+cabeza(s,L,A,nueva,'ijk'[hondo]),id:s.id});if(!s.b)continue;
  if(!s.b.length&&(L==='python'||L==='bloques'))o.push({t:t+(L==='python'?'    pass':'  (vacío)')});
  o.push(...cuerpo(s.b,L,A,n+1,vistas,hondo+(s.k==='rep')));
  if(s.z&&s.z.length){o.push({t:t+(L==='python'?'else:':L==='bloques'?'si no':'} else {')});o.push(...cuerpo(s.z,L,A,n+1,vistas,hondo))}
  if(llave)o.push({t:t+'}'})}
 return o}
/** Las líneas que se ven: el programa con el marco que pide cada lenguaje. */
function lineas(P,L,AA){const A=ajustes(P,AA),c=n=>cuerpo(prog(P),L,A,n,new Set(),0),l=t=>({t});
 if(L==='arduino')return [l('void setup() {'),l('  prepara();'),...c(1),l('}'),l(''),l('void loop() {'),l('  // vacío: el programa se hace una sola vez'),l('}')];
 if(L==='javascript')return [l('async function programa() {'),...c(1),l('}'),l(''),l('programa();')];
 return c(0)}

/* ---------- órdenes de apoyo: con ellas el programa funciona fuera del banco y escribe lo que hace ---------- */
function apoyo(P,L,AA){const A=ajustes(P,AA),e=P.e,F=COL-1,G=FIL-1,boton=JSON.stringify(P.b).includes('pulsado');
 if(L==='python')return ['from time import sleep','',
  ...(e==='semaforo'?['segundo = 0','','def encender(color):','    print("encender", color)']:
   e==='robot'?['x = 0','y = 0','rumbo = 0  # 0 este, 1 sur, 2 oeste, 3 norte','','def casilla_libre():','    if rumbo == 0:',`        return x < ${F}`,'    if rumbo == 1:',`        return y < ${G}`,'    if rumbo == 2:','        return x > 0','    return y > 0','',
    'def avanzar():','    global x, y','    if not casilla_libre():','        print("choca")','        return','    if rumbo == 0:','        x = x + 1','    elif rumbo == 1:','        y = y + 1','    elif rumbo == 2:','        x = x - 1','    else:','        y = y - 1','    print("avanzar", x, y)','',
    'def girar_derecha():','    global rumbo','    rumbo = (rumbo + 1) % 4','    print("girar", rumbo)']:
   [`grados = ${A.inicio}`,'encendido = False','','def temperatura():','    return grados','','def encender_calefactor():','    global encendido','    encendido = True','    print("calefactor encendido")','','def apagar_calefactor():','    global encendido','    encendido = False','    print("calefactor apagado")']),
  ...(e==='robot'?[]:['','def esperar(s):',e==='semaforo'?'    global segundo':'    global grados','    print("esperar", s)','    sleep(s)',...(e==='semaforo'?['    segundo = segundo + s']:['    if encendido:','        grados = grados + s','    else:','        grados = grados - s'])]),
  ...(boton?['','def pulsado():',`    return segundo >= ${A.pulsa}`]:[])].slice(e==='robot'?2:0);
 if(L==='arduino')return [...(e==='semaforo'?['const int VERDE = 11;','const int AMBAR = 12;','const int ROJO = 13;','int segundo = 0;','','void prepara() {','  Serial.begin(9600);','  pinMode(VERDE, OUTPUT);','  pinMode(AMBAR, OUTPUT);','  pinMode(ROJO, OUTPUT);','}','',
   'void encender(int luz) {','  digitalWrite(VERDE, LOW);','  digitalWrite(AMBAR, LOW);','  digitalWrite(ROJO, LOW);','  digitalWrite(luz, HIGH);','  if (luz == VERDE) {','    Serial.println("encender verde");','  }','  if (luz == AMBAR) {','    Serial.println("encender ambar");','  }','  if (luz == ROJO) {','    Serial.println("encender rojo");','  }','}']:
  e==='robot'?['int x = 0;','int y = 0;','int rumbo = 0;  // 0 este, 1 sur, 2 oeste, 3 norte','','void prepara() {','  Serial.begin(9600);','}','','bool casillaLibre() {','  if (rumbo == 0) {',`    return x < ${F};`,'  }','  if (rumbo == 1) {',`    return y < ${G};`,'  }','  if (rumbo == 2) {','    return x > 0;','  }','  return y > 0;','}','',
   'void avanzar() {','  if (!casillaLibre()) {','    Serial.println("choca");','    return;','  }','  if (rumbo == 0) {','    x = x + 1;','  } else if (rumbo == 1) {','    y = y + 1;','  } else if (rumbo == 2) {','    x = x - 1;','  } else {','    y = y - 1;','  }','  Serial.print("avanzar ");','  Serial.print(x);','  Serial.print(" ");','  Serial.println(y);','}','',
   'void girarDerecha() {','  rumbo = (rumbo + 1) % 4;','  Serial.print("girar ");','  Serial.println(rumbo);','}']:
  ['const int CALEFACTOR = 13;',`int grados = ${A.inicio};`,'bool encendido = false;','','void prepara() {','  Serial.begin(9600);','  pinMode(CALEFACTOR, OUTPUT);','}','','int temperatura() {','  return grados;','}','','void encenderCalefactor() {','  encendido = true;','  digitalWrite(CALEFACTOR, HIGH);','  Serial.println("calefactor encendido");','}','','void apagarCalefactor() {','  encendido = false;','  digitalWrite(CALEFACTOR, LOW);','  Serial.println("calefactor apagado");','}']),
  ...(e==='robot'?[]:['','void esperar(int s) {','  Serial.print("esperar ");','  Serial.println(s);','  delay(s * 1000L);',...(e==='semaforo'?['  segundo = segundo + s;']:['  if (encendido) {','    grados = grados + s;','  } else {','    grados = grados - s;','  }']),'}']),
  ...(boton?['','bool pulsado() {',`  return segundo >= ${A.pulsa};`,'}']:[])];
 if(L==='javascript')return [...(e==='semaforo'?['let segundo = 0;','','function encender(color) {','  console.log("encender", color);','}']:
  e==='robot'?['let x = 0;','let y = 0;','let rumbo = 0;  // 0 este, 1 sur, 2 oeste, 3 norte','','function casillaLibre() {',`  if (rumbo === 0) return x < ${F};`,`  if (rumbo === 1) return y < ${G};`,'  if (rumbo === 2) return x > 0;','  return y > 0;','}','','function avanzar() {','  if (!casillaLibre()) {','    console.log("choca");','    return;','  }','  if (rumbo === 0) x = x + 1;','  else if (rumbo === 1) y = y + 1;','  else if (rumbo === 2) x = x - 1;','  else y = y - 1;','  console.log("avanzar", x, y);','}','','function girarDerecha() {','  rumbo = (rumbo + 1) % 4;','  console.log("girar", rumbo);','}']:
  [`let grados = ${A.inicio};`,'let encendido = false;','','function temperatura() {','  return grados;','}','','function encenderCalefactor() {','  encendido = true;','  console.log("calefactor encendido");','}','','function apagarCalefactor() {','  encendido = false;','  console.log("calefactor apagado");','}']),
  ...(e==='robot'?[]:['','async function esperar(s) {','  console.log("esperar", s);','  await new Promise(listo => setTimeout(listo, s * 1000));',e==='semaforo'?'  segundo = segundo + s;':'  grados = encendido ? grados + s : grados - s;','}']),
  ...(boton?['','function pulsado() {',`  return segundo >= ${A.pulsa};`,'}']:[])];
 return []}
/** Programa entero, para copiarlo y ejecutarlo fuera. */
function completo(P,L,A){const t=lineas(P,L,A).map(x=>x.t);if(L==='bloques')return t.join('\n')+'\n';const c=L==='python'?'# ':'// ';
 return [c+P.t,c+'Órdenes de apoyo',...apoyo(P,L,A),'',c+'Programa',...t].join('\n')+'\n'}

/* ---------- ejecución: devuelve todos los pasos ---------- */
const PREGUNTA={pulsado:'¿Está pulsado el botón?',libre:'¿Hay sitio delante?'},LUZ={verde:'verde',ambar:'ámbar',rojo:'rojo'};
function ejecuta(P,AA){const A=ajustes(P,AA),s={luz:null,seg:0,x:0,y:0,r:0,choca:false,cal:false,temp:A.inicio??0},V={},pasos=[],sal=[],tope=P.tope||MAX,LARGO={};let corte=false;
 const v=e=>{if(typeof e==='number')return e;if(typeof e==='string')return COLOR[e]?e:V[e];if('p' in e)return A[e.p];
  if('f' in e)return e.f==='pulsado'?s.seg>=A.pulsa:e.f==='temperatura'?s.temp:[s.x<COL-1,s.y<FIL-1,s.x>0,s.y>0][s.r];
  if('no' in e)return !v(e.no);const a=v(e.a),b=v(e.b);return e.o==='+'?a+b:e.o==='-'?a-b:e.o==='<'?a<b:a>b};
 const paso=(id,di)=>{if(pasos.length>=tope)throw LARGO;pasos.push({id,di,s:{...s},v:{...V},n:sal.length})};
 const duda=c=>{const val=x=>typeof x==='number'||(typeof x==='object'&&'p' in x);if(c.o){const lee=x=>val(x)?String(v(x)):`${expr(x,'bloques',A)} (${v(x)})`;return `¿${lee(c.a)} ${c.o==='<'?'es menor que':'es mayor que'} ${lee(c.b)}?`}
  return PREGUNTA[(c.no||c).f]};
 const contesta=c=>c.no?!v(c):Boolean(v(c));   // la respuesta a la pregunta que se lee, no a la condición negada
 const orden=(f,a)=>{
  if(f==='encender'){s.luz=a[0];sal.push('encender '+a[0]);return 'Se enciende la luz '+(a[0]==='ambar'?'ámbar':a[0]==='verde'?'verde':'roja')}
  if(f==='esperar'){s.seg+=a[0];sal.push('esperar '+a[0]);if(P.e==='termostato'){s.temp+=s.cal?a[0]:-a[0];return `Pasa ${a[0]} s: la temperatura ${s.cal?'sube':'baja'} a ${s.temp} °C`}return `Espera ${a[0]} s`}
  if(f==='avanzar'){const ok=v({f:'libre'});s.choca=!ok;if(!ok){sal.push('choca');return 'Hay una pared: el robot no se mueve'}s.x+=[1,0,-1,0][s.r];s.y+=[0,1,0,-1][s.r];sal.push(`avanzar ${s.x} ${s.y}`);return `Avanza a la columna ${s.x+1}, fila ${s.y+1}`}
  if(f==='girar'){s.r=(s.r+1)%4;sal.push('girar '+s.r);return 'Gira a la derecha: ahora mira al '+RUMBO[s.r]}
  s.cal=f==='calentar';sal.push('calefactor '+(s.cal?'encendido':'apagado'));return 'El calefactor queda '+(s.cal?'encendido':'apagado')};
 const corre=b=>{for(const i of b){
  if(i.k==='cmd')paso(i.id,orden(i.f,(i.a||[]).map(v)));
  else if(i.k==='set'){V[i.v]=v(i.e);paso(i.id,`${i.v} vale ${V[i.v]}`)}
  else if(i.k==='say'){sal.push(String(v(i.e)));paso(i.id,'Muestra '+v(i.e))}
  else if(i.k==='rep'){const n=v(i.n);for(let k=1;k<=n;k++){paso(i.id,`Vuelta ${k} de ${n}`);corre(i.b)}}
  else if(i.k==='while')for(;;){const d=duda(i.c),c=v(i.c);paso(i.id,d+(contesta(i.c)?' Sí':' No')+(c?': repite':': deja de repetir'));if(!c)break;corre(i.b)}
  else{const d=duda(i.c),c=v(i.c);paso(i.id,d+(c?' Sí':' No'));if(c)corre(i.b);else if(i.z)corre(i.z)}}};
 try{corre(prog(P))}catch(x){if(x!==LARGO)throw x;corte=true}   // un programa del editor puede no acabar nunca
 return {pasos,salida:sal,ajustes:A,corte}}

/* ---------- comparar: la primera instrucción de cada clase, en todos los lenguajes ---------- */
const CLASES=[['rep','Repetir un número de veces'],['while','Repetir mientras se cumpla algo'],['if','Decidir'],['set','Guardar un dato'],['suma','Cambiar un dato'],['say','Mostrar un dato'],['esperar','Esperar'],['cmd','Dar una orden']];
function compara(P,AA){const A=ajustes(P,AA),T=[],ve=b=>b.forEach(s=>{T.push(s);if(s.b)ve(s.b);if(s.z)ve(s.z)});ve(prog(P));
 const clase=s=>s.k==='set'&&s.e&&s.e.o==='+'?'suma':s.k==='cmd'&&s.f==='esperar'?'esperar':s.k;
 return CLASES.map(([k,t])=>{const s=T.find(x=>clase(x)===k);return s&&{t,c:LENG.map(([L])=>cabeza(s,L,A,k==='set','i'))}}).filter(Boolean)}
return {LENG,COL,FIL,RUMBO,LUZ,ajustes,prog,lineas,apoyo,completo,ejecuta,compara}})();
if(typeof module!=='undefined'&&module.exports)module.exports=BP;
