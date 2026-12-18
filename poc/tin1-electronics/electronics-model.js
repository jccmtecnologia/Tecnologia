(function(root){"use strict";
const TYPES={resistor:{label:"Resistencia",terminals:["A","B"],value:100,unit:"Ω"},capacitor:{label:"Condensador",terminals:["+","−"],value:100,unit:"µF"},supply:{label:"Segunda fuente",terminals:["+","−"],value:3,unit:"V"},led:{label:"LED",terminals:["Ánodo","Cátodo"],value:2,unit:"V"},switch:{label:"Interruptor",terminals:["A","B"],value:1,unit:"estado"},inductor:{label:"Bobina",terminals:["A","B"],value:10,unit:"mH"}};
function makeComponent(type,id){if(!TYPES[type])throw new RangeError("Componente no admitido");return{id,type,label:TYPES[type].label,terminals:TYPES[type].terminals.map((name,index)=>({id:id+":"+index,name})),value:TYPES[type].value,enabled:true};}
/** Una pieza sin ningún cable no forma parte del circuito: no interviene en el cálculo ni lo bloquea. */
function wiredOnly(components,wires){
 const used=new Set();for(const w of wires)if(w){used.add(String(w.a));used.add(String(w.b));}
 return components.filter(c=>used.has(c.id+":0")||used.has(c.id+":1"));
}
const UNSUPPORTED={
 dc:{capacitor:"un condensador solo se calcula en corriente alterna",inductor:"una bobina solo se calcula en corriente alterna",led:"el banco todavía no calcula circuitos con LED",supply:"el banco todavía no calcula circuitos con una segunda fuente"},
 ac:{switch:"un interruptor solo se calcula en corriente continua",led:"el banco todavía no calcula circuitos con LED",supply:"el banco todavía no calcula circuitos con una segunda fuente"}
};
function unsupportedReason(components,mode){
 const c=components.find(x=>UNSUPPORTED[mode][x.type]);
 return c?"Sin lecturas: "+UNSUPPORTED[mode][c.type]+" ("+c.label+" "+reference(c)+"). Quita la pieza o sus cables.":null;
}
/** Referencia visible: los componentes añadidos a mano tienen identificador numérico (R1, C2, D3…). */
const PREFIX={resistor:"R",capacitor:"C",inductor:"L",switch:"S",led:"D",supply:"V"};
function reference(c){return /^\d+$/.test(c.id)?PREFIX[c.type]+c.id:c.id;}
/**
 * Tensión, corriente y potencia de un componente dentro de un resultado válido (valores absolutos; RMS en CA).
 * Devuelve null si no hay lectura: circuito sin resolver, pieza sin cables o interruptor.
 */
function componentReading(result,component,wires){
 if(!result||!result.valid||component.type==="switch"||!wiredOnly([component],wires).length)return null;
 const b=(result.branches||[]).find(x=>x.id===component.id);
 if(!b)return{voltage:0,current:0,power:0}; // conectada, pero por ella no pasa corriente
 return b.currentRms===undefined?{voltage:Math.abs(b.voltage),current:Math.abs(b.current),power:Math.abs(b.voltage*b.current)}
  :{voltage:b.voltageRms,current:b.currentRms,power:Math.abs(b.activePower)<1e-12?0:b.activePower};
}
/** Tipos que el banco sabe calcular en cada modo. La interfaz lo avisa en la paleta. */
function supportedModes(type){return["dc","ac"].filter(m=>TYPES[type]&&!UNSUPPORTED[m][type]);}
function calculateCircuit(components,wires,sourceVoltage=6){
 if(!Array.isArray(components)||!Array.isArray(wires))return{valid:false,current:0,voltage:0,reason:"Componentes y conexiones deben ser listas."};
 if(!Number.isFinite(sourceVoltage)||sourceVoltage<=0)return{valid:false,current:0,voltage:0,reason:"La tensión de la fuente debe ser positiva y finita."};
 components=wiredOnly(components,wires);
 const unsupported=unsupportedReason(components,"dc");if(unsupported)return{valid:false,current:0,voltage:0,reason:unsupported};
 const parent=new Map(),find=x=>{if(!parent.has(x))parent.set(x,x);let p=parent.get(x);if(p!==x){p=find(p);parent.set(x,p)}return p},union=(a,b)=>{a=find(a);b=find(b);if(a!==b)parent.set(a,b)};
 wires.forEach(w=>union(w.a,w.b));
 // Un interruptor cerrado equivale a un conductor ideal; uno abierto no une sus nodos.
 components.filter(c=>c.type==="switch"&&c.enabled).forEach(c=>union(c.id+":0",c.id+":1"));
 const node=x=>find(x);
 const sourceP=node("SRC:0"),sourceN=node("SRC:1");
 if(sourceP===sourceN)return{valid:false,current:0,voltage:0,reason:"La fuente está cortocircuitada: revisa las conexiones."};
 const resistors=components.filter(c=>c.type==="resistor");
 const edges=resistors.map(c=>({id:c.id,a:node(c.id+":0"),b:node(c.id+":1"),r:Number(c.value)}));
 if(edges.some(e=>!Number.isFinite(e.r)||e.r<=0))return{valid:false,current:0,voltage:0,reason:"Todas las resistencias deben tener un valor positivo."};
 const adjacency=new Map();for(const e of edges){if(!adjacency.has(e.a))adjacency.set(e.a,[]);if(!adjacency.has(e.b))adjacency.set(e.b,[]);adjacency.get(e.a).push(e.b);adjacency.get(e.b).push(e.a)}
 const seen=new Set([sourceP]),queue=[sourceP];while(queue.length){const n=queue.shift();for(const next of adjacency.get(n)||[])if(!seen.has(next)){seen.add(next);queue.push(next)}}
 if(!seen.has(sourceN))return{valid:false,current:0,voltage:0,reason:"Circuito abierto: conecta el positivo y el negativo de la fuente mediante una ruta de componentes."};
 const active=edges.filter(e=>seen.has(e.a)&&seen.has(e.b));
 const unknown=[...new Set(active.flatMap(e=>[e.a,e.b]))].filter(n=>n!==sourceP&&n!==sourceN);
 const index=new Map(unknown.map((n,i)=>[n,i])),N=unknown.length,A=Array.from({length:N},()=>Array(N+1).fill(0));
 for(const e of active){const g=1/e.r;for(const [n,other] of [[e.a,e.b],[e.b,e.a]]){if(!index.has(n))continue;const i=index.get(n);A[i][i]+=g;if(index.has(other))A[i][index.get(other)]-=g;else if(other===sourceP)A[i][N]+=g*sourceVoltage;}}
 for(let col=0;col<N;col++){let pivot=col;for(let row=col+1;row<N;row++)if(Math.abs(A[row][col])>Math.abs(A[pivot][col]))pivot=row;if(Math.abs(A[pivot][col])<1e-12)return{valid:false,current:0,voltage:0,reason:"La red contiene nodos flotantes o una conexión no resoluble."};[A[col],A[pivot]]=[A[pivot],A[col]];const d=A[col][col];for(let j=col;j<=N;j++)A[col][j]/=d;for(let row=0;row<N;row++){if(row===col)continue;const f=A[row][col];for(let j=col;j<=N;j++)A[row][j]-=f*A[col][j];}}
 const V=n=>n===sourceP?sourceVoltage:n===sourceN?0:A[index.get(n)]?.[N]??0;
 const branch=active.map(e=>({id:e.id,current:(V(e.a)-V(e.b))/e.r,voltage:V(e.a)-V(e.b)})).filter(e=>Math.abs(e.current)>1e-12);
 const totalCurrent=active.reduce((sum,e)=>sum+(e.a===sourceP?(V(e.a)-V(e.b))/e.r:e.b===sourceP?(V(e.b)-V(e.a))/e.r:0),0);
 const power=branch.reduce((s,x)=>s+x.voltage*x.current,0);
 return{valid:true,current:totalCurrent,voltage:sourceVoltage,power,branches:branch,nodeVoltages:Object.fromEntries([...new Set(active.flatMap(e=>[e.a,e.b]))].map(n=>[n,V(n)])),reason:"Red resistiva DC resuelta por análisis nodal. Lecturas calculadas a partir de las conexiones."};
}

function calculateACCircuit(components,wires,sourceVoltage=6,frequency=50){
 const invalid=(reason)=>({valid:false,current:0,voltage:0,reason});
 if(!Array.isArray(components)||!Array.isArray(wires))return invalid("Componentes y conexiones deben ser listas.");
 if(!Number.isFinite(sourceVoltage)||sourceVoltage<=0)return invalid("La tensión RMS debe ser positiva y finita.");
 if(!Number.isFinite(frequency)||frequency<=0)return invalid("La frecuencia debe ser positiva y finita.");
 components=wiredOnly(components,wires);
 if(!components.length)return invalid("Añade componentes y conéctalos para cerrar el circuito.");
 const unsupported=unsupportedReason(components,"ac");if(unsupported)return invalid(unsupported);
 const parent=new Map();
 const find=x=>{if(!parent.has(x))parent.set(x,x);const p=parent.get(x);if(p!==x){parent.set(x,find(p));}return parent.get(x);};
 const union=(a,b)=>{const x=find(a),y=find(b);if(x!==y)parent.set(x,y);};
 for(const w of wires){if(!w||typeof w.a!=="string"||typeof w.b!=="string")return invalid("Hay una conexión no válida.");union(w.a,w.b);}
 const p=find("SRC:0"),n=find("SRC:1");
 if(p===n)return invalid("La fuente está cortocircuitada.");
 const omega=2*Math.PI*frequency;
 const edges=[];
 for(const c of components){
  const value=Number(c.value);
  if(!Number.isFinite(value)||value<=0)return invalid("Todos los valores R, C y L deben ser positivos y finitos.");
  const a=find(c.id+":0"),b=find(c.id+":1");
  if(a===b)return invalid("Un componente está puenteado por un cable; revisa la topología.");
  let g;
  if(c.type==="resistor")g={re:1/value,im:0};
  else if(c.type==="inductor"){const x=omega*value/1000;g={re:0,im:-1/x};}
  else {const x=omega*value/1000000;g={re:0,im:x};}
  edges.push({id:c.id,type:c.type,a,b,value, y:g});
 }
 const adj=new Map();
 for(const e of edges){if(!adj.has(e.a))adj.set(e.a,[]);if(!adj.has(e.b))adj.set(e.b,[]);adj.get(e.a).push(e.b);adj.get(e.b).push(e.a);}
 const seen=new Set([p]),queue=[p];
 while(queue.length){const q=queue.shift();for(const t of adj.get(q)||[])if(!seen.has(t)){seen.add(t);queue.push(t);}}
 if(!seen.has(n))return invalid("Circuito abierto: no existe una ruta de componentes entre los bornes de la fuente.");
 if(edges.some(e=>!seen.has(e.a)||!seen.has(e.b)))return invalid("Hay componentes desconectados de la red alimentada; no se muestran lecturas parciales.");
 const nodes=[...new Set(edges.flatMap(e=>[e.a,e.b]))].filter(q=>q!==p&&q!==n);
 const ix=new Map(nodes.map((q,i)=>[q,i])),N=nodes.length;
 const zero=()=>({re:0,im:0}),add=(a,b)=>({re:a.re+b.re,im:a.im+b.im}),sub=(a,b)=>({re:a.re-b.re,im:a.im-b.im}),mul=(a,b)=>({re:a.re*b.re-a.im*b.im,im:a.re*b.im+a.im*b.re}),div=(a,b)=>{const d=b.re*b.re+b.im*b.im;return{re:(a.re*b.re+a.im*b.im)/d,im:(a.im*b.re-a.re*b.im)/d};};
 const A=Array.from({length:N},()=>Array.from({length:N+1},zero));
 for(const e of edges){
  const y=e.y;
  for(const [q,other] of [[e.a,e.b],[e.b,e.a]]){
   if(!ix.has(q))continue;
   const i=ix.get(q);A[i][i]=add(A[i][i],y);
   if(ix.has(other))A[i][ix.get(other)]=sub(A[i][ix.get(other)],y);
   else if(other===p)A[i][N]=add(A[i][N],mul(y,{re:sourceVoltage,im:0}));
  }
 }
 const scale=Math.max(...edges.map(e=>Math.hypot(e.y.re,e.y.im)));
 for(let col=0;col<N;col++){
  let pivot=col,best=0;
  for(let row=col;row<N;row++){const z=A[row][col],m=Math.hypot(z.re,z.im);if(m>best){best=m;pivot=row;}}
  // Todos los nodos tienen camino a la fuente: una matriz singular solo puede deberse a reactancias que se anulan.
  if(best<=1e-12*scale)return invalid("Resonancia sin resistencia: con L y C ideales la corriente o la tensión serían infinitas. Añade una resistencia o cambia la frecuencia.");
  [A[col],A[pivot]]=[A[pivot],A[col]];
  const d=A[col][col];for(let j=col;j<=N;j++)A[col][j]=div(A[col][j],d);
  for(let row=0;row<N;row++){if(row===col)continue;const f=A[row][col];for(let j=col;j<=N;j++)A[row][j]=sub(A[row][j],mul(f,A[col][j]));}
 }
 const V=q=>q===p?{re:sourceVoltage,im:0}:q===n?zero():A[ix.get(q)][N];
 const branches=edges.map(e=>{const voltage=sub(V(e.a),V(e.b)),current=mul(voltage,e.y);return{id:e.id,type:e.type,voltageRms:Math.hypot(voltage.re,voltage.im),voltagePhaseDeg:Math.atan2(voltage.im,voltage.re)*180/Math.PI,currentRms:Math.hypot(current.re,current.im),currentPhaseDeg:Math.atan2(current.im,current.re)*180/Math.PI,activePower:voltage.re*current.re+voltage.im*current.im,reactivePower:voltage.im*current.re-voltage.re*current.im};});
 let total=zero();
 for(const e of edges){if(e.a===p)total=add(total,mul(sub(V(e.a),V(e.b)),e.y));else if(e.b===p)total=add(total,mul(sub(V(e.b),V(e.a)),e.y));}
 const largest=Math.max(...branches.map(b=>b.currentRms));
 if(Math.hypot(total.re,total.im)<=1e-12*largest)
  // LC paralelo ideal en resonancia: circula corriente entre L y C, pero la fuente no entrega nada.
  return{valid:true,voltageRms:sourceVoltage,frequency,omega,impedance:{real:null,imaginary:null,magnitude:Infinity,phaseDeg:null},current:{real:0,imaginary:0,rms:0,phaseDeg:0},currentRms:0,power:{active:0,reactive:0,apparent:0,powerFactor:null},branches,reason:"Resonancia paralelo ideal: la corriente circula entre L y C, la fuente no entrega corriente y la impedancia es infinita."};
 const z=div({re:sourceVoltage,im:0},total),currentRms=Math.hypot(total.re,total.im),phase=Math.atan2(total.im,total.re)*180/Math.PI;
 const P=sourceVoltage*total.re,Q=-sourceVoltage*total.im,S=sourceVoltage*currentRms;
 return{valid:true,voltageRms:sourceVoltage,frequency,omega,impedance:{real:z.re,imaginary:z.im,magnitude:Math.hypot(z.re,z.im),phaseDeg:Math.atan2(z.im,z.re)*180/Math.PI},current:{real:total.re,imaginary:total.im,rms:currentRms,phaseDeg:phase},currentRms,power:{active:P,reactive:Q,apparent:S,powerFactor:S?P/S:0},branches,reason:"Red RLC ideal en régimen sinusoidal permanente, resuelta por análisis nodal complejo. Valores de fuente y ramas en RMS."};
}

const PRESETS=[
 {id:"tin1-ohm",subject:"TIN1",lab:"Corriente continua",label:"Ley de Ohm · 100 Ω",mode:"dc",frequency:50,sourceVoltage:6,parts:[["resistor","R1",100]],wires:[["SRC:0","R1:0"],["R1:1","SRC:1"]]},
 {id:"tin1-series",subject:"TIN1",lab:"Asociación de resistencias",label:"Resistencias en serie · 100 Ω + 220 Ω",mode:"dc",frequency:50,sourceVoltage:6,parts:[["resistor","R1",100],["resistor","R2",220]],wires:[["SRC:0","R1:0"],["R1:1","R2:0"],["R2:1","SRC:1"]]},
 {id:"tin1-parallel",subject:"TIN1",lab:"Asociación de resistencias",label:"Resistencias en paralelo · 100 Ω ∥ 220 Ω",mode:"dc",frequency:50,sourceVoltage:6,parts:[["resistor","R1",100],["resistor","R2",220]],wires:[["SRC:0","R1:0"],["SRC:0","R2:0"],["R1:1","SRC:1"],["R2:1","SRC:1"]]},
 {id:"tin1-mixed-a",subject:"TIN1",lab:"Asociación de resistencias",label:"Mixto · R1 + (R2 ∥ R3)",mode:"dc",frequency:50,sourceVoltage:6,parts:[["resistor","R1",100],["resistor","R2",220],["resistor","R3",330]],wires:[["SRC:0","R1:0"],["R1:1","R2:0"],["R1:1","R3:0"],["R2:1","SRC:1"],["R3:1","SRC:1"]]},
 {id:"tin1-mixed-b",subject:"TIN1",lab:"Asociación de resistencias",label:"Mixto · (R1 ∥ R2) + R3",mode:"dc",frequency:50,sourceVoltage:6,parts:[["resistor","R1",100],["resistor","R2",220],["resistor","R3",330]],wires:[["SRC:0","R1:0"],["SRC:0","R2:0"],["R1:1","R3:0"],["R2:1","R3:0"],["R3:1","SRC:1"]]},
 {id:"tin2-wave",subject:"TIN2",lab:"Señal alterna y osciloscopio",label:"Onda sinusoidal · carga resistiva",mode:"ac",frequency:50,sourceVoltage:6,parts:[["resistor","R1",100]],wires:[["SRC:0","R1:0"],["R1:1","SRC:1"]]},
 {id:"tin2-rlc-resonance",subject:"TIN2",lab:"Circuito RLC serie",label:"RLC serie · resonancia",mode:"ac",frequency:50.32921210448704,sourceVoltage:6,parts:[["resistor","R1",100],["inductor","L1",100],["capacitor","C1",100]],wires:[["SRC:0","R1:0"],["R1:1","L1:0"],["L1:1","C1:0"],["C1:1","SRC:1"]]},
 {id:"tin2-rlc-inductive",subject:"TIN2",lab:"Circuito RLC serie",label:"RLC serie · comportamiento inductivo",mode:"ac",frequency:100,sourceVoltage:6,parts:[["resistor","R1",100],["inductor","L1",100],["capacitor","C1",100]],wires:[["SRC:0","R1:0"],["R1:1","L1:0"],["L1:1","C1:0"],["C1:1","SRC:1"]]},
 {id:"tin2-rlc-capacitive",subject:"TIN2",lab:"Circuito RLC serie",label:"RLC serie · comportamiento capacitivo",mode:"ac",frequency:25,sourceVoltage:6,parts:[["resistor","R1",100],["inductor","L1",100],["capacitor","C1",100]],wires:[["SRC:0","R1:0"],["R1:1","L1:0"],["L1:1","C1:0"],["C1:1","SRC:1"]]},
 {id:"tin2-rlc-parallel",subject:"TIN2",lab:"Circuito RLC paralelo",label:"RLC paralelo · ramas R, L y C",mode:"ac",frequency:50.32921210448704,sourceVoltage:6,parts:[["resistor","R1",100],["inductor","L1",100],["capacitor","C1",100]],wires:[["SRC:0","R1:0"],["SRC:0","L1:0"],["SRC:0","C1:0"],["R1:1","SRC:1"],["L1:1","SRC:1"],["C1:1","SRC:1"]]}
];
function listPresets(){return PRESETS.map(({id,subject,lab,label,mode,frequency,sourceVoltage})=>({id,subject,lab,label,mode,frequency,sourceVoltage}));}
function buildPreset(id){
 const preset=PRESETS.find(item=>item.id===id);
 if(!preset)throw new RangeError("Montaje precargado desconocido: "+id);
 return{...listPresets().find(item=>item.id===id),components:preset.parts.map(([type,componentId,value])=>{const c=makeComponent(type,componentId);c.value=value;return c}),wires:preset.wires.map(([a,b])=>({a,b}))};
}

const api={TYPES,supportedModes,reference,componentReading,makeComponent,calculateCircuit,calculateACCircuit,PRESETS,listPresets,buildPreset};if(typeof module!=="undefined"&&module.exports)module.exports=api;root.ElectronicsModel=api;
})(typeof globalThis!=="undefined"?globalThis:this);