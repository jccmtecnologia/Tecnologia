"use strict";const assert=require("node:assert/strict");const M=require("../electronics-model.js");
const r=(id,value)=>{const c=M.makeComponent("resistor",id);c.value=value;return c};
const w=(a,b)=>({a,b});
let x=M.calculateCircuit([r("R1",100)],[w("SRC:0","R1:0"),w("R1:1","SRC:1")],6);
assert.equal(x.valid,true);assert.ok(Math.abs(x.current-.06)<1e-10);assert.ok(Math.abs(x.power-.36)<1e-10);
const scaled=M.calculateCircuit([r("R12",100)],[w("SRC:0","R12:0"),w("R12:1","SRC:1")],12);
assert.equal(scaled.valid,true);assert.ok(Math.abs(scaled.current-.12)<1e-10,"12 V en 100 Ω debe producir 120 mA");assert.ok(Math.abs(scaled.power-1.44)<1e-10,"la potencia debe escalar con V²");
const a=r("R1",100),b=r("R2",200);
x=M.calculateCircuit([a,b],[w("SRC:0","R1:0"),w("R1:1","R2:0"),w("R2:1","SRC:1")],6);
assert.ok(Math.abs(x.current-.02)<1e-10);assert.ok(Math.abs(x.branches[0].current-.02)<1e-10);
x=M.calculateCircuit([a,b],[w("SRC:0","R1:0"),w("R1:1","SRC:1"),w("SRC:0","R2:0"),w("R2:1","SRC:1")],6);
assert.ok(Math.abs(x.current-.09)<1e-10);assert.ok(Math.abs(x.branches[0].current-.06)<1e-10);assert.ok(Math.abs(x.branches[1].current-.03)<1e-10);
x=M.calculateCircuit([a],[],6);assert.equal(x.valid,false);assert.match(x.reason,/abierto/);
x=M.calculateCircuit([a],[w("SRC:0","SRC:1"),w("R1:0","R1:1")],6);assert.equal(x.valid,false);assert.match(x.reason,/cortocircuitada/);
x=M.calculateCircuit([M.makeComponent("capacitor","C1")],[],6);assert.equal(x.valid,false);
assert.throws(()=>M.makeComponent("unknown","X"),RangeError);

const sw=(id,closed)=>{const c=M.makeComponent("switch",id);c.enabled=closed;return c};
const closedSwitch=sw("S1",true),switchLoad=r("RS",100);
x=M.calculateCircuit([closedSwitch,switchLoad],[w("SRC:0","S1:0"),w("S1:1","RS:0"),w("RS:1","SRC:1")],6);
assert.equal(x.valid,true,"interruptor cerrado debe conducir");
assert.ok(Math.abs(x.current-.06)<1e-10,"interruptor cerrado en serie: 60 mA");
const openSwitch=sw("S2",false),openLoad=r("RO",100);
x=M.calculateCircuit([openSwitch,openLoad],[w("SRC:0","S2:0"),w("S2:1","RO:0"),w("RO:1","SRC:1")],6);
assert.equal(x.valid,false,"interruptor abierto en serie debe dejar el circuito abierto");
assert.match(x.reason,/abierto/);
const branchSwitch=sw("S3",false),mainLoad=r("RM",100),branchLoad=r("RB",200);
x=M.calculateCircuit([branchSwitch,mainLoad,branchLoad],[w("SRC:0","RM:0"),w("RM:1","SRC:1"),w("SRC:0","S3:0"),w("S3:1","RB:0"),w("RB:1","SRC:1")],6);
assert.equal(x.valid,true,"una rama abierta no debe invalidar la rama paralela operativa");
assert.ok(Math.abs(x.current-.06)<1e-10,"con la rama paralela abierta debe quedar 60 mA");
assert.equal(x.branches.length,1,"no debe informar corriente de la rama aislada");
console.log("PASS: fuente, circuito abierto, resistencia, serie, paralelo, interruptores y validaciones");

const ac=(type,id,value)=>{const c=M.makeComponent(type,id);c.value=value;return c};
const freq=1/(2*Math.PI*Math.sqrt(.1*100e-6));
const R=ac("resistor","R",100),L=ac("inductor","L",100),C=ac("capacitor","C",100);
let acx=M.calculateACCircuit([R,L,C],[w("SRC:0","R:0"),w("R:1","L:0"),w("L:1","C:0"),w("C:1","SRC:1")],6,freq);
assert.equal(acx.valid,true);
assert.ok(Math.abs(acx.currentRms-.06)<1e-8);
assert.ok(Math.abs(acx.impedance.magnitude-100)<1e-6);
assert.ok(Math.abs(acx.impedance.phaseDeg)<1e-6);
assert.ok(Math.abs(acx.power.active-.36)<1e-8);
assert.ok(Math.abs(acx.power.reactive)<1e-7);
acx=M.calculateACCircuit([R,C],[w("SRC:0","R:0"),w("R:1","SRC:1"),w("SRC:0","C:0"),w("C:1","SRC:1")],6,50);
assert.equal(acx.valid,true);
assert.ok(acx.current.imaginary>0);
assert.ok(acx.power.reactive<0);
assert.equal(M.calculateACCircuit([R],[],6,50).valid,false);
assert.equal(M.calculateACCircuit([ac("led","D",2)],[w("SRC:0","D:0"),w("D:1","SRC:1")],6,50).valid,false);
assert.equal(M.calculateACCircuit([R],[w("SRC:0","R:0"),w("R:1","SRC:1")],6,0).valid,false);
console.log("PASS: análisis CA RLC serie resonante, paralelo RC, circuito abierto y validaciones");


// Catálogo de montajes precargados TIN1/TIN2: topología, modo y cálculo.
const presets=M.listPresets();
assert.equal(presets.length,10,"el catálogo debe contener diez montajes");
assert.equal(presets.filter(p=>p.subject==="TIN1").length,5);
assert.equal(presets.filter(p=>p.subject==="TIN2").length,5);
for(const descriptor of presets){
  const preset=M.buildPreset(descriptor.id);
  assert.equal(preset.mode,descriptor.mode);
  assert.equal(preset.components.length>0,true,descriptor.id+" debe incluir componentes");
  assert.equal(preset.wires.length>0,true,descriptor.id+" debe incluir conexiones");
  const result=preset.mode==="dc"
    ? M.calculateCircuit(preset.components,preset.wires,preset.sourceVoltage)
    : M.calculateACCircuit(preset.components,preset.wires,preset.sourceVoltage,preset.frequency);
  assert.equal(result.valid,true,descriptor.id+" debe producir una solución válida: "+result.reason);
  assert.ok(preset.frequency>0,descriptor.id+" debe tener frecuencia documentada");
}
const presetResults=Object.fromEntries(presets.map(p=>{
  const circuit=M.buildPreset(p.id);
  const result=p.mode==="dc"
    ? M.calculateCircuit(circuit.components,circuit.wires,circuit.sourceVoltage)
    : M.calculateACCircuit(circuit.components,circuit.wires,circuit.sourceVoltage,circuit.frequency);
  return[p.id,result];
}));
assert.ok(Math.abs(presetResults["tin1-ohm"].current-.06)<1e-10);
assert.ok(Math.abs(presetResults["tin1-series"].current-6/320)<1e-10);
assert.ok(Math.abs(presetResults["tin1-parallel"].current-(6/100+6/220))<1e-10);
assert.ok(Math.abs(presetResults["tin2-rlc-resonance"].impedance.phaseDeg)<1e-6);
assert.ok(presetResults["tin2-rlc-inductive"].impedance.imaginary>0);
assert.ok(presetResults["tin2-rlc-capacitive"].impedance.imaginary<0);
assert.throws(()=>M.buildPreset("not-a-preset"),RangeError);
console.log("PASS: catálogo TIN1/TIN2, 10 montajes, topologías DC/AC y respuestas RLC.");

// Piezas sueltas y no admitidas
for(const type of ["led","supply","capacitor","inductor"]){
  const loose=M.makeComponent(type,"Z1");
  x=M.calculateCircuit([r("R1",100),loose],[w("SRC:0","R1:0"),w("R1:1","SRC:1")],6);
  assert.equal(x.valid,true,type+" suelto no debe bloquear la lectura");assert.ok(Math.abs(x.current-.06)<1e-10);
  x=M.calculateCircuit([r("R1",100),loose],[w("SRC:0","R1:0"),w("R1:1","Z1:0"),w("Z1:1","SRC:1")],6);
  assert.equal(x.valid,false,type+" conectado no tiene modelo en CC");assert.match(x.reason,/Z1/,"el aviso nombra la pieza");
}
x=M.calculateACCircuit([R,M.makeComponent("switch","Z1")],[w("SRC:0","R:0"),w("R:1","SRC:1")],6,50);assert.equal(x.valid,true);
x=M.calculateACCircuit([R,M.makeComponent("switch","Z1")],[w("SRC:0","R:0"),w("R:1","Z1:0"),w("Z1:1","SRC:1")],6,50);
assert.equal(x.valid,false);assert.match(x.reason,/interruptor.*Z1/);
assert.deepEqual(M.supportedModes("resistor"),["dc","ac"]);assert.deepEqual(M.supportedModes("capacitor"),["ac"]);
assert.deepEqual(M.supportedModes("switch"),["dc"]);assert.deepEqual(M.supportedModes("led"),[]);

// Resonancias ideales: nunca un resultado «válido» con NaN
const finiteOrNull=v=>v===null||v===Infinity||Number.isFinite(v);
for(const f of [freq,freq*(1+1e-15),freq*(1-1e-15)]){
  x=M.calculateACCircuit([L,C],[w("SRC:0","L:0"),w("SRC:0","C:0"),w("L:1","SRC:1"),w("C:1","SRC:1")],6,f);
  assert.equal(x.valid,true);assert.equal(x.currentRms,0);assert.equal(x.impedance.magnitude,Infinity);assert.equal(x.power.powerFactor,null);
  assert.ok(Object.values(x.impedance).every(finiteOrNull));assert.ok(x.branches.every(q=>q.currentRms>0.1),"L y C sí conducen");
  x=M.calculateACCircuit([L,C],[w("SRC:0","L:0"),w("L:1","C:0"),w("C:1","SRC:1")],6,f);
  assert.equal(x.valid,false);assert.match(x.reason,/Resonancia sin resistencia/);
}
x=M.calculateACCircuit([L,C],[w("SRC:0","L:0"),w("L:1","C:0"),w("C:1","SRC:1")],6,50);assert.equal(x.valid,true,"fuera de resonancia sí hay solución");
console.log("PASS: piezas sueltas, avisos de modelo y resonancias ideales sin NaN.");

// Lectura por componente: en serie suman las tensiones y en paralelo las corrientes
{
  const read=(p,res,id)=>M.componentReading(res,p.components.find(q=>q.id===id),p.wires);
  let p=M.buildPreset("tin1-mixed-a"),res=M.calculateCircuit(p.components,p.wires,6);
  const [r1,r2,r3]=["R1","R2","R3"].map(id=>read(p,res,id));
  assert.ok(Math.abs(r1.voltage+r2.voltage-6)<1e-9);assert.ok(Math.abs(r2.voltage-r3.voltage)<1e-12);
  assert.ok(Math.abs(r2.current+r3.current-r1.current)<1e-12);assert.ok(Math.abs(r1.power+r2.power+r3.power-res.power)<1e-12);
  p=M.buildPreset("tin2-rlc-inductive");res=M.calculateACCircuit(p.components,p.wires,6,100);
  const [a,l,c]=["R1","L1","C1"].map(id=>read(p,res,id));
  assert.ok(Math.abs(Math.hypot(a.voltage,l.voltage-c.voltage)-6)<1e-9,"V² = VR² + (VL − VC)²");
  assert.equal(l.power,0);assert.equal(c.power,0);assert.ok(Math.abs(a.power-res.power.active)<1e-12);
  const loose=M.makeComponent("resistor","Z");assert.equal(M.componentReading(res,loose,p.wires),null);
  assert.equal(M.componentReading({valid:false},loose,[w("Z:0","SRC:0")]),null);
  p=M.buildPreset("tin1-ohm");p.components.push(loose);p.wires.push(w("Z:0","SRC:0"));res=M.calculateCircuit(p.components,p.wires,6);
  assert.deepEqual(read(p,res,"Z"),{voltage:0,current:0,power:0},"rama abierta: sin corriente");
}
// Los nombres de los montajes son públicos (?montaje=…): no se cambian ni se borran
assert.deepEqual(M.listPresets().map(p=>p.id).slice(0,10),["tin1-ohm","tin1-series","tin1-parallel","tin1-mixed-a","tin1-mixed-b","tin2-wave","tin2-rlc-resonance","tin2-rlc-inductive","tin2-rlc-capacitive","tin2-rlc-parallel"]);
console.log("PASS: lecturas por componente y nombres estables de los montajes.");
