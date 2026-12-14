(function(root){"use strict";
const TYPES={resistor:{label:"Resistencia",terminals:["A","B"],value:100,unit:"Ω"},capacitor:{label:"Condensador",terminals:["+","−"],value:100,unit:"µF"},supply:{label:"Segunda fuente",terminals:["+","−"],value:3,unit:"V"},led:{label:"LED",terminals:["Ánodo","Cátodo"],value:2,unit:"V"},switch:{label:"Interruptor",terminals:["A","B"],value:1,unit:"estado"},inductor:{label:"Bobina",terminals:["A","B"],value:10,unit:"mH"}};
function makeComponent(type,id){if(!TYPES[type])throw new RangeError("Componente no admitido");return{id,type,label:TYPES[type].label,terminals:TYPES[type].terminals.map((name,index)=>({id:id+":"+index,name})),value:TYPES[type].value,enabled:true};}
function calculateCircuit(components,wires,sourceVoltage=6){
 const resistors=components.filter(c=>c.type==="resistor");
 if(components.some(c=>c.type!=="resistor"))return{valid:false,current:0,voltage:0,reason:"Este modelo admite por ahora resistencias e interruptores. Condensadores, LED, bobinas y fuentes adicionales requieren modelos específicos."};
 const parent=new Map(),find=x=>{if(!parent.has(x))parent.set(x,x);let p=parent.get(x);if(p!==x){p=find(p);parent.set(x,p)}return p},union=(a,b)=>{a=find(a);b=find(b);if(a!==b)parent.set(a,b)};
 wires.forEach(w=>union(w.a,w.b));
 const node=x=>find(x);
 const sourceP=node("SRC:0"),sourceN=node("SRC:1");
 if(sourceP===sourceN)return{valid:false,current:0,voltage:0,reason:"La fuente está cortocircuitada: revisa las conexiones."};
 const edges=resistors.map(c=>({id:c.id,a:node(c.id+":0"),b:node(c.id+":1"),r:Number(c.value)}));
 if(components.some(c=>c.type==="switch"&&!c.enabled))return{valid:false,current:0,voltage:0,reason:"El interruptor abierto interrumpe el circuito. Las medidas son cero si está en serie; la topología se validará en la siguiente iteración."};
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
 const branch=active.map(e=>({id:e.id,current:(V(e.a)-V(e.b))/e.r,voltage:V(e.a)-V(e.b)}));
 const totalCurrent=active.reduce((sum,e)=>sum+(e.a===sourceP?(V(e.a)-V(e.b))/e.r:e.b===sourceP?(V(e.b)-V(e.a))/e.r:0),0);
 const power=branch.reduce((s,x)=>s+x.voltage*x.current,0);
 return{valid:true,current:totalCurrent,voltage:sourceVoltage,power,branches:branch,nodeVoltages:Object.fromEntries([...new Set(active.flatMap(e=>[e.a,e.b]))].map(n=>[n,V(n)])),reason:"Red resistiva DC resuelta por análisis nodal. Lecturas calculadas a partir de las conexiones."};
}
const PRESETS={
 ohm:{label:"Ley de Ohm · 100 Ω",parts:[["R1",100]],wires:[["SRC:0","R1:0"],["R1:1","SRC:1"]]},
 series:{label:"Dos resistencias en serie",parts:[["R1",100],["R2",220]],wires:[["SRC:0","R1:0"],["R1:1","R2:0"],["R2:1","SRC:1"]]},
 parallel:{label:"Dos resistencias en paralelo",parts:[["R1",100],["R2",220]],wires:[["SRC:0","R1:0"],["SRC:0","R2:0"],["R1:1","SRC:1"],["R2:1","SRC:1"]]},
 mixed_a:{label:"Mixto · R1 + (R2 ∥ R3)",parts:[["R1",100],["R2",220],["R3",330]],wires:[["SRC:0","R1:0"],["R1:1","R2:0"],["R1:1","R3:0"],["R2:1","SRC:1"],["R3:1","SRC:1"]]},
 mixed_b:{label:"Mixto · (R1 ∥ R2) + R3",parts:[["R1",100],["R2",220],["R3",330]],wires:[["SRC:0","R1:0"],["SRC:0","R2:0"],["R1:1","R3:0"],["R2:1","R3:0"],["R3:1","SRC:1"]]}
};
function buildPreset(key){
 const preset=PRESETS[key];if(!preset)throw new RangeError("Montaje precargado no admitido");
 return{components:preset.parts.map(([id,value])=>{const c=makeComponent("resistor",id);c.value=value;return c}),wires:preset.wires.map(([a,b],i)=>({a,b,color:["red","black","blue","green"][i%4]})),sourceVoltage:6,label:preset.label};
}
const api={TYPES,PRESETS,makeComponent,calculateCircuit,buildPreset};if(typeof module!=="undefined"&&module.exports)module.exports=api;root.ElectronicsModel=api;
})(typeof globalThis!=="undefined"?globalThis:this);