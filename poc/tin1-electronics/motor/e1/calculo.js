(function(root){"use strict";
/**
 * Motor E1 · cálculo. Una sola función para continua y alterna, con el mismo formato de resultado.
 *
 * solve(circuit) → {
 *   ok, status, mode, frequency, revision,
 *   source: {voltage, current, power, impedance},      magnitudes {value, phaseDeg}
 *   components: {id: {voltage, current, power, conducting?, control?, region?}},
 *   diagnostics: [{code, message, severity, componentIds}]
 * }
 * - En alterna, `value` es el valor eficaz. En continua lleva signo (del primer terminal al segundo) y phaseDeg es 0.
 * - power: {active, reactive, apparent, factor}. impedance: {real, imaginary, magnitude, phaseDeg}.
 * - status: solved · open (hay tensiones, pero no corriente) · invalid · no-source · empty · short · unsupported · resonance.
 * - Si ok es false no hay lecturas: source y components valen null, y el primer diagnóstico explica por qué.
 * - Una magnitud vale null cuando el modelo no la puede determinar (por ejemplo, un voltímetro con una punta al aire).
 *
 * Método: análisis nodal con admitancias complejas. La fuente fija dos nodos; los conductores ideales (interruptor o pulsador
 * cerrado y amperímetro) los unen, y su corriente se obtiene después por la ley de los nodos.
 * Diodo, LED y transistor (solo en continua): tramos rectos. Se busca en qué tramo está cada uno cambiando el primero que
 * incumple su condición (regla de Murty), que siempre termina con resistencias y diodos. Con transistores podría no terminar:
 * entonces se prueban todas las combinaciones.
 * Pin de una placa con resistencia interna: pullup, al positivo; pulldown, al negativo.
 * Pin de una placa: en HIGH queda unido al positivo de la fuente principal y en LOW a su negativo; como entrada no conduce.
 * Una pila independiente que no comparte ningún punto con la fuente forma su propia isla, con sus propias tensiones.
 */
const node=typeof module!=="undefined"&&module.exports;
const catalog=node?require("./catalogo.js"):root.E1Catalog,contract=node?require("./circuito.js"):root.E1Circuit;
const VERSION="1.2.0";
const add=(a,b)=>({re:a.re+b.re,im:a.im+b.im}),sub=(a,b)=>({re:a.re-b.re,im:a.im-b.im});
const mul=(a,b)=>({re:a.re*b.re-a.im*b.im,im:a.re*b.im+a.im*b.re});
const div=(a,b)=>{const d=b.re*b.re+b.im*b.im;return{re:(a.re*b.re+a.im*b.im)/d,im:(a.im*b.re-a.re*b.im)/d};};
const abs=a=>Math.hypot(a.re,a.im),deg=a=>a.re===0&&a.im===0?0:Math.atan2(a.im,a.re)*180/Math.PI;
const ZERO={re:0,im:0};

/** Curvas típicas, no de un modelo concreto: LDR de 10 kΩ a 10 lx con pendiente 0,7; NTC de 10 kΩ a 25 °C con B = 3950 K. */
const ldrResistance=lux=>10000*Math.pow(lux/10,-.7);
const ntcResistance=celsius=>10000*Math.exp(3950*(1/(celsius+273.15)-1/298.15));
const PULLUP=35000; // resistencia interna de INPUT_PULLUP en un ATmega328P: el fabricante da entre 20 y 50 kΩ. Otra placa la pone en metadata.pullup
const SERVO_SUPPLY=500,SERVO_SIGNAL=1e5; // servo en reposo, orientativo: 10 mA a 5 V y una entrada que casi no consume
/** Resistencia de los componentes resistivos, o null. */
function resistanceOf(c){
 const p=c.properties;
 return c.type==="resistor"?p.resistance:c.type==="ldr"?ldrResistance(p.illuminance):c.type==="ntc"?ntcResistance(p.temperature):c.type==="motor"?p.ratedVoltage/p.ratedCurrent:c.type==="pin"&&(p.state==="pullup"||p.state==="pulldown")?(c.metadata&&c.metadata.pullup>0?c.metadata.pullup:PULLUP):null;
}
function admittance(c,omega){
 const r=resistanceOf(c),p=c.properties;
 if(r!==null)return{re:1/r,im:0};
 if(c.type==="capacitor")return{re:0,im:omega*p.capacitance};
 return{re:0,im:-1/(omega*p.inductance)};
}
const isDiode=c=>c.type==="diode"||c.type==="led",isSwitch=c=>c.type==="switch"||c.type==="button",isMeter=c=>c.type==="voltmeter",isPin=c=>c.type==="pin";
/** Conductor ideal en este momento. */
const isConductor=c=>(isSwitch(c)&&c.properties.closed)||c.type==="ammeter"||(isPin(c)&&(c.properties.state==="high"||c.properties.state==="low"));
const isOpen=c=>(isSwitch(c)&&!c.properties.closed)||isMeter(c)||(isPin(c)&&c.properties.state==="input");
const V_BE=.7,V_CE_SAT=.2; // transistor como interruptor
const G_ON=1e3,G_OFF=1e-12; // diodo: 1 mΩ al conducir; la fuga solo se usa para decidir qué diodos conducen
const UNSUPPORTED={dc:"solo se calcula en corriente alterna",ac:"solo se calcula en corriente continua"};
/** Conjuntos de nodos unidos. */
function groups(){
 const parent=new Map(),find=n=>{while(parent.has(n))n=parent.get(n);return n;};
 return{find,join:(a,b)=>{a=find(a);b=find(b);if(a===b)return false;parent.set(a,b);return true;}};
}
/** Nodos alcanzables desde `start` por las ramas [a,b]. */
function reach(start,branches){
 const seen=new Set(start);
 for(let grew=true;grew;){grew=false;for(const [a,b] of branches)if(seen.has(a)!==seen.has(b)){seen.add(a);seen.add(b);grew=true;}}
 return seen;
}
/** Resuelve A·x = b con pivote parcial. Devuelve null si es singular respecto a `scale`. */
function gauss(A,scale){
 const n=A.length;
 for(let k=0;k<n;k++){
  let pivot=k;for(let r=k+1;r<n;r++)if(abs(A[r][k])>abs(A[pivot][k]))pivot=r;
  if(abs(A[pivot][k])<=scale)return null;
  [A[k],A[pivot]]=[A[pivot],A[k]];
  for(let r=0;r<n;r++){if(r===k)continue;const f=div(A[r][k],A[k][k]);if(f.re||f.im)for(let j=k;j<=n;j++)A[r][j]=sub(A[r][j],mul(f,A[k][j]));}
 }
 return A.map((row,i)=>div(row[n],row[i]));
}

function solve(circuit){
 const base={ok:false,status:"invalid",mode:null,frequency:null,revision:null,source:null,components:null,diagnostics:[]};
 const revision=contract.getCircuitRevision(circuit);
 if(!revision.ok)return{...base,diagnostics:revision.diagnostics.map(d=>({...d,componentIds:[]}))};
 base.revision=revision.revision;
 const stop=(status,code,message,componentIds=[])=>({...base,status,diagnostics:[{code,message,severity:"error",componentIds}]});
 const sources=circuit.components.filter(c=>c.type==="source");
 if(sources.length!==1)return stop("no-source",sources.length?"MULTIPLE_SOURCES":"NO_SOURCE",sources.length?"El cálculo admite una sola fuente principal.":"El circuito no tiene fuente.",sources.map(c=>c.id));
 const src=sources[0],ac=src.properties.waveform==="ac",mode=ac?"ac":"dc",E=src.properties.voltage,volts={re:E,im:0};
 base.mode=mode;base.frequency=ac?src.properties.frequency:null;
 if(!circuit.wires.length)return stop("empty","NOT_CONNECTED","Añade componentes y conéctalos para cerrar el circuito.");

 const netOf=contract.buildNetlist(circuit).netOf,[srcP,srcN]=src.terminals.map(t=>netOf[t.id]);
 const ends=c=>isPin(c)?[netOf[c.terminals[0].id],c.properties.state==="high"||c.properties.state==="pullup"?srcP:srcN]:c.terminals.map(t=>netOf[t.id]);
 const passive=circuit.components.filter(c=>c!==src),supplies=passive.filter(c=>c.type==="supply");
 const supported=c=>catalog.typeOf(c.type).modes.includes(mode);
 const pairs=c=>{const e=ends(c);return e.slice(1).map(n=>[e[0],n]);};

 // Solo cuenta lo que está unido a alguna fuente por cables o componentes; lo demás no tiene corriente
 const touched=reach([srcP,srcN,...supplies.flatMap(ends)],passive.filter(c=>!isOpen(c)).flatMap(pairs)),reached=passive.filter(c=>ends(c).some(n=>touched.has(n)));
 const wired=c=>circuit.wires.some(w=>c.terminals.some(t=>t.id===w.from||t.id===w.to));
 const missing=reached.find(c=>!supported(c)&&wired(c));
 if(missing){
  const t=catalog.typeOf(missing.type),why=t.modes.length?UNSUPPORTED[mode]:"todavía no tiene cálculo";
  return stop("unsupported","NO_MODEL","Sin lecturas: "+(missing.reference.startsWith(t.label)?"":t.label+" ")+missing.reference+" "+why+". Quita la pieza o sus cables.",[missing.id]);
 }

 // --- Cada componente se descompone en elementos: admitancias, conductores ideales, uniones (diodos y pilas) y transistores
 const omega=ac?2*Math.PI*src.properties.frequency:0,edges=[],ideals=[],gates=[],npn=[];
 for(const c of passive){
  if(!supported(c)||isOpen(c))continue;
  const [a,b,k]=ends(c),p=c.properties;
  if(isConductor(c))ideals.push({c,a,b});
  else if(isDiode(c))gates.push({c,a,b,drop:p.forwardVoltage,on:false});
  else if(c.type==="supply")gates.push({c,a,b,drop:p.voltage,on:true,fixed:true});
  else if(c.type==="transistor")npn.push({c,a,b,k,gain:p.gain,region:"off"});
  else if(c.type==="potentiometer")for(const [x,y,part] of [[a,k,p.position],[k,b,1-p.position]]){if(part<1e-9)ideals.push({c,a:x,b:y});else edges.push({c,a:x,b:y,y:{re:1/(p.resistance*part),im:0}});}
  else if(c.type==="servo")edges.push({c,a,b,y:{re:1/SERVO_SUPPLY,im:0}},{c,a:k,b,y:{re:1/SERVO_SIGNAL,im:0}});
  else edges.push({c,a,b,y:admittance(c,omega)});
 }
 const ideal=groups();ideals.forEach(e=>ideal.join(e.a,e.b));
 const at=ideal.find,P=at(srcP),N=at(srcN);
 if(P===N){
  // ¿Desaparece el cortocircuito sin los pines? Entonces son ellos los que lo cierran
  const rest=groups();ideals.forEach(e=>{if(!isPin(e.c))rest.join(e.a,e.b);});
  if(rest.find(srcP)!==rest.find(srcN)){
   const hot=ideals.filter(e=>isPin(e.c)&&circuit.wires.some(w=>w.from===e.c.terminals[0].id||w.to===e.c.terminals[0].id)&&[srcP,srcN,...ideals.filter(x=>x!==e&&isPin(x.c)).map(x=>x.a)].some(n=>rest.find(n)===rest.find(e.a))).map(e=>e.c);
   return stop("short","PIN_SHORTED","Cortocircuito en la placa: "+hot.map(c=>c.reference+" está en "+(c.properties.state==="high"?"HIGH":"LOW")).join(" y ")+", sin ninguna resistencia que lo proteja. En una placa real se estropearía.",hot.map(c=>c.id));
  }
  const culprit=srcP!==srcN?ideals.filter(e=>e.c.type==="ammeter").map(e=>e.c):[];
  return stop("short","SOURCE_SHORTED","La fuente está en cortocircuito: hay un camino sin ninguna resistencia entre sus dos bornes."+(culprit.length?" Un amperímetro se conecta en serie, nunca entre los dos polos.":" Revisa las conexiones."),culprit.map(c=>c.id));
 }
 const bound=groups();bound.join(P,N);
 for(const g of gates)if(g.fixed){
  if(at(g.a)===at(g.b))return stop("short","SOURCE_SHORTED",g.c.reference+" está en cortocircuito: hay un camino sin ninguna resistencia entre sus dos bornes. Revisa las conexiones.",[g.c.id]);
  if(!bound.join(at(g.a),at(g.b)))return stop("short","SOURCES_CONFLICT",g.c.reference+" está en paralelo con otra fuente, sin nada que limite la corriente entre ellas. Une solo los negativos.",[g.c.id]);
 }
 // Las pilas son ideales: los nodos que unen van juntos, cada uno con su desnivel. Así no aportan error de redondeo
 const base0=new Map(),cells=gates.filter(g=>g.fixed);
 for(const n of [P,N,...cells.flatMap(g=>[at(g.a),at(g.b)])]){
  if(base0.has(n))continue;base0.set(n,{root:n,off:0});
  for(const q=[n];q.length;){const m=q.pop(),o=base0.get(m).off;
   for(const g of cells)for(const [x,y,s] of [[at(g.a),at(g.b),-1],[at(g.b),at(g.a),1]])if(x===m&&!base0.has(y)){base0.set(y,{root:n,off:o+s*g.drop});q.push(y);}}
 }
 const root=n=>base0.has(n)?base0.get(n).root:n,off=n=>base0.has(n)?base0.get(n).off:0;
 const top=Math.max(0,...edges.map(e=>abs(e.y))),peak=E+gates.reduce((m,g)=>g.fixed?m+g.drop:m,0);
 const onBase=q=>q.region!=="off";

 /**
  * Tensión de cada nodo y isla a la que pertenece. `leak` deja pasar una fuga por lo que está cortado: solo sirve para decidir
  * los tramos. `known` da la referencia de las islas sin la fuente principal. Devuelve null si el sistema es singular.
  */
 function voltages(leak,known){
  const used=[],link=(a,b,y,drop=0)=>{a=at(a);b=at(b);used.push({a:root(a),b:root(b),y,i0:y.re*(drop-off(a)+off(b))});},put=(a,b,g,drop)=>link(a,b,{re:g,im:0},drop),controlled=[];
  for(const e of edges)link(e.a,e.b,e.y);
  for(const g of gates)if(g.fixed)continue;else if(g.on)put(g.a,g.b,G_ON,g.drop);else if(leak)put(g.a,g.b,G_OFF);
  for(const q of npn){
   if(onBase(q))put(q.k,q.b,G_ON,V_BE);else if(leak)put(q.k,q.b,G_OFF);
   if(q.region==="sat")put(q.a,q.b,G_ON,V_CE_SAT);else if(leak||q.region==="active")put(q.a,q.b,leak?G_OFF:0);
   if(q.region==="active")controlled.push({c:root(at(q.a)),e:root(at(q.b)),b:root(at(q.k)),gm:q.gain*G_ON,drop:V_BE-off(at(q.k))+off(at(q.b))});
  }
  const links=used.map(e=>[e.a,e.b]),fixed=new Map([[P,volts],[N,ZERO]]),island=new Map();
  const claim=start=>{for(const n of reach(start,links))island.set(n,start[0]);};
  claim([P,N]);
  for(const g of cells){const r=root(at(g.b));if(!island.has(r)){fixed.set(r,known?known.get(r):ZERO);claim([r]);}}
  const inner=[...island.keys()].filter(n=>!fixed.has(n)),index=new Map(inner.map((n,i)=>[n,i])),size=inner.length;
  const A=Array.from({length:size},()=>Array.from({length:size+1},()=>ZERO));
  const term=(row,n,y)=>{if(index.has(n)){const j=index.get(n);A[row][j]=add(A[row][j],y);}else if(fixed.has(n))A[row][size]=sub(A[row][size],mul(y,fixed.get(n)));};
  const neg=y=>({re:-y.re,im:-y.im});
  for(const e of used){
   if(!island.has(e.a)||e.a===e.b)continue;
   for(const [n,other,sign] of [[e.a,e.b,1],[e.b,e.a,-1]]){
    if(!index.has(n))continue;const i=index.get(n);term(i,n,e.y);term(i,other,neg(e.y));
    if(e.i0)A[i][size]=add(A[i][size],{re:sign*e.i0,im:0});
   }
  }
  for(const q of controlled)for(const [n,sign] of [[q.c,1],[q.e,-1]]){ // I_C = ganancia · I_B, del colector al emisor
   if(q.c===q.e||!index.has(n))continue;const i=index.get(n),g=sign*q.gm;
   term(i,q.b,{re:g,im:0});term(i,q.e,{re:-g,im:0});A[i][size]=add(A[i][size],{re:g*q.drop,im:0});
  }
  // Todos los nodos tienen referencia: en alterna solo hay singularidad si unas reactancias anulan a otras
  const x=gauss(A,ac?1e-12*top:0);if(!x)return null;
  const V=new Map(fixed);inner.forEach((n,i)=>V.set(n,x[i]));
  for(const [n,{root:r,off:o}] of base0)if(n!==r&&V.has(r)){V.set(n,add(V.get(r),{re:o,im:0}));island.set(n,island.get(r));}
  return{V,island};
 }
 let now;
 const drop=(a,b)=>now.V.get(at(a)).re-now.V.get(at(b)).re,known=(...n)=>n.every(x=>now.V.has(at(x)));
 /** Tramo que le corresponde a un elemento según las tensiones actuales, o null si el suyo ya es el correcto. */
 const correction=d=>{
  if(d.region===undefined){
   if(d.fixed||!known(d.a,d.b))return null;
   const v=drop(d.a,d.b)-d.drop;return d.on?(v<-1e-12?{on:false}:null):v>1e-9?{on:true}:null;
  }
  if(!known(d.a,d.b,d.k))return null;
  const base=drop(d.k,d.b)-V_BE,ce=drop(d.a,d.b)-V_CE_SAT,r=d.region;
  if(r==="off")return base>1e-9?{region:"active"}:null;
  if(base<-1e-12)return{region:"off"};
  if(r==="active")return ce<-1e-9?{region:"sat"}:null;
  if(r==="sat")return ce<-1e-12?{region:"starved"}:ce>d.gain*base*(1+1e-9)+1e-12?{region:"active"}:null;
  return ce>1e-9?{region:"sat"}:null; // "starved": hay corriente de base, pero el colector no tiene de dónde tomarla
 };
 const devices=[...gates.filter(g=>!g.fixed),...npn];
 if(gates.length||npn.length){
  const settle=()=>{now=voltages(true);return now?devices.map(d=>[d,correction(d)]).find(x=>x[1]):[null,null];};
  let turns=0,bad=settle();
  for(;bad&&bad[0]&&turns<600;turns++){Object.assign(bad[0],bad[1]);bad=settle();}
  if(bad){
   const options=devices.map(d=>d.region===undefined?[{on:false},{on:true}]:["off","active","sat","starved"].map(region=>({region}))),total=options.reduce((n,o)=>n*o.length,1);
   for(let k=0;bad&&total<=4096&&k<total;k++){let q=k;devices.forEach((d,i)=>{Object.assign(d,options[i][q%options[i].length]);q=Math.floor(q/options[i].length);});bad=settle();}
   if(bad)return stop("unsupported","NOT_CONVERGED","El banco no ha podido determinar cómo trabajan los diodos y transistores de este circuito.",devices.map(d=>d.c.id));
  }
  // Sin nada que limite la corriente: de un borne a otro de una fuente solo hay uniones que conducen y otras fuentes
  const always=[...gates.filter(g=>g.on&&!g.fixed).map(g=>({c:g.c,a:g.a,b:g.b})),...npn.filter(onBase).map(q=>({c:q.c,a:q.k,b:q.b}))];
  for(const s of [{a:srcP,b:srcN},...gates.filter(g=>g.fixed)]){
   const free=groups();always.forEach(e=>free.join(at(e.a),at(e.b)));if(s.a!==srcP)free.join(P,N);gates.filter(g=>g.fixed&&g!==s).forEach(g=>free.join(at(g.a),at(g.b)));
   if(free.find(at(s.a))!==free.find(at(s.b)))continue;
   const hot=[...new Set(always.filter(e=>free.find(at(e.a))===free.find(at(s.a))).map(e=>e.c))];
   return stop("short","NO_CURRENT_LIMIT","Nada limita la corriente de "+hot.map(c=>c.reference).join(", ")+": se quemaría al instante. Añade una resistencia en serie.",hot.map(c=>c.id));
  }
  const exact=voltages(false,now.V);if(exact)now={V:new Map([...now.V,...exact.V]),island:now.island,solid:exact.island};
 }else now=voltages(false);
 if(!now)return stop("resonance","UNDAMPED_RESONANCE","Resonancia sin resistencia: con L y C ideales la corriente o la tensión serían infinitas. Añade una resistencia o cambia la frecuencia.");

 const quantity=z=>z===null?null:ac?{value:abs(z),phaseDeg:deg(z)}:{value:z.re,phaseDeg:0};
 const powerOf=(v,i)=>{ // S = V · I*
  if(v===null||i===null)return{active:0,reactive:0,apparent:0,factor:null};
  const clean=(x,s)=>Math.abs(x)<=1e-12*s?0:x,apparent=abs(v)*abs(i);
  const active=clean(v.re*i.re+v.im*i.im,apparent),reactive=clean(v.im*i.re-v.re*i.im,apparent);
  return{active,reactive,apparent,factor:ac&&apparent?active/apparent:null};
 };
 const components={},diagnostics=[],note=(code,message,severity,ids)=>diagnostics.push({code,message,severity,componentIds:ids});
 const set=(c,v,i,extra)=>{components[c.id]={voltage:quantity(v),current:quantity(i),power:powerOf(v,i),...extra};};
 const between=(a,b)=>{a=at(a);b=at(b);if(a===b)return ZERO;if(!now.V.has(a)||!now.V.has(b)||now.island.get(a)!==now.island.get(b))return null;
  const v=sub(now.V.get(a),now.V.get(b));return abs(v)<=1e-13*peak?ZERO:v;}; // por debajo es redondeo entre nodos a la misma tensión

 // Corriente que sale de cada nodo por los elementos con modelo; el resto la llevan los conductores ideales
 const out=new Map(),flow=(n,i)=>out.set(n,add(out.get(n)||ZERO,i)),through=new Map();let largest=0;
 const carry=(e,i)=>{flow(e.a,i);flow(e.b,sub(ZERO,i));largest=Math.max(largest,abs(i));through.set(e,i);};
 const real=x=>({re:x,im:0});
 for(const e of edges)carry(e,mul(between(e.a,e.b)||ZERO,e.y));
 const DUST=1e-10; // A: por debajo es redondeo, no corriente
 for(const g of gates){if(g.fixed)continue;const i=g.on&&known(g.a,g.b)?(drop(g.a,g.b)-g.drop)*G_ON:0;if(i<DUST)g.on=false;carry(g,g.on?real(i):ZERO);}
 for(const q of npn){
  let ib=onBase(q)?(drop(q.k,q.b)-V_BE)*G_ON:0;if(ib<DUST){ib=0;q.region="off";}
  const ic=q.region==="active"?q.gain*ib:q.region==="sat"?Math.max(0,(drop(q.a,q.b)-V_CE_SAT)*G_ON):0;
  if(q.region==="sat"&&ic<DUST)q.region="starved";
  flow(q.a,real(ic));flow(q.k,real(ib));flow(q.b,real(-ic-ib));largest=Math.max(largest,ic,ib);q.ib=ib;q.ic=ic;
 }
 // Corriente de la fuente: lo que sale por todo lo unido a su borne positivo, directamente o a través de otras pilas
 const plusSide=reach([P],cells.map(g=>[at(g.a),at(g.b)]));
 let total=ZERO;for(const [n,i] of out)if(plusSide.has(at(n)))total=add(total,i);
 const blocked=abs(total)<=1e-12*largest;if(blocked)total=ZERO;
 flow(srcP,sub(ZERO,total));flow(srcN,total);

 // Conductores ideales. Si hay otro camino ideal en paralelo, el reparto no se puede determinar
 const looped=ideals.filter(e=>{const rest=groups();ideals.forEach(x=>{if(x!==e)rest.join(x.a,x.b);});return rest.find(e.a)===rest.find(e.b);});
 const knot=groups();looped.forEach(e=>knot.join(e.a,e.b));
 const bridges=[...ideals.filter(e=>!looped.includes(e)),...cells];
 for(const e of bridges){ // lo que entra por `a` es todo lo que sale del lado de `b`
  const side=reach([knot.find(e.b)],bridges.filter(x=>x!==e).map(x=>[knot.find(x.a),knot.find(x.b)]));
  let i=ZERO;for(const [n,x] of out)if(side.has(knot.find(n)))i=add(i,x);
  through.set(e,abs(i)<=Math.max(1e-11*largest,gates.length||npn.length?DUST:0)?ZERO:i);
 }
 // --- Lectura de cada componente
 for(const c of passive){
  if(!supported(c))continue;
  const [a,b,k]=ends(c),own=[...edges,...ideals,...gates].filter(e=>e.c===c);
  if(c.type==="potentiometer"){ // la corriente que entra por A y la que sale por el cursor
   const [x,y]=[own.find(e=>e.a===a&&e.b===k),own.find(e=>e.a===k&&e.b===b&&e!==own.find(q=>q.a===a&&q.b===k))].map(e=>e&&through.has(e)?through.get(e):null);
   const v1=between(a,k),v2=between(k,b),p1=powerOf(v1,x),p2=powerOf(v2,y);
   set(c,between(a,b),x,{control:{voltage:quantity(v2),current:quantity(x&&y?sub(y,x):null)}});
   components[c.id].power={active:p1.active+p2.active,reactive:p1.reactive+p2.reactive,apparent:p1.apparent+p2.apparent,factor:null};
  }else if(c.type==="transistor"){
   const q=npn.find(x=>x.c===c),ce=between(a,b),be=between(k,b);
   set(c,ce,real(q.ic),{region:{active:"active",sat:"saturated",off:"off",starved:"off"}[q.region],control:{voltage:quantity(be),current:quantity(real(q.ib))}});
   const w=(ce?ce.re:0)*q.ic+(be?be.re:0)*q.ib;components[c.id].power={active:w,reactive:0,apparent:Math.abs(w),factor:null};
  }else if(isPin(c)){ // tensión respecto a GND y corriente que sale del pin hacia el circuito
   const e=own[0],i=e?(through.has(e)?through.get(e):null):ZERO,v=between(a,srcN);
   set(c,v,i===null?null:sub(ZERO,i));components[c.id].power=powerOf(between(a,b),i);
  }else if(c.type==="servo"){
   const [main,signal]=own.map(e=>through.get(e)),v=between(a,b),s=between(k,b),p1=powerOf(v,main),p2=powerOf(s,signal);
   set(c,v,main,{control:{voltage:quantity(s),current:quantity(signal)}});components[c.id].power={active:p1.active+p2.active,reactive:0,apparent:p1.apparent+p2.apparent,factor:null};
  }else if(isOpen(c))set(c,between(a,b),ZERO);
  else{const e=own[0],v=between(a,b);set(c,isConductor(c)?ZERO:v||ZERO,through.has(e)?through.get(e):null,isDiode(c)?{conducting:e.on}:undefined);}
 }

 // --- Avisos
 const es=(x,d=2)=>String(Number(x.toFixed(d))).replace(".",","),limitsOf=c=>catalog.typeOf(c.type).limits;
 const path=reach([P],[...edges.map(e=>[e.a,e.b]),...gates.map(g=>[g.a,g.b]),...npn.flatMap(q=>[[q.a,q.b],[q.k,q.b]])].map(p=>p.map(at))).has(N);
 if(!path)note("OPEN_CIRCUIT","Circuito abierto: no hay un camino de componentes entre los dos bornes de la fuente, así que no circula corriente por ella.","warning",[]);
 else if(blocked&&largest>0&&ac)note("PARALLEL_RESONANCE","Resonancia paralelo ideal: la corriente circula entre L y C, la fuente no entrega corriente y la impedancia es infinita.","info",[]);
 const protects=g=>passive.some(m=>m.type==="motor"&&ends(m).every(n=>[at(g.a),at(g.b)].includes(at(n)))); // en paralelo con un motor, en inversa es su sitio
 for(const g of gates){
  if(g.fixed||!reached.includes(g.c))continue;
  const r=components[g.c.id],i=r.current.value,v=r.voltage.value,limits=limitsOf(g.c);
  if(g.on&&limits&&i>limits.recommended*(1+1e-6)){
   const burnt=i>limits.absolute*(1+1e-6);
   note(burnt?"LED_BURNT":"LED_OVERCURRENT","Por "+g.c.reference+" pasan "+es(i*1000,1)+" mA, más de los "+limits.recommended*1000+" mA recomendados: "+(burnt?"se quemaría":"durará poco")+". Aumenta la resistencia en serie.","warning",[g.c.id]);
  }else if(!g.on&&v<-1e-6&&g.c.type==="led")note("DIODE_REVERSED",g.c.reference+" no conduce: está al revés. La corriente solo pasa del ánodo al cátodo.","info",[g.c.id]);
  else if(!g.on&&v<-1e-6&&!protects(g))note("DIODE_REVERSED",g.c.reference+" no conduce: está polarizado en inversa.","info",[g.c.id]);
  else if(!g.on&&v>1e-6&&path)note("DIODE_BELOW_DROP",g.c.reference+" no conduce: le llegan "+es(v)+" V y necesita "+es(g.drop)+" V.","info",[g.c.id]);
 }
 for(const q of npn){
  if(q.region==="active"&&q.ic>1e-6)note("TRANSISTOR_ACTIVE",q.c.reference+" conduce a medias: entre colector y emisor quedan "+es(components[q.c.id].voltage.value)+" V y se calienta. Para usarlo como interruptor, reduce la resistencia de base.","warning",[q.c.id]);
  if(q.region==="starved"&&q.ib>1e-9)note("TRANSISTOR_NO_LOAD",q.c.reference+" recibe corriente en la base, pero al colector no le llega corriente.","info",[q.c.id]);
 }
 for(const c of passive)if(c.type==="motor"&&components[c.id]&&Math.abs(components[c.id].voltage.value)>1.25*c.properties.ratedVoltage)
  note("MOTOR_OVERVOLTAGE",c.reference+" recibe "+es(Math.abs(components[c.id].voltage.value))+" V y es de "+es(c.properties.ratedVoltage)+" V: se calentaría demasiado.","warning",[c.id]);
 for(const e of looped)if(e.c.type==="ammeter")note("AMMETER_BYPASSED",e.c.reference+" no puede medir: hay un cable o un contacto cerrado en paralelo con él. Conéctalo en serie.","warning",[e.c.id]);
 for(const c of passive)if(isMeter(c)&&wired(c)&&components[c.id].voltage===null)note("VOLTMETER_FLOATING",c.reference+" no puede medir: sus puntas no están en el mismo circuito.","info",[c.id]);
 const adrift=passive.filter(c=>!isMeter(c)&&!isPin(c)&&!reached.includes(c)&&wired(c));
 if(adrift.length)note("ISOLATED_COMPONENTS","Hay piezas con cables que no llegan a la fuente: "+adrift.map(c=>c.reference).join(", ")+". Por ellas no pasa corriente.","warning",adrift.map(c=>c.id));
 const solid=now.solid||now.island,apart=supplies.filter(c=>wired(c)&&solid.get(at(ends(c)[1]))!==solid.get(P));
 if(apart.length&&reached.some(c=>!supplies.includes(c)&&ends(c).some(n=>solid.get(at(n))===solid.get(P))&&wired(c)))
  note("NO_COMMON_GROUND",apart.map(c=>c.reference).join(", ")+" no comparte ningún punto con la fuente principal. Si los dos circuitos deben trabajar juntos, une sus negativos (masa común).","warning",apart.map(c=>c.id));

 const z=blocked?null:div(volts,total);
 return{...base,ok:true,status:path?"solved":"open",components,diagnostics,
  source:{voltage:quantity(volts),current:quantity(total),power:powerOf(volts,total),
   impedance:z?{real:z.re,imaginary:z.im,magnitude:abs(z),phaseDeg:deg(z)}:{real:null,imaginary:null,magnitude:Infinity,phaseDeg:null}}};
}
const api={VERSION,solve,resistanceOf};
if(node)module.exports=api;
root.E1Solver=api;
})(typeof globalThis!=="undefined"?globalThis:this);
