/* ===== Banco de programación virtual · motor (funciones puras: sin página, red, almacenamiento, reloj ni azar) =====
   Un programa es una lista de instrucciones. De esa lista salen todas las versiones escritas y también la ejecución paso a paso,
   así que no pueden dejar de coincidir. Solo números enteros.
     {k:'cmd', f, a:[expresiones]}   orden del escenario (ORDENES)      {k:'set', v, e}   guardar un dato
     {k:'say', e}                    mostrar un dato                    {k:'rep', n, b}   repetir n veces
     {k:'while', c, b}               repetir mientras                   {k:'if', c, b, z} decidir (z, «si no», puede faltar)
     {k:'fn', n}                     usar la función n                  «rep» puede llevar v: nombre de su contador (0, 1, 2…) y u si se usa
   Expresiones: 5 · 'variable' · {p:'ajuste'} · {o:'+', a, b} (+ − * < > <= >= == != and or) · {f:'libre'} (consulta) · {no: expresión} · {val:true}
   P.f = [{n, b}]: funciones sin datos, cada una solo usa las anteriores. P.g: cuántas instrucciones del principio crean las variables comunes. */
const BP=(()=>{
const LENG=[['bloques','Bloques'],['python','Python'],['arduino','Arduino (C++)'],['pico','Raspberry Pi Pico (MicroPython)'],['javascript','JavaScript'],['st','Texto estructurado (ST)']];
/** MicroPython se escribe como Python: solo cambian las luces, que son pines con nombre, y las órdenes de apoyo. */
const esPy=L=>L==='python'||L==='pico',PIN=L=>L==='arduino'||L==='pico';
/** Un lenguaje que se define en otro archivo: {lineas(P, A), frase(instrucción, P, A)}. Va detrás de los bloques. */
const OTROS={},anade=(L,n,o)=>{OTROS[L]=o;LENG.splice(1,0,[L,n])};
const MAX=5000,INT=32767,COL=6,FIL=5,RUMBO=['este','sur','oeste','norte'];
const COLOR={verde:'VERDE',ambar:'AMBAR',rojo:'ROJO'};
/* nombre de cada orden en [bloques, python y pico, arduino y javascript] */
const ORDENES={
 encender:['encender luz','encender','encender'],esperar:['esperar','esperar','esperar'],
 avanzar:['avanzar una casilla','avanzar','avanzar'],girar:['girar a la derecha','girar_derecha','girarDerecha'],izquierda:['girar a la izquierda','girar_izquierda','girarIzquierda'],
 calentar:['encender el calefactor','encender_calefactor','encenderCalefactor'],enfriar:['apagar el calefactor','apagar_calefactor','apagarCalefactor'],
 pulsado:['el botón esté pulsado','pulsado','pulsado'],libre:['haya sitio delante','casilla_libre','casillaLibre'],derLibre:['haya sitio a la derecha','derecha_libre','derechaLibre'],izqLibre:['haya sitio a la izquierda','izquierda_libre','izquierdaLibre'],temperatura:['temperatura','temperatura','temperatura']};
const nombre=(f,L)=>ORDENES[f][esPy(L)?1:L==='bloques'?0:2];

/* ---------- identificadores: cada instrucción lleva el camino hasta ella ---------- */
function prepara(b,ruta=''){return b.map((s,i)=>{const id=ruta+i,o={...s,id};if(s.b)o.b=prepara(s.b,id+'.');if(s.z)o.z=prepara(s.z,id+'z');return o})}
const prog=P=>P._||(P._=prepara(P.b)),funs=P=>P._f||(P._f=(P.f||[]).map((q,i)=>({n:q.n,b:prepara(q.b,`f${i}.`)})));
const usaPieza=(P,t)=>JSON.stringify([P.b,P.f||[]]).includes(`"${t}"`);
const ajustes=(P,A={})=>Object.fromEntries(P.p.map(([n,,min,max,ini])=>{const v=Number.isInteger(A[n])?A[n]:ini;return [n,Math.max(min,Math.min(max,v))]}));

/* ---------- escribir el programa en cada lenguaje: [{t: texto, id: instrucción}] ---------- */
const PREC={or:1,and:2,'<':4,'>':4,'<=':4,'>=':4,'==':4,'!=':4,'+':5,'-':5,'*':6};
const SIGNO={bloques:{'-':'−','*':'×','<=':'≤','>=':'≥','==':'=','!=':'≠',and:'y',or:'o'},arduino:{and:'&&',or:'||'},st:{'==':'=','!=':'<>',and:'AND',or:'OR'}};SIGNO.javascript={...SIGNO.arduino,'==':'===','!=':'!=='};
/** Escribe una expresión; q: prioridad de lo que la rodea, para poner solo los paréntesis que hacen falta. */
function expr(e,L,A,q=0){const par=(t,p)=>p<q?`(${t})`:t;
 if(typeof e==='number')return e<0&&q?`(${e})`:String(e);
 if(typeof e==='string')return COLOR[e]?(L==='bloques'?{verde:'verde',ambar:'ámbar',rojo:'roja'}[e]:PIN(L)?COLOR[e]:`"${e}"`):L==='st'?(A.$||datoST)(e):e;
 if('p' in e)return String(A[e.p]);
 if('val' in e)return esPy(L)?'True':L==='st'?'TRUE':L==='bloques'?'siempre':'true';
 if('f' in e)return L==='st'?e.f:L==='bloques'?nombre(e.f,L):nombre(e.f,L)+'()';
 if('no' in e){const p=esPy(L)?3:7;return par((esPy(L)?'not ':L==='st'?'NOT ':L==='bloques'?'no ':'!')+expr(e.no,L,A,L==='st'?8:p),p)}
 const p=PREC[e.o];return par(`${expr(e.a,L,A,p===4?5:p)} ${(SIGNO[L]||{})[e.o]||e.o} ${expr(e.b,L,A,p+1)}`,p)}
/* condición en los bloques: «repetir mientras…» pide otro tiempo verbal que «si…» */
const FRASE={pulsado:['el botón esté pulsado','el botón no esté pulsado','el botón está pulsado','el botón no está pulsado'],libre:['haya sitio delante','no haya sitio delante','hay sitio delante','no hay sitio delante'],
 derLibre:['haya sitio a la derecha','no haya sitio a la derecha','hay sitio a la derecha','no hay sitio a la derecha'],izqLibre:['haya sitio a la izquierda','no haya sitio a la izquierda','hay sitio a la izquierda','no hay sitio a la izquierda']};
function condicion(c,k,A,q=0){if(c.val)return 'siempre';if(c.o==='and'||c.o==='or'){const p=PREC[c.o],t=`${condicion(c.a,k,A,p)} ${c.o==='and'?'y':'o'} ${condicion(c.b,k,A,p+1)}`;return p<q?`(${t})`:t}
 if(c.o)return expr(c,'bloques',A);const n=c.no||c;return n.f?FRASE[n.f][(k==='if'?2:0)+(c.no?1:0)]:`no (${condicion(n,k,A)})`}
function cabeza(s,L,A,nueva,i){const E=x=>expr(x,L,A),py=esPy(L),bl=L==='bloques',fin=py||bl?'':';',int=L==='arduino'?'int':'let';
 if(s.k==='cmd'){const a=(s.a||[]).map(E).join(', ');if(bl)return nombre(s.f,L)+(a?' '+a:'')+(s.f==='esperar'?' s':'');
  return (L==='javascript'&&s.f==='esperar'?'await ':'')+`${nombre(s.f,L)}(${a})${fin}`}
 if(s.k==='fn')return bl?`función ${s.n}`:(L==='javascript'?'await ':'')+`${s.n}()${fin}`;
 if(s.k==='set')return bl?`${s.v} = ${E(s.e)}`:(nueva&&!py?int+' ':'')+`${s.v} = ${E(s.e)}${fin}`;
 if(s.k==='say')return bl?'mostrar '+E(s.e):py?`print(${E(s.e)})`:L==='arduino'?`Serial.println(${E(s.e)});`:`console.log(${E(s.e)});`;
 if(s.k==='rep'){i=s.v||i;return bl?`repetir ${E(s.n)} ${E(s.n)==='1'?'vez':'veces'}${s.u?` (cuenta ${i} desde 0)`:''}`:py?`for ${i} in range(${E(s.n)}):`:`for (${int} ${i} = 0; ${i} < ${expr(s.n,L,A,5)}; ${i}++) {`}
 const c=bl?condicion(s.c,s.k,A):E(s.c);if(s.k==='while')return bl?'repetir mientras '+c:py?`while ${c}:`:`while (${c}) {`;
 return bl?'si '+c:py?`if ${c}:`:`if (${c}) {`}
function cuerpo(b,L,A,n,vistas,hondo){const t='  '.repeat(esPy(L)?2*n:n),o=[],llave=L==='arduino'||L==='javascript';
 for(const s of b){const nueva=s.k==='set'&&!vistas.has(s.v);if(nueva)vistas.add(s.v);
  o.push({t:t+cabeza(s,L,A,nueva,'ijkn'[hondo]||'m'),id:s.id});if(!s.b)continue;
  if(!s.b.length&&(esPy(L)||L==='bloques'))o.push({t:t+(esPy(L)?'    pass':'  (vacío)')});
  o.push(...cuerpo(s.b,L,A,n+1,vistas,hondo+(s.k==='rep')));
  if(s.z&&s.z.length){o.push({t:t+(esPy(L)?'else:':L==='bloques'?'si no':'} else {')});o.push(...cuerpo(s.z,L,A,n+1,vistas,hondo))}
  if(llave)o.push({t:t+'}'})}
 return o}
/* ---------- texto estructurado (ST, IEC 61131-3) para autómatas ----------
   Un autómata ejecuta el programa entero en cada ciclo, así que no puede quedarse esperando. Cada instrucción pasa a ser un paso de un CASE
   y el tiempo lo cuenta un temporizador TON. El robot no tiene versión: sus órdenes no son entradas ni salidas de un autómata. */
const conST=P=>P.e!=='robot';
const RESERVA_ST=new Set(`paso reloj visor verde ambar rojo calefactor pulsado temperatura semaforo termostato i j k n m abs acos action add and any array asin at atan bool by byte cal calc calcn case concat configuration constant continue cos ctd ctu ctud date date_and_time delete dint div do dt dword else elsif en end_if end_case end_for end_var eno eq exit exp expt f_edge f_trig false find for from function function_block ge global gt if initial_step insert int interval jmp jmpc jmpcn jump ld ldn le left len limit lint ln log lreal lt lword max mid min mod move mul mux ne non_retain not of on or orn pointer priority program r r1 r_edge r_trig read_only read_write real repeat replace resource ret retain retc retcn return right rol ror rs s s1 sel shl shr sin single sint sqrt sr st step stn string struct sub t tan task then time time_of_day to tod tof ton tp transition true trunc type udint uint ulint until usint var var_access var_external var_global var_in_out var_input var_output var_temp while with word wstring xor xorn`.split(' '));
/** Nombre de una variable en ST, que no distingue mayúsculas ni admite dos guiones bajos seguidos. */
const datoST=v=>{if(v==='t')return 'lectura';const w=v.replace(/__+/g,'_').replace(/_$/,'');return RESERVA_ST.has(w.toLowerCase())||/^vuelve/i.test(w)?'dato_'+w:w};
/** Líneas de un paso. va: paso siguiente; si: primer paso de dentro; no: primer paso de «si no»; i: contador de la repetición o vuelta de la función. */
function pasoST(s,A,i,va,si,no){const E=(x,q)=>expr(x,'st',A,q),sigue=`paso := ${va};`,rama=(c,a,b)=>[`IF ${c} THEN`,...a.map(x=>'  '+x),'ELSE',...b.map(x=>'  '+x),'END_IF;'];
 if(s.k==='set')return [`${E(s.v)} := ${E(s.e)};`,sigue];if(s.k==='say')return [`visor := ${E(s.e)};`,sigue];
 if(s.k==='fn')return si===va?[sigue]:[`${i} := ${va};`,`paso := ${si};`];
 if(s.k==='rep')return rama(`${i} < ${E(s.n,5)}`,[`${i} := ${i} + 1;`,`paso := ${si};`],[`${i} := 0;`,sigue]);
 if(s.k==='while'||s.k==='if')return rama(E(s.c),[`paso := ${si};`],[`paso := ${no??va};`]);
 if(s.f==='encender')return [...Object.keys(COLOR).map(c=>`${c} := ${c===s.a[0]?'TRUE':'FALSE'};`),sigue];
 if(s.f==='esperar'){const n=s.a[0],fijo=typeof n==='number'||'p' in Object(n);return [`reloj(IN := TRUE, PT := ${fijo?`T#${E(n)}s`:`T#1s * ${E(n,7)}`});`,'IF reloj.Q THEN','  reloj(IN := FALSE);','  '+sigue,'END_IF;']}
 return [`calefactor := ${s.f==='calentar'?'TRUE':'FALSE'};`,sigue]}
/* Una función es un grupo de pasos aparte: antes de saltar a ella se apunta en «vuelve» el paso al que hay que volver. */
const llamadas=P=>{const F=funs(P),s=new Set(),w=b=>b.forEach(x=>{if(x.k==='fn'&&!s.has(x.n)){s.add(x.n);w(F.find(q=>q.n===x.n).b)}if(x.b)w(x.b);if(x.z)w(x.z)});w(prog(P));return F.filter(q=>s.has(q.n))};   // las que nadie usa no pasan a ST
function lineasST(P,A){const N=new Map(),o=[],D=new Map(),bucles=new Set(),vuelve=new Set(),F=llamadas(P);let n=0;const l=t=>({t}),num=b=>b.forEach(s=>{N.set(s.id,n++);if(s.b)num(s.b);if(s.z)num(s.z)});num(prog(P));F.forEach(q=>num(q.b));
 const dato=v=>{if(!D.has(v)){const y=new Set([...D.values()].map(x=>x.toLowerCase()));let w=datoST(v),j=2;while(y.has(w.toLowerCase()))w=datoST(v)+j++;D.set(v,w)}return D.get(v)};
 const pon=(b,fin,h,env,q)=>{const B={...A,$:v=>env[v]||dato(v)};b.forEach((s,j)=>{const va=j<b.length-1?N.get(b[j+1].id):fin,yo=N.get(s.id),dentro=s.k==='if'?va:yo,pri=(x,y)=>x&&x.length?N.get(x[0].id):y;let i=('ijkn'[h]||'m')+q,si=pri(s.b,dentro);
  if(s.k==='rep')bucles.add(i);if(s.k==='set')dato(s.v);if(s.k==='fn'){const x=F.findIndex(y=>y.n===s.n);i='vuelve'+(x+1);si=pri(F[x].b,va);if(si!==va)vuelve.add(i)}
  o.push({t:`  ${yo}: (* ${cabeza(s,'bloques',A)} *)`,id:s.id},...pasoST(s,B,i,va,si,s.z?pri(s.z,va):undefined).map(t=>({t:'    '+t,id:s.id})));
  if(s.b)pon(s.b,dentro,h+(s.k==='rep'),s.k==='rep'&&s.v?{...env,[s.v]:`(${i} - 1)`}:env,q);if(s.z)pon(s.z,dentro,h,env,q)})};pon(prog(P),n,0,{},'');F.forEach((q,x)=>pon(q.b,'vuelve'+(x+1),0,{},'_f'+(x+1)));
 const ent=P.e==='termostato'?['  temperatura : INT;']:usaPieza(P,'pulsado')?['  pulsado : BOOL;']:[],int=[...bucles,...D.values(),...vuelve];
 return [`PROGRAM ${P.e}`,...(ent.length?['VAR_INPUT',...ent,'END_VAR']:[]),'VAR_OUTPUT',...(P.e==='termostato'?['  calefactor : BOOL;']:['  verde, ambar, rojo : BOOL;']),...(usaPieza(P,'say')?['  visor : INT;']:[]),'END_VAR',
  'VAR','  paso : INT := 0;',...(usaPieza(P,'esperar')?['  reloj : TON;']:[]),...(int.length?[`  ${int.join(', ')} : INT;`]:[]),'END_VAR','','CASE paso OF'].map(l).concat(o,[`  ${n}: paso := ${n}; (* fin *)`,'END_CASE;','END_PROGRAM'].map(l))}
/** Las líneas que se ven: el programa con el marco que pide cada lenguaje. */
function lineas(P,L,AA){const A=ajustes(P,AA);if(OTROS[L])return OTROS[L].lineas(P,A);if(L==='st')return conST(P)?lineasST(P,A):[];const l=t=>({t}),F=funs(P),todo=prog(P),g=F.length?P.g||0:0,com=todo.slice(0,g),V=new Set(com.map(s=>s.v)),ini=cuerpo(com,L,A,0,new Set(),0),c=n=>cuerpo(todo.slice(g),L,A,n,new Set(V),0),py=esPy(L);
 const de=F.flatMap(q=>{const as=asigna(q.b).filter((v,i,x)=>x.indexOf(v)===i),d=cuerpo(q.b,L,A,1,new Set([...V,...as]),0);
  return py?[l(`def ${q.n}():`),...(as.length?[l('    global '+as.join(', '))]:[]),...(d.length?d:[l('    pass')]),l('')]:L==='bloques'?[l('función '+q.n),...(d.length?d:[l('  (vacío)')])]:[l((L==='arduino'?'void ':'async function ')+q.n+'() {'),...d,l('}'),l('')]}),antes=L==='bloques'?[...de,...ini]:[...ini,...(ini.length?[l('')]:[]),...de];
 if(L==='arduino')return [...antes,l('void setup() {'),l('  prepara();'),...c(1),l('}'),l(''),l('void loop() {'),l('  // vacío: el programa se hace una sola vez'),l('}')];
 if(L==='javascript')return [...antes,l('async function programa() {'),...c(1),l('}'),l(''),l('programa();')];
 return [...antes,...c(0)]}
/** Variables a las que unas instrucciones dan valor (sin entrar en las funciones que usan). */
const asigna=b=>b.flatMap(s=>[...(s.k==='set'?[s.v]:[]),...(s.b?asigna(s.b):[]),...(s.z?asigna(s.z):[])]);
/** Líneas de unas instrucciones sueltas, para añadirlas a un texto. vistas: variables que ya existen. */
const trozo=(b,L,n,vistas)=>cuerpo(b,L,{},n,new Set(vistas),0).map(x=>x.t);

/* ---------- órdenes de apoyo: con ellas el programa funciona fuera del banco y escribe lo que hace ---------- */
/** Girar a la izquierda y mirar a los lados: solo si el programa los usa. */
function gira(L,P){const o=[],py=esPy(L),js=L==='javascript',f=(n,t,c)=>o.push('',...(py?[`def ${n}():`,'    global robot_rumbo',...c.map(x=>'    '+x)]:[`${js?'function':t} ${n}() {`,...c.map(x=>'  '+x+';'),'}'])),v=k=>`robot_rumbo = (robot_rumbo + ${k}) % 4`;
 if(usaPieza(P,'izquierda'))f(nombre('izquierda',L),'void',[v(3),...(py?['print("girar", robot_rumbo)']:js?['console.log("girar", robot_rumbo)']:['Serial.print("girar ")','Serial.println(robot_rumbo)'])]);
 for(const [q,k] of [['derLibre',1],['izqLibre',3]])if(usaPieza(P,q))f(nombre(q,L),'bool',[v(k),`${py?'':js?'const ':'bool '}hay_sitio = ${nombre('libre',L)}()`,v(4-k),'return hay_sitio']);
 return o}
/** placa: para un montaje con un pulsador en el pin 2 y un potenciómetro como sensor de temperatura (en A0 o en GP26). Arduino lo usa en el banco electrónico. */
function apoyo(P,L,AA,placa){if(PIN(L)&&placa)return L==='pico'?apoyoPico(P,{},true):apoyoPlaca(P);const A=ajustes(P,AA),e=P.e,F=COL-1,G=FIL-1,boton=usaPieza(P,'pulsado');
 if(L==='pico'&&e!=='robot')return apoyoPico(P,A,false);
 if(esPy(L))return ['from time import sleep','',
  ...(e==='semaforo'?['banco_segundo = 0','','def encender(color):','    print("encender", color)']:
   e==='robot'?['robot_x = 0','robot_y = 0','robot_rumbo = 0  # 0 este, 1 sur, 2 oeste, 3 norte','','def casilla_libre():','    if robot_rumbo == 0:',`        return robot_x < ${F}`,'    if robot_rumbo == 1:',`        return robot_y < ${G}`,'    if robot_rumbo == 2:','        return robot_x > 0','    return robot_y > 0','',
    'def avanzar():','    global robot_x, robot_y','    if not casilla_libre():','        print("choca")','        return','    if robot_rumbo == 0:','        robot_x = robot_x + 1','    elif robot_rumbo == 1:','        robot_y = robot_y + 1','    elif robot_rumbo == 2:','        robot_x = robot_x - 1','    else:','        robot_y = robot_y - 1','    print("avanzar", robot_x, robot_y)','',
    'def girar_derecha():','    global robot_rumbo','    robot_rumbo = (robot_rumbo + 1) % 4','    print("girar", robot_rumbo)',...gira(L,P)]:
   [`banco_grados = ${A.inicio}`,'banco_encendido = False','','def temperatura():','    return banco_grados','','def encender_calefactor():','    global banco_encendido','    banco_encendido = True','    print("calefactor encendido")','','def apagar_calefactor():','    global banco_encendido','    banco_encendido = False','    print("calefactor apagado")']),
  ...(e==='robot'?[]:['','def esperar(s):',e==='semaforo'?'    global banco_segundo':'    global banco_grados','    print("esperar", s)','    sleep(s)',...(e==='semaforo'?['    banco_segundo = banco_segundo + s']:['    if banco_encendido:','        banco_grados = banco_grados + s','    else:','        banco_grados = banco_grados - s'])]),
  ...(boton?['','def pulsado():',`    return banco_segundo >= ${A.pulsa}`]:[])].slice(e==='robot'?2:0);
 if(L==='arduino')return [...(e==='semaforo'?['const int VERDE = 11;','const int AMBAR = 12;','const int ROJO = 13;','int banco_segundo = 0;','','void prepara() {','  Serial.begin(9600);','  pinMode(VERDE, OUTPUT);','  pinMode(AMBAR, OUTPUT);','  pinMode(ROJO, OUTPUT);','}','',
   'void encender(int luz) {','  digitalWrite(VERDE, LOW);','  digitalWrite(AMBAR, LOW);','  digitalWrite(ROJO, LOW);','  digitalWrite(luz, HIGH);','  if (luz == VERDE) {','    Serial.println("encender verde");','  }','  if (luz == AMBAR) {','    Serial.println("encender ambar");','  }','  if (luz == ROJO) {','    Serial.println("encender rojo");','  }','}']:
  e==='robot'?['int robot_x = 0;','int robot_y = 0;','int robot_rumbo = 0;  // 0 este, 1 sur, 2 oeste, 3 norte','','void prepara() {','  Serial.begin(9600);','}','','bool casillaLibre() {','  if (robot_rumbo == 0) {',`    return robot_x < ${F};`,'  }','  if (robot_rumbo == 1) {',`    return robot_y < ${G};`,'  }','  if (robot_rumbo == 2) {','    return robot_x > 0;','  }','  return robot_y > 0;','}','',
   'void avanzar() {','  if (!casillaLibre()) {','    Serial.println("choca");','    return;','  }','  if (robot_rumbo == 0) {','    robot_x = robot_x + 1;','  } else if (robot_rumbo == 1) {','    robot_y = robot_y + 1;','  } else if (robot_rumbo == 2) {','    robot_x = robot_x - 1;','  } else {','    robot_y = robot_y - 1;','  }','  Serial.print("avanzar ");','  Serial.print(robot_x);','  Serial.print(" ");','  Serial.println(robot_y);','}','',
   'void girarDerecha() {','  robot_rumbo = (robot_rumbo + 1) % 4;','  Serial.print("girar ");','  Serial.println(robot_rumbo);','}',...gira('arduino',P)]:
  ['const int CALEFACTOR = 13;',`int banco_grados = ${A.inicio};`,'bool banco_encendido = false;','','void prepara() {','  Serial.begin(9600);','  pinMode(CALEFACTOR, OUTPUT);','}','','int temperatura() {','  return banco_grados;','}','','void encenderCalefactor() {','  banco_encendido = true;','  digitalWrite(CALEFACTOR, HIGH);','  Serial.println("calefactor encendido");','}','','void apagarCalefactor() {','  banco_encendido = false;','  digitalWrite(CALEFACTOR, LOW);','  Serial.println("calefactor apagado");','}']),
  ...(e==='robot'?[]:['','void esperar(int s) {','  Serial.print("esperar ");','  Serial.println(s);','  delay(s * 1000L);',...(e==='semaforo'?['  banco_segundo = banco_segundo + s;']:['  if (banco_encendido) {','    banco_grados = banco_grados + s;','  } else {','    banco_grados = banco_grados - s;','  }']),'}']),
  ...(boton?['','bool pulsado() {',`  return banco_segundo >= ${A.pulsa};`,'}']:[])];
 if(L==='javascript')return [...(e==='semaforo'?['let banco_segundo = 0;','','function encender(color) {','  console.log("encender", color);','}']:
  e==='robot'?['let robot_x = 0;','let robot_y = 0;','let robot_rumbo = 0;  // 0 este, 1 sur, 2 oeste, 3 norte','','function casillaLibre() {',`  if (robot_rumbo === 0) return robot_x < ${F};`,`  if (robot_rumbo === 1) return robot_y < ${G};`,'  if (robot_rumbo === 2) return robot_x > 0;','  return robot_y > 0;','}','','function avanzar() {','  if (!casillaLibre()) {','    console.log("choca");','    return;','  }','  if (robot_rumbo === 0) robot_x = robot_x + 1;','  else if (robot_rumbo === 1) robot_y = robot_y + 1;','  else if (robot_rumbo === 2) robot_x = robot_x - 1;','  else robot_y = robot_y - 1;','  console.log("avanzar", robot_x, robot_y);','}','','function girarDerecha() {','  robot_rumbo = (robot_rumbo + 1) % 4;','  console.log("girar", robot_rumbo);','}',...gira('javascript',P)]:
  [`let banco_grados = ${A.inicio};`,'let banco_encendido = false;','','function temperatura() {','  return banco_grados;','}','','function encenderCalefactor() {','  banco_encendido = true;','  console.log("calefactor encendido");','}','','function apagarCalefactor() {','  banco_encendido = false;','  console.log("calefactor apagado");','}']),
  ...(e==='robot'?[]:['','async function esperar(s) {','  console.log("esperar", s);','  await new Promise(listo => setTimeout(listo, s * 1000));',e==='semaforo'?'  banco_segundo = banco_segundo + s;':'  banco_grados = banco_encendido ? banco_grados + s : banco_grados - s;','}']),
  ...(boton?['','function pulsado() {',`  return banco_segundo >= ${A.pulsa};`,'}']:[])];
 return []}
const SALIDAS=apoyo({e:'semaforo',b:[],p:[]},'arduino');
function apoyoPlaca(P){const espera=['','void esperar(int s) {','  Serial.print("esperar ");','  Serial.println(s);','  delay(s * 1000L);','}'];
 if(P.e==='semaforo'){const i=SALIDAS.indexOf('void encender(int luz) {'),f=SALIDAS.indexOf('void esperar(int s) {');
  return [...SALIDAS.slice(0,3),'const int BOTON = 2;','',...SALIDAS.slice(5,i-2),'  pinMode(BOTON, INPUT_PULLUP);','}','',...SALIDAS.slice(i,f-1),...espera,'','bool pulsado() {','  return digitalRead(BOTON) == LOW;','}']}
 if(P.e==='termostato')return ['const int CALEFACTOR = 13;','const int SENSOR = A0;','','void prepara() {','  Serial.begin(9600);','  pinMode(CALEFACTOR, OUTPUT);','}','','// El potenciómetro hace de sensor: de 10 a 30 grados','int temperatura() {','  return map(analogRead(SENSOR), 0, 1023, 10, 30);','}','',
  'void encenderCalefactor() {','  digitalWrite(CALEFACTOR, HIGH);','  Serial.println("calefactor encendido");','}','','void apagarCalefactor() {','  digitalWrite(CALEFACTOR, LOW);','  Serial.println("calefactor apagado");','}',...espera];
 return []}
/* Raspberry Pi Pico: pines GP. El termostato usa el LED de la placa, que se llama "LED" en todos los modelos. */
const PINES={verde:13,ambar:14,rojo:15,boton:2,sensor:26};
/** Órdenes de apoyo de la Pico. real: con el pulsador y el potenciómetro de verdad; si no, simulados como en el banco. */
function apoyoPico(P,A,real){const luces=P.e==='semaforo',t=n=>'    '+n;if(P.e==='robot')return [];
 return [`from machine import ${real&&!luces?'ADC, ':''}Pin`,'from time import sleep','',
  ...(luces?[...Object.keys(COLOR).map(c=>`${COLOR[c]} = Pin(${PINES[c]}, Pin.OUT)`),real?`BOTON = Pin(${PINES.boton}, Pin.IN, Pin.PULL_UP)`:'banco_segundo = 0','','def encender(luz):',...Object.values(COLOR).map(c=>t(c+'.off()')),t('luz.on()'),...Object.keys(COLOR).flatMap(c=>[t(`if luz == ${COLOR[c]}:`),t(t(`print("encender ${c}")`))])]:
   ['CALEFACTOR = Pin("LED", Pin.OUT)',...(real?[`SENSOR = ADC(Pin(${PINES.sensor}))`,'','# El potenciómetro hace de sensor: de 10 a 30 grados','def temperatura():',t('return 10 + SENSOR.read_u16() * 20 // 65535')]:[`banco_grados = ${A.inicio}`,'banco_encendido = False','','def temperatura():',t('return banco_grados')]),
    ...[['encender','on','True','encendido'],['apagar','off','False','apagado']].flatMap(([n,f,v,d])=>['',`def ${n}_calefactor():`,...(real?[]:[t('global banco_encendido'),t('banco_encendido = '+v)]),t(`CALEFACTOR.${f}()`),t(`print("calefactor ${d}")`)])]),
  '','def esperar(s):',...(real?[]:[t('global '+(luces?'banco_segundo':'banco_grados'))]),t('print("esperar", s)'),t('sleep(s)'),...(real?[]:luces?[t('banco_segundo = banco_segundo + s')]:[t('if banco_encendido:'),t(t('banco_grados = banco_grados + s')),t('else:'),t(t('banco_grados = banco_grados - s'))]),
  ...(luces&&(real||usaPieza(P,'pulsado'))?['','def pulsado():',t(real?'return BOTON.value() == 0':`return banco_segundo >= ${A.pulsa}`)]:[])]}
const COMPARA={'<':'es menor que','>':'es mayor que','<=':'es menor o igual que','>=':'es mayor o igual que','==':'es igual a','!=':'es distinto de'};
/** Programa entero, para copiarlo y ejecutarlo fuera. */
function completo(P,L,A,placa){const t=lineas(P,L,A).map(x=>x.t);
 if(L==='st')return [`(* ${P.t} *)`,'(* Enlaza las variables de entrada y de salida con las de tu autómata *)',...t].join('\n')+'\n';if(L==='bloques'||OTROS[L])return t.join('\n')+'\n';const c=esPy(L)?'# ':'// ';
 return [c+P.t,c+'Órdenes de apoyo',...apoyo(P,L,A,placa),'',c+'Programa',...t].join('\n')+'\n'}

/* ---------- ejecución: devuelve todos los pasos ---------- */
const PREGUNTA={pulsado:'¿Está pulsado el botón?',libre:'¿Hay sitio delante?',derLibre:'¿Hay sitio a la derecha?',izqLibre:'¿Hay sitio a la izquierda?'},LUZ={verde:'verde',ambar:'ámbar',rojo:'rojo'};
function ejecuta(P,AA){const A=ajustes(P,AA),s={luz:null,seg:0,x:0,y:0,r:0,choca:false,cal:false,temp:A.inicio??0},V={},pasos=[],sal=[],tope=P.tope||MAX,LARGO={},F=funs(P);let corte=false,motivo='';const para=m=>{corte=true;motivo=m;throw LARGO},cabe=n=>Math.abs(n)>INT?para('grande'):n;
 const v=e=>{if(typeof e==='number')return e;if(typeof e==='string')return COLOR[e]?e:V[e];if('p' in e)return A[e.p];
  if('f' in e)return e.f==='pulsado'?s.seg>=A.pulsa:e.f==='temperatura'?s.temp:[s.x<COL-1,s.y<FIL-1,s.x>0,s.y>0][(s.r+(e.f==='derLibre'?1:e.f==='izqLibre'?3:0))%4];if('val' in e)return true;
  if('no' in e)return !v(e.no);if(e.o==='and')return v(e.a)&&v(e.b);if(e.o==='or')return v(e.a)||v(e.b);const a=v(e.a),b=v(e.b);return {'+':()=>cabe(a+b),'-':()=>cabe(a-b),'*':()=>cabe(a*b),'<':()=>a<b,'>':()=>a>b,'<=':()=>a<=b,'>=':()=>a>=b,'==':()=>a===b,'!=':()=>a!==b}[e.o]()};
 const paso=(id,di)=>{if(pasos.length>=tope)para('largo');pasos.push({id,di,s:{...s},v:{...V},n:sal.length})};
 const duda=c=>{const val=x=>typeof x==='number'||(typeof x==='object'&&'p' in x);if(COMPARA[c.o]){const lee=x=>val(x)?String(v(x)):`${expr(x,'bloques',A)} (${v(x)})`;return `¿${lee(c.a)} ${COMPARA[c.o]} ${lee(c.b)}?`}
  if((c.no||c).f)return PREGUNTA[(c.no||c).f];const t=condicion(c,'if',A);return `¿${t[0].toUpperCase()+t.slice(1)}?`};
 const contesta=c=>c.no&&c.no.f?!v(c):Boolean(v(c));   // la respuesta a la pregunta que se lee, no a la condición negada
 const orden=(f,a)=>{
  if(f==='encender'){s.luz=a[0];sal.push('encender '+a[0]);return 'Se enciende la luz '+(a[0]==='ambar'?'ámbar':a[0]==='verde'?'verde':'roja')}
  if(f==='esperar'){if(a[0]<0)para('espera');s.seg+=a[0];sal.push('esperar '+a[0]);if(P.e==='termostato'){s.temp+=s.cal?a[0]:-a[0];return `Pasa ${a[0]} s: la temperatura ${s.cal?'sube':'baja'} a ${s.temp} °C`}return `Espera ${a[0]} s`}
  if(f==='avanzar'){const ok=v({f:'libre'});s.choca=!ok;if(!ok){sal.push('choca');return 'Hay una pared: el robot no se mueve'}s.x+=[1,0,-1,0][s.r];s.y+=[0,1,0,-1][s.r];sal.push(`avanzar ${s.x} ${s.y}`);return `Avanza a la columna ${s.x+1}, fila ${s.y+1}`}
  if(f==='girar'||f==='izquierda'){s.r=(s.r+(f==='girar'?1:3))%4;sal.push('girar '+s.r);return `Gira a la ${f==='girar'?'derecha':'izquierda'}: ahora mira al ${RUMBO[s.r]}`}
  s.cal=f==='calentar';sal.push('calefactor '+(s.cal?'encendido':'apagado'));return 'El calefactor queda '+(s.cal?'encendido':'apagado')};
 const corre=b=>{for(const i of b){
  if(i.k==='cmd')paso(i.id,orden(i.f,(i.a||[]).map(v)));
  else if(i.k==='set'){V[i.v]=v(i.e);paso(i.id,`${i.v} vale ${V[i.v]}`)}
  else if(i.k==='say'){sal.push(String(v(i.e)));paso(i.id,'Muestra '+v(i.e))}
  else if(i.k==='rep'){const n=v(i.n);for(let k=1;k<=n;k++){if(i.u)V[i.v]=k-1;paso(i.id,`Vuelta ${k} de ${n}`);corre(i.b)}if(i.u)delete V[i.v]}
  else if(i.k==='fn'){paso(i.id,`Hace la función «${i.n}»`);corre(F.find(q=>q.n===i.n).b)}
  else if(i.k==='while')for(;;){const d=duda(i.c),c=v(i.c);paso(i.id,d+(contesta(i.c)?' Sí':' No')+(c?': repite':': deja de repetir'));if(!c)break;corre(i.b)}
  else{const d=duda(i.c),c=v(i.c);paso(i.id,d+(c?' Sí':' No'));if(c)corre(i.b);else if(i.z)corre(i.z)}}};
 try{corre(prog(P))}catch(x){if(x!==LARGO)throw x;corte=true}   // un programa del editor puede no acabar nunca
 return {pasos,salida:sal,ajustes:A,corte,motivo}}

/* ---------- comparar: la primera instrucción de cada clase, en todos los lenguajes ---------- */
const CLASES=[['rep','Repetir un número de veces'],['while','Repetir mientras se cumpla algo'],['if','Decidir'],['set','Guardar un dato'],['suma','Cambiar un dato'],['say','Mostrar un dato'],['esperar','Esperar'],['cmd','Dar una orden'],['fn','Usar una función propia']];
function compara(P,AA){const A=ajustes(P,AA),T=[],ve=b=>b.forEach(s=>{T.push(s);if(s.b)ve(s.b);if(s.z)ve(s.z)});ve(prog(P));funs(P).forEach(q=>ve(q.b));
 const clase=s=>s.k==='set'&&s.e&&s.e.o==='+'?'suma':s.k==='cmd'&&s.f==='esperar'?'esperar':s.k;
 return CLASES.map(([k,t])=>{const s=T.find(x=>clase(x)===k);return s&&{t,c:LENG.map(([L])=>OTROS[L]?OTROS[L].frase(s,P,A):L!=='st'?cabeza(s,L,A,k==='set','i'):conST(P)?pasoST(s,A,'i','…','…').filter(x=>!/^paso := …;$/.test(x)).map(x=>x.trim()).join(' '):'—')}}).filter(Boolean)}
return {conST,esPy,PINES,LENG,anade,ORDENES,COLOR,COL,FIL,RUMBO,LUZ,ajustes,prog,funs,asigna,trozo,condicion,expr,lineas,apoyo,completo,ejecuta,compara}})();
if(typeof module!=='undefined'&&module.exports)module.exports=BP;
