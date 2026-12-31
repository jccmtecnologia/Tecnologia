"use strict";
/* Cálculo del motor E1 y adaptador del banco. El cálculo se contrasta con otro método (análisis nodal modificado, con la
   corriente de la fuente como incógnita y eliminación distinta) en miles de redes al azar, y con valores hechos a mano. */
const assert=require("node:assert/strict");
const M=require("../electronics-model.js"),contract=require("../motor/e1/circuito.js"),solver=require("../motor/e1/calculo.js");
const close=(a,b,tol=1e-9,msg)=>assert.ok(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),(msg||"")+" "+a+" ≠ "+b);
const w=(a,b)=>({a,b});
const part=(type,id,value,enabled=true)=>{const c=M.makeComponent(type,id);if(value!==undefined)c.value=value;c.enabled=enabled;return c;};
const r=(id,v)=>part("resistor",id,v),series=(...ids)=>[w("SRC:0",ids[0]+":0"),...ids.slice(1).map((id,i)=>w(ids[i]+":1",id+":0")),w(ids.at(-1)+":1","SRC:1")];
const parallel=(...ids)=>ids.flatMap(id=>[w("SRC:0",id+":0"),w(id+":1","SRC:1")]);
const run=(components,wires,extra={})=>M.solve({components,wires,mode:"dc",sourceVoltage:6,frequency:50,...extra});
const I=x=>x.source.current.value,code=x=>x.diagnostics[0]?.code;

// --- Continua, a mano
let x=run([r("R1",100)],series("R1"));
assert.equal(x.ok,true);assert.equal(x.status,"solved");close(I(x),.06);close(x.source.power.active,.36);close(x.source.impedance.magnitude,100);assert.equal(x.source.power.factor,null);
x=run([r("R1",100)],series("R1"),{sourceVoltage:12});close(I(x),.12);close(x.source.power.active,1.44);
x=run([r("R1",100),r("R2",200)],series("R1","R2"));close(I(x),.02);close(x.components.R2.voltage.value,4);
x=run([r("R1",100),r("R2",200)],parallel("R1","R2"));close(I(x),.09);close(x.components.R2.current.value,.03);
x=run([r("R1",100)],[w("SRC:0","R1:1"),w("R1:0","SRC:1")]);close(x.components.R1.current.value,-.06,1e-9,"el signo va del primer terminal al segundo");close(I(x),.06);
// Puente de Wheatstone equilibrado y desequilibrado
const bridge=[w("SRC:0","A:0"),w("SRC:0","B:0"),w("A:1","C:0"),w("B:1","D:0"),w("C:1","SRC:1"),w("D:1","SRC:1"),w("A:1","G:0"),w("B:1","G:1")];
x=run(["A","B","C","D","G"].map(id=>r(id,100)),bridge);close(x.components.G.current.value,0);close(I(x),.06);

// --- Estados sin lecturas: siempre con código y sin números
const noReading=(y,status,c)=>{assert.equal(y.ok,false);assert.equal(y.status,status);assert.equal(code(y),c);assert.equal(y.source,null);assert.equal(y.components,null);assert.ok(y.diagnostics[0].message.length>10);};
noReading(run([],[]),"empty","NOT_CONNECTED");
// Abierto: hay tensiones, pero no corriente
x=run([r("R1",100)],[w("SRC:0","R1:0")]);assert.equal(x.ok,true);assert.equal(x.status,"open");assert.equal(code(x),"OPEN_CIRCUIT");assert.equal(I(x),0);assert.equal(x.source.impedance.magnitude,Infinity);assert.equal(x.components.R1.voltage.value,0);
noReading(run([r("R1",100)],[w("SRC:0","SRC:1")]),"short","SOURCE_SHORTED");
noReading(run([part("switch","S1"),r("R1",100)],[...parallel("R1"),...parallel("S1")]),"short","SOURCE_SHORTED");
noReading(run([r("R1",100)],series("R1"),{sourceVoltage:0}),"invalid","INVALID_PROPERTY_VALUE");
assert.match(run([r("R1",100)],series("R1"),{sourceVoltage:0}).diagnostics[0].message,/Fuente: la tensión debe ser mayor que 0/);
noReading(run([r("R1",100)],series("R1"),{mode:"ac",frequency:0}),"invalid","INVALID_PROPERTY_VALUE");
assert.equal(run([r("R1",100)],series("R1"),{frequency:0}).ok,true,"en continua la frecuencia no interviene");
noReading(run([r("R1",-5)],series("R1")),"invalid","INVALID_PROPERTY_VALUE");
noReading(run([r("R1",100),r("R1",100)],series("R1")),"invalid","DUPLICATE_COMPONENT_ID");
noReading(run([r("R1",100)],[null]),"invalid","UNKNOWN_TERMINAL");
noReading(run([r("R1",100)],[...series("R1"),w("FANTASMA:0","SRC:0")]),"invalid","UNKNOWN_TERMINAL");
assert.equal(solver.solve(null).status,"invalid");
assert.equal(code(solver.solve(contract.createCircuit({}).circuit)),"NO_SOURCE");

// --- Interruptor: igual en continua y en alterna
for(const mode of ["dc","ac"]){
 x=run([part("switch","S1"),r("R1",100)],series("S1","R1"),{mode});assert.equal(x.status,"solved",mode);close(I(x),.06);close(x.components.S1.current.value,.06);assert.equal(x.components.S1.voltage.value,0);
 x=run([part("switch","S1",1,false),r("R1",100)],series("S1","R1"),{mode});assert.equal(x.status,"open");close(x.components.S1.voltage.value,6,1e-9,"toda la tensión queda en el contacto abierto");
 x=run([part("switch","S1",1,false),r("R1",100),r("R2",200)],[...parallel("R1"),w("SRC:0","S1:0"),w("S1:1","R2:0"),w("R2:1","SRC:1")],{mode});
 close(I(x),.06,1e-9,"rama abierta");assert.equal(x.components.R2.current.value,0);
}

// --- Piezas sin modelo, sueltas o aisladas: mismo criterio en los dos modos
for(const [type,mode] of [["motor","ac"],["transistor","ac"],["capacitor","dc"],["inductor","dc"],["led","ac"],["diode","ac"],["supply","ac"]]){
 const z=part(type,"Z1");
 close(I(run([r("R1",100),z],series("R1"),{mode})),.06,1e-9,type+" suelto no bloquea");
 const y=run([r("R1",100),z],series("R1","Z1"),{mode});noReading(y,"unsupported","NO_MODEL");assert.deepEqual(y.diagnostics[0].componentIds,["Z1"]);assert.match(y.diagnostics[0].message,/Z1/);
}
for(const mode of ["dc","ac"]){
 x=run([r("R1",100),r("R2",100),r("R3",100)],[...series("R1"),w("R2:0","R3:0")],{mode});
 assert.equal(x.ok,true,"una isla sin fuente no bloquea");close(I(x),.06);assert.equal(code(x),"ISOLATED_COMPONENTS");assert.deepEqual(x.diagnostics[0].componentIds,["R2","R3"]);assert.equal(x.components.R3.voltage.value,0);
}
assert.deepEqual(["resistor","capacitor","switch","led","supply","voltmeter"].map(M.supportedModes),[["dc","ac"],["ac"],["dc","ac"],["dc"],["dc"],["dc","ac"]]);

// --- Alterna, a mano
const R=r("R",100),L=part("inductor","L",100),C=part("capacitor","C",100),f0=1/(2*Math.PI*Math.sqrt(.1*100e-6)),acRun=(p,q,f)=>run(p,q,{mode:"ac",frequency:f});
x=acRun([R,L,C],series("R","L","C"),f0);close(I(x),.06,1e-8);close(x.source.impedance.magnitude,100,1e-8);close(x.source.impedance.phaseDeg,0,1e-6);close(x.source.power.factor,1);
x=acRun([R,C],parallel("R","C"),50);close(I(x),Math.hypot(.06,6*2*Math.PI*50*100e-6));assert.ok(x.source.current.phaseDeg>0,"capacitivo: la corriente adelanta");assert.ok(x.source.power.reactive<0);
x=acRun([R,L],series("R","L"),50);close(x.source.impedance.imaginary,2*Math.PI*50*.1);assert.ok(x.source.power.reactive>0);close(x.components.L.voltage.phaseDeg-x.components.L.current.phaseDeg,90);
for(const f of [f0,f0*(1+1e-15),f0*(1-1e-15)]){
 x=acRun([L,C],parallel("L","C"),f);assert.equal(x.ok,true);assert.equal(I(x),0);assert.equal(x.source.impedance.magnitude,Infinity);assert.equal(code(x),"PARALLEL_RESONANCE");assert.ok(x.components.L.current.value>.1);
 assert.ok(!/NaN/.test(JSON.stringify(x,(k,v)=>Number.isNaN(v)?"NaN":v)));
 noReading(acRun([L,C],series("L","C"),f),"resonance","UNDAMPED_RESONANCE");
}

// --- Contraste con otro método en redes al azar
const c=(re,im=0)=>({re,im}),add=(a,b)=>c(a.re+b.re,a.im+b.im),sub=(a,b)=>c(a.re-b.re,a.im-b.im),mul=(a,b)=>c(a.re*b.re-a.im*b.im,a.re*b.im+a.im*b.re),div=(a,b)=>{const d=b.re*b.re+b.im*b.im;return c((a.re*b.re+a.im*b.im)/d,(a.im*b.re-a.re*b.im)/d)},mag=a=>Math.hypot(a.re,a.im);
function oracle(n,elements,E,f){ // nodo 0 = negativo, 1 = positivo; incógnitas: v1…, iE
 const A=Array.from({length:n},()=>Array.from({length:n+1},()=>c(0))),o=2*Math.PI*f;
 for(const e of elements){const y=e.t==="resistor"?c(1/e.v):e.t==="inductor"?c(0,-1/(o*e.v/1e3)):c(0,o*e.v/1e6),i=e.a-1,j=e.b-1;
  if(i>=0)A[i][i]=add(A[i][i],y);if(j>=0)A[j][j]=add(A[j][j],y);if(i>=0&&j>=0){A[i][j]=sub(A[i][j],y);A[j][i]=sub(A[j][i],y);}}
 A[0][n-1]=add(A[0][n-1],c(1));A[n-1][0]=c(1);A[n-1][n]=c(E);
 for(let k=0;k<n;k++){let p=k;for(let q=k;q<n;q++)if(mag(A[q][k])>mag(A[p][k]))p=q;[A[k],A[p]]=[A[p],A[k]];for(let q=k+1;q<n;q++){const m=div(A[q][k],A[k][k]);for(let j=k;j<=n;j++)A[q][j]=sub(A[q][j],mul(m,A[k][j]));}}
 const v=Array(n);for(let i=n-1;i>=0;i--){let s=A[i][n];for(let j=i+1;j<n;j++)s=sub(s,mul(A[i][j],v[j]));v[i]=div(s,A[i][i]);}
 return{i:c(-v[n-1].re,-v[n-1].im),v:[c(0),...v.slice(0,n-1)]};
}
let seed=7;const rnd=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648,int=k=>Math.floor(rnd()*k);
const N=2500;
for(const mode of ["dc","ac"])for(let k=0;k<N;k++){
 const n=2+int(6),pairs=Array.from({length:n-1},(_,i)=>[i,i+1]);for(let i=int(6);i>0;i--){const a=int(n),b=int(n);if(a!==b)pairs.push([a,b]);}
 const map=i=>i===0?0:i===n-1?1:i+1,E=1+rnd()*23,f=10+rnd()*500;
 const el=pairs.map(([a,b])=>({a:map(a),b:map(b),t:mode==="dc"?"resistor":["resistor","inductor","capacitor"][int(3)],v:Math.round(10+rnd()*990)}));
 const first={0:"SRC:1",1:"SRC:0"},wires=[];el.forEach((e,i)=>[[e.a,0],[e.b,1]].forEach(([q,t])=>{const id="X"+i+":"+t;if(first[q]===undefined)first[q]=id;else wires.push(w(first[q],id));}));
 const y=run(el.map((e,i)=>part(e.t,"X"+i,e.v)),wires,{mode,sourceVoltage:E,frequency:f});
 assert.equal(y.ok,true,mode+" "+k);
 const o=oracle(n,el,E,f),cur=y.source.current,got=c(cur.value*Math.cos(cur.phaseDeg*Math.PI/180),cur.value*Math.sin(cur.phaseDeg*Math.PI/180));
 const top=Math.max(...Object.values(y.components).map(q=>Math.abs(q.current.value)));
 assert.ok(mag(sub(got,o.i))<=1e-8*Math.max(top,mag(o.i)),mode+" "+k+": corriente de la fuente");
 el.forEach((e,i)=>close(Math.abs(y.components["X"+i].voltage.value),mag(sub(o.v[e.a],o.v[e.b])),1e-7*Math.max(1,E),mode+" "+k+" X"+i));
 // Conservación de la potencia (Tellegen)
 const sum=Object.values(y.components).reduce((s,q)=>[s[0]+q.power.active,s[1]+q.power.reactive],[0,0]),scale=Object.values(y.components).reduce((s,q)=>s+q.power.apparent,0);
 assert.ok(Math.abs(sum[0]-y.source.power.active)<=1e-8*scale&&Math.abs(sum[1]-y.source.power.reactive)<=1e-8*scale,mode+" "+k+": balance de potencias");
}
console.log("PASS: cálculo E1 en continua y alterna, diagnósticos y "+2*N+" redes contrastadas con otro método.");

// --- Montajes: valores de antes de separar el motor (MOT-2). Los nombres son públicos (?montaje=…)
const expected={"tin1-ohm":0.06,"tin1-series":0.01875,"tin1-parallel":0.08727272727272727,"tin1-mixed-a":0.02586206896551724,"tin1-mixed-b":0.015047021943573664,"tin2-wave":0.06,"tin2-rlc-resonance":0.06,"tin2-rlc-inductive":0.05431889932850168,"tin2-rlc-capacitive":0.05410108536786789,"tin2-rlc-parallel":0.06};
assert.deepEqual(M.listPresets().map(p=>p.id).slice(0,19),[...Object.keys(expected),"pror-led","pror-led-inverso","pror-led-paralelo","pror-pulsador","pror-ldr","pror-ntc","pror-potenciometro","pror-transistor","pror-sin-masa"]);
assert.deepEqual(M.listPresets().map(p=>p.id).slice(19,29),["arduino-parpadeo","arduino-semaforo","arduino-pulsador","arduino-potenciometro","arduino-millis","arduino-ordenes","arduino-luz-nocturna","arduino-servo","prog-semaforo","prog-termostato"]);
assert.deepEqual(M.listPresets().map(p=>p.id).slice(29),["pico-led","pico-semaforo","pico-pulsador","pico-termostato","pico-brillo","pico-servo","pico-5v","pico-divisor"]);
const perfil=s=>require("../motor/a1/placas.js").getBoardProfile(M.boardOf(s.components).profile).profile;
const solveBench=s=>!M.boardOf(s.components)?M.solve(s):M.link(s,perfil(s)).solve(M.boardOf(s.components).id==="pico"?M.handStates(s.components):null).result; // con Arduino, la placa está parada; en la Pico, lo elegido a mano
for(const p of M.listPresets()){
 const state=M.buildPreset(p.id),y=solveBench(state);assert.equal(y.ok,true,p.id);assert.deepEqual(y.diagnostics.map(d=>d.code),{"pror-led-inverso":["DIODE_REVERSED"],"pror-pulsador":["OPEN_CIRCUIT"],"pror-sin-masa":["OPEN_CIRCUIT","NO_COMMON_GROUND"],"pico-5v":["PIN_OVERVOLTAGE"]}[p.id]||[],p.id);
 if(expected[p.id])close(I(y),expected[p.id],1e-9,p.id);
 // Guardar y abrir: mismo montaje y mismos resultados
 const saved=M.save({...state,name:p.label});assert.equal(saved.ok,true);const back=M.open(saved.text);assert.equal(back.ok,true,back.message);
 assert.deepEqual(back.state.components,state.components);assert.deepEqual(back.state.wires,state.wires);assert.equal(back.state.name,p.label);
 assert.deepEqual([back.state.mode,back.state.frequency,back.state.sourceVoltage],[state.mode,state.frequency,state.sourceVoltage]);
 assert.deepEqual(solveBench({...back.state,name:"Montaje"}),y,p.id+": mismos resultados tras guardar y abrir");
}
assert.throws(()=>M.buildPreset("not-a-preset"),RangeError);assert.throws(()=>M.makeComponent("constructor","X"),RangeError);
for(let v=1;v<=1000;v++)for(const t of ["capacitor","inductor","resistor"]){const s=M.save({components:[part(t,"1",v)],wires:[],name:"v"});assert.equal(M.open(s.text).state.components[0].value,v);}

// Placas: una sola en el banco, cada una con su tensión y sus pines
{
 const uno=M.makeComponent("pin","PIN13"),gp=M.makeComponent("pin","PINGP13"),R=part("resistor","1",220),cab=[w("PINGP13:0","1:0"),w("1:1","SRC:1")];
 assert.equal(M.boardOf([]),null);assert.equal(M.boardOf([uno]).volts,"5 V");assert.equal(M.boardOf([R,gp]).voltage,3.3);assert.equal("state" in uno,false);assert.equal(gp.state,"input");
 assert.equal(M.toCircuit({components:[gp],wires:[],sourceVoltage:9}).components[0].properties.voltage,3.3);
 for(const s of Object.keys(M.PIN_STATES)){gp.state=s;const f=M.open(M.save({components:[gp,R],wires:cab,name:"p"}).text);assert.equal(f.state.components[0].state,s);assert.equal(f.state.sourceVoltage,3.3);}
 gp.state="low";assert.deepEqual(M.handStates([gp,R]).map(p=>[p.name,p.mode,p.level]),[["GP13","OUTPUT",0]]);
 for(const mal of [[gp,uno],[uno,gp],[M.makeComponent("pin","PINGP23")],[M.makeComponent("pin","PINGP29")],[uno,M.makeComponent("pin","PINVBUS")]])assert.match(M.open(M.save({components:mal,wires:[],name:"p"}).text).message,/pin que esta placa no tiene/);
}

// LED: el color se guarda; si el archivo trae otra tensión, queda «a medida»
{
 const led=M.setColor(M.makeComponent("led","1"),"verde"),text=M.save({components:[led],wires:[],name:"c"}).text;
 assert.deepEqual([M.open(text).state.components[0].color,M.open(text).state.components[0].value],["verde",2.1]);
 for(const f of [d=>{d.components[1].properties.forwardVoltage=2.5},d=>{d.components[1].metadata={}},d=>{d.components[1].metadata.color="constructor"}]){const d=JSON.parse(text);f(d);assert.equal(M.open(JSON.stringify(d)).state.components[0].color,null);}
}
for(const [t,ok,bad] of [["resistor",47.5,-1],["ntc",-10,200],["ldr",1,0],["diode",.7,9]]){const c=M.makeComponent(t,"1");assert.equal(M.valueError(c,ok),null);assert.ok(M.valueError(c,bad).length>10);assert.ok(M.valueError(c,NaN));}

// --- Abrir archivos que no encajan: mensaje claro, nunca una excepción
const good=JSON.parse(M.save(M.buildPreset("tin1-ohm")).text),tweak=f=>{const q=JSON.parse(JSON.stringify(good));f(q);return M.open(JSON.stringify(q));};
for(const [text,pattern] of [["hola",/no es un montaje/],["[]",/no es un montaje/],["{}",/no es un montaje/],["null",/no es un montaje/],['{"a":1}',/no es un montaje/],["x".repeat(M.LIMITS.bytes+1),/demasiado grande/],[undefined,/demasiado grande/]]){const q=M.open(text);assert.equal(q.ok,false);assert.equal(q.state,null);assert.match(q.message,pattern);}
for(const [f,pattern] of [
 [q=>{q.schemaVersion="9.0.0"},/versión/],[q=>{q.components[1].properties.resistance=-5},/R1: la resistencia debe ser mayor que 0/],[q=>{q.components[1].type="bomba"},/desconocido/],
 [q=>{q.components.shift();q.wires=[]},/una sola fuente/],[q=>{q.wires[0].to="NADA:1"},/terminal que no existe/],
 [q=>{const p=q.components[1],id='"><img src=x>';p.id=id;p.terminals.forEach((t,i)=>{t.componentId=id;});},/identificador de pieza/],
 [q=>{for(let i=0;i<70;i++){const p=JSON.parse(JSON.stringify(good.components[1]));p.id="Z"+i;p.reference="Z"+i;p.terminals.forEach((t,k)=>{t.id="Z"+i+":"+k;t.componentId="Z"+i;});q.components.push(p);}},/demasiado grande para el banco/]
]){const q=tweak(f);assert.equal(q.ok,false);assert.match(q.message,pattern);}
assert.equal(tweak(q=>{q.components[0].id="F";q.components[0].terminals.forEach((t,i)=>{t.id="F"+i;t.componentId="F"});q.wires[0].from="F0";q.wires[1].to="F1"}).ok,true,"la fuente puede llamarse de otra forma");

// --- Lectura por pieza
{
 const read=(p,y,id)=>M.componentReading(y,p.components.find(q=>q.id===id),p.wires);
 let p=M.buildPreset("tin1-mixed-a"),y=M.solve(p);const [a,b,d]=["R1","R2","R3"].map(id=>read(p,y,id));
 close(a.voltage+b.voltage,6);close(b.voltage,d.voltage);close(b.current+d.current,a.current);close(a.power+b.power+d.power,y.source.power.active);
 p=M.buildPreset("tin2-rlc-inductive");y=M.solve(p);const [q,l,k]=["R1","L1","C1"].map(id=>read(p,y,id));
 close(Math.hypot(q.voltage,l.voltage-k.voltage),6,1e-9,"V² = VR² + (VL − VC)²");assert.equal(l.power,0);assert.equal(k.power,0);
 const loose=r("Z",100);assert.equal(M.componentReading(y,loose,p.wires),null);assert.equal(M.componentReading({ok:false},loose,[w("Z:0","SRC:0")]),null);
}
// Código de colores: se lee como lo haría una persona y se compara con el valor
{
 const M=require("../electronics-model.js"),names=["negro","marrón","rojo","naranja","amarillo","verde","azul","violeta","gris","blanco"];
 const decode=b=>{const n=b.map(x=>x.name),tol=n.pop(),times=n.pop(),power=times==="dorado"?-1:times==="plateado"?-2:names.indexOf(times);assert.ok(power>=-2&&n.every(x=>names.includes(x)));assert.equal(tol,n.length===2?"dorado":"marrón");return Number(n.map(x=>names.indexOf(x)).join("")+"e"+power);};
 for(const v of M.BENCH.resistor.scale){const c=M.resistorBands(v);assert.equal(c.bands.length,4,v+" Ω es de la serie E12: cuatro bandas");assert.equal(decode(c.bands),v);assert.equal(c.ohms,v);}
 let x=7;const rnd=()=>(x=(x*16807)%2147483647)/2147483647;
 for(let k=0;k<5000;k++){const v=10**(-1+8*rnd()),c=M.resistorBands(v),r=decode(c.bands);assert.ok(Math.abs(r-c.ohms)<=1e-9*r&&Math.abs(r-v)<=(v<1?.051*v:.00501*v),v+" → "+r);}
 assert.deepEqual([.1,.47,1,9.95,99.96,1e7].map(v=>decode(M.resistorBands(v).bands)),[.1,.47,1,9.95,100,1e7]);
 assert.deepEqual([0,-5,.01,NaN,Infinity].map(M.resistorBands),[null,null,null,null,null]);
}
console.log("PASS: adaptador del banco, montajes, guardar y abrir, archivos no válidos y lecturas por pieza.");
