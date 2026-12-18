(function(root){"use strict";
/**
 * Adaptador del banco: traduce el estado de la página (piezas, cables y mandos, en Ω, µF, mH y V) al circuito del motor E1
 * (contrato 1.1.0, en unidades del SI), y al revés. No calcula nada: eso lo hace motor/e1/calculo.js.
 *
 * Estado del banco: {components, wires, mode, frequency, sourceVoltage, name}.
 *   component: {id, type, label, terminals:[{id,name}], value, enabled}    wire: {a, b}
 */
const node=typeof module!=="undefined"&&module.exports;
const catalog=node?require("./motor/e1/catalogo.js"):root.E1Catalog,contract=node?require("./motor/e1/circuito.js"):root.E1Circuit;
const solver=node?require("./motor/e1/calculo.js"):root.E1Solver,montages=node?require("./montajes/montajes.js"):root.ElectronicsMontages;

/** Cómo maneja el banco cada tipo: propiedad que edita, valor inicial, unidad visible y factor a unidades del SI. */
const BENCH={
 resistor:{prefix:"R",property:"resistance",value:100,unit:"Ω",divisor:1},
 capacitor:{prefix:"C",property:"capacitance",value:100,unit:"µF",divisor:1e6},
 inductor:{prefix:"L",property:"inductance",value:10,unit:"mH",divisor:1e3},
 switch:{prefix:"S",property:"closed",value:1,unit:"estado",divisor:1},
 led:{prefix:"D",property:"forwardVoltage",value:2,unit:"V",divisor:1},
 supply:{prefix:"V",property:"voltage",value:3,unit:"V",divisor:1}
};
const TYPES=Object.fromEntries(Object.entries(BENCH).map(([type,b])=>{const t=catalog.typeOf(type);return[type,{label:t.label,terminals:t.terminals.map(x=>x.name),value:b.value,unit:b.unit}];}));
function makeComponent(type,id){
 if(!Object.prototype.hasOwnProperty.call(TYPES,type))throw new RangeError("Componente no admitido");
 const t=TYPES[type];return{id,type,label:t.label,terminals:t.terminals.map((name,i)=>({id:id+":"+i,name})),value:t.value,enabled:true};
}
/** Referencia visible: los componentes añadidos a mano tienen identificador numérico (R1, C2, D3…). */
function reference(c){return /^\d+$/.test(c.id)?BENCH[c.type].prefix+c.id:c.id;}
/** Tipos que el motor sabe calcular en cada modo. La interfaz lo avisa en la paleta. */
function supportedModes(type){return TYPES[type]?[...catalog.typeOf(type).modes]:[];}

/** Circuito del motor a partir del estado del banco. No valida: lo hace el contrato al calcular o guardar. */
function toCircuit({components,wires,mode="dc",frequency=50,sourceVoltage=6,name="Montaje"}){
 if(mode==="dc"&&!(frequency>0))frequency=50; // en continua no interviene: un valor sin completar no bloquea el cálculo
 const source=catalog.build("source","SRC","Fuente",{voltage:sourceVoltage,waveform:mode,frequency});
 const parts=components.map(c=>{const b=BENCH[c.type];return catalog.build(c.type,c.id,reference(c),{[b.property]:c.type==="switch"?c.enabled:c.value/b.divisor});});
 return{id:"banco",schemaVersion:contract.SCHEMA_VERSION,name,components:[source,...parts],nets:[],wires:wires.map((w,i)=>({id:"w"+(i+1),from:String(w?.a),to:String(w?.b)})),boards:[],views:[],metadata:{app:"educapp-banco-electronico"}};
}
const LIMITS={components:60,wires:200,bytes:200000,name:80};
/** Estado del banco a partir de un circuito válido. Devuelve {ok, state, message}. */
function fromCircuit(circuit){
 const fail=message=>({ok:false,state:null,message});
 const checked=contract.validateCircuit(circuit);if(!checked.valid)return fail(checked.diagnostics[0].message);
 const sources=circuit.components.filter(c=>c.type==="source"),parts=circuit.components.filter(c=>c.type!=="source");
 if(sources.length!==1)return fail("El banco necesita un circuito con una sola fuente principal.");
 if(parts.length>LIMITS.components||circuit.wires.length>LIMITS.wires)return fail("El montaje es demasiado grande para el banco (máximo, "+LIMITS.components+" piezas y "+LIMITS.wires+" cables).");
 const odd=parts.find(c=>!/^[A-Za-z0-9_-]{1,20}$/.test(c.id)||c.id==="SRC");if(odd)return fail("El banco no admite el identificador de pieza «"+odd.id.slice(0,20)+"».");
 const terminal=new Map();sources[0].terminals.forEach((t,i)=>terminal.set(t.id,"SRC:"+i));parts.forEach(c=>c.terminals.forEach((t,i)=>terminal.set(t.id,c.id+":"+i)));
 const p=sources[0].properties;
 return{ok:true,message:null,state:{
  name:circuit.name.slice(0,LIMITS.name),mode:p.waveform,frequency:p.frequency,sourceVoltage:p.voltage,
  components:parts.map(c=>{const b=BENCH[c.type],item=makeComponent(c.type,c.id);
   if(c.type==="switch")item.enabled=c.properties.closed;else item.value=Number((c.properties[b.property]*b.divisor).toPrecision(12));return item;}),
  wires:circuit.wires.map(w=>({a:terminal.get(w.from),b:terminal.get(w.to)}))}};
}
/** Archivo de montaje: {ok, text, message}. */
function save(state){const r=contract.serializeCircuit(toCircuit(state));return{ok:r.ok,text:r.ok?JSON.stringify(JSON.parse(r.json),null,1)+"\n":null,message:r.ok?null:r.diagnostics[0].message};}
/** Lee un archivo de montaje. Nunca lanza: si algo no encaja, explica qué. */
function open(text){
 if(typeof text!=="string"||text.length>LIMITS.bytes)return{ok:false,state:null,message:"El archivo es demasiado grande para ser un montaje."};
 const r=contract.deserializeCircuit(text);
 if(!r.ok){
  const d=r.diagnostics[0],codes=r.diagnostics.map(x=>x.code);
  return{ok:false,state:null,message:d.code==="INVALID_JSON"||codes.includes("INVALID_CIRCUIT")||r.diagnostics.filter(x=>x.code==="REQUIRED_FIELD").length>3?"El archivo no es un montaje del banco.":codes.includes("UNSUPPORTED_SCHEMA_VERSION")?"El montaje se guardó con una versión del banco que esta página no conoce.":d.message};
 }
 return fromCircuit(r.circuit);
}

const solve=state=>solver.solve(toCircuit(state));
/**
 * Tensión, corriente y potencia de una pieza en valor absoluto (eficaces en alterna), o null si no hay lectura:
 * circuito sin resolver, pieza sin cables o interruptor.
 */
function componentReading(result,component,wires){
 const r=result&&result.ok?result.components[component.id]:null;
 if(!r||!wires.some(w=>component.terminals.some(t=>t.id===w.a||t.id===w.b)))return null;
 return{voltage:Math.abs(r.voltage.value),current:Math.abs(r.current.value),power:r.power.active};
}
function listPresets(){return montages.map(({id,subject,lab,label,mode,frequency,sourceVoltage})=>({id,subject,lab,label,mode,frequency,sourceVoltage}));}
function buildPreset(id){
 const p=montages.find(x=>x.id===id);if(!p)throw new RangeError("Montaje precargado desconocido: "+id);
 return{...listPresets().find(x=>x.id===id),components:p.parts.map(([type,cid,value])=>{const c=makeComponent(type,cid);c.value=value;return c;}),wires:p.wires.map(([a,b])=>({a,b}))};
}
const api={TYPES,LIMITS,makeComponent,reference,supportedModes,toCircuit,fromCircuit,save,open,solve,componentReading,listPresets,buildPreset};
if(node)module.exports=api;
root.ElectronicsModel=api;
})(typeof globalThis!=="undefined"?globalThis:this);
