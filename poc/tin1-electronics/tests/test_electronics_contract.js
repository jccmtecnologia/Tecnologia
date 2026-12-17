"use strict";
const assert=require("node:assert/strict");
const E=require("../electronics-contract.js");
const component=(id,reference=id)=>({id,type:"resistor",reference,properties:{resistance:100,unit:"ohm"},terminals:[
 {id:id+":0",componentId:id,name:"A",role:"passive",constraints:{}},
 {id:id+":1",componentId:id,name:"B",role:"passive",constraints:{}}
],modelId:"ideal.resistor",metadata:{}});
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
assert.ok(E.validateCircuit({...circuit,components:[{...component("R2"),properties:{value:NaN}}]}).diagnostics.some(d=>d.code==="NON_FINITE_NUMBER"));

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

console.log("PASS: E1.1 contrato, validación, operaciones inmutables, serialización, versión y revisión.");
