/* ===== Motor del laboratorio de electricidad y electrónica básica (funciones puras, sin DOM) =====
   Modelos simplificados de 1.º y 3.º de ESO. Los circuitos con varias ramas, LED o transistor los calcula la copia de EducAppMotor 1.0
   (educapp-motor.js), que no se edita. */
const ELD=(function(){
const aciertos=(l,r)=>l.reduce((n,c,i)=>n+(r[i]===c[1]?1:0),0);
/* ---------- Resistencias comerciales (serie E12) y código de colores ---------- */
const M12=[10,12,15,18,22,27,33,39,47,56,68,82],E12=[];for(let k=0;k<5;k++)M12.forEach(m=>E12.push(m*10**k));E12.push(1e6);
const sube=R=>E12.find(x=>x>=R-1e-6)||1e6;
const COL=[['negro','#1b1b1b'],['marrón','#7a4a21'],['rojo','#d83a3a'],['naranja','#f08a24'],['amarillo','#f2d024'],['verde','#2f9e57'],['azul','#2f6fd6'],['violeta','#8a4fc9'],['gris','#8d939b'],['blanco','#f4f4f4']];
const bandas=R=>{const s=String(Math.round(R));return [+s[0],+s[1],s.length-2]};
/* ---------- 1 · Circuito con pilas de 1,5 V, una lámpara de 3 V y 0,2 A, y un objeto intercalado ---------- */
const PILA=1.5,LAM=15,PNOM=.6;
/* resistencia orientativa del objeto, en ohmios; Infinity: no deja pasar la corriente */
const MAT=[['cobre','un cable de cobre',0,'c'],['clavo','un clavo de hierro',0,'c'],['papel','papel de aluminio',0,'c'],['grafito','una mina de lápiz (grafito)',15,'c'],['madera','un palillo de madera seca',Infinity,'a'],['goma','una goma de borrar',Infinity,'a'],['vidrio','una varilla de vidrio',Infinity,'a'],['plastico','una regla de plástico',Infinity,'a']];
function circuito({n,rev,m,cerrado}){const V=Math.abs(n-2*Math.min(rev,n))*PILA,Rm=MAT.find(q=>q[0]===m)[2],I=cerrado&&isFinite(Rm)?V/(LAM+Rm):0,P=I*I*LAM;return {V,Rm,I,P,x:P/PNOM}}
const brillo=x=>x<.05?'no':x<.6?'poco':x<=1.5?'bien':x<=2.5?'mucho':'funde';
const SIMB=[['pila','pi','La línea larga es el polo positivo y la corta, el negativo.'],['lam','la','Un círculo con un aspa: convierte la corriente en luz.'],['int','in','Un contacto que se queda como lo dejas: abierto o cerrado.'],['pul','pu','Vuelve solo a su sitio al soltarlo: sirve para un timbre.'],['res','re','Un rectángulo: se opone al paso de la corriente.'],['mot','mo','La M es de motor: convierte la corriente en giro.'],['zum','zu','Suena cuando pasa la corriente.'],['fus','fu','Un hilo fino que se funde si pasa demasiada corriente y corta el circuito.']];
const NSIM=[['fu','fusible'],['in','interruptor'],['la','lámpara'],['mo','motor'],['pi','pila'],['pu','pulsador'],['re','resistencia'],['zu','zumbador']];
/* ---------- 2 · Ley de Ohm y consumo en casa ---------- */
const ohm=({V,R})=>({I:V/R,P:V*V/R});
/* potencias orientativas, en vatios, y si está marcado en el ejemplo */
const APA=[['Cargador del móvil',15,1],['Lámpara LED',9,1],['Ordenador portátil',65,1],['Televisor',100,0],['Consola',200,0],['Secador de pelo',2000,0],['Calefactor',1500,0],['Hervidor de agua',2200,0]];
const RED=230,REG=3500;
function regleta({on,h,p}){const P=APA.reduce((s,a,i)=>s+(on[i]?a[1]:0),0),E=P*h*30/1000;return {P,I:P/RED,E,c:E*p,u:P/REG}}
/* ---------- Circuitos calculados con EducAppMotor ---------- */
function resuelve(name,parts,wires){const c=EducAppMotor.E1Circuit.composeCircuit({name,parts,wires});return c.ok?EducAppMotor.E1Solver.solve(c.circuit):{ok:false,components:null}}
const FU=v=>['source','F',{voltage:v,waveform:'dc',frequency:50}];
/* ---------- 3 · Tres lámparas (como resistencias) en serie, en paralelo o en circuito mixto; ok[i] = no está fundida ---------- */
const MON=[['s','En serie: L1, L2 y L3 en fila'],['p','En paralelo: cada una en su rama'],['a','Mixto: L1 en serie con (L2 y L3 en paralelo)'],['b','Mixto: (L1 y L2 en serie) en paralelo con L3']];
function montaje({k,V,R,ok}){const pz=[FU(V)],w=[],ini=i=>`L${i}:0`,fin=i=>`S${i}:1`;R.forEach((r,i)=>{pz.push(['resistor','L'+(i+1),{resistance:r}],['switch','S'+(i+1),{closed:!!ok[i]}]);w.push([`L${i+1}:1`,`S${i+1}:0`])});
 const M='F:0',N='F:1';
 if(k==='s')w.push([M,ini(1)],[fin(1),ini(2)],[fin(2),ini(3)],[fin(3),N]);
 else if(k==='p')[1,2,3].forEach(i=>w.push([M,ini(i)],[fin(i),N]));
 else if(k==='a')w.push([M,ini(1)],[fin(1),ini(2)],[fin(1),ini(3)],[fin(2),N],[fin(3),N]);
 else w.push([M,ini(1)],[fin(1),ini(2)],[fin(2),N],[M,ini(3)],[fin(3),N]);
 const r=resuelve('Lámparas',pz,w),L=[1,2,3].map(i=>{const q=r.components['L'+i],v=Math.abs(q.voltage.value),c=Math.abs(q.current.value);return {V:v,I:c,P:v*c}}),I=Math.abs(r.source.current.value);
 return {L,I,P:V*I,Req:I>1e-9?V/I:Infinity}}
/* ---------- 4 · Elementos de control: cada montaje dice qué pasa con la salida según A, B y C (0 o 1) ---------- */
const CTR=[
 {n:'Timbre con un pulsador',e:['A'],niv:1,t:'A = 1: pulsador apretado.',f:a=>a,o:['no suena','suena']},
 {n:'Dos interruptores en serie',e:['A','B'],niv:1,t:'1: interruptor cerrado. Se usa en máquinas: la segunda llave es la de la tapa de seguridad.',f:(a,b)=>a&b,o:['apagado','en marcha']},
 {n:'Dos pulsadores en paralelo',e:['A','B'],niv:1,t:'1: pulsador apretado. Como el botón de parada del autobús: vale cualquiera.',f:(a,b)=>a|b,o:['no suena','suena']},
 {n:'Luz de escalera: dos conmutadores',e:['A','B'],niv:3,t:'0: palanca arriba. 1: palanca abajo. Los dos cables de en medio unen los contactos iguales.',f:(a,b)=>a===b?1:0,o:['apagada','encendida']},
 {n:'Pasillo largo: dos conmutadores y un cruzamiento',e:['A','B','C'],niv:3,t:'A y C son conmutadores; B es el cruzamiento, que con 1 cruza los dos cables.',f:(a,b,c)=>(a+b+c)%2?0:1,o:['apagada','encendida']},
 {n:'Motor con cambio de sentido',e:['A','B'],niv:3,t:'A = 1: marcha. B elige cómo se conecta el motor: 0, directo; 1, con los polos cambiados.',f:(a,b)=>a?(b?2:1):0,o:['parado','gira a la derecha','gira a la izquierda']}];
const filas=n=>Array.from({length:2**n},(_,i)=>Array.from({length:n},(_,j)=>i>>(n-1-j)&1));
/* ---------- 5 · LED con resistencia y luz nocturna con LDR y transistor ---------- */
const LEDS={r:['rojo',1.8,'#ff6b6b'],am:['amarillo',2,'#ffd54a'],ve:['verde',2.1,'#5fdc8b'],az:['azul',3,'#6cb4ff'],bl:['blanco',3,'#f4f8ff']};
function led({V,vf,R,inv}){const r=resuelve('LED',[FU(V),['resistor','R1',{resistance:R}],['led','D1',{forwardVoltage:vf}]],[['F:0','R1:0'],['R1:1','D1:'+(inv?1:0)],['D1:'+(inv?0:1),'F:1']]),i=r.ok?Math.abs(r.components.R1.current.value):0;
 return {i,vr:i*R,P:i*i*R,id:V>vf?(V-vf)/.01:null,rec:V>vf?sube((V-vf)/.01):null}}
const luce=i=>i<.0005-1e-12?'no':i<.005-1e-12?'poco':i<=.02+1e-12?'bien':i<=.03+1e-12?'caliente':'quema';
const NOC={V:6,Rc:220,vf:1.8,g:100};
const rldr=E=>1e4*(E/10)**-.7;
function noche({E,R}){const r=resuelve('Luz nocturna',[FU(NOC.V),['resistor','R1',{resistance:R}],['ldr','LDR1',{illuminance:E}],['transistor','Q1',{gain:NOC.g}],['resistor','R2',{resistance:NOC.Rc}],['led','D1',{forwardVoltage:NOC.vf}]],[['F:0','R1:0'],['R1:1','LDR1:0'],['LDR1:1','F:1'],['R1:1','Q1:2'],['Q1:1','F:1'],['F:0','R2:0'],['R2:1','D1:0'],['D1:1','Q1:0']]);
 return {vb:r.components.LDR1.voltage.value,i:Math.abs(r.components.R2.current.value),Rs:rldr(E),E0:10*(.7*R/(NOC.V-.7)/1e4)**(-1/.7)}}
return {aciertos,E12,sube,COL,bandas,PILA,LAM,PNOM,MAT,circuito,brillo,SIMB,NSIM,ohm,APA,RED,REG,regleta,MON,montaje,CTR,filas,LEDS,led,luce,NOC,rldr,noche}})();
