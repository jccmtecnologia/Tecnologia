"use strict";
const assert=require("node:assert/strict");
const M=require("../electronics-model.js");
const resistor=(id,value)=>{const c=M.makeComponent("resistor",id);c.value=value;return c};
const wire=(a,b)=>({a,b});
const close=(actual,expected,label)=>assert.ok(Math.abs(actual-expected)<1e-9, label+": esperado "+expected+", obtenido "+actual);

// Funcionalidad básica y creación libre.
let result=M.calculateCircuit([resistor("R1",100)],[wire("SRC:0","R1:0"),wire("R1:1","SRC:1")],6);
assert.equal(result.valid,true);
close(result.current,.06,"Ley de Ohm 6 V / 100 Ω");
close(result.power,.36,"Potencia en 100 Ω");
result=M.calculateCircuit([resistor("R1",100)],[wire("SRC:0","R1:0"),wire("R1:1","SRC:1")],12);
close(result.current,.12,"Ley de Ohm con 12 V");

// Los cinco presets: topología y solución numérica.
const expected={
  ohm:{count:1,wires:2,current:6/100},
  series:{count:2,wires:3,current:6/(100+220)},
  parallel:{count:2,wires:4,current:6/100+6/220},
  mixed_a:{count:3,wires:5,current:6/(100+1/(1/220+1/330))},
  mixed_b:{count:3,wires:5,current:6/(330+1/(1/100+1/220))}
};
for(const [key,exp] of Object.entries(expected)){
  const preset=M.buildPreset(key);
  assert.equal(preset.components.length,exp.count,key+" componentes");
  assert.equal(preset.wires.length,exp.wires,key+" conexiones");
  result=M.calculateCircuit(preset.components,preset.wires,preset.sourceVoltage);
  assert.equal(result.valid,true,key+" debe ser resoluble");
  close(result.current,exp.current,key+" corriente total");
  result=M.calculateCircuit(preset.components,preset.wires,12);
  close(result.current,exp.current*2,key+" corriente al duplicar tensión");
}

// Fallos seguros y límites explícitos del modelo.
result=M.calculateCircuit([resistor("R1",100)],[],6);
assert.equal(result.valid,false);
assert.match(result.reason,/abierto/i);
result=M.calculateCircuit([resistor("R1",100)],[wire("SRC:0","SRC:1"),wire("R1:0","R1:1")],6);
assert.equal(result.valid,false);
assert.match(result.reason,/cortocircuitada/i);
for(const type of ["capacitor","inductor","led","switch","supply"]){
  result=M.calculateCircuit([M.makeComponent(type,"X1")],[],6);
  assert.equal(result.valid,false,type+" debe identificarse como no compatible");
  assert.match(result.reason,/requieren modelos específicos/i);
}
assert.throws(()=>M.makeComponent("unknown","X"),RangeError);
assert.throws(()=>M.buildPreset("unknown"),RangeError);
console.log("PASS: creación libre, 5 presets DC, tensiones 6/12 V, topologías, circuito abierto, cortocircuito y límites del modelo.");
