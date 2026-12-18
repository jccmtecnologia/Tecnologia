(function(root){"use strict";
/**
 * Motor E1 · cálculo. Una sola función para continua y alterna, con el mismo formato de resultado.
 *
 * solve(circuit) → {
 *   ok, status, mode, frequency, revision,
 *   source: {voltage, current, power, impedance},      magnitudes {value, phaseDeg}
 *   components: {id: {voltage, current, power}},
 *   diagnostics: [{code, message, severity, componentIds}]
 * }
 * - En alterna, `value` es el valor eficaz. En continua lleva signo (del primer terminal al segundo) y phaseDeg es 0.
 * - power: {active, reactive, apparent, factor}. impedance: {real, imaginary, magnitude, phaseDeg}.
 * - status: solved · invalid · no-source · empty · open · short · unsupported · resonance.
 * - Si ok es false no hay lecturas: source y components valen null, y el primer diagnóstico explica por qué.
 *
 * Método: análisis nodal con admitancias complejas. La fuente fija dos nodos y un interruptor cerrado los une.
 */
const node=typeof module!=="undefined"&&module.exports;
const catalog=node?require("./catalogo.js"):root.E1Catalog,contract=node?require("./circuito.js"):root.E1Circuit;
const VERSION="0.3.0";
const add=(a,b)=>({re:a.re+b.re,im:a.im+b.im}),sub=(a,b)=>({re:a.re-b.re,im:a.im-b.im});
const mul=(a,b)=>({re:a.re*b.re-a.im*b.im,im:a.re*b.im+a.im*b.re});
const div=(a,b)=>{const d=b.re*b.re+b.im*b.im;return{re:(a.re*b.re+a.im*b.im)/d,im:(a.im*b.re-a.re*b.im)/d};};
const abs=a=>Math.hypot(a.re,a.im),deg=a=>a.re===0&&a.im===0?0:Math.atan2(a.im,a.re)*180/Math.PI;
const ZERO={re:0,im:0};

function admittance(c,omega){
 const p=c.properties;
 if(c.type==="resistor")return{re:1/p.resistance,im:0};
 if(c.type==="capacitor")return{re:0,im:omega*p.capacitance};
 return{re:0,im:-1/(omega*p.inductance)};
}
const UNSUPPORTED={dc:"solo se calcula en corriente alterna",ac:"solo se calcula en corriente continua"};

function solve(circuit){
 const base={ok:false,status:"invalid",mode:null,frequency:null,revision:null,source:null,components:null,diagnostics:[]};
 const revision=contract.getCircuitRevision(circuit);
 if(!revision.ok)return{...base,diagnostics:revision.diagnostics.map(d=>({...d,componentIds:[]}))};
 base.revision=revision.revision;
 const stop=(status,code,message,componentIds=[])=>({...base,status,diagnostics:[{code,message,severity:"error",componentIds}]});
 const sources=circuit.components.filter(c=>c.type==="source");
 if(sources.length!==1)return stop("no-source",sources.length?"MULTIPLE_SOURCES":"NO_SOURCE",sources.length?"El cálculo admite una sola fuente principal.":"El circuito no tiene fuente.",sources.map(c=>c.id));
 const src=sources[0],ac=src.properties.waveform==="ac",mode=ac?"ac":"dc",E=src.properties.voltage;
 base.mode=mode;base.frequency=ac?src.properties.frequency:null;
 if(!circuit.wires.length)return stop("empty","NOT_CONNECTED","Añade componentes y conéctalos para cerrar el circuito.");

 // Nodos eléctricos; un interruptor cerrado une los suyos
 const netOf=contract.buildNetlist(circuit).netOf,parent={};
 const find=n=>{while(parent[n]!==undefined)n=parent[n];return n;};
 const ends=c=>c.terminals.map(t=>find(netOf[t.id]));
 const union=c=>{const [a,b]=ends(c);if(a!==b)parent[a]=b;};
 const passive=circuit.components.filter(c=>c!==src);

 // Solo cuenta lo que está unido a la fuente por cables o componentes; lo demás no tiene corriente
 const island=()=>{
  const seen=new Set(ends(src));
  for(let grew=true;grew;){grew=false;for(const c of passive){
   if(c.type==="switch"&&!c.properties.closed)continue;
   const [a,b]=ends(c);if(seen.has(a)!==seen.has(b)){seen.add(a);seen.add(b);grew=true;}}}
  return seen;
 };
 const live=island(),reached=passive.filter(c=>ends(c).some(n=>live.has(n)));
 const missing=reached.find(c=>!catalog.typeOf(c.type).modes.includes(mode));
 if(missing){
  const t=catalog.typeOf(missing.type),why=t.modes.length?UNSUPPORTED[mode]:"todavía no tiene cálculo";
  return stop("unsupported","NO_MODEL","Sin lecturas: "+t.label+" "+missing.reference+" "+why+". Quita la pieza o sus cables.",[missing.id]);
 }
 passive.filter(c=>c.type==="switch"&&c.properties.closed).forEach(union);
 const [P,N]=ends(src);
 if(P===N)return stop("short","SOURCE_SHORTED","La fuente está en cortocircuito: hay un camino sin ningún componente entre sus dos bornes. Revisa las conexiones.");

 const omega=ac?2*Math.PI*src.properties.frequency:0;
 const edges=passive.filter(c=>c.type!=="switch"&&catalog.typeOf(c.type).modes.includes(mode)).map(c=>{const [a,b]=ends(c);return{c,a,b,y:admittance(c,omega)};});
 const fromP=new Set([P]);
 for(let grew=true;grew;){grew=false;for(const e of edges)if(fromP.has(e.a)!==fromP.has(e.b)){fromP.add(e.a);fromP.add(e.b);grew=true;}}
 if(!fromP.has(N))return stop("open","OPEN_CIRCUIT","Circuito abierto: no hay un camino de componentes entre los dos bornes de la fuente.");

 // Ecuaciones de los nodos interiores
 const active=edges.filter(e=>fromP.has(e.a)),inner=[...new Set(active.flatMap(e=>[e.a,e.b]))].filter(n=>n!==P&&n!==N);
 const index=new Map(inner.map((n,i)=>[n,i])),size=inner.length;
 const A=Array.from({length:size},()=>Array.from({length:size+1},()=>ZERO));
 for(const e of active)for(const [n,other] of [[e.a,e.b],[e.b,e.a]]){
  if(!index.has(n))continue;const i=index.get(n);A[i][i]=add(A[i][i],e.y);
  if(index.has(other)){const j=index.get(other);A[i][j]=sub(A[i][j],e.y);}
  else if(other===P)A[i][size]=add(A[i][size],mul(e.y,{re:E,im:0}));
 }
 const scale=Math.max(...active.map(e=>abs(e.y)));
 for(let k=0;k<size;k++){
  let pivot=k;for(let r=k+1;r<size;r++)if(abs(A[r][k])>abs(A[pivot][k]))pivot=r;
  // Todos los nodos llegan a la fuente: solo hay singularidad si unas reactancias anulan a otras
  if(abs(A[pivot][k])<=1e-12*scale)return stop("resonance","UNDAMPED_RESONANCE","Resonancia sin resistencia: con L y C ideales la corriente o la tensión serían infinitas. Añade una resistencia o cambia la frecuencia.");
  [A[k],A[pivot]]=[A[pivot],A[k]];
  for(let r=0;r<size;r++){if(r===k)continue;const f=div(A[r][k],A[k][k]);if(f.re||f.im)for(let j=k;j<=size;j++)A[r][j]=sub(A[r][j],mul(f,A[k][j]));}
 }
 const V=n=>n===P?{re:E,im:0}:n===N?ZERO:div(A[index.get(n)][size],A[index.get(n)][index.get(n)]);
 const quantity=z=>ac?{value:abs(z),phaseDeg:deg(z)}:{value:z.re,phaseDeg:0};
 const powerOf=(v,i)=>{ // S = V · I*
  const clean=(x,s)=>Math.abs(x)<=1e-12*s?0:x,apparent=abs(v)*abs(i);
  const active=clean(v.re*i.re+v.im*i.im,apparent),reactive=clean(v.im*i.re-v.re*i.im,apparent);
  return{active,reactive,apparent,factor:ac&&apparent?active/apparent:null};
 };

 const components={},diagnostics=[];let total=ZERO,largest=0;
 for(const c of passive)if(c.type!=="switch"&&catalog.typeOf(c.type).modes.includes(mode))
  components[c.id]={voltage:{value:0,phaseDeg:0},current:{value:0,phaseDeg:0},power:{active:0,reactive:0,apparent:0,factor:null}};
 for(const e of active){
  const v=sub(V(e.a),V(e.b)),i=mul(v,e.y);largest=Math.max(largest,abs(i));
  components[e.c.id]={voltage:quantity(v),current:quantity(i),power:powerOf(v,i)};
  if(e.a===P&&e.b!==P)total=add(total,i);else if(e.b===P&&e.a!==P)total=sub(total,i);
 }
 const adrift=passive.filter(c=>!reached.includes(c)&&circuit.wires.some(w=>c.terminals.some(t=>t.id===w.from||t.id===w.to)));
 if(adrift.length)diagnostics.push({code:"ISOLATED_COMPONENTS",message:"Hay piezas con cables que no llegan a la fuente: "+adrift.map(c=>c.reference).join(", ")+". Por ellas no pasa corriente.",severity:"warning",componentIds:adrift.map(c=>c.id)});
 const volts={re:E,im:0},blocked=abs(total)<=1e-12*largest;
 if(blocked){total=ZERO;diagnostics.unshift({code:"PARALLEL_RESONANCE",message:"Resonancia paralelo ideal: la corriente circula entre L y C, la fuente no entrega corriente y la impedancia es infinita.",severity:"info",componentIds:[]});}
 const z=blocked?null:div(volts,total);
 return{...base,ok:true,status:"solved",components,diagnostics,
  source:{voltage:quantity(volts),current:quantity(total),power:powerOf(volts,total),
   impedance:z?{real:z.re,imaginary:z.im,magnitude:abs(z),phaseDeg:deg(z)}:{real:null,imaginary:null,magnitude:Infinity,phaseDeg:null}}};
}
const api={VERSION,solve};
if(node)module.exports=api;
root.E1Solver=api;
})(typeof globalThis!=="undefined"?globalThis:this);
