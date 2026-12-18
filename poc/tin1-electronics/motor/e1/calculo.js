(function(root){"use strict";
/**
 * Motor E1 · cálculo. Una sola función para continua y alterna, con el mismo formato de resultado.
 *
 * solve(circuit) → {
 *   ok, status, mode, frequency, revision,
 *   source: {voltage, current, power, impedance},      magnitudes {value, phaseDeg}
 *   components: {id: {voltage, current, power, conducting?}},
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
 * Diodo y LED (solo en continua): caída de tensión fija. Se busca qué diodos conducen cambiando el primero que incumple su
 * condición (regla de Murty), que siempre termina con resistencias y diodos.
 */
const node=typeof module!=="undefined"&&module.exports;
const catalog=node?require("./catalogo.js"):root.E1Catalog,contract=node?require("./circuito.js"):root.E1Circuit;
const VERSION="0.4.0";
const add=(a,b)=>({re:a.re+b.re,im:a.im+b.im}),sub=(a,b)=>({re:a.re-b.re,im:a.im-b.im});
const mul=(a,b)=>({re:a.re*b.re-a.im*b.im,im:a.re*b.im+a.im*b.re});
const div=(a,b)=>{const d=b.re*b.re+b.im*b.im;return{re:(a.re*b.re+a.im*b.im)/d,im:(a.im*b.re-a.re*b.im)/d};};
const abs=a=>Math.hypot(a.re,a.im),deg=a=>a.re===0&&a.im===0?0:Math.atan2(a.im,a.re)*180/Math.PI;
const ZERO={re:0,im:0};

/** Curvas típicas, no de un modelo concreto: LDR de 10 kΩ a 10 lx con pendiente 0,7; NTC de 10 kΩ a 25 °C con B = 3950 K. */
const ldrResistance=lux=>10000*Math.pow(lux/10,-.7);
const ntcResistance=celsius=>10000*Math.exp(3950*(1/(celsius+273.15)-1/298.15));
/** Resistencia de los componentes resistivos, o null. */
function resistanceOf(c){
 const p=c.properties;
 return c.type==="resistor"?p.resistance:c.type==="ldr"?ldrResistance(p.illuminance):c.type==="ntc"?ntcResistance(p.temperature):null;
}
function admittance(c,omega){
 const r=resistanceOf(c),p=c.properties;
 if(r!==null)return{re:1/r,im:0};
 if(c.type==="capacitor")return{re:0,im:omega*p.capacitance};
 return{re:0,im:-1/(omega*p.inductance)};
}
const isDiode=c=>c.type==="diode"||c.type==="led",isSwitch=c=>c.type==="switch"||c.type==="button",isMeter=c=>c.type==="voltmeter";
/** Conductor ideal en este momento. */
const isConductor=c=>(isSwitch(c)&&c.properties.closed)||c.type==="ammeter";
const isOpen=c=>(isSwitch(c)&&!c.properties.closed)||isMeter(c);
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

 const netOf=contract.buildNetlist(circuit).netOf,ends=c=>c.terminals.map(t=>netOf[t.id]);
 const passive=circuit.components.filter(c=>c!==src),[srcP,srcN]=ends(src);
 const supported=c=>catalog.typeOf(c.type).modes.includes(mode);

 // Solo cuenta lo que está unido a la fuente por cables o componentes; lo demás no tiene corriente
 const touched=reach([srcP,srcN],passive.filter(c=>!isOpen(c)).map(ends)),reached=passive.filter(c=>ends(c).some(n=>touched.has(n)));
 const missing=reached.find(c=>!supported(c));
 if(missing){
  const t=catalog.typeOf(missing.type),why=t.modes.length?UNSUPPORTED[mode]:"todavía no tiene cálculo";
  return stop("unsupported","NO_MODEL","Sin lecturas: "+(missing.reference.startsWith(t.label)?"":t.label+" ")+missing.reference+" "+why+". Quita la pieza o sus cables.",[missing.id]);
 }
 const conductors=passive.filter(isConductor),ideal=groups();conductors.forEach(c=>ideal.join(...ends(c)));
 const at=c=>ends(c).map(ideal.find),P=ideal.find(srcP),N=ideal.find(srcN);
 if(P===N){
  const culprit=netOf&&srcP!==srcN?conductors.filter(c=>c.type==="ammeter"):[];
  return stop("short","SOURCE_SHORTED","La fuente está en cortocircuito: hay un camino sin ninguna resistencia entre sus dos bornes."+(culprit.length?" Un amperímetro se conecta en serie, nunca entre los dos polos.":" Revisa las conexiones."),culprit.map(c=>c.id));
 }

 const omega=ac?2*Math.PI*src.properties.frequency:0,diodes=passive.filter(c=>isDiode(c)&&supported(c));
 const edges=passive.filter(c=>!isConductor(c)&&!isOpen(c)&&!isDiode(c)&&supported(c)).map(c=>{const [a,b]=at(c);return{c,a,b,y:admittance(c,omega)};});
 const gates=diodes.map(c=>{const [a,b]=at(c);return{c,a,b,drop:c.properties.forwardVoltage,on:false};});
 const top=Math.max(0,...edges.map(e=>abs(e.y)));

 /** Tensión de cada nodo unido a la fuente. `leak` deja pasar una fuga por los diodos cortados. Devuelve null si es singular. */
 function voltages(leak){
  const used=[...edges.map(e=>({...e,i0:0})),...gates.filter(g=>g.on||leak).map(g=>({a:g.a,b:g.b,y:{re:g.on?G_ON:G_OFF,im:0},i0:g.on?G_ON*g.drop:0}))];
  const live=reach([P,N],used.map(e=>[e.a,e.b])),inner=[...live].filter(n=>n!==P&&n!==N),index=new Map(inner.map((n,i)=>[n,i])),size=inner.length;
  const A=Array.from({length:size},()=>Array.from({length:size+1},()=>ZERO));
  for(const e of used){
   if(!live.has(e.a)||e.a===e.b)continue;
   for(const [n,other,sign] of [[e.a,e.b,1],[e.b,e.a,-1]]){
    if(!index.has(n))continue;const i=index.get(n);A[i][i]=add(A[i][i],e.y);
    if(index.has(other)){const j=index.get(other);A[i][j]=sub(A[i][j],e.y);}
    else if(other===P)A[i][size]=add(A[i][size],mul(e.y,volts));
    if(e.i0)A[i][size]=add(A[i][size],{re:sign*e.i0,im:0});
   }
  }
  // Todos los nodos llegan a la fuente: en alterna solo hay singularidad si unas reactancias anulan a otras
  const x=gauss(A,ac?1e-12*top:0);if(!x)return null;
  const V=new Map([[P,volts],[N,ZERO]]);inner.forEach((n,i)=>V.set(n,x[i]));return V;
 }
 let V;
 if(gates.length){
  const wrong=g=>{const v=V.get(g.a),w=V.get(g.b);if(!v||!w)return false;const d=v.re-w.re-g.drop;return g.on?d<-1e-12:d>1e-9;};
  let turns=0;V=voltages(true);
  for(let g=gates.find(wrong);g&&turns<5000;turns++){g.on=!g.on;V=voltages(true);g=gates.find(wrong);}
  if(turns>=5000)return stop("unsupported","NOT_CONVERGED","El banco no ha podido decidir qué diodos conducen en este circuito.",diodes.map(c=>c.id));
  // Sin nada que limite la corriente: de un borne a otro solo hay diodos que conducen
  const free=groups();gates.filter(g=>g.on).forEach(g=>free.join(g.a,g.b));
  if(free.find(P)===free.find(N)){
   const hot=gates.filter(g=>g.on&&free.find(g.a)===free.find(P)).map(g=>g.c);
   return stop("short","NO_CURRENT_LIMIT","Nada limita la corriente de "+hot.map(c=>c.reference).join(", ")+": se quemaría al instante. Añade una resistencia en serie.",hot.map(c=>c.id));
  }
  const exact=voltages(false);V=new Map([...V,...exact]);
 }else V=voltages(false);
 if(!V)return stop("resonance","UNDAMPED_RESONANCE","Resonancia sin resistencia: con L y C ideales la corriente o la tensión serían infinitas. Añade una resistencia o cambia la frecuencia.");

 const quantity=z=>z===null?null:ac?{value:abs(z),phaseDeg:deg(z)}:{value:z.re,phaseDeg:0};
 const powerOf=(v,i)=>{ // S = V · I*
  if(v===null||i===null)return{active:0,reactive:0,apparent:0,factor:null};
  const clean=(x,s)=>Math.abs(x)<=1e-12*s?0:x,apparent=abs(v)*abs(i);
  const active=clean(v.re*i.re+v.im*i.im,apparent),reactive=clean(v.im*i.re-v.re*i.im,apparent);
  return{active,reactive,apparent,factor:ac&&apparent?active/apparent:null};
 };
 const components={},diagnostics=[],note=(code,message,severity,ids)=>diagnostics.push({code,message,severity,componentIds:ids});
 const set=(c,v,i,extra)=>{components[c.id]={voltage:quantity(v),current:quantity(i),power:powerOf(v,i),...extra};};
 const across=c=>{const [a,b]=at(c);if(a===b)return ZERO;if(!V.has(a)||!V.has(b))return null;
  const v=sub(V.get(a),V.get(b));return abs(v)<=1e-13*E?ZERO:v;}; // por debajo es redondeo entre nodos a la misma tensión

 // Corriente que sale de cada nodo por los elementos con modelo; el resto la llevan los conductores ideales
 const out=new Map(),flow=(n,i)=>out.set(n,add(out.get(n)||ZERO,i));let largest=0;
 const carry=(c,v,i,extra)=>{const [a,b]=ends(c);flow(a,i);flow(b,sub(ZERO,i));largest=Math.max(largest,abs(i));set(c,v,i,extra);};
 for(const e of edges){
  const v=across(e.c)||ZERO;carry(e.c,v,mul(v,e.y));
 }
 for(const g of gates){const v=across(g.c)||ZERO;carry(g.c,v,g.on?{re:(v.re-g.drop)*G_ON,im:0}:ZERO,{conducting:g.on});}
 for(const c of passive)if(isOpen(c)&&supported(c))set(c,across(c),ZERO);

 // Corriente de la fuente: lo que sale por todo lo unido a su borne positivo
 let total=ZERO;for(const [n,i] of out)if(ideal.find(n)===P)total=add(total,i);
 const blocked=abs(total)<=1e-12*largest;if(blocked)total=ZERO;
 flow(srcP,sub(ZERO,total));flow(srcN,total);

 // Conductores ideales. Si hay otro camino ideal en paralelo, el reparto no se puede determinar
 const looped=conductors.filter(c=>{const rest=groups();conductors.forEach(x=>{if(x!==c)rest.join(...ends(x));});const [a,b]=ends(c).map(rest.find);return a===b;});
 const knot=groups();looped.forEach(c=>knot.join(...ends(c)));
 const bridges=conductors.filter(c=>!looped.includes(c));
 for(const c of looped)set(c,ZERO,null);
 for(const c of bridges){ // lo que entra por `a` es todo lo que sale del lado de `b`
  const side=reach([knot.find(ends(c)[1])],bridges.filter(x=>x!==c).map(x=>ends(x).map(knot.find)));
  let i=ZERO;for(const [n,x] of out)if(side.has(knot.find(n)))i=add(i,x);
  set(c,ZERO,abs(i)<=1e-11*largest?ZERO:i);
 }

 // Avisos
 const path=reach([P],[...edges,...gates].map(e=>[e.a,e.b])).has(N);
 if(!path)note("OPEN_CIRCUIT","Circuito abierto: no hay un camino de componentes entre los dos bornes de la fuente, así que no circula corriente.","warning",[]);
 else if(blocked&&largest>0&&ac)note("PARALLEL_RESONANCE","Resonancia paralelo ideal: la corriente circula entre L y C, la fuente no entrega corriente y la impedancia es infinita.","info",[]);
 const es=(x,d=2)=>String(Number(x.toFixed(d))).replace(".",",");
 for(const g of gates){
  if(!reached.includes(g.c))continue;
  const r=components[g.c.id],i=r.current.value,v=r.voltage.value,limits=catalog.typeOf(g.c.type).limits;
  if(g.on&&limits&&i>limits.recommended*(1+1e-6)){
   const burnt=i>limits.absolute*(1+1e-6);
   note(burnt?"LED_BURNT":"LED_OVERCURRENT","Por "+g.c.reference+" pasan "+es(i*1000,1)+" mA, más de los "+limits.recommended*1000+" mA recomendados: "+(burnt?"se quemaría":"durará poco")+". Aumenta la resistencia en serie.","warning",[g.c.id]);
  }else if(!g.on&&path&&v<-1e-6)note("DIODE_REVERSED",g.c.reference+" no conduce: está al revés. La corriente solo pasa del ánodo al cátodo.","info",[g.c.id]);
  else if(!g.on&&path&&v>1e-6)note("DIODE_BELOW_DROP",g.c.reference+" no conduce: le llegan "+es(v)+" V y necesita "+es(g.drop)+" V.","info",[g.c.id]);
 }
 for(const c of looped)if(c.type==="ammeter")note("AMMETER_BYPASSED",c.reference+" no puede medir: hay un cable o un contacto cerrado en paralelo con él. Conéctalo en serie.","warning",[c.id]);
 const wired=c=>circuit.wires.some(w=>c.terminals.some(t=>t.id===w.from||t.id===w.to));
 for(const c of passive)if(isMeter(c)&&wired(c)&&components[c.id].voltage===null)note("VOLTMETER_FLOATING",c.reference+" no puede medir: una de sus puntas no toca el circuito.","info",[c.id]);
 const adrift=passive.filter(c=>!isMeter(c)&&!reached.includes(c)&&wired(c));
 if(adrift.length)note("ISOLATED_COMPONENTS","Hay piezas con cables que no llegan a la fuente: "+adrift.map(c=>c.reference).join(", ")+". Por ellas no pasa corriente.","warning",adrift.map(c=>c.id));

 const z=blocked?null:div(volts,total);
 return{...base,ok:true,status:path?"solved":"open",components,diagnostics,
  source:{voltage:quantity(volts),current:quantity(total),power:powerOf(volts,total),
   impedance:z?{real:z.re,imaginary:z.im,magnitude:abs(z),phaseDeg:deg(z)}:{real:null,imaginary:null,magnitude:Infinity,phaseDeg:null}}};
}
const api={VERSION,solve,resistanceOf};
if(node)module.exports=api;
root.E1Solver=api;
})(typeof globalThis!=="undefined"?globalThis:this);
