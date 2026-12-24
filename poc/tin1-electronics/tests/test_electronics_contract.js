"use strict";
const assert=require("node:assert/strict");
const E=require("../motor/e1/circuito.js"),K=require("../motor/e1/catalogo.js");
const component=(id,reference=id)=>({id,type:"resistor",reference,properties:{resistance:100},terminals:[
 {id:id+":0",componentId:id,name:"A",role:"passive",constraints:{}},
 {id:id+":1",componentId:id,name:"B",role:"passive",constraints:{}}
],modelId:"resistor.linear",metadata:{}});
const created=E.createCircuit({id:"circuit-test",name:"Red de prueba",metadata:{author:"test"}});
assert.equal(created.ok,true);
let circuit=created.circuit;
assert.equal(circuit.schemaVersion,E.SCHEMA_VERSION);
assert.deepEqual(circuit.components,[]);
assert.deepEqual(circuit.nets,[]);
assert.equal(E.validateCircuit(circuit).valid,true);

const added=E.addComponent(circuit,component("R1"));
assert.equal(added.ok,true);
assert.equal(circuit.components.length,0,"addComponent no debe mutar la entrada");
circuit=added.circuit;
assert.equal(circuit.components.length,1);
assert.equal(E.addComponent(circuit,component("R1")).ok,false,"no admite ids duplicados");
assert.ok(E.addComponent(circuit,component("R1")).diagnostics.some(d=>d.code==="DUPLICATE_COMPONENT_ID"));
assert.equal(E.addComponent(circuit,component("R2")).ok,true);
assert.equal(E.removeComponent(circuit,"R1").ok,true);
assert.equal(E.removeComponent(circuit,"missing").ok,false);
assert.equal(E.removeComponent(circuit,"R1").circuit.components.length,0);

const invalidMissing={...circuit};delete invalidMissing.name;
assert.ok(E.validateCircuit(invalidMissing).diagnostics.some(d=>d.code==="REQUIRED_FIELD"));
const wrongArray={...circuit,components:{}};
assert.ok(E.validateCircuit(wrongArray).diagnostics.some(d=>d.code==="INVALID_ARRAY"));
const badTerminal=component("R2");badTerminal.terminals[0].componentId="R1";
assert.ok(E.validateCircuit({...circuit,components:[badTerminal]}).diagnostics.some(d=>d.code==="TERMINAL_COMPONENT_MISMATCH"));
const duplicateTerminal=component("R2");duplicateTerminal.terminals[1].id=duplicateTerminal.terminals[0].id;
assert.ok(E.validateCircuit({...circuit,components:[duplicateTerminal]}).diagnostics.some(d=>d.code==="DUPLICATE_TERMINAL_ID"));
assert.ok(E.validateCircuit({...circuit,schemaVersion:"99.0.0"}).diagnostics.some(d=>d.code==="UNSUPPORTED_SCHEMA_VERSION"));
assert.ok(E.validateCircuit({...circuit,nets:[{}]}).diagnostics.some(d=>d.code==="RESERVED_COLLECTION_NOT_EMPTY"));
assert.ok(E.validateCircuit({...circuit,metadata:[]}).diagnostics.some(d=>d.code==="INVALID_METADATA"));
assert.ok(E.validateCircuit({...circuit,components:[{...component("R2"),properties:{resistance:NaN}}]}).diagnostics.some(d=>d.code==="NON_FINITE_NUMBER"));

const populated=circuit; // El circuito ya contiene R1 desde la prueba de addComponent.
const serialized=E.serializeCircuit(populated);
assert.equal(serialized.ok,true);
const parsed=E.deserializeCircuit(serialized.json);
assert.equal(parsed.ok,true);
assert.deepEqual(parsed.circuit,populated);
assert.equal(E.serializeCircuit(parsed.circuit).json,serialized.json,"la serialización debe ser determinista");
assert.equal(E.deserializeCircuit("{bad").ok,false);
assert.equal(E.deserializeCircuit("{}").ok,false);
assert.equal(E.deserializeCircuit(12).ok,false);

const reordered={metadata:populated.metadata,views:[],boards:[],wires:[],nets:[],components:populated.components,name:populated.name,schemaVersion:populated.schemaVersion,id:populated.id};
assert.equal(E.getCircuitRevision(populated).revision,E.getCircuitRevision(reordered).revision,"el orden de claves no debe alterar la revisión");
const changed=E.addComponent(populated,component("R2")).circuit;
assert.notEqual(E.getCircuitRevision(populated).revision,E.getCircuitRevision(changed).revision,"un cambio semántico debe cambiar la revisión");
assert.equal(E.getCircuitRevision(populated).ok,true);
assert.equal(E.getCircuitRevision({...populated,schemaVersion:"unsupported"}).ok,false);

const cyclic={};cyclic.self=cyclic;
assert.ok(E.validateCircuit(cyclic).diagnostics.some(d=>d.code==="CYCLIC_VALUE"));
assert.equal(E.createCircuit({metadata:null}).ok,false);
assert.equal(E.createCircuit(null).ok,false);
assert.equal(E.addComponent(populated,{...component("R3"),properties:{bad:undefined}}).ok,false);

const unknownCircuit={...circuit,unexpected:true};
assert.ok(E.validateCircuit(unknownCircuit).diagnostics.some(d=>d.code==="UNKNOWN_FIELD"));
const unknownComponent={...component("R9"),unexpected:true};
assert.ok(E.validateCircuit({...circuit,components:[unknownComponent]}).diagnostics.some(d=>d.code==="UNKNOWN_FIELD"));
const unknownTerminal=component("R10");unknownTerminal.terminals[0].unexpected=true;
assert.ok(E.validateCircuit({...circuit,components:[unknownTerminal]}).diagnostics.some(d=>d.code==="UNKNOWN_FIELD"));
assert.ok(E.createCircuit({id:"c1",unexpected:true}).diagnostics.some(d=>d.code==="UNKNOWN_FIELD"));
const sparseComponents=[];sparseComponents.length=1;
assert.ok(E.validateCircuit({...circuit,components:sparseComponents}).diagnostics.some(d=>d.code==="SPARSE_ARRAY"));
const extraArrayProperty=[];extraArrayProperty.extra="not-json";
assert.ok(E.validateCircuit({...circuit,components:extraArrayProperty}).diagnostics.some(d=>d.code==="ARRAY_EXTRA_PROPERTY"));

// --- E1.2: tipos y propiedades
const codes=c=>E.validateCircuit(c).diagnostics.map(d=>d.code),withPart=c=>({...circuit,components:[c]});
assert.deepEqual(codes(withPart({...component("R2"),type:"zzz"})),["UNKNOWN_COMPONENT_TYPE"]);
assert.deepEqual(codes(withPart({...component("R2"),type:"constructor"})),["UNKNOWN_COMPONENT_TYPE"],"los nombres heredados de Object no son tipos");
for(const bad of [-5,0,"100",null])assert.deepEqual(codes(withPart({...component("R2"),properties:{resistance:bad}})),["INVALID_PROPERTY_VALUE"],"resistencia "+bad);
assert.deepEqual(codes(withPart({...component("R2"),properties:{}})),["REQUIRED_PROPERTY"]);
assert.deepEqual(codes(withPart({...component("R2"),properties:{resistance:1,color:"rojo"}})),["UNKNOWN_FIELD"]);
assert.deepEqual(codes(withPart({...component("R2"),terminals:[]})),["TERMINAL_COUNT"]);
assert.deepEqual(codes(withPart({...component("R2"),modelId:null})),["MODEL_MISMATCH"]);
assert.deepEqual(codes({...circuit,components:[component("R1"),component("R2","R1")]}),["DUPLICATE_REFERENCE"]);
const sample={source:{voltage:6,waveform:"ac",frequency:50},resistor:{resistance:1},capacitor:{capacitance:1e-6},inductor:{inductance:.1},switch:{closed:false},led:{forwardVoltage:2},supply:{voltage:3},button:{closed:true},diode:{forwardVoltage:.7},ldr:{illuminance:500},ntc:{temperature:-5},voltmeter:{},ammeter:{},potentiometer:{resistance:1e4,position:0},transistor:{gain:100},motor:{ratedVoltage:6,ratedCurrent:.3},pin:{state:"high"},servo:{}};
assert.deepEqual(Object.keys(sample).sort(),Object.keys(K.CATALOG).sort());
for(const [type,p] of Object.entries(sample)){
 assert.equal(E.addComponent(circuit,K.build(type,"X1","X1",p)).ok,true,type);
 const t=K.CATALOG[type];assert.equal(t.modelId===null,t.modes.length===0,type+": sin modelo no hay modos de cálculo");
}
for(const t of [-41,126])assert.equal(E.addComponent(circuit,K.build("ntc","X1","X1",{temperature:t})).diagnostics[0].code,"INVALID_PROPERTY_VALUE");
assert.throws(()=>{"use strict";K.CATALOG.resistor.modes.push("x")},TypeError,"el catálogo no se puede modificar");

// --- E1.2: cables y nodos
let net=E.createCircuit({id:"n",name:"n"}).circuit;for(const id of ["R1","R2","R3"])net=E.addComponent(net,component(id)).circuit;
const before=JSON.stringify(net);let j=E.connectTerminals(net,"R1:1","R2:0");
assert.equal(j.ok,true);assert.equal(JSON.stringify(net),before,"connectTerminals no modifica la entrada");assert.equal(j.circuit.wires[0].id,"w1");
assert.deepEqual(E.connectTerminals(j.circuit,"R2:0","R1:1").diagnostics.map(d=>d.code),["DUPLICATE_WIRE"]);
assert.deepEqual(E.connectTerminals(net,"R1:0","R1:0").diagnostics.map(d=>d.code),["WIRE_LOOP"]);
assert.deepEqual(E.connectTerminals(net,"R1:0","FANTASMA:0").diagnostics.map(d=>d.code),["UNKNOWN_TERMINAL"]);
assert.deepEqual(codes({...net,wires:[null]}),["INVALID_WIRE"],"un cable nulo es un diagnóstico, no una excepción");
assert.deepEqual(E.connectTerminals(j.circuit,"R1:0","R3:0","w1").diagnostics.map(d=>d.code),["DUPLICATE_WIRE_ID"]);
j=E.connectTerminals(j.circuit,"R2:0","R3:0");assert.equal(j.circuit.wires[1].id,"w2");
let nl=E.buildNetlist(j.circuit);assert.equal(nl.ok,true);
assert.deepEqual(nl.nets.map(n=>n.terminalIds.join(" ")),["R1:0","R1:1 R2:0 R3:0","R2:1","R3:1"]);
assert.deepEqual(E.buildNetlist({...j.circuit,wires:[...j.circuit.wires].reverse()}).nets,nl.nets,"los nodos no dependen del orden de los cables");
assert.equal(nl.netOf["R3:0"],nl.netOf["R1:1"]);
assert.equal(E.disconnectTerminals(j.circuit,"w2").circuit.wires.length,1);assert.equal(E.disconnectTerminals(j.circuit,"w9").ok,false);
const less=E.removeComponent(j.circuit,"R2");assert.equal(less.ok,true);assert.equal(less.circuit.wires.length,0,"al quitar una pieza se van sus cables");
const round=E.deserializeCircuit(E.serializeCircuit(j.circuit).json);assert.deepEqual(round.circuit,j.circuit);

// --- Lectura de documentos 1.0.0 (E1.1) y de versiones futuras
const old={...populated,schemaVersion:"1.0.0"};
const up=E.deserializeCircuit(JSON.stringify(old));assert.equal(up.ok,true);assert.equal(up.circuit.schemaVersion,"1.1.0");assert.deepEqual(up.circuit.components,populated.components);
assert.ok(E.deserializeCircuit(JSON.stringify({...populated,schemaVersion:"2.0.0"})).diagnostics.some(d=>d.code==="UNSUPPORTED_SCHEMA_VERSION"));

console.log("PASS: E1.2 contrato con cables, nodos, propiedades y migración. E1.1: contrato, validación, operaciones inmutables, serialización, versión y revisión.");
