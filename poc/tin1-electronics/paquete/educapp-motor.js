/*! EducAppMotor 1.3.0 · motor de circuitos, Arduino y Raspberry Pi Pico virtuales
 * Copyright (c) 2026 Labs de Tecnología CLM (jccmtecnologia) · CC BY-NC-SA 4.0 · https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es
 * Archivo generado con poc/tin1-electronics/herramientas/empaquetar.js. No lo edites: cambia motor/ y vuelve a generarlo. Guía: GUIA.md */
(function(host,node){
const space={};
(function(globalThis,module){
// ---------- motor/e1/catalogo.js
(function(root){"use strict";
/**
 * Motor E1 · catálogo de componentes. Dice qué es válido (terminales y propiedades, siempre en unidades del SI)
 * y qué sabe calcular el motor con cada tipo (`modes`). Colocar un componente no implica que tenga cálculo.
 * Añadir tipos no cambia la versión del contrato: un tipo desconocido se rechaza al leer.
 */
/** Corriente del LED (A): hasta `recommended`, correcta; hasta `absolute`, arriesgada; por encima, se quema. Orientativo. */
const LED_LIMITS={recommended:.02,absolute:.03};
const positive=label=>({type:"number",min:0,exclusiveMin:true,label});
const two=(a,b,roleA="passive",roleB="passive")=>[{name:a,role:roleA},{name:b,role:roleB}];
const CATALOG={
 source:{label:"Fuente",terminals:two("+","−","positive","negative"),modelId:"source.ideal",modes:["dc","ac"],
  // En alterna, `voltage` es el valor eficaz. `frequency` se conserva en continua, aunque no interviene.
  properties:{voltage:{...positive("la tensión"),unit:"V"},waveform:{type:"enum",values:["dc","ac"],label:"el tipo de corriente"},frequency:{...positive("la frecuencia"),unit:"Hz"}}},
 resistor:{label:"Resistencia",terminals:two("A","B"),modelId:"resistor.linear",modes:["dc","ac"],properties:{resistance:{...positive("la resistencia"),unit:"Ω"}}},
 capacitor:{label:"Condensador",terminals:two("+","−"),modelId:"capacitor.ideal",modes:["ac"],properties:{capacitance:{...positive("la capacidad"),unit:"F"}}},
 inductor:{label:"Bobina",terminals:two("A","B"),modelId:"inductor.ideal",modes:["ac"],properties:{inductance:{...positive("la inductancia"),unit:"H"}}},
 switch:{label:"Interruptor",terminals:two("A","B"),modelId:"switch.ideal",modes:["dc","ac"],properties:{closed:{type:"boolean",label:"el estado del interruptor"}}},
 button:{label:"Pulsador",terminals:two("A","B"),modelId:"switch.ideal",modes:["dc","ac"],properties:{closed:{type:"boolean",label:"el estado del pulsador"}}},
 diode:{label:"Diodo",terminals:two("Ánodo","Cátodo","positive","negative"),modelId:"diode.drop",modes:["dc"],properties:{forwardVoltage:{...positive("la tensión directa"),unit:"V"}}},
 ldr:{label:"LDR",terminals:two("A","B"),modelId:"ldr.power",modes:["dc","ac"],properties:{illuminance:{...positive("la iluminación"),unit:"lx"}}},
 ntc:{label:"NTC",terminals:two("A","B"),modelId:"ntc.beta",modes:["dc","ac"],properties:{temperature:{type:"number",min:-40,max:125,label:"la temperatura",unit:"°C"}}},
 voltmeter:{label:"Voltímetro",terminals:two("+","−","positive","negative"),modelId:"voltmeter.ideal",modes:["dc","ac"],properties:{}},
 ammeter:{label:"Amperímetro",terminals:two("+","−","positive","negative"),modelId:"ammeter.ideal",modes:["dc","ac"],properties:{}},
 led:{label:"LED",terminals:two("Ánodo","Cátodo","positive","negative"),modelId:"led.drop",modes:["dc"],limits:LED_LIMITS,properties:{forwardVoltage:{...positive("la tensión directa"),unit:"V"}}},
 supply:{label:"Segunda fuente",terminals:two("+","−","positive","negative"),modelId:"source.ideal",modes:["dc"],properties:{voltage:{...positive("la tensión"),unit:"V"}}},
 // De tres terminales: los dos primeros son el camino principal y el tercero, el de control
 potentiometer:{label:"Potenciómetro",terminals:[...two("A","B"),{name:"Cursor",role:"control"}],modelId:"potentiometer.linear",modes:["dc","ac"],
  properties:{resistance:{...positive("la resistencia"),unit:"Ω"},position:{type:"number",min:0,max:1,label:"la posición del cursor",unit:""}}},
 transistor:{label:"Transistor NPN",terminals:[...two("Colector","Emisor"),{name:"Base",role:"control"}],modelId:"npn.switch",modes:["dc"],properties:{gain:{...positive("la ganancia"),unit:""}}},
 // Servo: los dos primeros terminales lo alimentan y el tercero recibe la señal. El ángulo no es eléctrico: lo da quien genera la señal
 servo:{label:"Servo",terminals:[...two("+","−","positive","negative"),{name:"Señal",role:"control"}],modelId:"servo.basic",modes:["dc"],properties:{}},
 // Pin de una placa alimentada por la fuente principal. Un solo terminal: el otro extremo es la propia placa (su positivo o su GND)
 pin:{label:"Pin",terminals:[{name:"Pin",role:"signal"}],modelId:"board.pin",modes:["dc"],properties:{state:{type:"enum",values:["input","pullup","high","low","pulldown"],label:"el estado del pin"}}},
 motor:{label:"Motor",terminals:two("+","−"),modelId:"motor.resistive",modes:["dc"],properties:{ratedVoltage:{...positive("la tensión nominal"),unit:"V"},ratedCurrent:{...positive("la corriente nominal"),unit:"A"}}}
};
const freeze=o=>{Object.values(o).forEach(v=>{if(v&&typeof v==="object")freeze(v)});return Object.freeze(o)};
freeze(CATALOG);
function typeOf(type){return Object.prototype.hasOwnProperty.call(CATALOG,type)?CATALOG[type]:null}
/** Comprueba un valor contra la definición de su propiedad. Devuelve un mensaje o null. */
function propertyError(value,spec){
 const name=spec.label;
 if(spec.type==="number"){
  if(typeof value!=="number"||!Number.isFinite(value))return name+" debe ser un número.";
  if(spec.exclusiveMin?value<=spec.min:value<spec.min)return name+(spec.exclusiveMin?" debe ser mayor que "+spec.min+".":" no puede bajar de "+spec.min+" "+spec.unit+".");
  if(spec.max!==undefined&&value>spec.max)return name+" no puede pasar de "+spec.max+" "+spec.unit+".";
 }else if(spec.type==="boolean"){if(typeof value!=="boolean")return name+" debe ser verdadero o falso.";}
 else if(!spec.values.includes(value))return name+" debe ser uno de estos valores: "+spec.values.join(", ")+".";
 return null;
}
/** Componente completo y válido a partir de su tipo. */
function build(type,id,reference,properties){
 const t=typeOf(type);if(!t)throw new RangeError("Tipo de componente desconocido: "+type);
 return{id,type,reference,properties:{...properties},terminals:t.terminals.map((x,i)=>({id:id+":"+i,componentId:id,name:x.name,role:x.role,constraints:{}})),modelId:t.modelId,metadata:{}};
}
const api={CATALOG,typeOf,propertyError,build};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
root.E1Catalog=api;
})(typeof globalThis!=="undefined"?globalThis:this);
// ---------- motor/e1/circuito.js
(function(root){"use strict";
/**
 * Motor E1 · contrato de circuito (E1.2, esquema 1.1.0). Documento JSON con componentes y cables.
 * Los nodos eléctricos no se guardan: se calculan con buildNetlist a partir de los cables, así no pueden contradecirse.
 * Todas las operaciones son puras: no modifican la entrada y devuelven {ok, …, diagnostics}.
 */
const catalog=typeof module!=="undefined"&&module.exports?require("./catalogo.js"):root.E1Catalog;
const SCHEMA_VERSION="1.1.0";
/** Versiones anteriores que se actualizan al leer. La 1.0.0 (E1.1) solo tenía componentes. */
const MIGRATIONS={"1.0.0":c=>({...c,schemaVersion:"1.1.0"})};
const ARRAY_FIELDS=["components","nets","wires","boards","views"];
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function diagnostic(code,message,path,severity="error"){return{code,message,path,severity};}
function isPlainObject(v){if(v===null||typeof v!=="object")return false;const p=Object.getPrototypeOf(v);return p===Object.prototype||p===null;}
function cloneJson(value){return JSON.parse(JSON.stringify(value));}
function validateJsonValue(value,path,errors,seen){
 if(value===null||typeof value==="string"||typeof value==="boolean")return;
 if(typeof value==="number"){if(!Number.isFinite(value))errors.push(diagnostic("NON_FINITE_NUMBER","Los números deben ser finitos.",path));return;}
 if(typeof value!=="object"){errors.push(diagnostic("NON_JSON_VALUE","El valor no es representable en JSON.",path));return;}
 if(seen.has(value)){errors.push(diagnostic("CYCLIC_VALUE","No se permiten referencias circulares.",path));return;}
 seen.add(value);
 if(Array.isArray(value)){
  for(let i=0;i<value.length;i++){
   if(!own(value,i))errors.push(diagnostic("SPARSE_ARRAY","No se permiten posiciones vacías en listas JSON.",path+"["+i+"]"));
   else validateJsonValue(value[i],path+"["+i+"]",errors,seen);
  }
  for(const key of Object.keys(value))if(!/^(0|[1-9]\d*)$/.test(key)||Number(key)>=value.length)errors.push(diagnostic("ARRAY_EXTRA_PROPERTY","Las listas no admiten propiedades adicionales.",path+"."+key));
 }
 else if(isPlainObject(value)){for(const key of Object.keys(value))validateJsonValue(value[key],path+"."+key,errors,seen);}
 else errors.push(diagnostic("NON_PLAIN_OBJECT","Solo se admiten objetos JSON simples.",path));
 seen.delete(value);
}
function validateAllowedKeys(value,allowed,path,errors){for(const key of Object.keys(value))if(!allowed.includes(key))errors.push(diagnostic("UNKNOWN_FIELD","Campo no reconocido: "+key,path+"."+key));}
function canonical(value){
 if(Array.isArray(value))return"["+value.map(canonical).join(",")+"]";
 if(value&&typeof value==="object")return"{"+Object.keys(value).sort().map(k=>JSON.stringify(k)+":"+canonical(value[k])).join(",")+"}";
 return JSON.stringify(value);
}
function revisionOf(value){
 const input=canonical(value);let h1=0x811c9dc5,h2=0x9e3779b9;
 for(let i=0;i<input.length;i++){const c=input.charCodeAt(i);h1=Math.imul(h1^c,0x01000193);h2=Math.imul(h2^c,0x85ebca6b);}
 return"fnv1a32-"+(h1>>>0).toString(16).padStart(8,"0")+(h2>>>0).toString(16).padStart(8,"0");
}
function emptyCircuit(options={}){
 const id=options.id===undefined?"circuit-1":options.id;
 return{id,schemaVersion:SCHEMA_VERSION,name:options.name===undefined?"Nuevo circuito":options.name,components:[],nets:[],wires:[],boards:[],views:[],metadata:options.metadata===undefined?{}:cloneJson(options.metadata)};
}
function validateCircuit(circuit){
 const errors=[];
 if(!isPlainObject(circuit)){return{valid:false,diagnostics:[diagnostic("INVALID_CIRCUIT","El circuito debe ser un objeto JSON.", "$")]};}
 validateJsonValue(circuit,"$",errors,new Set());
 const required=["id","schemaVersion","name",...ARRAY_FIELDS,"metadata"];
 validateAllowedKeys(circuit,required,"$",errors);
 for(const key of required)if(!own(circuit,key))errors.push(diagnostic("REQUIRED_FIELD","Falta el campo obligatorio '"+key+"'.","$."+key));
 if(typeof circuit.id!=="string"||!circuit.id.trim())errors.push(diagnostic("INVALID_ID","El id del circuito debe ser una cadena no vacía.","$.id"));
 if(circuit.schemaVersion!==SCHEMA_VERSION)errors.push(diagnostic("UNSUPPORTED_SCHEMA_VERSION","Versión de esquema no soportada: "+String(circuit.schemaVersion),"$.schemaVersion"));
 if(typeof circuit.name!=="string")errors.push(diagnostic("INVALID_NAME","El nombre debe ser una cadena.","$.name"));
 for(const field of ARRAY_FIELDS)if(own(circuit,field)&&!Array.isArray(circuit[field]))errors.push(diagnostic("INVALID_ARRAY","El campo debe ser una lista.","$."+field));
 if(own(circuit,"metadata")&&!isPlainObject(circuit.metadata))errors.push(diagnostic("INVALID_METADATA","Los metadatos deben ser un objeto JSON simple.","$.metadata"));
 const ids=new Set(),refs=new Set(),references=new Set();
 if(Array.isArray(circuit.components)){
  circuit.components.forEach((c,i)=>{
   const p="$.components["+i+"]";
   if(!isPlainObject(c)){errors.push(diagnostic("INVALID_COMPONENT","El componente debe ser un objeto.",p));return;}
   validateAllowedKeys(c,["id","type","reference","properties","terminals","modelId","metadata"],p,errors);
   for(const k of ["id","type","reference","properties","terminals","modelId","metadata"])if(!own(c,k))errors.push(diagnostic("REQUIRED_FIELD","Falta el campo obligatorio '"+k+"'.",p+"."+k));
   if(typeof c.id!=="string"||!c.id.trim())errors.push(diagnostic("INVALID_ID","El id del componente debe ser una cadena no vacía.",p+".id"));
   else if(ids.has(c.id))errors.push(diagnostic("DUPLICATE_COMPONENT_ID","Id de componente duplicado: "+c.id,p+".id"));else ids.add(c.id);
   const known=typeof c.type==="string"?catalog.typeOf(c.type):null;
   if(typeof c.type!=="string"||!c.type.trim())errors.push(diagnostic("INVALID_COMPONENT_TYPE","El tipo debe ser una cadena no vacía.",p+".type"));
   else if(!known)errors.push(diagnostic("UNKNOWN_COMPONENT_TYPE","Tipo de componente desconocido: "+c.type,p+".type"));
   if(typeof c.reference!=="string"||!c.reference.trim())errors.push(diagnostic("INVALID_REFERENCE","La referencia debe ser una cadena no vacía.",p+".reference"));
   else if(references.has(c.reference))errors.push(diagnostic("DUPLICATE_REFERENCE","Hay dos componentes con la referencia "+c.reference+".",p+".reference"));else references.add(c.reference);
   if(!isPlainObject(c.properties))errors.push(diagnostic("INVALID_PROPERTIES","Las propiedades deben ser un objeto.",p+".properties"));
   else if(known){
    validateAllowedKeys(c.properties,Object.keys(known.properties),p+".properties",errors);
    for(const [k,spec] of Object.entries(known.properties)){
     if(!own(c.properties,k)){errors.push(diagnostic("REQUIRED_PROPERTY","Falta la propiedad '"+k+"'.",p+".properties."+k));continue;}
     const wrong=catalog.propertyError(c.properties[k],spec);
     if(wrong)errors.push(diagnostic("INVALID_PROPERTY_VALUE",(typeof c.reference==="string"?c.reference+": ":"")+wrong,p+".properties."+k));
    }
   }
   if(known&&c.modelId!==known.modelId)errors.push(diagnostic("MODEL_MISMATCH","El modelo de un componente '"+c.type+"' debe ser "+known.modelId+".",p+".modelId"));
   if(c.modelId!==null&&typeof c.modelId!=="string")errors.push(diagnostic("INVALID_MODEL_ID","modelId debe ser una cadena o null.",p+".modelId"));
   if(!isPlainObject(c.metadata))errors.push(diagnostic("INVALID_METADATA","Los metadatos deben ser un objeto.",p+".metadata"));
   if(!Array.isArray(c.terminals))errors.push(diagnostic("INVALID_TERMINALS","Los terminales deben ser una lista.",p+".terminals"));
   else{
    if(known&&c.terminals.length!==known.terminals.length)errors.push(diagnostic("TERMINAL_COUNT","Un componente '"+c.type+"' tiene "+known.terminals.length+" terminales.",p+".terminals"));
    c.terminals.forEach((t,j)=>{
    const tp=p+".terminals["+j+"]";
    if(!isPlainObject(t)){errors.push(diagnostic("INVALID_TERMINAL","El terminal debe ser un objeto.",tp));return;}
    validateAllowedKeys(t,["id","componentId","name","role","constraints"],tp,errors);
    for(const k of ["id","componentId","name","role","constraints"])if(!own(t,k))errors.push(diagnostic("REQUIRED_FIELD","Falta el campo obligatorio '"+k+"'.",tp+"."+k));
    if(typeof t.id!=="string"||!t.id.trim())errors.push(diagnostic("INVALID_TERMINAL_ID","El id del terminal debe ser una cadena no vacía.",tp+".id"));
    else if(refs.has(t.id))errors.push(diagnostic("DUPLICATE_TERMINAL_ID","Id de terminal duplicado: "+t.id,tp+".id"));else refs.add(t.id);
    if(t.componentId!==c.id)errors.push(diagnostic("TERMINAL_COMPONENT_MISMATCH","El componentId del terminal debe coincidir con el componente contenedor.",tp+".componentId"));
    if(typeof t.name!=="string"||!t.name.trim())errors.push(diagnostic("INVALID_TERMINAL_NAME","El nombre del terminal debe ser una cadena no vacía.",tp+".name"));
    if(typeof t.role!=="string"||!t.role.trim())errors.push(diagnostic("INVALID_TERMINAL_ROLE","El rol del terminal debe ser una cadena no vacía.",tp+".role"));
    if(!isPlainObject(t.constraints))errors.push(diagnostic("INVALID_CONSTRAINTS","constraints debe ser un objeto.",tp+".constraints"));
    });
   }
  });
 }
 if(Array.isArray(circuit.wires)){
  const wireIds=new Set(),pairs=new Set();
  circuit.wires.forEach((w,i)=>{
   const p="$.wires["+i+"]";
   if(!isPlainObject(w)){errors.push(diagnostic("INVALID_WIRE","El cable debe ser un objeto.",p));return;}
   validateAllowedKeys(w,["id","from","to"],p,errors);
   if(typeof w.id!=="string"||!w.id.trim())errors.push(diagnostic("INVALID_WIRE_ID","El id del cable debe ser una cadena no vacía.",p+".id"));
   else if(wireIds.has(w.id))errors.push(diagnostic("DUPLICATE_WIRE_ID","Id de cable duplicado: "+w.id,p+".id"));else wireIds.add(w.id);
   let ends=0;
   for(const k of ["from","to"])if(typeof w[k]!=="string"||!refs.has(w[k]))errors.push(diagnostic("UNKNOWN_TERMINAL","El cable llega a un terminal que no existe: "+String(w[k]),p+"."+k));else ends++;
   if(ends<2)return;
   if(w.from===w.to){errors.push(diagnostic("WIRE_LOOP","Un cable no puede unir un terminal consigo mismo.",p));return;}
   const pair=JSON.stringify([w.from,w.to].sort());
   if(pairs.has(pair))errors.push(diagnostic("DUPLICATE_WIRE","Ya hay un cable entre esos dos terminales.",p));else pairs.add(pair);
  });
 }
 for(const field of ["nets","boards","views"])if(Array.isArray(circuit[field])&&circuit[field].length)errors.push(diagnostic("RESERVED_COLLECTION_NOT_EMPTY","La colección está reservada para una fase posterior y debe permanecer vacía en E1.2.","$."+field,"error"));
 return{valid:errors.length===0,diagnostics:errors};
}
function resultFor(circuit,diagnostics=[]){return{ok:diagnostics.length===0,circuit:diagnostics.length===0?circuit:null,diagnostics};}
function createCircuit(options={}){if(!isPlainObject(options))return resultFor(null,[diagnostic("INVALID_OPTIONS","Las opciones deben ser un objeto.","$")]);const optionErrors=[];validateAllowedKeys(options,["id","name","metadata"],"$",optionErrors);validateJsonValue(options,"$",optionErrors,new Set());if(optionErrors.length)return resultFor(null,optionErrors);let c;try{c=emptyCircuit(options);}catch(e){return resultFor(null,[diagnostic("INVALID_OPTIONS",e.message,"$")]);}const v=validateCircuit(c);return resultFor(c,v.diagnostics);}
function addComponent(circuit,component){
 const v=validateCircuit(circuit);if(!v.valid)return resultFor(null,v.diagnostics);
 if(!isPlainObject(component))return resultFor(null,[diagnostic("INVALID_COMPONENT","El componente debe ser un objeto.","$.component")]);
 const componentErrors=[];validateJsonValue(component,"$.component",componentErrors,new Set());if(componentErrors.length)return resultFor(null,componentErrors);
 let next;try{next=cloneJson(circuit);next.components.push(cloneJson(component));}catch(e){return resultFor(null,[diagnostic("NON_JSON_VALUE",e.message,"$.component")]);}
 const checked=validateCircuit(next);return resultFor(next,checked.diagnostics);
}
function removeComponent(circuit,componentId){
 const v=validateCircuit(circuit);if(!v.valid)return resultFor(null,v.diagnostics);
 if(typeof componentId!=="string"||!componentId)return resultFor(null,[diagnostic("INVALID_ID","Indica un id de componente válido.","$.componentId")]);
 if(!circuit.components.some(c=>c.id===componentId))return resultFor(null,[diagnostic("COMPONENT_NOT_FOUND","No existe el componente '"+componentId+"'.","$.componentId")]);
 const next=cloneJson(circuit),gone=new Set(next.components.find(c=>c.id===componentId).terminals.map(t=>t.id));
 next.components=next.components.filter(c=>c.id!==componentId);
 next.wires=next.wires.filter(w=>!gone.has(w.from)&&!gone.has(w.to)); // sus cables se van con él
 return resultFor(next,validateCircuit(next).diagnostics);
}
/** Añade un cable entre dos terminales. Si no se indica `id`, se asigna el primero libre (w1, w2…). */
function connectTerminals(circuit,from,to,id){
 const v=validateCircuit(circuit);if(!v.valid)return resultFor(null,v.diagnostics);
 const next=cloneJson(circuit),used=new Set(next.wires.map(w=>w.id));
 let wireId=id;if(wireId===undefined){let n=1;while(used.has("w"+n))n++;wireId="w"+n;}
 next.wires.push({id:wireId,from,to});
 return resultFor(next,validateCircuit(next).diagnostics);
}
function disconnectTerminals(circuit,wireId){
 const v=validateCircuit(circuit);if(!v.valid)return resultFor(null,v.diagnostics);
 if(!circuit.wires.some(w=>w.id===wireId))return resultFor(null,[diagnostic("WIRE_NOT_FOUND","No existe el cable '"+String(wireId)+"'.","$.wireId")]);
 const next=cloneJson(circuit);next.wires=next.wires.filter(w=>w.id!==wireId);
 return resultFor(next,validateCircuit(next).diagnostics);
}
/** Nodos eléctricos: conjuntos de terminales unidos por cables. El resultado no depende del orden de los cables. */
function buildNetlist(circuit){
 const v=validateCircuit(circuit);if(!v.valid)return{ok:false,nets:null,netOf:null,diagnostics:v.diagnostics};
 const parent=new Map(circuit.components.flatMap(c=>c.terminals.map(t=>[t.id,t.id])));
 const find=t=>{while(parent.get(t)!==t){parent.set(t,parent.get(parent.get(t)));t=parent.get(t);}return t;};
 for(const w of circuit.wires){const a=find(w.from),b=find(w.to);if(a!==b)parent.set(a,b);}
 const groups=new Map();
 for(const t of [...parent.keys()].sort()){const r=find(t);if(!groups.has(r))groups.set(r,[]);groups.get(r).push(t);}
 const nets=[...groups.values()].map((terminalIds,i)=>({id:"N"+(i+1),terminalIds}));
 return{ok:true,nets,netOf:Object.fromEntries(nets.flatMap(n=>n.terminalIds.map(t=>[t,n.id]))),diagnostics:[]};
}
function serializeCircuit(circuit){
 const v=validateCircuit(circuit);if(!v.valid)return{ok:false,json:null,diagnostics:v.diagnostics};
 return{ok:true,json:canonical(circuit),diagnostics:[]};
}
function deserializeCircuit(json){
 if(typeof json!=="string")return resultFor(null,[diagnostic("INVALID_JSON_INPUT","La entrada debe ser una cadena JSON.","$")]);
 let value;try{value=JSON.parse(json);}catch(e){return resultFor(null,[diagnostic("INVALID_JSON","JSON no válido: "+e.message,"$")]);}
 for(let i=0;isPlainObject(value)&&own(MIGRATIONS,String(value.schemaVersion))&&i<10;i++)value=MIGRATIONS[value.schemaVersion](value);
 const v=validateCircuit(value);return resultFor(value,v.diagnostics);
}
function getCircuitRevision(circuit){
 const v=validateCircuit(circuit);if(!v.valid)return{ok:false,revision:null,diagnostics:v.diagnostics};
 return{ok:true,revision:revisionOf(circuit),diagnostics:[]};
}
/**
 * Circuito completo a partir de una descripción corta:
 *   composeCircuit({name, parts: [[tipo, id, propiedades, metadata], …], wires: [["R1:1", "D1:0"], …]})
 * Cada terminal es el id de la pieza y su posición. Devuelve {ok, circuit, diagnostics}, como las demás operaciones.
 */
function composeCircuit({id="circuit-1",name="Circuito",parts=[],wires=[],metadata={}}={}){
 const c=emptyCircuit({id,name,metadata});
 for(const p of parts){
  if(!Array.isArray(p)||!catalog.typeOf(p[0]))return resultFor(null,[diagnostic("UNKNOWN_COMPONENT_TYPE","Tipo de componente desconocido: "+String(Array.isArray(p)?p[0]:p),"$.parts")]);
  const [type,pid,properties,extra]=p,item=catalog.build(type,String(pid),String(pid),properties||(type==="pin"?{state:"input"}:{}));
  if(extra)item.metadata=cloneJson(extra);c.components.push(item);
 }
 c.wires=wires.map((w,i)=>({id:"w"+(i+1),from:Array.isArray(w)?w[0]:w,to:Array.isArray(w)?w[1]:null}));
 return resultFor(c,validateCircuit(c).diagnostics);
}
const api={SCHEMA_VERSION,composeCircuit,createCircuit,addComponent,removeComponent,connectTerminals,disconnectTerminals,buildNetlist,validateCircuit,serializeCircuit,deserializeCircuit,getCircuitRevision};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
root.E1Circuit=api;
})(typeof globalThis!=="undefined"?globalThis:this);
// ---------- motor/e1/calculo.js
(function(root){"use strict";
/**
 * Motor E1 · cálculo. Una sola función para continua y alterna, con el mismo formato de resultado.
 *
 * solve(circuit) → {
 *   ok, status, mode, frequency, revision,
 *   source: {voltage, current, power, impedance},      magnitudes {value, phaseDeg}
 *   components: {id: {voltage, current, power, conducting?, control?, region?}},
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
 * Diodo, LED y transistor (solo en continua): tramos rectos. Se busca en qué tramo está cada uno cambiando el primero que
 * incumple su condición (regla de Murty), que siempre termina con resistencias y diodos. Con transistores podría no terminar:
 * entonces se prueban todas las combinaciones.
 * Pin de una placa con resistencia interna: pullup, al positivo; pulldown, al negativo.
 * Pin de una placa: en HIGH queda unido al positivo de la fuente principal y en LOW a su negativo; como entrada no conduce.
 * Una pila independiente que no comparte ningún punto con la fuente forma su propia isla, con sus propias tensiones.
 */
const node=typeof module!=="undefined"&&module.exports;
const catalog=node?require("./catalogo.js"):root.E1Catalog,contract=node?require("./circuito.js"):root.E1Circuit;
const VERSION="1.3.0";
const add=(a,b)=>({re:a.re+b.re,im:a.im+b.im}),sub=(a,b)=>({re:a.re-b.re,im:a.im-b.im});
const mul=(a,b)=>({re:a.re*b.re-a.im*b.im,im:a.re*b.im+a.im*b.re});
const div=(a,b)=>{const d=b.re*b.re+b.im*b.im;return{re:(a.re*b.re+a.im*b.im)/d,im:(a.im*b.re-a.re*b.im)/d};};
const abs=a=>Math.hypot(a.re,a.im),deg=a=>a.re===0&&a.im===0?0:Math.atan2(a.im,a.re)*180/Math.PI;
const ZERO={re:0,im:0};

/** Curvas típicas, no de un modelo concreto: LDR de 10 kΩ a 10 lx con pendiente 0,7; NTC de 10 kΩ a 25 °C con B = 3950 K. */
const ldrResistance=lux=>10000*Math.pow(lux/10,-.7);
const ntcResistance=celsius=>10000*Math.exp(3950*(1/(celsius+273.15)-1/298.15));
const PULLUP=35000; // resistencia interna de INPUT_PULLUP en un ATmega328P: el fabricante da entre 20 y 50 kΩ. Otra placa la pone en metadata.pullup
const SERVO_SUPPLY=500,SERVO_SIGNAL=1e5; // servo en reposo, orientativo: 10 mA a 5 V y una entrada que casi no consume
/** Resistencia de los componentes resistivos, o null. */
function resistanceOf(c){
 const p=c.properties;
 return c.type==="resistor"?p.resistance:c.type==="ldr"?ldrResistance(p.illuminance):c.type==="ntc"?ntcResistance(p.temperature):c.type==="motor"?p.ratedVoltage/p.ratedCurrent:c.type==="pin"&&(p.state==="pullup"||p.state==="pulldown")?(c.metadata&&c.metadata.pullup>0?c.metadata.pullup:PULLUP):null;
}
function admittance(c,omega){
 const r=resistanceOf(c),p=c.properties;
 if(r!==null)return{re:1/r,im:0};
 if(c.type==="capacitor")return{re:0,im:omega*p.capacitance};
 return{re:0,im:-1/(omega*p.inductance)};
}
const isDiode=c=>c.type==="diode"||c.type==="led",isSwitch=c=>c.type==="switch"||c.type==="button",isMeter=c=>c.type==="voltmeter",isPin=c=>c.type==="pin";
/** Conductor ideal en este momento. */
const isConductor=c=>(isSwitch(c)&&c.properties.closed)||c.type==="ammeter"||(isPin(c)&&(c.properties.state==="high"||c.properties.state==="low"));
const isOpen=c=>(isSwitch(c)&&!c.properties.closed)||isMeter(c)||(isPin(c)&&c.properties.state==="input");
const V_BE=.7,V_CE_SAT=.2; // transistor como interruptor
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

 const netOf=contract.buildNetlist(circuit).netOf,[srcP,srcN]=src.terminals.map(t=>netOf[t.id]);
 const ends=c=>isPin(c)?[netOf[c.terminals[0].id],c.properties.state==="high"||c.properties.state==="pullup"?srcP:srcN]:c.terminals.map(t=>netOf[t.id]);
 const passive=circuit.components.filter(c=>c!==src),supplies=passive.filter(c=>c.type==="supply");
 const supported=c=>catalog.typeOf(c.type).modes.includes(mode);
 const pairs=c=>{const e=ends(c);return e.slice(1).map(n=>[e[0],n]);};

 // Solo cuenta lo que está unido a alguna fuente por cables o componentes; lo demás no tiene corriente
 const touched=reach([srcP,srcN,...supplies.flatMap(ends)],passive.filter(c=>!isOpen(c)).flatMap(pairs)),reached=passive.filter(c=>ends(c).some(n=>touched.has(n)));
 const wired=c=>circuit.wires.some(w=>c.terminals.some(t=>t.id===w.from||t.id===w.to));
 const missing=reached.find(c=>!supported(c)&&wired(c));
 if(missing){
  const t=catalog.typeOf(missing.type),why=t.modes.length?UNSUPPORTED[mode]:"todavía no tiene cálculo";
  return stop("unsupported","NO_MODEL","Sin lecturas: "+(missing.reference.startsWith(t.label)?"":t.label+" ")+missing.reference+" "+why+". Quita la pieza o sus cables.",[missing.id]);
 }

 // --- Cada componente se descompone en elementos: admitancias, conductores ideales, uniones (diodos y pilas) y transistores
 const omega=ac?2*Math.PI*src.properties.frequency:0,edges=[],ideals=[],gates=[],npn=[];
 for(const c of passive){
  if(!supported(c)||isOpen(c))continue;
  const [a,b,k]=ends(c),p=c.properties;
  if(isConductor(c))ideals.push({c,a,b});
  else if(isDiode(c))gates.push({c,a,b,drop:p.forwardVoltage,on:false});
  else if(c.type==="supply")gates.push({c,a,b,drop:p.voltage,on:true,fixed:true});
  else if(c.type==="transistor")npn.push({c,a,b,k,gain:p.gain,region:"off"});
  else if(c.type==="potentiometer")for(const [x,y,part] of [[a,k,p.position],[k,b,1-p.position]]){if(part<1e-9)ideals.push({c,a:x,b:y});else edges.push({c,a:x,b:y,y:{re:1/(p.resistance*part),im:0}});}
  else if(c.type==="servo")edges.push({c,a,b,y:{re:1/SERVO_SUPPLY,im:0}},{c,a:k,b,y:{re:1/SERVO_SIGNAL,im:0}});
  else edges.push({c,a,b,y:admittance(c,omega)});
 }
 const ideal=groups();ideals.forEach(e=>ideal.join(e.a,e.b));
 const at=ideal.find,P=at(srcP),N=at(srcN);
 if(P===N){
  // ¿Desaparece el cortocircuito sin los pines? Entonces son ellos los que lo cierran
  const rest=groups();ideals.forEach(e=>{if(!isPin(e.c))rest.join(e.a,e.b);});
  if(rest.find(srcP)!==rest.find(srcN)){
   const hot=ideals.filter(e=>isPin(e.c)&&circuit.wires.some(w=>w.from===e.c.terminals[0].id||w.to===e.c.terminals[0].id)&&[srcP,srcN,...ideals.filter(x=>x!==e&&isPin(x.c)).map(x=>x.a)].some(n=>rest.find(n)===rest.find(e.a))).map(e=>e.c);
   return stop("short","PIN_SHORTED","Cortocircuito en la placa: "+hot.map(c=>c.reference+" está en "+(c.properties.state==="high"?"HIGH":"LOW")).join(" y ")+", sin ninguna resistencia que lo proteja. En una placa real se estropearía.",hot.map(c=>c.id));
  }
  const culprit=srcP!==srcN?ideals.filter(e=>e.c.type==="ammeter").map(e=>e.c):[];
  return stop("short","SOURCE_SHORTED","La fuente está en cortocircuito: hay un camino sin ninguna resistencia entre sus dos bornes."+(culprit.length?" Un amperímetro se conecta en serie, nunca entre los dos polos.":" Revisa las conexiones."),culprit.map(c=>c.id));
 }
 const bound=groups();bound.join(P,N);
 for(const g of gates)if(g.fixed){
  if(at(g.a)===at(g.b))return stop("short","SOURCE_SHORTED",g.c.reference+" está en cortocircuito: hay un camino sin ninguna resistencia entre sus dos bornes. Revisa las conexiones.",[g.c.id]);
  if(!bound.join(at(g.a),at(g.b)))return stop("short","SOURCES_CONFLICT",g.c.reference+" está en paralelo con otra fuente, sin nada que limite la corriente entre ellas. Une solo los negativos.",[g.c.id]);
 }
 // Las pilas son ideales: los nodos que unen van juntos, cada uno con su desnivel. Así no aportan error de redondeo
 const base0=new Map(),cells=gates.filter(g=>g.fixed);
 for(const n of [P,N,...cells.flatMap(g=>[at(g.a),at(g.b)])]){
  if(base0.has(n))continue;base0.set(n,{root:n,off:0});
  for(const q=[n];q.length;){const m=q.pop(),o=base0.get(m).off;
   for(const g of cells)for(const [x,y,s] of [[at(g.a),at(g.b),-1],[at(g.b),at(g.a),1]])if(x===m&&!base0.has(y)){base0.set(y,{root:n,off:o+s*g.drop});q.push(y);}}
 }
 const root=n=>base0.has(n)?base0.get(n).root:n,off=n=>base0.has(n)?base0.get(n).off:0;
 const top=Math.max(0,...edges.map(e=>abs(e.y))),peak=E+gates.reduce((m,g)=>g.fixed?m+g.drop:m,0);
 const onBase=q=>q.region!=="off";

 /**
  * Tensión de cada nodo y isla a la que pertenece. `leak` deja pasar una fuga por lo que está cortado: solo sirve para decidir
  * los tramos. `known` da la referencia de las islas sin la fuente principal. Devuelve null si el sistema es singular.
  */
 function voltages(leak,known){
  const used=[],link=(a,b,y,drop=0)=>{a=at(a);b=at(b);used.push({a:root(a),b:root(b),y,i0:y.re*(drop-off(a)+off(b))});},put=(a,b,g,drop)=>link(a,b,{re:g,im:0},drop),controlled=[];
  for(const e of edges)link(e.a,e.b,e.y);
  for(const g of gates)if(g.fixed)continue;else if(g.on)put(g.a,g.b,G_ON,g.drop);else if(leak)put(g.a,g.b,G_OFF);
  for(const q of npn){
   if(onBase(q))put(q.k,q.b,G_ON,V_BE);else if(leak)put(q.k,q.b,G_OFF);
   if(q.region==="sat")put(q.a,q.b,G_ON,V_CE_SAT);else if(leak||q.region==="active")put(q.a,q.b,leak?G_OFF:0);
   if(q.region==="active")controlled.push({c:root(at(q.a)),e:root(at(q.b)),b:root(at(q.k)),gm:q.gain*G_ON,drop:V_BE-off(at(q.k))+off(at(q.b))});
  }
  const links=used.map(e=>[e.a,e.b]),fixed=new Map([[P,volts],[N,ZERO]]),island=new Map();
  const claim=start=>{for(const n of reach(start,links))island.set(n,start[0]);};
  claim([P,N]);
  for(const g of cells){const r=root(at(g.b));if(!island.has(r)){fixed.set(r,known?known.get(r):ZERO);claim([r]);}}
  const inner=[...island.keys()].filter(n=>!fixed.has(n)),index=new Map(inner.map((n,i)=>[n,i])),size=inner.length;
  const A=Array.from({length:size},()=>Array.from({length:size+1},()=>ZERO));
  const term=(row,n,y)=>{if(index.has(n)){const j=index.get(n);A[row][j]=add(A[row][j],y);}else if(fixed.has(n))A[row][size]=sub(A[row][size],mul(y,fixed.get(n)));};
  const neg=y=>({re:-y.re,im:-y.im});
  for(const e of used){
   if(!island.has(e.a)||e.a===e.b)continue;
   for(const [n,other,sign] of [[e.a,e.b,1],[e.b,e.a,-1]]){
    if(!index.has(n))continue;const i=index.get(n);term(i,n,e.y);term(i,other,neg(e.y));
    if(e.i0)A[i][size]=add(A[i][size],{re:sign*e.i0,im:0});
   }
  }
  for(const q of controlled)for(const [n,sign] of [[q.c,1],[q.e,-1]]){ // I_C = ganancia · I_B, del colector al emisor
   if(q.c===q.e||!index.has(n))continue;const i=index.get(n),g=sign*q.gm;
   term(i,q.b,{re:g,im:0});term(i,q.e,{re:-g,im:0});A[i][size]=add(A[i][size],{re:g*q.drop,im:0});
  }
  // Todos los nodos tienen referencia: en alterna solo hay singularidad si unas reactancias anulan a otras
  const x=gauss(A,ac?1e-12*top:0);if(!x)return null;
  const V=new Map(fixed);inner.forEach((n,i)=>V.set(n,x[i]));
  for(const [n,{root:r,off:o}] of base0)if(n!==r&&V.has(r)){V.set(n,add(V.get(r),{re:o,im:0}));island.set(n,island.get(r));}
  return{V,island};
 }
 let now;
 const drop=(a,b)=>now.V.get(at(a)).re-now.V.get(at(b)).re,known=(...n)=>n.every(x=>now.V.has(at(x)));
 /** Tramo que le corresponde a un elemento según las tensiones actuales, o null si el suyo ya es el correcto. */
 const correction=d=>{
  if(d.region===undefined){
   if(d.fixed||!known(d.a,d.b))return null;
   const v=drop(d.a,d.b)-d.drop;return d.on?(v<-1e-12?{on:false}:null):v>1e-9?{on:true}:null;
  }
  if(!known(d.a,d.b,d.k))return null;
  const base=drop(d.k,d.b)-V_BE,ce=drop(d.a,d.b)-V_CE_SAT,r=d.region;
  if(r==="off")return base>1e-9?{region:"active"}:null;
  if(base<-1e-12)return{region:"off"};
  if(r==="active")return ce<-1e-9?{region:"sat"}:null;
  if(r==="sat")return ce<-1e-12?{region:"starved"}:ce>d.gain*base*(1+1e-9)+1e-12?{region:"active"}:null;
  return ce>1e-9?{region:"sat"}:null; // "starved": hay corriente de base, pero el colector no tiene de dónde tomarla
 };
 const devices=[...gates.filter(g=>!g.fixed),...npn];
 if(gates.length||npn.length){
  const settle=()=>{now=voltages(true);return now?devices.map(d=>[d,correction(d)]).find(x=>x[1]):[null,null];};
  let turns=0,bad=settle();
  for(;bad&&bad[0]&&turns<600;turns++){Object.assign(bad[0],bad[1]);bad=settle();}
  if(bad){
   const options=devices.map(d=>d.region===undefined?[{on:false},{on:true}]:["off","active","sat","starved"].map(region=>({region}))),total=options.reduce((n,o)=>n*o.length,1);
   for(let k=0;bad&&total<=4096&&k<total;k++){let q=k;devices.forEach((d,i)=>{Object.assign(d,options[i][q%options[i].length]);q=Math.floor(q/options[i].length);});bad=settle();}
   if(bad)return stop("unsupported","NOT_CONVERGED","El banco no ha podido determinar cómo trabajan los diodos y transistores de este circuito.",devices.map(d=>d.c.id));
  }
  // Sin nada que limite la corriente: de un borne a otro de una fuente solo hay uniones que conducen y otras fuentes
  const always=[...gates.filter(g=>g.on&&!g.fixed).map(g=>({c:g.c,a:g.a,b:g.b})),...npn.filter(onBase).map(q=>({c:q.c,a:q.k,b:q.b}))];
  for(const s of [{a:srcP,b:srcN},...gates.filter(g=>g.fixed)]){
   const free=groups();always.forEach(e=>free.join(at(e.a),at(e.b)));if(s.a!==srcP)free.join(P,N);gates.filter(g=>g.fixed&&g!==s).forEach(g=>free.join(at(g.a),at(g.b)));
   if(free.find(at(s.a))!==free.find(at(s.b)))continue;
   const hot=[...new Set(always.filter(e=>free.find(at(e.a))===free.find(at(s.a))).map(e=>e.c))];
   return stop("short","NO_CURRENT_LIMIT","Nada limita la corriente de "+hot.map(c=>c.reference).join(", ")+": se quemaría al instante. Añade una resistencia en serie.",hot.map(c=>c.id));
  }
  const exact=voltages(false,now.V);if(exact)now={V:new Map([...now.V,...exact.V]),island:now.island,solid:exact.island};
 }else now=voltages(false);
 if(!now)return stop("resonance","UNDAMPED_RESONANCE","Resonancia sin resistencia: con L y C ideales la corriente o la tensión serían infinitas. Añade una resistencia o cambia la frecuencia.");

 const quantity=z=>z===null?null:ac?{value:abs(z),phaseDeg:deg(z)}:{value:z.re,phaseDeg:0};
 const powerOf=(v,i)=>{ // S = V · I*
  if(v===null||i===null)return{active:0,reactive:0,apparent:0,factor:null};
  const clean=(x,s)=>Math.abs(x)<=1e-12*s?0:x,apparent=abs(v)*abs(i);
  const active=clean(v.re*i.re+v.im*i.im,apparent),reactive=clean(v.im*i.re-v.re*i.im,apparent);
  return{active,reactive,apparent,factor:ac&&apparent?active/apparent:null};
 };
 const components={},diagnostics=[],note=(code,message,severity,ids)=>diagnostics.push({code,message,severity,componentIds:ids});
 const set=(c,v,i,extra)=>{components[c.id]={voltage:quantity(v),current:quantity(i),power:powerOf(v,i),...extra};};
 const between=(a,b)=>{a=at(a);b=at(b);if(a===b)return ZERO;if(!now.V.has(a)||!now.V.has(b)||now.island.get(a)!==now.island.get(b))return null;
  const v=sub(now.V.get(a),now.V.get(b));return abs(v)<=1e-13*peak?ZERO:v;}; // por debajo es redondeo entre nodos a la misma tensión

 // Corriente que sale de cada nodo por los elementos con modelo; el resto la llevan los conductores ideales
 const out=new Map(),flow=(n,i)=>out.set(n,add(out.get(n)||ZERO,i)),through=new Map();let largest=0;
 const carry=(e,i)=>{flow(e.a,i);flow(e.b,sub(ZERO,i));largest=Math.max(largest,abs(i));through.set(e,i);};
 const real=x=>({re:x,im:0});
 for(const e of edges)carry(e,mul(between(e.a,e.b)||ZERO,e.y));
 const DUST=1e-10; // A: por debajo es redondeo, no corriente
 for(const g of gates){if(g.fixed)continue;const i=g.on&&known(g.a,g.b)?(drop(g.a,g.b)-g.drop)*G_ON:0;if(i<DUST)g.on=false;carry(g,g.on?real(i):ZERO);}
 for(const q of npn){
  let ib=onBase(q)?(drop(q.k,q.b)-V_BE)*G_ON:0;if(ib<DUST){ib=0;q.region="off";}
  const ic=q.region==="active"?q.gain*ib:q.region==="sat"?Math.max(0,(drop(q.a,q.b)-V_CE_SAT)*G_ON):0;
  if(q.region==="sat"&&ic<DUST)q.region="starved";
  flow(q.a,real(ic));flow(q.k,real(ib));flow(q.b,real(-ic-ib));largest=Math.max(largest,ic,ib);q.ib=ib;q.ic=ic;
 }
 // Corriente de la fuente: lo que sale por todo lo unido a su borne positivo, directamente o a través de otras pilas
 const plusSide=reach([P],cells.map(g=>[at(g.a),at(g.b)]));
 let total=ZERO;for(const [n,i] of out)if(plusSide.has(at(n)))total=add(total,i);
 const blocked=abs(total)<=1e-12*largest;if(blocked)total=ZERO;
 flow(srcP,sub(ZERO,total));flow(srcN,total);

 // Conductores ideales. Si hay otro camino ideal en paralelo, el reparto no se puede determinar
 const looped=ideals.filter(e=>{const rest=groups();ideals.forEach(x=>{if(x!==e)rest.join(x.a,x.b);});return rest.find(e.a)===rest.find(e.b);});
 const knot=groups();looped.forEach(e=>knot.join(e.a,e.b));
 const bridges=[...ideals.filter(e=>!looped.includes(e)),...cells];
 for(const e of bridges){ // lo que entra por `a` es todo lo que sale del lado de `b`
  const side=reach([knot.find(e.b)],bridges.filter(x=>x!==e).map(x=>[knot.find(x.a),knot.find(x.b)]));
  let i=ZERO;for(const [n,x] of out)if(side.has(knot.find(n)))i=add(i,x);
  through.set(e,abs(i)<=Math.max(1e-11*largest,gates.length||npn.length?DUST:0)?ZERO:i);
 }
 // --- Lectura de cada componente
 for(const c of passive){
  if(!supported(c))continue;
  const [a,b,k]=ends(c),own=[...edges,...ideals,...gates].filter(e=>e.c===c);
  if(c.type==="potentiometer"){ // la corriente que entra por A y la que sale por el cursor
   const [x,y]=[own.find(e=>e.a===a&&e.b===k),own.find(e=>e.a===k&&e.b===b&&e!==own.find(q=>q.a===a&&q.b===k))].map(e=>e&&through.has(e)?through.get(e):null);
   const v1=between(a,k),v2=between(k,b),p1=powerOf(v1,x),p2=powerOf(v2,y);
   set(c,between(a,b),x,{control:{voltage:quantity(v2),current:quantity(x&&y?sub(y,x):null)}});
   components[c.id].power={active:p1.active+p2.active,reactive:p1.reactive+p2.reactive,apparent:p1.apparent+p2.apparent,factor:null};
  }else if(c.type==="transistor"){
   const q=npn.find(x=>x.c===c),ce=between(a,b),be=between(k,b);
   set(c,ce,real(q.ic),{region:{active:"active",sat:"saturated",off:"off",starved:"off"}[q.region],control:{voltage:quantity(be),current:quantity(real(q.ib))}});
   const w=(ce?ce.re:0)*q.ic+(be?be.re:0)*q.ib;components[c.id].power={active:w,reactive:0,apparent:Math.abs(w),factor:null};
  }else if(isPin(c)){ // tensión respecto a GND y corriente que sale del pin hacia el circuito
   const e=own[0],i=e?(through.has(e)?through.get(e):null):ZERO,v=between(a,srcN);
   set(c,v,i===null?null:sub(ZERO,i));components[c.id].power=powerOf(between(a,b),i);
  }else if(c.type==="servo"){
   const [main,signal]=own.map(e=>through.get(e)),v=between(a,b),s=between(k,b),p1=powerOf(v,main),p2=powerOf(s,signal);
   set(c,v,main,{control:{voltage:quantity(s),current:quantity(signal)}});components[c.id].power={active:p1.active+p2.active,reactive:0,apparent:p1.apparent+p2.apparent,factor:null};
  }else if(isOpen(c))set(c,between(a,b),ZERO);
  else{const e=own[0],v=between(a,b);set(c,isConductor(c)?ZERO:v||ZERO,through.has(e)?through.get(e):null,isDiode(c)?{conducting:e.on}:undefined);}
 }

 // --- Avisos
 const es=(x,d=2)=>String(Number(x.toFixed(d))).replace(".",","),limitsOf=c=>catalog.typeOf(c.type).limits;
 const path=reach([P],[...edges.map(e=>[e.a,e.b]),...gates.map(g=>[g.a,g.b]),...npn.flatMap(q=>[[q.a,q.b],[q.k,q.b]])].map(p=>p.map(at))).has(N);
 if(!path)note("OPEN_CIRCUIT","Circuito abierto: no hay un camino de componentes entre los dos bornes de la fuente, así que no circula corriente por ella.","warning",[]);
 else if(blocked&&largest>0&&ac)note("PARALLEL_RESONANCE","Resonancia paralelo ideal: la corriente circula entre L y C, la fuente no entrega corriente y la impedancia es infinita.","info",[]);
 const protects=g=>passive.some(m=>m.type==="motor"&&ends(m).every(n=>[at(g.a),at(g.b)].includes(at(n)))); // en paralelo con un motor, en inversa es su sitio
 for(const g of gates){
  if(g.fixed||!reached.includes(g.c))continue;
  const r=components[g.c.id],i=r.current.value,v=r.voltage.value,limits=limitsOf(g.c);
  if(g.on&&limits&&i>limits.recommended*(1+1e-6)){
   const burnt=i>limits.absolute*(1+1e-6);
   note(burnt?"LED_BURNT":"LED_OVERCURRENT","Por "+g.c.reference+" pasan "+es(i*1000,1)+" mA, más de los "+limits.recommended*1000+" mA recomendados: "+(burnt?"se quemaría":"durará poco")+". Aumenta la resistencia en serie.","warning",[g.c.id]);
  }else if(!g.on&&v<-1e-6&&g.c.type==="led")note("DIODE_REVERSED",g.c.reference+" no conduce: está al revés. La corriente solo pasa del ánodo al cátodo.","info",[g.c.id]);
  else if(!g.on&&v<-1e-6&&!protects(g))note("DIODE_REVERSED",g.c.reference+" no conduce: está polarizado en inversa.","info",[g.c.id]);
  else if(!g.on&&v>1e-6&&path)note("DIODE_BELOW_DROP",g.c.reference+" no conduce: le llegan "+es(v)+" V y necesita "+es(g.drop)+" V.","info",[g.c.id]);
 }
 for(const q of npn){
  if(q.region==="active"&&q.ic>1e-6)note("TRANSISTOR_ACTIVE",q.c.reference+" conduce a medias: entre colector y emisor quedan "+es(components[q.c.id].voltage.value)+" V y se calienta. Para usarlo como interruptor, reduce la resistencia de base.","warning",[q.c.id]);
  if(q.region==="starved"&&q.ib>1e-9)note("TRANSISTOR_NO_LOAD",q.c.reference+" recibe corriente en la base, pero al colector no le llega corriente.","info",[q.c.id]);
 }
 for(const c of passive)if(c.type==="motor"&&components[c.id]&&Math.abs(components[c.id].voltage.value)>1.25*c.properties.ratedVoltage)
  note("MOTOR_OVERVOLTAGE",c.reference+" recibe "+es(Math.abs(components[c.id].voltage.value))+" V y es de "+es(c.properties.ratedVoltage)+" V: se calentaría demasiado.","warning",[c.id]);
 for(const e of looped)if(e.c.type==="ammeter")note("AMMETER_BYPASSED",e.c.reference+" no puede medir: hay un cable o un contacto cerrado en paralelo con él. Conéctalo en serie.","warning",[e.c.id]);
 for(const c of passive)if(isMeter(c)&&wired(c)&&components[c.id].voltage===null)note("VOLTMETER_FLOATING",c.reference+" no puede medir: sus puntas no están en el mismo circuito.","info",[c.id]);
 const adrift=passive.filter(c=>!isMeter(c)&&!isPin(c)&&!reached.includes(c)&&wired(c));
 if(adrift.length)note("ISOLATED_COMPONENTS","Hay piezas con cables que no llegan a la fuente: "+adrift.map(c=>c.reference).join(", ")+". Por ellas no pasa corriente.","warning",adrift.map(c=>c.id));
 const solid=now.solid||now.island,apart=supplies.filter(c=>wired(c)&&solid.get(at(ends(c)[1]))!==solid.get(P));
 if(apart.length&&reached.some(c=>!supplies.includes(c)&&ends(c).some(n=>solid.get(at(n))===solid.get(P))&&wired(c)))
  note("NO_COMMON_GROUND",apart.map(c=>c.reference).join(", ")+" no comparte ningún punto con la fuente principal. Si los dos circuitos deben trabajar juntos, une sus negativos (masa común).","warning",apart.map(c=>c.id));

 const z=blocked?null:div(volts,total);
 return{...base,ok:true,status:path?"solved":"open",components,diagnostics,
  source:{voltage:quantity(volts),current:quantity(total),power:powerOf(volts,total),
   impedance:z?{real:z.re,imaginary:z.im,magnitude:abs(z),phaseDeg:deg(z)}:{real:null,imaginary:null,magnitude:Infinity,phaseDeg:null}}};
}
const api={VERSION,solve,resistanceOf};
if(node)module.exports=api;
root.E1Solver=api;
})(typeof globalThis!=="undefined"?globalThis:this);
// ---------- motor/a1/placas.js
(function(root){"use strict";
/** Motor A1 · catálogo de placas: pines, capacidades y límites declarados por el fabricante. */
const SCHEMA_VERSION="1.0.0";
const CAPABILITIES=["digital-input","digital-output","analog-input","pwm-output","uart-rx","uart-tx","external-interrupt","spi-ss","spi-mosi","spi-miso","spi-sck","i2c-sda","i2c-scl"];
const SOURCE="https://store.arduino.cc/products/arduino-uno-rev3";
const PINS=[];
function pin(id,name,number,capabilities,extra={}){return{id,name,number,kind:"signal",capabilities,voltage:{min:0,max:5,unit:"V",status:"documented-board-logic-level"},current:{recommended:20,absoluteMaximum:40,unit:"mA",status:"recommended-and-damage-limit"},...extra};}
for(let n=0;n<=13;n++){
 const caps=["digital-input","digital-output"];
 if([3,5,6,9,10,11].includes(n))caps.push("pwm-output");
 if(n===0)caps.push("uart-rx");
 if(n===1)caps.push("uart-tx");
 if(n===2||n===3)caps.push("external-interrupt");
 if(n===10)caps.push("spi-ss");
 if(n===11)caps.push("spi-mosi");
 if(n===12)caps.push("spi-miso");
 if(n===13)caps.push("spi-sck");
 PINS.push(pin("D"+n,"D"+n,n,caps,{...(n===13?{builtInLed:true}:{})}));
}
for(let n=0;n<=5;n++){
 const caps=["digital-input","digital-output","analog-input"];
 if(n===4)caps.push("i2c-sda");
 if(n===5)caps.push("i2c-scl");
 PINS.push(pin("A"+n,"A"+n,14+n,caps,{adc:{resolutionBits:10,defaultReferenceVoltage:5,unit:"V"}}));
}

const UNO={
 id:"arduino.uno.rev3",schemaVersion:SCHEMA_VERSION,manufacturer:"Arduino",model:"Uno Rev3",architecture:"AVR",cpu:"ATmega328P",clockHz:16000000,
 logicVoltage:{value:5,unit:"V",status:"documented"},
 inputVoltage:{recommended:{min:7,max:12},absolute:{min:6,max:20},unit:"V",status:"documented"},
 memory:{flashBytes:32768,sramBytes:2048,eepromBytes:1024,bootloaderBytes:512,status:"documented"},
 pins:PINS,
 sources:[{url:SOURCE,publisher:"Arduino",title:"Arduino UNO Rev3 — technical specifications and pin functions",accessed:"2026-12-17"}]
};

/**
 * Raspberry Pi Pico (RP2040). Sus programas los ejecuta motor/mp/micropython.js, no A1.
 * `limits`: tensión que admite un pin (V), corriente total que entregan o que reciben los pines (A), la recomendada para la salida de
 * 3,3 V (A) y resistencia interna de pull-up (Ω, el centro del margen de 50 a 80 kΩ). El fabricante no da un máximo por pin: 12 mA es
 * la mayor corriente con la que garantiza los niveles de salida, y 50 mA, el total del chip.
 */
const PICO_SOURCES=[
 {url:"https://datasheets.raspberrypi.com/pico/pico-datasheet.pdf",publisher:"Raspberry Pi",title:"Raspberry Pi Pico Datasheet — pinout and power",accessed:"2026-12-30"},
 {url:"https://datasheets.raspberrypi.com/rp2040/rp2040-datasheet.pdf",publisher:"Raspberry Pi",title:"RP2040 Datasheet — pin specifications",accessed:"2026-12-30"}
];
const PICO={
 id:"raspberrypi.pico",schemaVersion:SCHEMA_VERSION,manufacturer:"Raspberry Pi",model:"Pico",architecture:"RP2040",cpu:"RP2040",clockHz:133000000,
 logicVoltage:{value:3.3,unit:"V",status:"documented"},
 inputVoltage:{recommended:{min:1.8,max:5.5},absolute:{min:1.8,max:5.5},unit:"V",status:"documented"},
 memory:{flashBytes:2097152,sramBytes:270336,eepromBytes:0,status:"documented"},
 limits:{pinVoltage:{min:-.3,max:3.6},pinsTotal:.05,supply:.3,pullup:65000},
 pins:[...Array(23).keys(),26,27,28].map(n=>({id:"GP"+n,name:"GP"+n,number:n,kind:"signal",
  capabilities:["digital-input","digital-output",...(n>=26?["analog-input"]:[]),"pwm-output","external-interrupt",...(n===0?["uart-tx"]:n===1?["uart-rx"]:[])],
  voltage:{min:0,max:3.3,unit:"V",status:"documented-board-logic-level"},current:{recommended:12,absoluteMaximum:50,unit:"mA",status:"output-level-test-and-chip-total"},
  ...(n>=26?{adc:{resolutionBits:12,defaultReferenceVoltage:3.3,unit:"V"}}:{})})),
 sources:PICO_SOURCES
};
const BOARDS=[UNO,PICO];
function isObject(v){return v!==null&&typeof v==="object"&&!Array.isArray(v);}
function clone(v){return JSON.parse(JSON.stringify(v));}
function diag(code,message,path){return{code,message,path,severity:"error"};}
function validateBoardProfile(profile){
 const errors=[];
 if(!isObject(profile))return{valid:false,diagnostics:[diag("INVALID_PROFILE","El perfil debe ser un objeto.","$")]};
 const required=["id","schemaVersion","manufacturer","model","architecture","cpu","clockHz","logicVoltage","inputVoltage","memory","pins","sources"];
 for(const k of required)if(!Object.prototype.hasOwnProperty.call(profile,k))errors.push(diag("REQUIRED_FIELD","Falta el campo obligatorio "+k,"$."+k));
 const allowed=[...required,"limits"];
 for(const k of Object.keys(profile))if(!allowed.includes(k))errors.push(diag("UNKNOWN_FIELD","Campo no reconocido: "+k,"$."+k));
 for(const k of ["id","manufacturer","model","architecture","cpu"])if(typeof profile[k]!=="string"||!profile[k].trim())errors.push(diag("INVALID_STRING",k+" debe ser una cadena no vacía.","$."+k));
 if(profile.schemaVersion!==SCHEMA_VERSION)errors.push(diag("UNSUPPORTED_SCHEMA_VERSION","Versión no soportada.","$.schemaVersion"));
 if(!Number.isSafeInteger(profile.clockHz)||profile.clockHz<=0)errors.push(diag("INVALID_CLOCK","clockHz debe ser un entero positivo.","$.clockHz"));
 if(!isObject(profile.logicVoltage)||!Number.isFinite(profile.logicVoltage.value)||profile.logicVoltage.value<=0||profile.logicVoltage.unit!=="V")errors.push(diag("INVALID_LOGIC_VOLTAGE","Tensión lógica no válida.","$.logicVoltage"));
 if(!isObject(profile.inputVoltage)||!isObject(profile.inputVoltage.recommended)||!isObject(profile.inputVoltage.absolute))errors.push(diag("INVALID_INPUT_VOLTAGE","Deben declararse rangos recomendados y absolutos.","$.inputVoltage"));
 else{
  const r=profile.inputVoltage.recommended,a=profile.inputVoltage.absolute;
  if(![r.min,r.max,a.min,a.max].every(Number.isFinite)||r.min>r.max||a.min>a.max||a.min>r.min||a.max<r.max)errors.push(diag("INVALID_INPUT_RANGE","Los rangos de entrada no son coherentes.","$.inputVoltage"));
 }
 if(!isObject(profile.memory)||!["flashBytes","sramBytes","eepromBytes"].every(k=>Number.isSafeInteger(profile.memory[k])&&profile.memory[k]>=(k==="eepromBytes"?0:1)))errors.push(diag("INVALID_MEMORY","Memoria debe declarar flash, SRAM y EEPROM en bytes.","$.memory"));
 if(profile.limits!==undefined){const l=profile.limits,v=isObject(l)&&l.pinVoltage;if(!isObject(v)||!Number.isFinite(v.min)||!Number.isFinite(v.max)||v.min>=v.max||!["pinsTotal","supply","pullup"].every(k=>Number.isFinite(l[k])&&l[k]>0))errors.push(diag("INVALID_LIMITS","Los límites de la placa no son válidos.","$.limits"));}
 if(!Array.isArray(profile.pins))errors.push(diag("INVALID_PINS","pins debe ser una lista.","$.pins"));
 else{
  const ids=new Set(),numbers=new Set();
  profile.pins.forEach((p,i)=>{
   const path="$.pins["+i+"]";
   if(!isObject(p)){errors.push(diag("INVALID_PIN","El pin debe ser un objeto.",path));return;}
   for(const k of ["id","name","number","kind","capabilities"])if(!Object.prototype.hasOwnProperty.call(p,k))errors.push(diag("REQUIRED_FIELD","Falta "+k,path+"."+k));
   for(const k of ["id","name"])if(typeof p[k]!=="string"||!p[k].trim())errors.push(diag("INVALID_PIN_FIELD",k+" debe ser una cadena no vacía.",path+"."+k));
   if(ids.has(p.id))errors.push(diag("DUPLICATE_PIN_ID","Identificador de pin duplicado.",path+".id"));ids.add(p.id);
   if(!Number.isInteger(p.number)||p.number<0)errors.push(diag("INVALID_PIN_NUMBER","number debe ser entero no negativo.",path+".number"));
   else if(numbers.has(p.number))errors.push(diag("DUPLICATE_PIN_NUMBER","Número de pin duplicado.",path+".number"));else numbers.add(p.number);
   if(!Array.isArray(p.capabilities)||p.capabilities.some(c=>!CAPABILITIES.includes(c)))errors.push(diag("INVALID_CAPABILITY","Capacidad ausente o no reconocida.",path+".capabilities"));
   else if(new Set(p.capabilities).size!==p.capabilities.length)errors.push(diag("DUPLICATE_CAPABILITY","Capacidades duplicadas.",path+".capabilities"));
   if(p.capabilities&&p.capabilities.includes("pwm-output")&&!p.capabilities.includes("digital-output"))errors.push(diag("INCOMPATIBLE_CAPABILITY","PWM requiere salida digital declarada.",path+".capabilities"));
   if(p.voltage&&(!Number.isFinite(p.voltage.min)||!Number.isFinite(p.voltage.max)||p.voltage.min>p.voltage.max))errors.push(diag("INVALID_PIN_VOLTAGE","Rango de tensión del pin no válido.",path+".voltage"));
   if(p.current&&(!Number.isFinite(p.current.recommended)||!Number.isFinite(p.current.absoluteMaximum)||p.current.recommended<=0||p.current.absoluteMaximum<p.current.recommended))errors.push(diag("INVALID_PIN_CURRENT","Límites de corriente del pin no válidos.",path+".current"));
   if(p.adc&&(!Number.isInteger(p.adc.resolutionBits)||p.adc.resolutionBits<=0||!Number.isFinite(p.adc.defaultReferenceVoltage)))errors.push(diag("INVALID_ADC","Datos ADC no válidos.",path+".adc"));
  });
 }
 if(!Array.isArray(profile.sources)||profile.sources.length===0||profile.sources.some(s=>!isObject(s)||typeof s.url!=="string"||!/^https:\/\//.test(s.url)))errors.push(diag("INVALID_SOURCES","Se requiere al menos una fuente HTTPS identificable.","$.sources"));
 return{valid:errors.length===0,diagnostics:errors};
}
function listBoardProfiles(){return BOARDS.map(clone);}
function getBoardProfile(id){const found=BOARDS.find(b=>b.id===id);if(!found)return{ok:false,profile:null,diagnostics:[diag("BOARD_NOT_FOUND","No existe el perfil solicitado.","$.id")]};return{ok:true,profile:clone(found),diagnostics:[]};}
function getPinCapabilities(boardId,pinId){
 const found=getBoardProfile(boardId);if(!found.ok)return found;
 const p=found.profile.pins.find(x=>x.id===pinId);
 if(!p)return{ok:false,pin:null,diagnostics:[diag("PIN_NOT_FOUND","No existe el pin solicitado.","$.pinId")]};
 return{ok:true,pin:clone(p),diagnostics:[]};
}
const api={SCHEMA_VERSION,CAPABILITIES,listBoardProfiles,getBoardProfile,validateBoardProfile,getPinCapabilities};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
root.A1Boards=api;
})(typeof globalThis!=="undefined"?globalThis:this);
// ---------- motor/a1/programa.js
(function(root){"use strict";
/**
 * Motor A1 · lectura y comprobación de programas de Arduino (subconjunto de C++ para placas AVR de 8 bits).
 *
 *   check(source) → {ok, diagnostics:[{code, message, severity, line, column}], program}
 *
 * Si `ok` es false no hay programa. Lo que no se admite se rechaza con su línea: nunca se ejecuta a medias ni se ignora.
 * Los tipos tienen el tamaño real de la placa: int, 16 bits; long y float, 32. El programa resultante es una lista de
 * instrucciones sencillas para una pila, que ejecuta `ejecucion.js`.
 */
const VERSION="1.3.0",MAX_SOURCE=40000,SRAM=2048;

// ---------- Tipos ----------
const T={
 void:{size:0},bool:{size:1,int:true,max:1,min:0},char:{size:1,int:true,min:-128,max:127},i8:{size:1,int:true,min:-128,max:127},byte:{size:1,int:true,min:0,max:255},
 int:{size:2,int:true,min:-32768,max:32767},uint:{size:2,int:true,min:0,max:65535},long:{size:4,int:true,min:-2147483648,max:2147483647},ulong:{size:4,int:true,min:0,max:4294967295},
 float:{size:4},text:{size:2},String:{size:6},Servo:{size:3},
};
const NAMES={void:"void",bool:"bool",char:"char",i8:"int8_t",byte:"byte",int:"int",uint:"unsigned int",long:"long",ulong:"unsigned long",float:"float",text:"texto",String:"String",Servo:"Servo"};
const typeName=t=>t.array?NAMES[t.array]+"[]":NAMES[t];
const isInt=t=>Boolean(T[t]&&T[t].int),isNumber=t=>isInt(t)||t==="float",isText=t=>t==="text"||t==="String"||(t&&t.array==="char");
const TYPE_WORDS={void:"void",bool:"bool",boolean:"bool",byte:"byte",word:"uint",float:"float",double:"float",String:"String",
 int8_t:"i8",uint8_t:"byte",int16_t:"int",uint16_t:"uint",int32_t:"long",uint32_t:"ulong",size_t:"uint"};
const TYPE_PARTS=new Set(["int","char","long","short","unsigned","signed"]),QUALIFIERS=new Set(["const","static","volatile","constexpr","PROGMEM"]);
/** Ajusta un número al tamaño de su tipo, como hace la placa. */
const WRAP={
 bool:v=>v?1:0,char:v=>(fix(v)<<24)>>24,i8:v=>(fix(v)<<24)>>24,byte:v=>fix(v)&255,int:v=>(fix(v)<<16)>>16,uint:v=>fix(v)&65535,long:v=>fix(v)|0,ulong:v=>fix(v)>>>0,float:v=>Math.fround(v),
};
function fix(v){return Number.isInteger(v)?v:Number.isFinite(v)?Math.trunc(v):0;}
const promote=t=>isInt(t)&&T[t].size<2?"int":t;
function common(a,b){
 a=promote(a);b=promote(b);
 if(a==="float"||b==="float")return"float";
 for(const t of ["ulong","long","uint"])if(a===t||b===t)return t;
 return"int";
}

// ---------- Operaciones. Reciben valores ya convertidos al tipo `t` ----------
class Fault extends Error{constructor(code,message){super(message);this.code=code;}}
const zero=()=>{throw new Fault("DIVISION_BY_ZERO","División entre cero. Comprueba el divisor antes de dividir.");};
const ARITH={
 "+":t=>{const w=WRAP[t];return(a,b)=>w(a+b);},"-":t=>{const w=WRAP[t];return(a,b)=>w(a-b);},
 "*":t=>{const w=WRAP[t];return t==="float"?(a,b)=>w(a*b):t==="ulong"?(a,b)=>Math.imul(a,b)>>>0:(a,b)=>w(Math.imul(a,b));},
 "/":t=>{const w=WRAP[t];return t==="float"?(a,b)=>w(a/b):(a,b)=>b===0?zero():w(Math.trunc(a/b));},
 "%":t=>{const w=WRAP[t];return(a,b)=>b===0?zero():w(a%b);},
 "&":t=>{const w=WRAP[t];return(a,b)=>w(a&b);},"|":t=>{const w=WRAP[t];return(a,b)=>w(a|b);},"^":t=>{const w=WRAP[t];return(a,b)=>w(a^b);},
 "<<":t=>{const w=WRAP[t],n=T[t].size*8;return(a,b)=>b<0||b>=n?0:w(a<<b);},
 ">>":t=>{const n=T[t].size*8,s=T[t].min<0;return s?(a,b)=>a>>(b<0||b>=n?31:b):(a,b)=>b<0||b>=n?0:a>>>b;},
};
const COMPARE={"==":(a,b)=>a===b?1:0,"!=":(a,b)=>a!==b?1:0,"<":(a,b)=>a<b?1:0,">":(a,b)=>a>b?1:0,"<=":(a,b)=>a<=b?1:0,">=":(a,b)=>a>=b?1:0};
/** Ciclos de reloj aproximados de una operación en una placa de 8 bits. */
function cost(op,t){
 const k=t==="float"?2:T[t].size>2?1:0;
 if(op==="/"||op==="%")return[200,600,480][k];
 if(op==="*")return[8,60,150][k];
 if(op==="<<"||op===">>")return[10,30,0][k];
 return[2,4,100][k];
}

// ---------- Errores ----------
class Problem extends Error{constructor(code,message,at){super(message);this.code=code;this.at=at;}}
const quote=s=>"«"+s+"»";
function distance(a,b){
 let row=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));row=next;}
 return row[b.length];
}
function similar(name,known){
 const low=name.toLowerCase();let best=null,score=name.length>4?3:2;
 if(name.length<3)score=.4;
 for(const k of known){const d=k.toLowerCase()===low?0:distance(low,k.toLowerCase())+.5;if(d<score){score=d;best=k;}}
 return best;
}

// ---------- Lectura de palabras ----------
/** Los textos se guardan como los bytes UTF-8 que tendría la placa: «ñ» ocupa dos. */
function bytes(text){
 let out="";
 for(const ch of text){const c=ch.codePointAt(0);
  if(c<128)out+=ch;else if(c<2048)out+=String.fromCharCode(192|c>>6,128|c&63);
  else if(c<65536)out+=String.fromCharCode(224|c>>12,128|c>>6&63,128|c&63);else out+=String.fromCharCode(240|c>>18,128|c>>12&63,128|c>>6&63,128|c&63);}
 return out;
}
const OPERATORS=["<<=",">>=","...","++","--","&&","||","==","!=","<=",">=","+=","-=","*=","/=","%=","&=","|=","^=","<<",">>","->","::","+","-","*","/","%","=","<",">","!","~","&","|","^","?",":",";",",",".","(",")","[","]","{","}"];
const ESCAPES={n:"\n",r:"\r",t:"\t","0":"\0","\\":"\\","\"":"\"","'":"'",a:"\x07",b:"\b",f:"\f",v:"\v"};
function tokenize(source,warn){
 const out=[],macros=new Map();let i=0,line=1,start=0,fresh=true;
 const here=()=>({line,column:i-start+1});
 const fail=(code,message,at=here())=>{throw new Problem(code,message,at);};
 function word(){ // una palabra, un número, un texto o un signo
  const at=here(),rest=source.slice(i,i+80);let m;
  const token=(t,v,n,extra)=>{const k={t,v,...at,raw:source.slice(i,i+n),...extra};i+=n;k.after=here();return k;};
  if((m=/^[A-Za-z_]\w*/.exec(source.slice(i,i+200))))return token("id",m[0],m[0].length);
  if((m=/^(0[xX][0-9a-fA-F]+|0[bB][01]+|\d+)([uUlL]*)(?![\w.])/.exec(rest))){
   const d=m[1],hex=/^0[xX]/.test(d),bin=/^0[bB]/.test(d),octal=!hex&&!bin&&/^0\d/.test(d);
   if(octal&&/[89]/.test(d))fail("BAD_NUMBER","El número "+d+" empieza por 0 y eso significa octal (solo cifras del 0 al 7). Quita el 0 inicial.");
   const v=octal?parseInt(d,8):Number(d),s=m[2].toLowerCase();
   if(octal)warn("OCTAL","Un número que empieza por 0 está en octal: "+d+" vale "+v+". Quita el 0 inicial si querías "+Number(d)+".",at);
   if(v>4294967295)fail("BAD_NUMBER","El número "+d+" no cabe en ningún tipo entero.");
   const fits=["int",...(hex||bin||octal?["uint"]:[]),"long","ulong"].filter(t=>v<=T[t].max&&(!s.includes("u")||T[t].min===0)&&(!s.includes("l")||T[t].size===4));
   if(s.includes("u")&&!s.includes("l")&&v<=65535)fits.unshift("uint");
   return token("num",v,m[0].length,{ty:fits[0]||"ulong"});
  }
  if((m=/^(\d+\.\d*|\.\d+|\d+(?=[eE]))([eE][+-]?\d+)?[fF]?(?!\w)/.exec(rest)))return token("num",Math.fround(parseFloat(m[0])),m[0].length,{ty:"float"});
  if(/^\.?\d/.test(rest))fail("BAD_NUMBER","No se entiende el número "+quote(/^[\w.]+/.exec(rest)[0])+". Los decimales llevan punto y un nombre no puede empezar por una cifra.");
  const c=source[i];
  if(c==="\""||c==="'"){
   let j=i+1,v="";
   for(;;j++){
    if(j>=source.length||source[j]==="\n")fail("UNCLOSED_TEXT",c==="\""?"Falta cerrar las comillas del texto.":"Falta cerrar la comilla simple.",at);
    if(source[j]===c)break;
    if(source[j]!=="\\"){v+=source[j];continue;}
    const e=source[++j],x=/^x([0-9a-fA-F]{1,2})/.exec(source.slice(j,j+3));
    if(x){v+=String.fromCharCode(parseInt(x[1],16));j+=x[1].length;}
    else if(e in ESCAPES)v+=ESCAPES[e];else fail("BAD_ESCAPE","No se admite \\"+e+" dentro de un texto.",at);
   }
   if(c==="\"")return token("str",/\\x/.test(source.slice(i,j))?v:bytes(v),j-i+1);
   if(v.length!==1||v.charCodeAt(0)>255||(v.charCodeAt(0)>127&&!/\\x/.test(source.slice(i,j))))fail("BAD_CHAR","Entre comillas simples va un solo carácter, sin tildes ni ñ. Para un texto, usa comillas dobles.",at);
   return token("num",WRAP.char(v.charCodeAt(0)),j-i+1,{ty:"char"});
  }
  const op=OPERATORS.find(o=>rest.startsWith(o));
  if(op)return token("op",op,op.length);
  if("“”«»‘’".includes(c))fail("SMART_QUOTES","Esas comillas son de un procesador de textos. Escribe comillas rectas: \" o '.");
  fail("BAD_CHARACTER","El carácter "+quote(String.fromCodePoint(source.codePointAt(i)))+" no puede ir aquí."+(/[À-ÿ]/.test(c)?" Los nombres no llevan tildes ni ñ.":""));
 }
 const skip=()=>{ // espacios y comentarios; devuelve true si cambia de línea
  let jumped=false;
  for(;;){
   const c=source[i];
   if(c==="\n"){i++;line++;start=i;jumped=true;fresh=true;}
   else if(c===" "||c==="\t"||c==="\r"||c==="\u00a0"||c==="\ufeff")i++;
   else if(source.startsWith("//",i)){while(i<source.length&&source[i]!=="\n")i++;}
   else if(source.startsWith("/*",i)){
    const at=here(),end=source.indexOf("*/",i+2);if(end<0)fail("UNCLOSED_COMMENT","Este comentario /* no se cierra con */.",at);
    for(;i<end+2;i++)if(source[i]==="\n"){line++;start=i+1;jumped=true;}
   }else return jumped;
  }
 };
 function put(token,open=[]){ // sustituye las constantes de #define
  if(token.t!=="id"||!macros.has(token.v)||open.includes(token.v)){out.push(token);return;}
  for(const k of macros.get(token.v))put({...k,line:token.line,column:token.column,after:token.after},[...open,token.v]);
 }
 for(;;){
  skip();if(i>=source.length)break;
  if(source[i]==="#"&&fresh){
   const at=here(),text=source.slice(i,source.indexOf("\n",i)<0?source.length:source.indexOf("\n",i)),d=/^#\s*(\w*)/.exec(text)[1];
   if(d==="include"){
    const lib=(/[<"]([^>"]+)/.exec(text)||[])[1]||"";
    if(lib==="Servo.h")out.servo=true;else if(lib!=="Arduino.h")fail("NO_LIBRARY","El simulador no incluye la biblioteca "+quote(lib.replace(/\.h$/,""))+". Solo admite Servo.",at);
    i+=text.length;continue;
   }
   if(d!=="define")fail("UNSUPPORTED","No se admite #"+d+". De las órdenes con #, solo se admite #define con una constante.",at);
   i+=/^#\s*define/.exec(text)[0].length;skip();const name=word();
   if(name.t!=="id"||name.line!==at.line)fail("BAD_DEFINE","Después de #define va un nombre y su valor.",at);
   if(source[i]==="(")fail("UNSUPPORTED","No se admite #define con paréntesis. Escribe una función.",at);
   const body=[];while(!skip()&&i<source.length)body.push(word());
   if(body.length&&body[body.length-1].v===";")warn("DEFINE_SEMICOLON","#define no lleva punto y coma: se copiaría en cada uso de "+name.v+".",at);
   if(body.length&&body[0].v==="=")fail("BAD_DEFINE","#define no lleva el signo =. Escribe: #define "+name.v+" valor",at);
   macros.set(name.v,body);fresh=true;continue;
  }
  fresh=false;put(word());
  if(out.length>20000)fail("TOO_LONG","El programa es demasiado largo para el simulador.");
 }
 out.push({t:"eof",v:"el final del programa",raw:"el final del programa",...here()});
 return out;
}

// ---------- Estructura del programa ----------
const ASSIGN=new Set(["=","+=","-=","*=","/=","%=","&=","|=","^=","<<=",">>="]);
const LEVELS=[["||"],["&&"],["|"],["^"],["&"],["==","!="],["<",">","<=",">="],["<<",">>"],["+","-"],["*","/","%"]];
const STATEMENTS=new Set(["if","else","for","while","do","switch","case","default","break","continue","return"]);
const UNSUPPORTED_WORDS={goto:"goto",struct:"struct",class:"class",enum:"enum",typedef:"typedef",union:"union",template:"template",new:"new",delete:"delete",try:"try",namespace:"namespace",using:"using",auto:"auto"};
function parse(tokens){
 let p=0;const braces=[],words=tokens.servo?{...TYPE_WORDS,Servo:"Servo"}:TYPE_WORDS;
 const peek=(n=0)=>tokens[Math.min(p+n,tokens.length-1)],is=v=>peek().t==="op"&&peek().v===v,isWord=v=>peek().t==="id"&&peek().v===v;
 const take=()=>tokens[p<tokens.length-1?p++:p],accept=v=>is(v)?take():null;
 const fail=(code,message,at=peek())=>{throw new Problem(code,message,at);};
 const shown=t=>t.t==="eof"?t.v:quote(t.raw);
 function expect(v,where=""){
  if(is(v))return take();
  const prev=tokens[p-1]||peek();
  if(v===";"){
   if(peek().line===prev.line&&[")","]"].includes(peek().v))fail("UNBALANCED","Sobra "+shown(peek())+": no hay ninguno abierto.");
   if(peek().line===prev.line&&peek().t!=="eof"&&peek().v!=="}")fail("MISSING_SEMICOLON","Falta un punto y coma o un signo entre "+shown(prev)+" y "+shown(peek())+".");
   fail("MISSING_SEMICOLON","Falta un punto y coma (;) después de "+shown(prev)+".",prev.after?{line:prev.line,column:prev.after.column}:prev);
  }
  if(peek().t==="eof"&&braces.length)fail("UNCLOSED_BRACE","Falta cerrar la llave { de la línea "+braces[braces.length-1].line+".",braces[braces.length-1]);
  fail(v===")"||v==="]"?"UNBALANCED":"SYNTAX",(v===")"?"Falta cerrar un paréntesis":v==="]"?"Falta cerrar un corchete":"Falta "+quote(v))+where+". En su lugar aparece "+shown(peek())+".",peek().line===prev.line?peek():prev);
 }
 function name(what){
  const t=peek();if(t.t==="num"&&tokens[p-1].v===","&&tokens[p-2]&&tokens[p-2].t==="num")fail("DECIMAL_COMMA","Los decimales llevan punto: "+tokens[p-2].raw+"."+t.raw+".",tokens[p-2]);
  if(t.t!=="id")fail("BAD_NAME","Falta el nombre de "+what+". En su lugar aparece "+shown(t)+".");
  if(Object.hasOwn(words,t.v)||TYPE_PARTS.has(t.v)||STATEMENTS.has(t.v))fail("BAD_NAME",quote(t.v)+" es una palabra reservada: no puede ser el nombre de "+what+".");
  return take();
 }
 const startsType=()=>peek().t==="id"&&(TYPE_PARTS.has(peek().v)||QUALIFIERS.has(peek().v)||(Object.hasOwn(words,peek().v)&&!(peek(1).t==="op"&&peek(1).v==="(")));
 function type(){
  const at=peek(),q={const:false,static:false},parts=[];let base=null;
  for(;peek().t==="id";){
   const w=peek().v;
   if(QUALIFIERS.has(w)){take();if(w==="const"||w==="constexpr")q.const=true;if(w==="static")q.static=true;}
   else if(!base&&TYPE_PARTS.has(w))parts.push(take().v);
   else if(!base&&!parts.length&&Object.hasOwn(words,w)){take();base=words[w];}
   else break;
  }
  if(!base){
   const n=w=>parts.filter(x=>x===w).length,un=n("unsigned")>0;
   if(!parts.length)fail("BAD_TYPE","Falta el tipo de la variable (int, float, bool…).",at);
   if(n("long")>1)fail("UNSUPPORTED","No se admite long long.",at);
   base=n("char")?(un?"byte":n("signed")?"i8":"char"):n("long")?(un?"ulong":"long"):un?"uint":"int";
  }
  if(is("*")){if(base!=="char")fail("UNSUPPORTED","No se admiten punteros (*).");take();base="text";if(isWord("const"))take();}
  if(is("&"))fail("UNSUPPORTED","No se admiten parámetros por referencia (&). Devuelve el valor con return o usa una variable global.");
  return{ty:base,...q,at};
 }
 const node=(k,at,more)=>({k,line:at.line,column:at.column,...more});

 // Expresiones
 function expression(){const e=assignment();if(!is(","))return e;const list=[e];while(accept(","))list.push(assignment());return node("comma",e,{list});}
 function assignment(){
  const left=ternary();
  if(peek().t==="op"&&ASSIGN.has(peek().v)){const op=take();return node("assign",op,{op:op.v,left,right:assignment()});}
  return left;
 }
 function ternary(){const c=binary(0);if(!is("?"))return c;const at=take(),a=assignment();expect(":"," de la condición con ?");return node("ternary",at,{c,a,b:assignment()});}
 function binary(level){
  if(level===LEVELS.length)return unary();
  let left=binary(level+1);
  while(peek().t==="op"&&LEVELS[level].includes(peek().v)){const op=take();left=node("binary",op,{op:op.v,left,right:binary(level+1)});}
  return left;
 }
 function unary(){
  const t=peek();
  if(t.t==="op"){
   if(["!","-","+","~"].includes(t.v)){take();return node("unary",t,{op:t.v,e:unary()});}
   if(t.v==="++"||t.v==="--"){take();return node("step",t,{delta:t.v==="++"?1:-1,prefix:true,e:unary()});}
   if(t.v==="&"||t.v==="*")fail("UNSUPPORTED","No se admiten punteros ("+t.v+").");
   if(t.v==="("&&peek(1).t==="id"&&(TYPE_PARTS.has(peek(1).v)||Object.hasOwn(TYPE_WORDS,peek(1).v))&&!(peek(2).t==="op"&&peek(2).v==="(")){take();const to=type();expect(")");return node("cast",t,{to:to.ty,e:unary()});}
  }
  return postfix();
 }
 function args(){const list=[];expect("(");if(!is(")"))do list.push(assignment());while(accept(","));expect(")");return list;}
 function postfix(){
  let e=primary();
  for(;;){
   const t=peek();
   if(is("[")){take();const i=expression();expect("]");e=node("index",t,{a:e,i});}
   else if(is(".")){take();const m=name("la función después del punto");if(!is("("))fail("UNSUPPORTED","Después de ."+m.v+" van paréntesis.",m);e=node("method",m,{object:e,name:m.v,args:args()});}
   else if(is("++")||is("--")){take();e=node("step",t,{delta:t.v==="++"?1:-1,prefix:false,e});}
   else return e;
  }
 }
 function primary(){
  const t=peek();
  if(t.t==="num"){take();return node("num",t,{v:t.v,ty:t.ty});}
  if(t.t==="str"){let v="";while(peek().t==="str")v+=take().v;return node("str",t,{v});}
  if(accept("(")){const e=expression();expect(")");return node("group",t,{e});}
  if(t.t==="id"&&!STATEMENTS.has(t.v)){
   if(Object.hasOwn(UNSUPPORTED_WORDS,t.v))fail("UNSUPPORTED","No se admite "+t.v+".");
   if(t.v==="sizeof"){take();expect("(");let r;if(startsType())r=node("sizeof",t,{to:type().ty});else r=node("sizeof",t,{e:expression()});expect(")");return r;}
   if(TYPE_PARTS.has(t.v)||Object.hasOwn(TYPE_WORDS,t.v)){const to=type().ty,a=args();return node("convert",t,{to,args:a});}
   take();if(is("("))return node("call",t,{name:t.v,args:args()});
   return node("name",t,{name:t.v});
  }
  if(t.t==="op"&&t.v==="{")fail("UNSUPPORTED","Una lista { } solo puede dar los valores iniciales de una tabla.");
  if(t.t==="eof"&&braces.length)expect("}");
  fail("SYNTAX",p&&tokens[p-1].t==="op"&&!["(","{",";","}"].includes(tokens[p-1].v)?"Falta un valor después de "+shown(tokens[p-1])+". En su lugar aparece "+shown(t)+".":"No se esperaba "+shown(t)+" aquí.");
 }

 // Instrucciones
 function declarators(q,first,global){
  const list=[];
  for(let n=first||name("la variable");;n=name("la variable")){
   let size=null,init=null,dims=0;
   while(accept("[")){if(++dims>1)fail("UNSUPPORTED","No se admiten tablas de dos dimensiones.",tokens[p-1]);size=is("]")?"auto":expression();expect("]");}
   if(accept("=")){
    if(is("{")){const at=take(),values=[];while(!is("}")){values.push(assignment());if(!accept(","))break;}expect("}");init=node("list",at,{values});}
    else init=assignment();
   }else if(is("(")){if(!global&&(q.ty==="void"||n.v==="loop"||n.v==="setup"))fail("UNCLOSED_BRACE","La función "+n.v+"() empieza dentro de otra: falta cerrar la llave { de la línea "+braces[braces.length-1].line+".",braces[braces.length-1]);fail("UNSUPPORTED",global?"Aquí se esperaba una función con sus parámetros: tipo y nombre.":"Da el valor inicial con el signo =.");}
   if(peek().t==="op"&&peek().v==="{")fail("UNSUPPORTED","Da el valor inicial con el signo =.");
   list.push(node("var",n,{name:n.v,ty:q.ty,const:q.const,static:q.static||Boolean(global),size,init}));
   if(!accept(","))break;
  }
  expect(";");return list;
 }
 function block(){const at=expect("{"),body=[];braces.push(at);while(!is("}")){if(peek().t==="eof")expect("}");body.push(statement());}take();braces.pop();return node("block",at,{body});}
 const empty=(s,word,at)=>{if(s.k==="empty")s.suspicious=word;return s;};
 function statement(){
  const t=peek();
  if(is("{"))return block();
  if(accept(";"))return node("empty",t);
  if(t.t==="id"){
   if(startsType())return node("declare",t,{list:declarators(type(),null,false)});
   switch(t.v){
    case"if":{take();expect("("," después de if");const c=expression();expect(")");const a=empty(statement(),"if");let b=null;if(isWord("else")){take();b=statement();}return node("if",t,{c,a,b});}
    case"else":fail("ORPHAN_ELSE","Este else no tiene un if delante. Revisa las llaves o un punto y coma después de if ( ).");break;
    case"while":{take();expect("("," después de while");const c=expression();expect(")");return node("while",t,{c,body:empty(statement(),"while")});}
    case"do":{take();const body=statement();if(!isWord("while"))fail("SYNTAX","Después de do { } va while (condición);");take();expect("(");const c=expression();expect(")");expect(";");return node("do",t,{c,body});}
    case"for":{
     take();expect("("," después de for");let init=null,c=null,step=null;
     if(!accept(";")){if(startsType())init=node("declare",peek(),{list:declarators(type(),null,false)});else{init=node("expr",peek(),{e:expression()});expect(";");}}
     if(!is(";"))c=expression();
     if(is(")"))fail("BAD_FOR","Un for lleva tres partes separadas por dos puntos y coma: for (inicio; condición; paso).");
     expect(";");if(!is(")"))step=expression();expect(")");return node("for",t,{init,c,step,body:empty(statement(),"for")});
    }
    case"switch":{
     take();expect("("," después de switch");const e=expression();expect(")");const at=expect("{"),cases=[];braces.push(at);
     while(!is("}")){
      const s=peek();
      if(isWord("case")){take();const v=ternary();if(is("..."))fail("UNSUPPORTED","No se admiten rangos (...) en case.");expect(":"," después de case");cases.push({v,at:s,body:[]});}
      else if(isWord("default")){take();expect(":"," después de default");cases.push({v:null,at:s,body:[]});}
      else if(s.t==="eof")expect("}");
      else if(!cases.length)fail("SYNTAX","Dentro de switch, lo primero es un case.");
      else cases[cases.length-1].body.push(statement());
     }
     take();braces.pop();return node("switch",t,{e,cases});
    }
    case"case":case"default":fail("SYNTAX",quote(t.v)+" solo puede ir dentro de un switch.");break;
    case"break":case"continue":take();expect(";");return node(t.v,t);
    case"return":{take();const e=is(";")?null:expression();expect(";");return node("return",t,{e});}
   }
   if(Object.hasOwn(UNSUPPORTED_WORDS,t.v))fail("UNSUPPORTED","No se admite "+t.v+".");
   if(peek(1).t==="id"&&!STATEMENTS.has(peek(1).v))unknownType(t);
  }
  const e=expression();expect(";");return node("expr",t,{e});
 }
 function unknownType(t){
  if(t.v==="Servo")fail("UNKNOWN_TYPE","Para usar un Servo falta #include <Servo.h> en la primera línea.",t);
  const near=similar(t.v,[...Object.keys(TYPE_WORDS),"int","char","long","unsigned","const"]);
  fail("UNKNOWN_TYPE",quote(t.v)+" no es un tipo conocido."+(near?" ¿Querías decir "+quote(near)+"?":" El simulador no incluye bibliotecas."));
 }

 // Programa completo
 const globals=[],functions=[];
 while(peek().t!=="eof"){
  if(accept(";"))continue;
  const t=peek();
  if(is("}"))fail("UNBALANCED","Sobra una llave }: no hay ninguna abierta.");
  if(!startsType()){
   if(t.t==="id"&&Object.hasOwn(UNSUPPORTED_WORDS,t.v))fail("UNSUPPORTED","No se admite "+t.v+".");
   if(t.t==="id"&&peek(1).t==="id")unknownType(t);
   if((t.v==="setup"||t.v==="loop")&&peek(1).v==="(")fail("MISSING_VOID","Falta void delante de "+t.v+"().");
   fail("OUTSIDE","Esta instrucción está fuera de las funciones. Ponla dentro de setup() o de loop().");
  }
  const q=type(),n=name("la función o la variable");
  if(!is("(")){if(q.ty==="void")fail("BAD_TYPE","Una variable no puede ser de tipo void.",q.at);globals.push(...declarators(q,n,true));continue;}
  take();const params=[];
  if(isWord("void")&&peek(1).v===")")take();
  if(!is(")"))do{
   const pq=type(),pn=is(")")||is(",")?{v:"",line:pq.at.line,column:pq.at.column}:name("el parámetro");let array=false;
   if(accept("[")){if(!is("]"))expression();expect("]");array=true;}
   if(is("="))fail("UNSUPPORTED","No se admiten parámetros con valor por defecto.");
   params.push(node("param",pn,{name:pn.v,ty:array?{array:pq.ty}:pq.ty,const:pq.const}));
  }while(accept(","));
  expect(")");
  if(accept(";"))continue; // solo se anuncia: el orden de las funciones no importa
  if(!is("{"))fail("SYNTAX","Falta la llave { de la función "+n.v+"().",tokens[p-1]);
  functions.push(node("function",n,{name:n.v,ty:q.ty,params,body:block()}));
 }
 return{globals,functions};
}

// ---------- Instrucciones de la máquina ----------
const OP={CONST:0,LOADG:1,STOREG:2,LOADL:3,STOREL:4,INDEX:5,STOREI:6,STEP:7,BIN:8,CONV:9,JMP:10,JZ:11,JNZ:12,CALL:13,RET:14,NATIVE:15,POP:16,DUP:17,LINE:18,ARRAY:19,KILL:20,DUP2:21};

/** Constantes y nombres propios de la placa. */
const CONSTANTS={HIGH:["int",1],LOW:["int",0],INPUT:["int",0],OUTPUT:["int",1],INPUT_PULLUP:["int",2],LED_BUILTIN:["int",13],true:["bool",1],false:["bool",0],
 PI:["float",Math.fround(Math.PI)],HALF_PI:["float",Math.fround(Math.PI/2)],TWO_PI:["float",Math.fround(2*Math.PI)],DEC:["int",10],HEX:["int",16],OCT:["int",8],BIN:["int",2],
 A0:["byte",14],A1:["byte",15],A2:["byte",16],A3:["byte",17],A4:["byte",18],A5:["byte",19]};
/** Funciones con parámetros fijos: [tipo devuelto, tipos de los parámetros, cuántos son opcionales]. */
const FUNCTIONS={
 pinMode:["void",["byte","byte"]],digitalWrite:["void",["byte","byte"]],digitalRead:["int",["byte"]],analogRead:["int",["byte"]],analogWrite:["void",["byte","int"]],
 delay:["void",["ulong"]],delayMicroseconds:["void",["uint"]],millis:["ulong",[]],micros:["ulong",[]],tone:["void",["byte","uint","ulong"],1],noTone:["void",["byte"]],
 map:["long",["long","long","long","long","long"]],random:["long",["long","long"],1],randomSeed:["void",["ulong"]],
 sqrt:["float",["float"]],pow:["float",["float","float"]],sin:["float",["float"]],cos:["float",["float"]],tan:["float",["float"]],atan:["float",["float"]],atan2:["float",["float","float"]],exp:["float",["float"]],log:["float",["float"]],
 floor:["float",["float"]],ceil:["float",["float"]],fabs:["float",["float"]],
 isDigit:["bool",["int"]],isAlpha:["bool",["int"]],isSpace:["bool",["int"]],lowByte:["byte",["ulong"]],highByte:["byte",["uint"]],
};
const SPECIAL=["min","max","abs","constrain","round","sq","bit","bitRead","bitSet","bitClear","bitWrite","F"];
const SERIAL={begin:["void",["ulong"]],end:["void",[]],available:["int",[]],read:["int",[]],peek:["int",[]],flush:["void",[]],parseInt:["long",[]],readString:["String",[]],readStringUntil:["String",["char"]],setTimeout:["void",["ulong"]]};
const STRING={length:["uint",[]],charAt:["char",["uint"]],toInt:["long",[]],toFloat:["float",[]],indexOf:["int",["String","uint"],1],substring:["String",["uint","uint"],1],startsWith:["bool",["String"]],endsWith:["bool",["String"]],equals:["bool",["String"]]};
const SERVO={attach:["void",["byte"]],write:["void",["int"]],writeMicroseconds:["void",["int"]],read:["int",[]],readMicroseconds:["int",[]],attached:["bool",[]],detach:["void",[]]};
const MUTATE=["trim","toUpperCase","toLowerCase"];
const NOT_YET={attachInterrupt:"las interrupciones",detachInterrupt:"las interrupciones",interrupts:"las interrupciones",noInterrupts:"las interrupciones",pulseIn:"la medida de pulsos (pulseIn)",shiftOut:"shiftOut",shiftIn:"shiftIn",analogReference:"analogReference",
 Wire:"la comunicación I²C (Wire)",SPI:"la comunicación SPI",EEPROM:"la memoria EEPROM",Serial1:"un segundo puerto serie",printf:"printf",sprintf:"sprintf",strcmp:"strcmp",strlen:"strlen",malloc:"malloc"};

// ---------- Comprobación de tipos y traducción ----------
function translate(tree,warn,problems){
 const functions=new Map(),scopes=[new Map()],globals=[],code=[],lines=new Set();let current=null,loops=[],slots=0,top=0,memory=0,work=0;
 const fail=(code,message,at)=>{throw new Problem(code,message,at);};
 /** Sigue con la instrucción siguiente aunque una tenga un error: así se ven varios a la vez. */
 const guard=(fn,fallback)=>{try{return fn();}catch(e){if(!(e instanceof Problem))throw e;problems.push(e);if(problems.length>=10)throw e;return fallback;}};
 const label=()=>({at:-1}),mark=l=>["LABEL",l];
 const K=(ty,v)=>({c:[[OP.CONST,v]],ty,k:v});
 const lookup=name=>{for(let i=scopes.length-1;i>=0;i--)if(scopes[i].has(name))return scopes[i].get(name);return null;};
 const known=()=>[...scopes.flatMap(s=>[...s.keys()]),...functions.keys(),...Object.keys(CONSTANTS),...Object.keys(FUNCTIONS),...SPECIAL,"Serial","String"];
 function unknown(name,at,call){
  if(Object.hasOwn(NOT_YET,name))fail("UNSUPPORTED","El simulador todavía no admite "+NOT_YET[name]+".",at);
  const near=similar(name,known());
  fail("UNKNOWN_NAME",(call?"No existe la función "+quote(name+"()"):"No se ha declarado "+quote(name))+"."+(near&&near!==name?" ¿Querías decir "+quote(near)+"?"+(near.toLowerCase()===name.toLowerCase()?" Las mayúsculas importan.":""):call?"":" Declárala antes de usarla, por ejemplo: int "+name+";"),at);
 }
 /** Convierte una expresión al tipo pedido, o explica por qué no se puede. */
 function convert(r,to,at,explicit){
  if(r.ty===to)return r;
  if(r.ty==="void")fail("VOID_VALUE","Esta función no devuelve ningún valor.",at);
  if(to==="String"&&isText(r.ty))return r.ty.array?{c:[...r.c,[OP.NATIVE,"chars",1]],ty:to}:{...r,ty:to};
  if(to==="text"&&r.ty.array==="char")return{c:[...r.c,[OP.NATIVE,"chars",1]],ty:to};
  if(isNumber(to)&&isNumber(r.ty)){
   if(r.k!==undefined){
    const v=WRAP[to](r.k);
    if(!explicit&&to!=="bool"&&isInt(to)&&isInt(r.ty)&&v!==r.k&&!(r.k===-1&&T[to].min===0))warn("OVERFLOW",r.k+" no cabe en "+article(to)+", que va de "+T[to].min+" a "+T[to].max+": se guardaría "+v+".",at);
    return K(to,v);
   }
   return{c:[...r.c,[OP.CONV,WRAP[to],isInt(r.ty)===isInt(to)?1:60]],ty:to};
  }
  if(r.ty.array)fail("TYPE","Aquí va un solo valor, no la tabla entera. Escribe su posición entre corchetes.",at);
  fail("TYPE","No se puede usar "+article(r.ty)+" como "+typeName(to)+"."+(to==="String"||to==="text"?" Escribe String(valor).":isText(r.ty)?" Para pasar un texto a número usa .toInt().":""),at);
 }
 const article=t=>isText(t)?"un texto":"un "+typeName(t);
 const number=(r,at)=>{if(!isNumber(r.ty))convert(r,"int",at);return r;};
 const condition=(node)=>{
  const inner=node.k==="group"?node.e:node;
  if(inner.k==="assign"&&inner.op==="=")warn("ASSIGN_IN_CONDITION","Un solo = guarda un valor; para comparar se usa ==.",inner);
  const r=expr(node);if(!isNumber(r.ty))convert(r,"bool",node);return r;
 };
 function binary(op,a,b,at,ka,kb){
  const ty=op==="<<"||op===">>"?promote(a.ty):common(a.ty,b.ty);
  if(["%","&","|","^","<<",">>"].includes(op)&&(a.ty==="float"||b.ty==="float"))fail("TYPE","La operación "+op+" solo admite números enteros.",at);
  const l=convert(a,ty,ka,true),r=convert(b,op==="<<"||op===">>"?"int":ty,kb,true);
  if((op==="/"||op==="%")&&r.k===0&&ty!=="float")fail("DIVISION_BY_ZERO","División entre cero.",at);
  const compare=COMPARE[op],f=compare||ARITH[op](ty),to=compare?"bool":ty;
  if(l.k!==undefined&&r.k!==undefined){
   const v=f(l.k,r.k);
   if(!compare&&isInt(ty)&&"+-*".includes(op)&&ty!=="ulong"&&ty!=="uint"){
    const real=op==="+"?l.k+r.k:op==="-"?l.k-r.k:l.k*r.k;
    if(real!==v)warn("OVERFLOW",l.k+" "+op+" "+r.k+" son "+real+" y no cabe en "+article(ty)+": el resultado es "+v+"."+(ty==="int"?" Escribe una L en un número ("+l.k+"L) para calcular en long.":""),at);
   }
   return K(to,v);
  }
  return{c:[...l.c,...r.c,[OP.BIN,f,cost(op,ty)]],ty:to};
 }
 /** Lugar donde se puede guardar un valor. */
 function place(e,write){
  if(e.k==="group")return place(e.e,write);
  if(e.k==="name"){
   const v=lookup(e.name);
   if(!v){if(Object.hasOwn(CONSTANTS,e.name))fail("CONSTANT",e.name+" es una constante: no se puede cambiar.",e);unknown(e.name,e);}
   if(write&&v.const)fail("CONSTANT",quote(e.name)+" es constante (const): no se puede cambiar.",e);
   if(write&&v.ty.array)fail("TYPE","No se puede cambiar una tabla entera de una vez. Cambia sus posiciones: "+e.name+"[0]…",e);
   return{v,ty:v.ty};
  }
  if(e.k==="index"){
   const a=expr(e.a);
   if(!a.ty.array)fail("TYPE",isText(a.ty)?"Las letras de un String no se pueden cambiar así.":"Los corchetes [ ] solo se usan con tablas.",e);
   if(write&&a.const)fail("CONSTANT","La tabla es constante (const): no se puede cambiar.",e);
   const i=number(expr(e.i),e.i);if(i.ty==="float")fail("TYPE","La posición de una tabla es un número entero.",e.i);
   if(i.k!==undefined&&a.ty.size!==undefined&&(i.k<0||i.k>=a.ty.size))fail("OUT_OF_RANGE","La tabla tiene "+a.ty.size+" posiciones, de la 0 a la "+(a.ty.size-1)+": la "+i.k+" no existe.",e.i);
   return{c:[...a.c,...i.c],ty:a.ty.array};
  }
  fail("NOT_ASSIGNABLE","Solo se puede guardar un valor en una variable.",e);
 }
 const load=v=>[v.global?OP.LOADG:OP.LOADL,v.slot],store=v=>[v.global?OP.STOREG:OP.STOREL,v.slot];
 const KIND=t=>t==="char"?"char":t==="float"?"float":isInt(t)?"int":"text";
 const asString=(r,at)=>{if(isText(r.ty))return convert(r,"String",at);number(r,at);return{c:[...r.c,[OP.CONST,KIND(r.ty)],[OP.CONST,KIND(r.ty)==="float"?2:10],[OP.NATIVE,"toString",3]],ty:"String"};};
 const concat=(a,b)=>({c:[...a.c,...b.c,[OP.BIN,(x,y)=>x+y,200]],ty:"String"});
 function call(spec,native,list,at,label){
  const [ty,params,optional=0]=spec;
  if(list.length>params.length||list.length<params.length-optional)fail("ARGUMENTS",label+" necesita "+(params.length===0?"los paréntesis vacíos":(optional?"de "+(params.length-optional)+" a ":"")+params.length+(params.length===1?" valor":" valores"))+" entre paréntesis y tiene "+list.length+".",at);
  const c=[];list.forEach((a,i)=>{
   let r=expr(a);if(params[i]==="String"&&r.ty==="char")r=asString(r,a);
   c.push(...convert(r,params[i],a).c);
  });
  for(let i=list.length;i<params.length;i++)c.push([OP.CONST,null]);
  return{c:[...c,[OP.NATIVE,native,params.length]],ty};
 }
 function special(e){
  const n=e.name,a=e.args,want=(k)=>{if(a.length!==k)fail("ARGUMENTS",n+"() necesita "+k+(k===1?" valor":" valores")+" entre paréntesis y tiene "+a.length+".",e);};
  const fake=(k,more)=>({k,line:e.line,column:e.column,...more});
  if(n==="F"){want(1);return expr(a[0]);}
  // En la placa son macros: cada valor se calcula otra vez al usarlo, y min(random(9), 5) gasta dos números
  const op=(o,left,right)=>fake("binary",{op:o,left,right}),choose=(c,x,y)=>expr(fake("ternary",{c,a:x,b:y})),num=(v,ty)=>fake("num",{v,ty});
  if(n==="min"||n==="max"){want(2);return choose(op(n==="min"?"<":">",a[0],a[1]),a[0],a[1]);}
  if(n==="constrain"){want(3);return choose(op("<",a[0],a[1]),a[1],fake("ternary",{c:op(">",a[0],a[2]),a:a[2],b:a[0]}));}
  want(n==="bitRead"||n==="bitSet"||n==="bitClear"?2:n==="bitWrite"?3:1);
  if(n==="abs")return choose(op(">",a[0],num(0,"int")),a[0],fake("unary",{op:"-",e:a[0]}));
  if(n==="round"){const half=o=>fake("cast",{to:"long",e:op(o,a[0],num(.5,"float"))});return choose(op(">=",a[0],num(0,"int")),half("+"),half("-"));}
  if(n==="sq")return binary("*",number(expr(a[0]),a[0]),number(expr(a[0]),a[0]),e,a[0],a[0]);
  if(n==="bitRead")return expr(op("&",op(">>",a[0],a[1]),num(1,"int")));
  const one=fake("num",{v:1,ty:"ulong"}),mask=i=>fake("binary",{op:"<<",left:one,right:i});
  if(n==="bit")return expr(mask(a[0]));
  const set=fake("assign",{op:"|=",left:a[0],right:mask(a[1])}),clear=fake("assign",{op:"&=",left:a[0],right:fake("unary",{op:"~",e:mask(a[1])})});
  return expr(n==="bitSet"?set:n==="bitClear"?clear:fake("ternary",{c:a[2],a:set,b:clear}));
 }
 function print(e){
  const line=e.name==="println";
  if(e.args.length>2||(!line&&!e.args.length))fail("ARGUMENTS","Serial."+e.name+"() lleva un valor y, si hace falta, su formato. Para escribir varias cosas, usa varias líneas.",e);
  if(!e.args.length)return{c:[[OP.CONST,""],[OP.CONST,"text"],[OP.CONST,10],[OP.CONST,1],[OP.NATIVE,"print",4]],ty:"uint"};
  let r=expr(e.args[0]);if(r.ty==="void"||r.ty==="Servo")convert(r,"int",e.args[0]);
  if(r.ty.array&&r.ty.array!=="char")fail("TYPE","No se puede escribir la tabla entera. Recórrela con un for.",e.args[0]);
  if(r.ty.array)r=convert(r,"text",e.args[0]);
  let kind=KIND(r.ty),format=[[OP.CONST,kind==="float"?2:10]];
  if(e.args.length===2){if(kind==="text")fail("ARGUMENTS","Un texto no lleva formato. Para escribir dos cosas, usa dos líneas.",e.args[1]);format=convert(expr(e.args[1]),"int",e.args[1]).c;if(kind==="char")kind="int";}
  return{c:[...r.c,[OP.CONST,kind],...format,[OP.CONST,line?1:0],[OP.NATIVE,"print",4]],ty:"uint"};
 }
 function method(e){
  if(e.object.k==="name"&&!lookup(e.object.name)){
   if(e.object.name==="Serial"){
    if(e.name==="print"||e.name==="println")return print(e);
    if(e.name==="write"){if(e.args.length!==1)fail("ARGUMENTS","Serial.write() lleva un solo valor.",e);const r=expr(e.args[0]);return{c:[...(isText(r.ty)?convert(r,"String",e):convert(r,"byte",e.args[0],true)).c,[OP.NATIVE,"write",1]],ty:"uint"};}
    if(Object.hasOwn(SERIAL,e.name))return call(SERIAL[e.name],"serial_"+e.name,e.args,e,"Serial."+e.name+"()");
    const near=similar(e.name,[...Object.keys(SERIAL),"print","println","write"]);
    fail("UNKNOWN_NAME","No existe Serial."+e.name+"() en el simulador."+(near?" ¿Querías decir Serial."+near+"()?":""),e);
   }
   unknown(e.object.name,e.object);
  }
  const o=expr(e.object);
  if(o.ty==="Servo"){
   if(!Object.hasOwn(SERVO,e.name)){const near=similar(e.name,Object.keys(SERVO));fail("UNKNOWN_NAME","Un Servo no tiene la función ."+e.name+"()."+(near?" ¿Querías decir ."+near+"()?":""),e);}
   const r=call(SERVO[e.name],"servo_"+e.name,e.args,e,"."+e.name+"()");r.c[r.c.length-1]=[OP.NATIVE,"servo_"+e.name,SERVO[e.name][1].length+1];return{c:[...o.c,...r.c],ty:r.ty};
  }
  if(o.ty!=="String")fail("TYPE",o.ty==="text"||isText(o.ty)?"Para usar ."+e.name+"(), guarda el texto en una variable String.":"Un valor de tipo "+typeName(o.ty)+" no tiene funciones con punto.",e);
  if(MUTATE.includes(e.name)){
   const p=place(e.object,true);if(!p.v)fail("UNSUPPORTED","Guarda antes el texto en una variable.",e);
   if(e.args.length)fail("ARGUMENTS","."+e.name+"() no lleva valores.",e);
   return{c:[load(p.v),[OP.NATIVE,"string_"+e.name,1],store(p.v),[OP.CONST,0]],ty:"void"};
  }
  if(!Object.hasOwn(STRING,e.name))fail("UNKNOWN_NAME","El simulador no admite ."+e.name+"() en un String.",e);
  const [ty,params,optional=0]=STRING[e.name],r=call([ty,params,optional],"string_"+e.name,e.args,e,"."+e.name+"()");
  r.c[r.c.length-1]=[OP.NATIVE,"string_"+e.name,params.length+1];return{c:[...o.c,...r.c],ty};
 }
 /** Traduce una expresión: {c: instrucciones, ty: tipo, k: valor si es constante}. Siempre deja un valor en la pila. */
 function expr(e){
  if(++work>200000)fail("TOO_LONG","El programa es demasiado complejo para el simulador.",e);
  switch(e.k){
   case"num":return K(e.ty,e.v);
   case"str":return{c:[[OP.CONST,e.v]],ty:"text",literal:e.v};
   case"group":return expr(e.e);
   case"comma":{const c=[];let last;e.list.forEach((x,i)=>{last=expr(x);c.push(...last.c);if(i<e.list.length-1)c.push([OP.POP]);});return{c,ty:last.ty};}
   case"name":{
    const v=lookup(e.name);
    if(v)return v.k!==undefined?K(v.ty,v.k):{c:[load(v)],ty:v.ty,const:v.const};
    if(Object.hasOwn(CONSTANTS,e.name)){const [ty,k]=CONSTANTS[e.name];return K(ty,k);}
    if(/^B[01]{1,8}$/.test(e.name))return K("int",parseInt(e.name.slice(1),2));
    if(e.name==="Serial")return K("bool",1); // while (!Serial): en esta placa el puerto está siempre listo
    if(functions.has(e.name)||Object.hasOwn(FUNCTIONS,e.name))fail("MISSING_PARENTHESES","Para usar la función "+e.name+" hacen falta paréntesis: "+e.name+"().",e);
    return unknown(e.name,e);
   }
   case"index":{
    const s=e.a.k==="name"&&lookup(e.a.name);
    if(s&&s.ty==="String"){const o=expr(e.a),i=convert(number(expr(e.i),e.i),"uint",e.i);return{c:[...o.c,...i.c,[OP.NATIVE,"string_charAt",2]],ty:"char"};}
    const p=place(e);return{c:[...p.c,[OP.INDEX]],ty:p.ty};
   }
   case"unary":{
    const r=number(expr(e.e),e.e);
    if(e.op==="!")return r.k!==undefined?K("bool",r.k?0:1):{c:[...r.c,[OP.CONV,v=>v?0:1,1]],ty:"bool"};
    const ty=promote(r.ty),v=convert(r,ty,e.e);
    if(e.op==="~"&&ty==="float")fail("TYPE","La operación ~ solo admite números enteros.",e);
    if(e.op==="+")return v;
    const w=WRAP[ty],f=e.op==="-"?x=>w(-x):x=>w(~x);
    return v.k!==undefined?K(ty,f(v.k)):{c:[...v.c,[OP.CONV,f,2]],ty};
   }
   case"step":{
    const p=place(e.e,true);if(!isNumber(p.ty))fail("TYPE",(e.delta>0?"++":"--")+" solo se usa con números.",e);
    const w=WRAP[p.ty],how={delta:e.delta,prefix:e.prefix,wrap:w,where:p.v?(p.v.global?"g":"l"):"i",slot:p.v?p.v.slot:0};
    return{c:[...(p.c||[]),[OP.STEP,how,T[p.ty].size>2?6:3]],ty:p.ty};
   }
   case"assign":{
    const p=place(e.left,true);let r;
    if(e.op==="="){r=expr(e.right);if(p.ty==="String"&&r.ty==="char")r=asString(r,e.right);r=convert(r,p.ty,e.right);
     return p.v?{c:[...r.c,[OP.DUP],store(p.v)],ty:p.ty}:{c:[...p.c,...r.c,[OP.STOREI]],ty:p.ty};}
    const old={c:p.v?[load(p.v)]:[[OP.DUP2],[OP.INDEX]],ty:p.ty},value=expr(e.right),op=e.op.slice(0,-1);
    if(p.ty==="String"){if(op!=="+")fail("TYPE","Con un String solo se puede usar = y +=.",e);r=concat(old,asString(value,e.right));}
    else{if(!isNumber(p.ty))fail("TYPE","Con este tipo no se puede usar "+e.op+".",e);r=convert(binary(op,old,number(value,e.right),e,e.left,e.right),p.ty,e,true);}
    return p.v?{c:[...r.c,[OP.DUP],store(p.v)],ty:p.ty}:{c:[...p.c,...r.c,[OP.STOREI]],ty:p.ty};
   }
   case"binary":{
    if(e.op==="&&"||e.op==="||"){
     const a=condition(e.left),b=condition(e.right),end=label(),bool=[OP.CONV,WRAP.bool,1];
     if(a.k!==undefined&&b.k!==undefined)return K("bool",e.op==="&&"?(a.k&&b.k?1:0):(a.k||b.k?1:0));
     return{c:[...a.c,bool,[OP.DUP],[e.op==="&&"?OP.JZ:OP.JNZ,end],[OP.POP],...b.c,bool,mark(end)],ty:"bool"};
    }
    const a=expr(e.left),b=expr(e.right);
    if(isText(a.ty)||isText(b.ty)){
     if(a.ty!=="String"&&b.ty!=="String"){
      if(Object.hasOwn(COMPARE,e.op))fail("TYPE","Así no se comparan dos textos: guarda uno de ellos en un String.",e);
      fail("TYPE","Para unir textos con +, el primero tiene que ser un String: String(\"…\") + …",e);
     }
     if(e.op==="+")return concat(asString(a,e.left),asString(b,e.right));
     if(Object.hasOwn(COMPARE,e.op)){if(!isText(a.ty)||!isText(b.ty))fail("TYPE","No se puede comparar un texto con un número. Usa .toInt() o comillas.",e);return{c:[...convert(a,"String",e.left).c,...convert(b,"String",e.right).c,[OP.BIN,COMPARE[e.op],100]],ty:"bool"};}
     fail("TYPE","Con textos no se puede usar "+e.op+".",e);
    }
    return binary(e.op,number(a,e.left),number(b,e.right),e,e.left,e.right);
   }
   case"ternary":{
    const c=condition(e.c),a=expr(e.a),b=expr(e.b),no=label(),end=label();
    const ty=a.ty===b.ty?a.ty:isText(a.ty)&&isText(b.ty)?"String":common(number(a,e.a).ty,number(b,e.b).ty);
    if(c.k!==undefined)return convert(c.k?a:b,ty,e);
    return{c:[...c.c,[OP.JZ,no],...convert(a,ty,e.a).c,[OP.JMP,end],mark(no),...convert(b,ty,e.b).c,mark(end)],ty};
   }
   case"cast":return to(e.to,e.e,e);
   case"convert":
    if(e.to==="String"){
     if(!e.args.length)return{c:[[OP.CONST,""]],ty:"String"};
     if(e.args.length>2)fail("ARGUMENTS","String() lleva un valor y, si hace falta, sus decimales.",e);
     const r=expr(e.args[0]);if(e.args.length===1)return asString(r,e.args[0]);
     number(r,e.args[0]);return{c:[...r.c,[OP.CONST,KIND(r.ty)==="char"?"int":KIND(r.ty)],...convert(expr(e.args[1]),"int",e.args[1]).c,[OP.NATIVE,"toString",3]],ty:"String"};
    }
    if(e.args.length!==1)fail("ARGUMENTS",typeName(e.to)+"() lleva un valor entre paréntesis.",e);
    return to(e.to,e.args[0],e);
   case"sizeof":{
    if(e.to)return K("uint",T[e.to].size);
    const r=expr(e.e);if(r.ty.array&&r.ty.size===undefined)fail("UNSUPPORTED","Dentro de la función no se conoce el tamaño de la tabla. Pásalo como otro parámetro.",e);
    return K("uint",r.ty.array?T[r.ty.array].size*r.ty.size:r.literal!==undefined?r.literal.length+1:T[r.ty].size);
   }
   case"call":{
    const f=functions.get(e.name);
    if(f){
     if(e.args.length!==f.params.length)fail("ARGUMENTS",quote(e.name+"()")+" necesita "+f.params.length+(f.params.length===1?" valor":" valores")+" entre paréntesis y tiene "+e.args.length+".",e);
     const c=[];e.args.forEach((a,i)=>{const want=f.params[i].ty;let r=expr(a);
      if(want.array){if(r.ty.array!==want.array)fail("TYPE","Aquí va una tabla de "+typeName(want.array)+".",a);}
      else{if(want==="String"&&r.ty==="char")r=asString(r,a);r=convert(r,want,a);}
      c.push(...r.c);});
     return{c:[...c,[OP.CALL,f]],ty:f.ty};
    }
    if(lookup(e.name))fail("TYPE",quote(e.name)+" es una variable, no una función.",e);
    if(SPECIAL.includes(e.name))return special(e);
    if(!Object.hasOwn(FUNCTIONS,e.name))return unknown(e.name,e,true);
    return call(FUNCTIONS[e.name],e.name,e.args,e,e.name+"()");
   }
   case"method":return method(e);
   case"list":fail("TYPE","Una lista { } solo puede dar los valores iniciales de una tabla.",e);
  }
  throw new Error("Expresión sin traducir: "+e.k);
 }
 const to=(ty,e,at)=>{const r=expr(e);if(ty==="void")fail("TYPE","No se puede convertir a void.",at);if(isInt(ty)&&isText(r.ty))fail("TYPE","Para pasar un texto a número usa .toInt().",at);if(ty==="String")return asString(r,at);return convert(r,ty,e,true);};

 // Variables
 function declare(d){
  const scope=scopes[scopes.length-1],global=d.static,out=[];
  if(scope.has(d.name))fail("DUPLICATE",quote(d.name)+" ya está declarada en la línea "+scope.get(d.name).line+"."+(d.init?" Para cambiar su valor, quita el tipo.":""),d);
  if(d.ty==="void")fail("BAD_TYPE","Una variable no puede ser de tipo void.",d);
  if(d.name==="setup"||d.name==="loop"||Object.hasOwn(CONSTANTS,d.name))fail("BAD_NAME",quote(d.name)+" ya tiene un significado propio: elige otro nombre.",d);
  let ty=d.ty,init=null;const v={name:d.name,const:d.const,global,line:d.line};
  if(d.ty==="Servo"){
   if(current)fail("UNSUPPORTED","Declara el Servo fuera de las funciones, al principio del programa.",d);
   if(d.size!==null)fail("UNSUPPORTED","No se admiten tablas de Servo. Declara uno por cada servo.",d);
   if(d.init)fail("TYPE","Un Servo no lleva valor inicial. Se conecta con "+d.name+".attach(pin); en setup().",d.init);
   init=K("int",globals.length);
  }else if(d.size!==null){
   let n=null,values=[];
   if(d.size!=="auto"){const s=expr(d.size);if(s.k===undefined||!isInt(s.ty))fail("ARRAY_SIZE","El tamaño de una tabla es un número entero fijo, escrito o guardado en una constante (const int).",d.size.line?d.size:d);n=s.k;if(n<1)fail("ARRAY_SIZE","Una tabla necesita al menos una posición.",d);}
   if(d.init){
    if(d.init.k==="list")values=d.init.values;
    else if(d.ty==="char"&&d.init.k==="str")values=[...d.init.v+"\0"].map(ch=>({k:"num",v:WRAP.char(ch.charCodeAt(0)),ty:"char",line:d.line,column:d.column}));
    else fail("TYPE","Los valores de una tabla van entre llaves: { 1, 2, 3 }.",d.init);
   }
   if(n===null){if(!values.length)fail("ARRAY_SIZE","Falta el tamaño de la tabla entre los corchetes.",d);n=values.length;}
   if(values.length>n)fail("ARRAY_SIZE","La tabla tiene "+n+(n===1?" posición":" posiciones")+" y se le dan "+values.length+" valores.",d);
   if(n*T[d.ty].size>SRAM)fail("MEMORY","La tabla ocupa "+n*T[d.ty].size+" bytes y la placa solo tiene "+SRAM+" de memoria.",d);
   init={c:[...values.flatMap(x=>{let r=expr(x);if(d.ty==="String"&&r.ty==="char")r=asString(r,x);return convert(r,d.ty,x).c;}),[OP.ARRAY,{ty:d.ty,size:n,empty:d.ty==="String"||d.ty==="text"?"":0},values.length]]};
   ty={array:d.ty,size:n};
  }else if(d.init){
   if(d.init.k==="list")fail("TYPE",quote(d.name)+" no es una tabla. Para declararla como tabla escribe "+d.name+"[].",d.init);
   let r=expr(d.init);if(d.ty==="String"&&r.ty==="char")r=asString(r,d.init);
   init=convert(r,d.ty,d.init);
   if(d.const&&init.k!==undefined&&isNumber(d.ty))v.k=init.k;
  }else if(d.const)fail("CONSTANT",quote(d.name)+" es constante (const) y necesita un valor.",d);
  else init=K(ty,ty==="String"||ty==="text"?"":0);
  v.ty=ty;v.slot=global?globals.length:slots++;
  const size=ty.array?T[ty.array].size*ty.size:T[ty].size;
  if(global){globals.push(v);if(v.k===undefined)memory+=size;}else{top=Math.max(top,slots);current.bytes+=size;current.names[v.slot]=v;}
  scope.set(d.name,v);
  if(d.static&&current){ // static dentro de una función: solo la primera vez
   const skip=label(),flag={name:null,global:true,slot:globals.length,ty:"bool"};globals.push(flag);memory+=1;
   return[load(flag),[OP.JNZ,skip],[OP.CONST,1],store(flag),...init.c,store(v),mark(skip)];
  }
  out.push(...init.c,store(v));return out;
 }

 /** Si la declaración tiene un error, el nombre queda apuntado igualmente: así no aparece un segundo error falso al usarlo. */
 function register(d){
  const scope=scopes[scopes.length-1];
  try{return declare(d);}catch(e){if(e instanceof Problem&&!scope.has(d.name)&&d.ty!=="void")scope.set(d.name,{name:d.name,ty:d.size===null?d.ty:{array:d.ty},slot:0,line:d.line});throw e;}
 }

 // Instrucciones
 const line=s=>{lines.add(s.line);return[OP.LINE,s.line];};
 function block(body){
  scopes.push(new Map());const from=slots,c=body.flatMap(s=>guard(()=>statement(s),[]));
  scopes.pop();if(slots>from){c.push([OP.KILL,from,slots]);slots=from;}
  return c;
 }
 function statement(s){
  if(s.suspicious)warn("EMPTY_BODY","Este punto y coma deja vacío el "+s.suspicious+": lo que sigue se ejecuta siempre."+(s.suspicious==="while"?" Si solo quieres esperar, escribe { }.":""),s);
  switch(s.k){
   case"block":return block(s.body);
   case"empty":return[];
   case"declare":return[line(s),...s.list.flatMap(d=>guard(()=>register(d),[]))];
   case"expr":{
    const r=expr(s.e),inner=s.e.k==="group"?s.e.e:s.e;
    if(inner.k==="binary"&&inner.op==="==")warn("NO_EFFECT","Esto compara y no guarda nada. Para guardar un valor se usa un solo =.",s);
    else if(["binary","name","num","str","index","unary"].includes(inner.k))warn("NO_EFFECT","Esta línea no hace nada: calcula un valor y lo pierde.",s);
    return[line(s),...r.c,[OP.POP]];
   }
   case"if":{
    const c=condition(s.c),no=label(),end=label(),a=block([s.a]),b=s.b?block([s.b]):[];
    return[line(s),...c.c,[OP.JZ,no],...a,...(s.b?[[OP.JMP,end]]:[]),mark(no),...b,mark(end)];
   }
   case"while":case"do":{
    const start=label(),test=label(),end=label(),c=condition(s.c);loops.push({end,next:test});const body=block([s.body]);loops.pop();
    return s.k==="while"?[mark(test),line(s),...c.c,[OP.JZ,end],...body,[OP.JMP,test],mark(end)]:[mark(start),...body,mark(test),[OP.LINE,s.c.line],...c.c,[OP.JNZ,start],mark(end)];
   }
   case"for":{
    scopes.push(new Map());const from=slots,init=s.init?guard(()=>statement(s.init),[]):[],test=label(),next=label(),end=label();
    const c=s.c?condition(s.c):null,step=s.step?expr(s.step):null;loops.push({end,next});const body=block([s.body]);loops.pop();scopes.pop();
    const kill=slots>from?[[OP.KILL,from,slots]]:[];slots=from;
    return[...init,mark(test),line(s),...(c?[...c.c,[OP.JZ,end]]:[]),...body,mark(next),...(step?[...step.c,[OP.POP]]:[]),[OP.JMP,test],mark(end),...kill];
   }
   case"switch":{
    const r=number(expr(s.e),s.e);if(r.ty==="float")fail("TYPE","switch solo admite números enteros o letras.",s.e);
    const ty=promote(r.ty),end=label(),slot=slots++,from=slot;top=Math.max(top,slots);current.bytes+=T[ty].size;
    const c=[line(s),...convert(r,ty,s.e).c,[OP.STOREL,slot]],seen=new Set();let other=end;
    scopes.push(new Map());loops.push({end,next:null});
    const bodies=s.cases.flatMap(k=>{
     const here=label();
     if(k.v){
      const v=expr(k.v);if(v.k===undefined||!isInt(v.ty))fail("CASE","Después de case va un valor fijo: un número, una letra o una constante (const).",k.v);
      const n=WRAP[ty](v.k);if(seen.has(n))fail("CASE","El valor "+(v.ty==="char"?"'"+String.fromCharCode(v.k)+"'":n)+" ya tiene su case.",k.v);seen.add(n);
      c.push([OP.LOADL,slot],[OP.CONST,n],[OP.BIN,COMPARE["=="],2],[OP.JNZ,here]);
     }else{if(other!==end)fail("CASE","Solo puede haber un default.",k.at);other=here;}
     return[mark(here),...k.body.flatMap(x=>guard(()=>statement(x),[]))];
    });
    loops.pop();scopes.pop();const to=slots;slots=from;
    return[...c,[OP.JMP,other],...bodies,mark(end),[OP.KILL,from,to]];
   }
   case"break":{if(!loops.length)fail("MISPLACED","break solo puede ir dentro de un bucle o de un switch.",s);return[line(s),[OP.JMP,loops[loops.length-1].end]];}
   case"continue":{const l=loops.filter(x=>x.next).pop();if(!l)fail("MISPLACED","continue solo puede ir dentro de un bucle.",s);return[line(s),[OP.JMP,l.next]];}
   case"return":{
    if(s.e&&current.ty==="void")fail("RETURN",quote(current.name+"()")+" es void: no puede devolver un valor.",s);
    if(!s.e&&current.ty!=="void")fail("RETURN",quote(current.name+"()")+" debe devolver "+article(current.ty)+".",s);
    let r=s.e?expr(s.e):K("int",0);if(s.e){if(current.ty==="String"&&r.ty==="char")r=asString(r,s.e);r=convert(r,current.ty,s.e);}
    return[line(s),...r.c,[OP.RET]];
   }
  }
  throw new Error("Instrucción sin traducir: "+s.k);
 }

 // Programa: primero los nombres de las funciones, para que el orden no importe
 for(const f of tree.functions)guard(()=>{
  if(functions.has(f.name))fail("DUPLICATE","La función "+quote(f.name+"()")+" ya existe, en la línea "+functions.get(f.name).line+".",f);
  if(Object.hasOwn(CONSTANTS,f.name))fail("BAD_NAME",quote(f.name)+" ya tiene un significado propio: elige otro nombre.",f);
  if((f.name==="setup"||f.name==="loop")&&(f.ty!=="void"||f.params.length))fail("BAD_ENTRY",f.name+"() es siempre void y no lleva parámetros.",f);
  functions.set(f.name,{name:f.name,ty:f.ty,params:f.params,line:f.line,start:-1,slots:0,bytes:0,names:[]});
 });
 const boot=tree.globals.flatMap(d=>guard(()=>register(d),[]));
 for(const n of ["setup","loop"])if(!functions.has(n)){
  const near=[...functions.keys()].find(k=>k.toLowerCase()===n);
  problems.push(new Problem("MISSING_ENTRY","Falta la función void "+n+"() { }."+(near?" Está escrita como "+quote(near)+": las mayúsculas importan.":" Todo programa necesita setup() y loop()."),near?functions.get(near):{line:1,column:1}));
 }
 const bodies=tree.functions.map(f=>{
  const info=functions.get(f.name);current=info;slots=0;top=0;loops=[];scopes.push(new Map());
  guard(()=>f.params.forEach(p=>{
   if(!p.name)fail("BAD_NAME","Falta el nombre del parámetro.",p);if(p.ty==="void")fail("BAD_TYPE","Un parámetro no puede ser de tipo void.",p);
   if(scopes[scopes.length-1].has(p.name))fail("DUPLICATE","Hay dos parámetros con el nombre "+quote(p.name)+".",p);
   const v={name:p.name,ty:p.ty,const:p.const,global:false,slot:slots++,line:p.line};info.names[v.slot]=v;info.bytes+=p.ty.array?2:T[p.ty].size;scopes[scopes.length-1].set(p.name,v);}));
  top=slots;const c=block(f.body.body);scopes.pop();info.slots=top;
  return[info,[...c,[OP.CONST,f.ty==="String"||f.ty==="text"?"":0],[OP.RET]]];
 });
 if(memory>SRAM)problems.push(new Problem("MEMORY","Las variables globales ocupan "+memory+" bytes y la placa solo tiene "+SRAM+".",{line:1,column:1}));
 if(problems.length)return null;
 const again=label(),all=[...boot,[OP.CALL,functions.get("setup")],[OP.POP],mark(again),[OP.CALL,functions.get("loop")],[OP.POP],[OP.JMP,again]];
 const place2=list=>{for(const x of list)if(x[0]==="LABEL")x[1].at=code.length;else code.push(x);};
 place2(all);for(const [info,c] of bodies){info.start=code.length;place2(c);}
 for(const x of code)if(x[0]===OP.JMP||x[0]===OP.JZ||x[0]===OP.JNZ)x[1]=x[1].at;
 return{code,globals:globals.map(g=>({name:g.name,type:g.ty,constant:Boolean(g.const)})),memory,lines:[...lines].sort((a,b)=>a-b)};
}

function check(source){
 const diagnostics=[],seen=new Set();
 const add=(severity,code,message,at)=>{const d={code,message,severity,line:(at&&at.line)||1,column:(at&&at.column)||1},key=code+d.line+":"+d.column;if(!seen.has(key)){seen.add(key);diagnostics.push(d);}};
 const warn=(code,message,at)=>add("warning",code,message,at),done=program=>({ok:!diagnostics.some(d=>d.severity==="error")&&Boolean(program),diagnostics:diagnostics.sort((a,b)=>(a.severity==="error"?0:1)-(b.severity==="error"?0:1)||a.line-b.line),program:program||null});
 if(typeof source!=="string"){add("error","INVALID_SOURCE","El programa debe ser un texto.");return done();}
 if(source.length>MAX_SOURCE){add("error","TOO_LONG","El programa supera los "+MAX_SOURCE+" caracteres que admite el simulador.");return done();}
 const problems=[];let program=null;
 try{program=translate(parse(tokenize(source.replace(/\r\n?/g,"\n"),warn)),warn,problems);}
 catch(e){if(e instanceof RangeError)problems.push(new Problem("TOO_DEEP","El programa tiene demasiados niveles anidados.",null));else if(!(e instanceof Problem))throw e;else if(!problems.includes(e))problems.push(e);}
 for(const e of problems)add("error",e.code,e.message,e.at);
 return done(problems.length?null:program);
}
const api={VERSION,check,typeName,internal:{OP,WRAP,Fault,bytes}}; // `internal` es para ejecucion.js y puede cambiar
if(typeof module!=="undefined"&&module.exports)module.exports=api;
root.A1Program=api;
})(typeof globalThis!=="undefined"?globalThis:this);
// ---------- motor/a1/ejecucion.js
(function(root){"use strict";
/**
 * Motor A1 · ejecución de un programa con reloj virtual. No usa el reloj real ni temporizadores: quien lo usa decide cuánto avanza.
 *
 *   const r = A1Runtime.create({program, board});     // program: de A1Program.check
 *   r.advance({micros, maxSteps, stopOnPinChange})    // avanza como mucho ese tiempo virtual; nunca se queda bloqueado
 *   r.step()                                          // hasta la línea siguiente
 *   r.setInput(pin, voltios | null)                   // tensión aplicada a un pin; null, al aire
 *   r.send(texto)                                     // lo que se escribe en el monitor serie hacia la placa
 *   r.pinStates()                                     // solo los pines
 *   r.snapshot()                                      // estado: pines, variables, línea, avisos
 *   r.takeOutput()                                    // texto enviado por el puerto serie desde la última vez
 *
 * También son públicos `status` ("ready", "running" o "error"), `line` y `fault`, el diagnóstico que paró el programa. Lo demás es interno.
 * Los tiempos de cada instrucción son aproximados; los de delay, millis, la conversión analógica y el puerto serie siguen a la placa.
 */
const programs=typeof module!=="undefined"&&module.exports?require("./programa.js"):root.A1Program;
const {WRAP,Fault,bytes}=programs.internal;
const VERSION="1.3.0",BUFFER=64,SRAM=2048,WAIT={},NEVER=Infinity;
const SERVO_MIN=544,SERVO_MAX=2400,SERVO_PERIOD=20000; // microsegundos, los de la biblioteca Servo
const MODES=["INPUT","OUTPUT","INPUT_PULLUP"];

/** Número entero en una base; los negativos, en 32 bits si la base no es 10. */
const integer=(v,base)=>base===10?String(v):(v>>>0).toString(base<2||base>36?10:base).toUpperCase();
/** Decimales como los escribe la placa: suma medio paso y va sacando cifras en 32 bits. */
function decimal(v,digits){
 const f=Math.fround;
 if(Number.isNaN(v))return"nan";if(!Number.isFinite(v))return"inf";if(Math.abs(v)>4294967040)return"ovf";
 let out="";if(v<0){out="-";v=-v;}
 digits=digits<0?2:Math.min(digits,60);let half=.5;for(let i=0;i<digits;i++)half=f(half/10);
 v=f(v+half);let rest=f(v-Math.trunc(v));out+=Math.trunc(v);if(digits)out+=".";
 for(;digits>0;digits--){rest=f(rest*10);const d=Math.trunc(rest);out+=d;rest=f(rest-d);}
 return out;
}
/** Decimales de String(valor, cifras): otra rutina de la placa, que redondea bien pero solo conserva 8 cifras. */
function fixed(v,digits){
 if(!Number.isFinite(v))return Number.isNaN(v)?"NAN":v<0?"-INF":"INF";
 digits=Math.max(0,Math.min(digits,60));const whole=Math.abs(v)>=1?String(Math.trunc(Math.abs(v))).length:0;
 return(v<0||Object.is(v,-0)?"-":"")+Math.abs(whole+digits>8?Number(v.toPrecision(8)):v).toFixed(digits);
}
const text=(v,kind,format)=>kind==="float"?decimal(v,format):kind==="char"?String.fromCharCode(v&255):kind==="int"?integer(v,format):v;
const atol=s=>{const m=/^\s*([+-]?\d+)/.exec(s);return m?Number(BigInt.asIntN(32,BigInt(m[1]))):0;};

/** Funciones de la placa: (r, S, p) → valor. Los argumentos empiezan en S[p]. */
const N=Object.create(null);
const CYCLES={digitalWrite:72,digitalRead:58,pinMode:70,analogRead:1790,analogWrite:90,millis:26,micros:50,map:850,random:1500,print:60,toString:200};
Object.assign(N,{
 pinMode(r,S,p){const pin=r.pin(S[p]);if(!pin)return 0;const mode=S[p+1];if(mode>2){r.warn("BAD_MODE","pinMode solo admite INPUT, OUTPUT o INPUT_PULLUP.");return 0;}
  r.change(pin,{mode:MODES[mode],duty:null,...(mode===2?{level:1}:mode===0?{level:0}:{})});return 0;},
 digitalWrite(r,S,p){const pin=r.pin(S[p]);if(!pin)return 0;
  if(pin.mode!=="OUTPUT")r.warn("NOT_OUTPUT","El pin "+pin.name+" no es una salida. Escribe pinMode("+pin.name.replace(/^D/,"")+", OUTPUT); en setup().",pin.name);
  r.change(pin,{level:S[p+1]?1:0,duty:null,...(pin.mode==="OUTPUT"?{}:{mode:S[p+1]?"INPUT_PULLUP":"INPUT"})});return 0;},
 digitalRead(r,S,p){const pin=r.pin(S[p]);if(!pin)return 0;pin.read=true;return r.digital(pin);},
 analogRead(r,S,p){
  const n=S[p],pin=r.analog[n<14?n:n-14];
  if(!pin){r.warn("NOT_ANALOG","analogRead solo funciona en los pines A0 a A"+(r.analog.length-1)+".",n);return 0;}
  pin.read=true;pin.analog=true;const v=r.volts(pin);
  if(v===null){r.warn("FLOATING","El pin "+pin.name+" está al aire: en una placa real daría valores al azar.",pin.name);return 0;}
  const top=2**pin.adc.resolutionBits;return Math.max(0,Math.min(top-1,Math.floor(v*top/pin.adc.defaultReferenceVoltage+1e-9)));},
 analogWrite(r,S,p){
  const pin=r.pin(S[p]),v=S[p+1];if(!pin)return 0;
  if(v<0||v>255)r.warn("PWM_RANGE","analogWrite admite valores de 0 a 255 y ha recibido "+v+".",pin.name);
  if(v<=0||v===255){r.change(pin,{mode:"OUTPUT",level:v===255?1:0,duty:null});return 0;}
  if(r.servos.size&&(pin.number===9||pin.number===10)){r.warn("SERVO_PWM","Con la biblioteca Servo, los pines 9 y 10 pierden el PWM. Para analogWrite, usa el 3, el 5, el 6 o el 11.",pin.name);r.change(pin,{mode:"OUTPUT",level:v<128?0:1,duty:null});return 0;}
  if(!pin.pwm){r.warn("NOT_PWM","El pin "+pin.name+" no tiene PWM: solo se enciende o se apaga. Usa uno de estos: "+r.pwm+".",pin.name);r.change(pin,{mode:"OUTPUT",level:v<128?0:1,duty:null});return 0;}
  r.change(pin,{mode:"OUTPUT",level:1,duty:v&255});return 0;},
 tone(r,S,p){const pin=r.pin(S[p]);if(!pin)return 0;if(S[p+1]<31)r.warn("TONE_RANGE","tone admite frecuencias desde 31 Hz.",pin.name);
  if(pin.mode!=="OUTPUT")r.change(pin,{mode:"OUTPUT"});r.change(pin,{tone:S[p+1]});pin.toneEnd=S[p+2]?r.cycles+S[p+2]*16000:NEVER;return 0;},
 noTone(r,S,p){const pin=r.pin(S[p]);if(pin)r.change(pin,{tone:null,level:0});return 0;},
 delay(r,S,p){r.sleep(S[p]*16000);return 0;},
 delayMicroseconds(r,S,p){if(S[p]>16383)r.warn("DELAY_RANGE","delayMicroseconds solo es fiable hasta 16383. Para más tiempo, usa delay.");r.sleep(S[p]*16);return 0;},
 millis:r=>Math.floor(r.cycles/16000)%4294967296,
 micros:r=>Math.floor(r.cycles/64)*4%4294967296,
 map(r,S,p){const w=WRAP.long,[x,a,b,c,d]=S.slice(p,p+5),span=w(b-a);
  if(span===0)throw new Fault("DIVISION_BY_ZERO","map() necesita dos valores de origen distintos.");
  return w(Math.trunc(Math.imul(w(x-a),w(d-c))/span)+c);},
 randomSeed(r,S,p){if(S[p])r.seed=S[p]>>>0;return 0;},
 random(r,S,p){ // generador de Park y Miller, el de la placa: sin randomSeed, siempre la misma serie
  const one=S[p+1]===null,a=one?0:S[p],b=one?S[p]:S[p+1];if(one?b===0:a>=b)return a;
  let x=r.seed||123459876;x=16807*(x%127773)-2836*Math.trunc(x/127773);if(x<0)x+=2147483647;r.seed=x;
  return WRAP.long(x%2147483648%WRAP.long(b-a)+a);},
 lowByte:(r,S,p)=>S[p]&255,highByte:(r,S,p)=>S[p]>>>8,
 isDigit:(r,S,p)=>S[p]>=48&&S[p]<=57?1:0,isAlpha:(r,S,p)=>/^[A-Za-z]$/.test(String.fromCharCode(S[p]&65535))?1:0,isSpace:(r,S,p)=>S[p]===32||S[p]>=9&&S[p]<=13?1:0,
 chars(r,S,p){const d=S[p].data,end=d.indexOf(0);return d.slice(0,end<0?d.length:end).map(c=>String.fromCharCode(c&255)).join("");},
 toString:(r,S,p)=>S[p+1]==="float"?fixed(S[p],S[p+2]):text(S[p],S[p+1],S[p+2]),
 print(r,S,p){const t=text(S[p],S[p+1],S[p+2])+(S[p+3]?"\r\n":"");r.transmit(t);return t.length;},
 write(r,S,p){const t=typeof S[p]==="string"?S[p]:String.fromCharCode(S[p]);r.transmit(t);return t.length;},
 serial_begin(r,S,p){if(S[p]<300||S[p]>2e6)r.warn("BAUD","La velocidad "+S[p]+" no es habitual. Lo normal es 9600 o 115200.");r.baud=Math.max(1,S[p]);return 0;},
 serial_end(r){r.baud=0;return 0;},
 serial_available(r){r.listening();return r.rx.length;},
 serial_read(r){r.listening();return r.rx.length?r.rx.shift():-1;},
 serial_peek(r){r.listening();return r.rx.length?r.rx[0]:-1;},
 serial_flush(r){if(r.txEnd>r.cycles)r.sleep(r.txEnd-r.cycles);return 0;},
 serial_setTimeout(r,S,p){r.timeout=S[p]*16000;return 0;},
 serial_readString:r=>r.collect(()=>false),
 serial_readStringUntil:(r,S,p)=>r.collect(c=>c===(S[p]&255)),
 serial_parseInt(r){ // salta lo que no es una cifra; termina en la primera que no lo es, sin gastarla
  const w=r.blocked||(r.blocked={text:"",last:r.cycles});r.listening();
  while(r.rx.length){
   const c=r.rx[0],digit=c>=48&&c<=57;
   if(!digit&&!(c===45&&w.text==="")){if(w.text!==""&&w.text!=="-"){r.blocked=null;return atol(w.text);}w.text="";r.rx.shift();w.last=r.cycles;continue;}
   w.text+=String.fromCharCode(c);r.rx.shift();w.last=r.cycles;
  }
  if(r.cycles-w.last>=r.timeout){r.blocked=null;return atol(w.text);}
  return r.waitInput(w.last+r.timeout);},
 servo_attach(r,S,p){const pin=r.pin(S[p+1]);if(!pin)return 0;const s=r.servo(S[p]);if(s.pin)r.change(s.pin,{pulse:null});s.pin=pin;r.servos.add(s);r.change(pin,{mode:"OUTPUT",level:0,duty:null,pulse:s.us});return 0;},
 servo_detach(r,S,p){const s=r.servo(S[p]);if(s.pin)r.change(s.pin,{pulse:null});s.pin=null;r.servos.delete(s);return 0;},
 servo_write(r,S,p){const v=S[p+1];if(v>=SERVO_MIN)return N.servo_writeMicroseconds(r,S,p);
  if(v<0||v>180)r.warn("SERVO_RANGE","Un servo admite ángulos de 0 a 180 y ha recibido "+v+".");
  return r.moveServo(S[p],SERVO_MIN+Math.trunc(Math.max(0,Math.min(180,v))*(SERVO_MAX-SERVO_MIN)/180));},
 servo_writeMicroseconds(r,S,p){const v=S[p+1];if(v<SERVO_MIN||v>SERVO_MAX)r.warn("SERVO_RANGE","Un servo admite pulsos de "+SERVO_MIN+" a "+SERVO_MAX+" microsegundos y ha recibido "+v+".");return r.moveServo(S[p],Math.max(SERVO_MIN,Math.min(SERVO_MAX,v)));},
 servo_read:(r,S,p)=>Math.trunc((r.servo(S[p]).us+1-SERVO_MIN)*180/(SERVO_MAX-SERVO_MIN)),servo_readMicroseconds:(r,S,p)=>r.servo(S[p]).us,servo_attached:(r,S,p)=>r.servo(S[p]).pin?1:0,
 string_length:(r,S,p)=>S[p].length,string_charAt:(r,S,p)=>S[p+1]<S[p].length?WRAP.char(S[p].charCodeAt(S[p+1])):0,
 string_toInt:(r,S,p)=>atol(S[p]),string_toFloat:(r,S,p)=>Math.fround(parseFloat(S[p])||0),
 string_indexOf:(r,S,p)=>S[p].indexOf(S[p+1],S[p+2]||0),
 string_substring(r,S,p){let a=S[p+1],b=S[p+2]===null?S[p].length:S[p+2];if(a>b)[a,b]=[b,a];return S[p].slice(a,b);},
 string_startsWith:(r,S,p)=>S[p].startsWith(S[p+1])?1:0,string_endsWith:(r,S,p)=>S[p].endsWith(S[p+1])?1:0,string_equals:(r,S,p)=>S[p]===S[p+1]?1:0,
 string_trim:(r,S,p)=>S[p].replace(/^[\s]+|[\s]+$/g,""),string_toUpperCase:(r,S,p)=>S[p].replace(/[a-z]+/g,x=>x.toUpperCase()),string_toLowerCase:(r,S,p)=>S[p].replace(/[A-Z]+/g,x=>x.toLowerCase()),
});
for(const n of ["sqrt","sin","cos","tan","atan","exp","log","floor","ceil"])N[n]=(r,S,p)=>Math.fround(Math[n](S[p]));
N.fabs=(r,S,p)=>Math.abs(S[p]);for(const n of ["pow","atan2"])N[n]=(r,S,p)=>Math.fround(Math[n](S[p],S[p+1]));

class Runtime{
 constructor(program,board){this.program=program;this.board=board;this.inputs=new Map();this.reset();}
 /** Como el botón de la placa: borra las variables y vuelve a setup(). Lo conectado a los pines sigue conectado. */
 reset(){
  this.cycles=0;this.wake=0;this.status="ready";this.fault=null;this.line=0;this.steps=0;this.halted=false;this.seed=1;this.blocked=null;this.diagnostics=[];this.said=new Set();
  this.baud=0;this.servos=new Set();this.servoList=new Map();this.tx="";this.txEnd=0;this.rx=[];this.arriving=[];this.timeout=16e6;
  this.G=new Array(this.program.globals.length).fill(undefined);this.S=[];this.sp=0;this.base=0;this.pc=0;this.frames=[];this.ram=this.program.memory;this.changed=false;
  this.pins=this.board.pins.map(p=>({name:p.name,number:p.number,pwm:p.capabilities.includes("pwm-output"),adc:p.adc||null,led:Boolean(p.builtInLed),mode:"INPUT",set:false,level:0,duty:null,tone:null,pulse:null,toneEnd:NEVER,read:false,analog:false,last:0}));
  this.byNumber=new Map(this.pins.map(p=>[p.number,p]));this.analog=this.pins.filter(p=>p.adc);this.pwm=this.pins.filter(p=>p.pwm).map(p=>p.name.replace(/^D/,"")).join(", ");
  return this;
 }
 // --- Pines
 pin(n){const p=this.byNumber.get(n);if(!p)this.warn("NO_PIN","Esta placa no tiene el pin "+n+".",n);return p||null;}
 change(pin,next){
  pin.set=true;
  if(next.level!==undefined||next.duty!==undefined)if(pin.tone!==null&&next.tone===undefined)next={...next,tone:null};
  for(const k in next)if(pin[k]!==next[k]){pin[k]=next[k];this.changed=true;}
  if(this.baud&&pin.number<2)this.warn("SERIAL_PIN","Los pines 0 y 1 son los del puerto serie: si usas Serial, elige otros.",pin.name);
 }
 /** Tensión en un pin de entrada, o null si está al aire. */
 volts(pin){
  if(pin.mode==="OUTPUT")return pin.level?this.board.logicVoltage.value:0;
  const v=this.inputs.get(pin.number);if(v!==undefined)return v;
  return pin.mode==="INPUT_PULLUP"?this.board.logicVoltage.value:null;
 }
 digital(pin){ // por debajo del 30 % es LOW, por encima del 60 % es HIGH; entre medias conserva el valor anterior
  const v=this.volts(pin),top=this.board.logicVoltage.value;
  if(v===null){this.warn("FLOATING","El pin "+pin.name+" está al aire: en una placa real daría HIGH o LOW al azar. Usa INPUT_PULLUP o una resistencia.",pin.name);return 0;}
  if(v>=.6*top)pin.last=1;else if(v<=.3*top)pin.last=0;return pin.last;
 }
 setInput(pin,volts){
  const p=this.pins.find(x=>x.name===pin||x.number===pin);if(!p)throw new RangeError("No existe el pin "+pin+".");
  if(volts===null)this.inputs.delete(p.number);else if(Number.isFinite(volts))this.inputs.set(p.number,volts);else throw new TypeError("La tensión debe ser un número o null.");
 }
 servo(id){if(!this.servoList.has(id))this.servoList.set(id,{pin:null,us:1502});return this.servoList.get(id);}
 moveServo(id,us){const s=this.servo(id);s.us=us;if(s.pin)this.change(s.pin,{pulse:us});else this.warn("SERVO_DETACHED","El servo no está conectado a ningún pin: falta .attach(pin); en setup().",id);return 0;}
 // --- Tiempo y puerto serie
 sleep(cycles){this.wake=this.cycles+cycles;}
 byteTime(){return Math.round(16e6*10/this.baud);}
 /** Cada carácter tarda lo que marca la velocidad. Si se llena la memoria de salida, el programa espera. */
 transmit(t){
  if(!this.baud){if(t)this.warn("NO_SERIAL","Falta Serial.begin(9600); en setup(): no se envía nada.");return;}
  const each=this.byteTime();this.txEnd=Math.max(this.txEnd,this.cycles)+t.length*each;this.cycles+=t.length*80;
  this.tx+=t;if(this.tx.length>200000)this.tx=this.tx.slice(-100000);
  const room=this.txEnd-(BUFFER+1)*each;if(room>this.cycles)this.sleep(room-this.cycles);
 }
 send(t){
  if(!this.baud)return false;
  const each=this.byteTime();let at=Math.max(this.cycles,this.arriving.length?this.arriving[this.arriving.length-1][0]:0);
  for(const c of bytes(String(t))){at+=each;this.arriving.push([at,c.charCodeAt(0)]);}
  if(this.blocked&&this.arriving.length)this.wake=Math.min(this.wake,this.arriving[0][0]);
  return true;
 }
 listening(){
  if(!this.baud)this.warn("NO_SERIAL","Falta Serial.begin(9600); en setup(): no se recibe nada.");
  while(this.arriving.length&&this.arriving[0][0]<=this.cycles){
   const c=this.arriving.shift()[1];
   if(this.rx.length<BUFFER-1)this.rx.push(c);else this.warn("RX_FULL","Se han perdido datos: el programa no lee el puerto serie a tiempo y solo caben "+(BUFFER-1)+" caracteres en espera.");
  }
 }
 waitInput(limit){this.wake=Math.max(this.cycles+1,Math.min(limit,this.arriving.length?this.arriving[0][0]:NEVER));return WAIT;}
 collect(ends){
  const w=this.blocked||(this.blocked={text:"",last:this.cycles});this.listening();
  while(this.rx.length){const c=this.rx.shift();w.last=this.cycles;if(ends(c)){this.blocked=null;return w.text;}w.text+=String.fromCharCode(c);}
  if(this.cycles-w.last>=this.timeout){this.blocked=null;return w.text;}
  return this.waitInput(w.last+this.timeout);
 }
 takeOutput(){const t=this.tx;this.tx="";return t;}
 // --- Avisos
 warn(code,message,about=""){const key=code+":"+about;if(this.said.has(key))return;this.said.add(key);this.diagnostics.push({code,message,severity:"warning",line:this.line});}
 stop(code,message){this.status="error";this.fault={code,message,severity:"error",line:this.line};this.diagnostics.push(this.fault);}
 // --- Máquina
 /** Avanza hasta `limit` ciclos, `steps` instrucciones o, con `byLine`, la línea siguiente. */
 run(limit,steps,byLine,onChange){
  const code=this.program.code,S=this.S,G=this.G;let {sp,base,pc}=this,left=steps,halt=false,started=!this.halted;
  if(this.status==="error")return;this.halted=false;
  this.status="running";this.changed=false;
  try{
   while(left>0&&!halt){
    left--;
    if(this.wake>this.cycles){if(this.wake>limit){this.cycles=Math.max(this.cycles,limit);break;}this.cycles=this.wake;}
    if(this.cycles>=limit)break;
    const i=code[pc++];this.cycles+=2;
    switch(i[0]){
     case 0:S[sp++]=i[1];break;
     case 1:S[sp++]=G[i[1]];break;
     case 2:G[i[1]]=S[--sp];break;
     case 3:S[sp++]=S[base+i[1]];break;
     case 4:S[base+i[1]]=S[--sp];break;
     case 5:{const k=S[--sp],a=S[sp-1];if(k<0||k>=a.data.length)throw outside(a,k);S[sp-1]=a.data[k];break;}
     case 6:{const v=S[--sp],k=S[--sp],a=S[sp-1];if(k<0||k>=a.data.length)throw outside(a,k);a.data[k]=v;S[sp-1]=v;break;}
     case 7:{
      const h=i[1];let old,now;
      if(h.where==="i"){const k=S[--sp],a=S[sp-1];if(k<0||k>=a.data.length)throw outside(a,k);old=a.data[k];now=a.data[k]=h.wrap(old+h.delta);S[sp-1]=h.prefix?now:old;}
      else{if(h.where==="g"){old=G[h.slot];now=G[h.slot]=h.wrap(old+h.delta);}else{old=S[base+h.slot];now=S[base+h.slot]=h.wrap(old+h.delta);}S[sp++]=h.prefix?now:old;}
      this.cycles+=i[2];break;}
     case 8:sp--;S[sp-1]=i[1](S[sp-1],S[sp]);this.cycles+=i[2];break;
     case 9:S[sp-1]=i[1](S[sp-1]);this.cycles+=i[2];break;
     case 10:pc=i[1];break;
     case 11:if(!S[--sp])pc=i[1];break;
     case 12:if(S[--sp])pc=i[1];break;
     case 13:{
      const f=i[1],n=f.params.length;this.ram+=f.bytes+4;
      if(this.ram>SRAM)throw new Fault("STACK_OVERFLOW","La memoria se ha llenado: «"+f.name+"()» se llama a sí misma demasiadas veces.");
      this.frames.push([pc,base,f]);base=sp-n;for(let k=n;k<f.slots;k++)S[base+k]=undefined;sp=base+f.slots;pc=f.start;this.cycles+=8;break;}
     case 14:{const v=S[sp-1],[back,old,f]=this.frames.pop();this.ram-=f.bytes+4;sp=base;S[sp++]=v;base=old;pc=back;this.cycles+=8;break;}
     case 15:{
      const p=sp-i[2],v=N[i[1]](this,S,p);
      if(v===WAIT){pc--;this.cycles-=2;break;}
      sp=p;S[sp++]=v;this.cycles+=CYCLES[i[1]]||20;
      if(onChange&&this.changed)halt=true;
      break;}
     case 16:sp--;break;
     case 17:S[sp]=S[sp-1];sp++;break;
     case 18:this.cycles-=2;if(byLine&&started){pc--;halt=true;this.line=i[1];this.halted=true;break;}started=true;this.line=i[1];break;
     case 19:{const h=i[1],data=new Array(h.size).fill(h.empty);for(let k=0;k<i[2];k++)data[k]=S[sp-i[2]+k];sp-=i[2];S[sp++]={type:h.ty,data};break;}
     case 20:for(let k=i[1];k<i[2];k++)S[base+k]=undefined;this.cycles-=2;break;
     case 21:S[sp]=S[sp-2];S[sp+1]=S[sp-1];sp+=2;break;
    }
   }
  }catch(e){if(!(e instanceof Fault))throw e;this.stop(e.code,e.message);}
  this.steps+=steps-left;this.sp=sp;this.base=base;this.pc=pc;
  for(const p of this.pins)if(p.tone!==null&&p.toneEnd<=this.cycles)p.tone=null;
 }
 /** Avanza `micros` de tiempo virtual. `behind` es true si se agotaron las instrucciones antes de llegar. */
 advance({micros,maxSteps=2e6,stopOnPinChange=false}={}){
  if(!(micros>=0))throw new TypeError("Indica cuántos microsegundos avanzar.");
  const target=this.cycles+micros*16,before=this.steps;this.run(target,maxSteps,false,stopOnPinChange);
  return{status:this.status,micros:this.cycles/16,steps:this.steps-before,pinChange:this.changed,behind:this.status!=="error"&&this.cycles<target};
 }
 /** Ejecuta hasta la línea siguiente. Las esperas (delay) se saltan: el reloj virtual avanza de golpe. */
 step(){this.run(Infinity,1e6,true,false);return{status:this.status,micros:this.cycles/16,line:this.line};}
 /** Estado de los pines, sin el resto de `snapshot`. `duty` es la parte del tiempo en HIGH (PWM o pulsos de un servo); `pulse`, en µs. */
 pinStates(){
  return this.pins.map(p=>({name:p.name,number:p.number,mode:p.mode,used:p.set||p.read,analog:p.analog,pwm:p.pwm,level:p.mode==="OUTPUT"?p.level:p.mode==="INPUT_PULLUP"?1:0,duty:p.pulse!==null?p.pulse/SERVO_PERIOD:p.duty===null?null:p.duty/255,tone:p.tone,pulse:p.pulse,volts:this.volts(p)}));
 }
 /** Reloj de la placa en microsegundos. */
 micros(){return this.cycles/16;}
 snapshot(){
  const show=(v,g)=>({name:g.name,type:g.type||g.ty,value:v&&v.data?v.data.slice():v}),f=this.frames[this.frames.length-1];
  const locals=f?f[2].names.map((g,k)=>g&&this.S[this.base+k]!==undefined?show(this.S[this.base+k],g):null).filter(Boolean):[];
  return{status:this.status,micros:this.cycles/16,line:this.line,function:f?f[2].name:null,fault:this.fault,waiting:this.wake>this.cycles,sending:this.txEnd>this.cycles,reading:Boolean(this.blocked),baud:this.baud,
   pins:this.pinStates(),
   globals:this.program.globals.map((g,k)=>g.name&&!g.constant&&g.type!=="Servo"&&this.G[k]!==undefined?show(this.G[k],g):null).filter(Boolean),locals,diagnostics:this.diagnostics.slice()};
 }
}
const outside=(a,k)=>new Fault("OUT_OF_RANGE","Posición "+k+" fuera de la tabla, que va de la 0 a la "+(a.data.length-1)+". En una placa real se estropearían otras variables.");
function create({program,board}={}){
 if(!program||!Array.isArray(program.code))throw new TypeError("Falta un programa comprobado con A1Program.check.");
 if(!board||!Array.isArray(board.pins))throw new TypeError("Falta el perfil de la placa.");
 if(board.architecture!==undefined&&board.architecture!=="AVR")throw new TypeError("A1 ejecuta programas de Arduino Uno: la Raspberry Pi Pico se programa con MicroPython.");
 return new Runtime(program,board);
}
const api={VERSION,create};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
root.A1Runtime=api;
})(typeof globalThis!=="undefined"?globalThis:this);
// ---------- motor/mp/micropython.js
(function(root){"use strict";
/**
 * MicroPython para la Raspberry Pi Pico virtual: comprueba y ejecuta la parte del lenguaje que se usa en el aula, con reloj virtual.
 * No usa el reloj real ni temporizadores. Escrito desde cero: no contiene código de MicroPython.
 *
 *   const {ok, program, diagnostics} = MicroPython.check(texto);    // cada diagnóstico lleva line, column, code, severity y message
 *   const r = MicroPython.create({program, board});                 // board: el perfil raspberrypi.pico
 *
 * `r` se maneja como el de A1Runtime: advance, step, setInput, pinStates, snapshot, takeOutput, reset, micros, status, line y fault.
 * `status` puede ser además "done": el programa ha llegado al final y los pines se quedan como estaban.
 * Los decimales son de 32 bits y se escriben con 7 cifras, como en la Pico. Los enteros llegan a 2^53; más allá se para y se explica.
 * Los tiempos de cada instrucción son aproximados; los de sleep y ticks siguen al reloj de la placa.
 */
const VERSION="1.3.0",MAX_SOURCE=40000,DEEP=60,MAX_LIST=20000,MAX_TEXT=20000;
class Bad extends Error{constructor(line,column,code,message){super(message);Object.assign(this,{line,column,code});}}
class Fault extends Error{constructor(code,message){super(message);this.code=code;}}

/* ---------- valores ----------
   Entero: número de JavaScript. Decimal: F. Texto, true, false y null, tal cual. Lista y tupla: {k, a}. El resto lleva también su clase en k. */
class F{constructor(v){this.v=Math.fround(v);}}
const isF=x=>x instanceof F,isInt=x=>typeof x==="number",isNum=x=>isInt(x)||isF(x)||typeof x==="boolean",isSeq=x=>x!==null&&typeof x==="object"&&(x.k==="list"||x.k==="tuple");
const num=x=>isF(x)?x.v:Number(x);
const typeOf=x=>x===null?"NoneType":typeof x==="boolean"?"bool":isInt(x)?"int":isF(x)?"float":typeof x==="string"?"str":x.k==="pin"?"Pin":x.k==="adc"?"ADC":x.k==="pwm"?"PWM":x.k==="list"||x.k==="tuple"||x.k==="range"||x.k==="module"?x.k:x.k==="class"?"type":"function";
const NAMES={NoneType:"None (nada)",bool:"un valor lógico",int:"un número entero",float:"un número decimal",str:"un texto",list:"una lista",tuple:"una tupla",range:"un range",Pin:"un pin",ADC:"una entrada analógica",PWM:"una salida PWM",module:"un módulo",type:"una clase",function:"una función"};
const kind=x=>NAMES[typeOf(x)];
const whole=n=>{if(!Number.isSafeInteger(n))throw new Fault("INT_RANGE","El número es demasiado grande para esta placa virtual.");return n===0?0:n;};
function showFloat(v){
 if(Number.isNaN(v))return"nan";if(!Number.isFinite(v))return v>0?"inf":"-inf";if(v===0)return Object.is(v,-0)?"-0.0":"0.0";
 let [m,e]=v.toExponential(6).split("e");e=Number(e);const trim=s=>s.includes(".")?s.replace(/\.?0+$/,""):s;
 if(e<-4||e>=7)return trim(m)+"e"+(e<0?"-":"+")+String(Math.abs(e)).padStart(2,"0");
 const s=trim(v.toFixed(Math.max(0,6-e)));return s.includes(".")?s:s+".0";
}
const quote=s=>{const q=s.includes("'")&&!s.includes('"')?'"':"'";return q+s.replace(/\\/g,"\\\\").replace(/\n/g,"\\n").replace(/\r/g,"\\r").replace(/\t/g,"\\t").split(q).join("\\"+q)+q;};
const repr=(x,deep=0)=>typeof x==="string"?quote(x):str(x,deep);
function str(x,deep=0){
 if(x===null)return"None";if(x===true)return"True";if(x===false)return"False";if(isInt(x))return String(x);if(isF(x))return showFloat(x.v);if(typeof x==="string")return x;
 if(deep>20)return"...";
 if(x.k==="list")return"["+x.a.map(y=>repr(y,deep+1)).join(", ")+"]";if(x.k==="tuple")return"("+x.a.map(y=>repr(y,deep+1)).join(", ")+(x.a.length===1?",":"")+")";
 if(x.k==="range")return"range("+x.a+", "+x.b+(x.s===1?"":", "+x.s)+")";if(x.k==="pin")return pinText(x);
 return x.k==="fn"?"<function "+x.f.name+">":x.k==="class"?"<class '"+x.name+"'>":x.k==="module"?"<module '"+x.name+"'>":x.k==="adc"?"<ADC channel="+(x.pin.number-26)+">":x.k==="pwm"?"<PWM slice="+x.u.slice.n+" channel="+x.u.n+" invert=0>":"<function>";
}
const pinText=x=>"Pin("+(x.p.name==="LED"?"LED":"GPIO"+x.p.number)+", mode="+(x.p.mode==="OUTPUT"?"OUT":"IN")+(x.p.mode==="INPUT_PULLUP"?", pull=PULL_UP":x.p.mode==="INPUT_PULLDOWN"?", pull=PULL_DOWN":"")+")";
const truth=x=>x===null?false:typeof x==="boolean"?x:isInt(x)?x!==0:isF(x)?x.v!==0:typeof x==="string"?x!=="":isSeq(x)?x.a.length>0:x.k==="range"?span(x)>0:true;
const span=r=>Math.max(0,Math.ceil((r.b-r.a)/r.s));
function equal(a,b){
 if(isNum(a)&&isNum(b))return num(a)===num(b);
 if(isSeq(a)&&isSeq(b)&&a.k===b.k)return a.a.length===b.a.length&&a.a.every((x,i)=>equal(x,b.a[i]));
 if(a&&b&&a.k==="range"&&b.k==="range")return a.a===b.a&&a.b===b.b&&a.s===b.s;
 return a===b;
}
const mixed=(op,a,b)=>new Fault("TYPE_ERROR",(op==="+"&&(typeof a==="string"||typeof b==="string")?"No se puede unir "+kind(a)+" con "+kind(b)+". Para unir un número a un texto, escribe str(número).":"No se puede hacer «"+op+"» entre "+kind(a)+" y "+kind(b)+"."));
const zero=()=>new Fault("DIVISION_BY_ZERO","No se puede dividir entre cero.");
const repeat=(s,n)=>{n=Math.max(0,num(n));const size=(typeof s==="string"?s.length:s.a.length)*n;if(size>MAX_TEXT)throw new Fault("MEMORY","No cabe en la memoria de la placa.");return typeof s==="string"?s.repeat(n):{k:s.k,a:Array.from({length:size},(_,i)=>s.a[i%s.a.length])};};
/** Operaciones con dos valores. En los números, el resultado es decimal si lo es alguno de los dos. */
const BIN={
 "+"(a,b){if(isNum(a)&&isNum(b))return isF(a)||isF(b)?new F(Math.fround(num(a))+Math.fround(num(b))):whole(num(a)+num(b));
  if(typeof a==="string"&&typeof b==="string"){if(a.length+b.length>MAX_TEXT)throw new Fault("MEMORY","El texto no cabe en la memoria de la placa.");return a+b;}if(isSeq(a)&&isSeq(b)&&a.k===b.k)return{k:a.k,a:[...a.a,...b.a]};throw mixed("+",a,b);},
 "-"(a,b){if(isNum(a)&&isNum(b))return isF(a)||isF(b)?new F(Math.fround(num(a))-Math.fround(num(b))):whole(num(a)-num(b));throw mixed("-",a,b);},
 "*"(a,b){if(isNum(a)&&isNum(b))return isF(a)||isF(b)?new F(Math.fround(num(a))*Math.fround(num(b))):whole(num(a)*num(b));
  if((typeof a==="string"||isSeq(a))&&isNum(b)&&!isF(b))return repeat(a,b);if((typeof b==="string"||isSeq(b))&&isNum(a)&&!isF(a))return repeat(b,a);throw mixed("*",a,b);},
 "/"(a,b){if(!isNum(a)||!isNum(b))throw mixed("/",a,b);if(num(b)===0)throw zero();return new F(Math.fround(num(a))/Math.fround(num(b)));},
 "//"(a,b){if(!isNum(a)||!isNum(b))throw mixed("//",a,b);if(num(b)===0)throw zero();if(isF(a)||isF(b))return floatDivmod(a,b)[0];const q=Math.trunc(num(a)/num(b)),r=num(a)%num(b);return whole(r!==0&&(r<0)!==(num(b)<0)?q-1:q);},
 "%"(a,b){if(typeof a==="string")throw new Fault("TYPE_ERROR","Aquí no se puede dar formato con %. Usa str() o un texto con f delante: f\"{valor}\".");if(!isNum(a)||!isNum(b))throw mixed("%",a,b);if(num(b)===0)throw zero();if(isF(a)||isF(b))return floatDivmod(a,b)[1];const r=num(a)%num(b);return whole(r!==0&&(r<0)!==(num(b)<0)?r+num(b):r);},
 "**"(a,b){if(!isNum(a)||!isNum(b))throw mixed("**",a,b);const x=num(a),y=num(b);if(!isF(a)&&!isF(b)&&y>=0)return whole(x**y);if(x===0&&y<0)throw zero();const v=Math.fround(x)**Math.fround(y);if(Number.isNaN(v))throw new Fault("MATH","Esa potencia no da un número real.");return new F(v);},
 "&":(a,b)=>bits("&",a,b,(x,y)=>x&y),"|":(a,b)=>bits("|",a,b,(x,y)=>x|y),"^":(a,b)=>bits("^",a,b,(x,y)=>x^y),
 "<<"(a,b){const [x,n]=shift("<<",a,b);return whole(x*2**n);},">>"(a,b){const [x,n]=shift(">>",a,b);return whole(Math.floor(x/2**n));},
 "=="(a,b){return equal(a,b);},"!="(a,b){return!equal(a,b);},"<":(a,b)=>order("<",a,b)<0,">":(a,b)=>order(">",a,b)>0,"<="(a,b){const c=order("<=",a,b);return c<=0;},">="(a,b){const c=order(">=",a,b);return c>=0;},
 "is":(a,b)=>a===b||isF(a)&&isF(b)&&a.v===b.v,"is not":(a,b)=>!BIN.is(a,b),
 "in"(a,b){if(typeof b==="string"){if(typeof a!=="string")throw mixed("in",a,b);return b.includes(a);}if(isSeq(b))return b.a.some(x=>equal(x,a));if(b&&b.k==="range")return isNum(a)&&num(a)%1===0&&(b.s>0?num(a)>=b.a&&num(a)<b.b:num(a)<=b.a&&num(a)>b.b)&&(num(a)-b.a)%b.s===0;throw mixed("in",a,b);},
 "not in":(a,b)=>!BIN.in(a,b)
};
/** Cociente y resto de decimales, con los pasos de 32 bits de la placa. */
function floatDivmod(a,b){
 const f=Math.fround,x=f(num(a)),y=f(num(b));let m=f(x%y),d=f(f(x-m)/y);
 if(m!==0){if((y<0)!==(m<0)){m=f(m+y);d=f(d-1);}}else m=y<0?-0:0;
 let q;if(d!==0){q=f(Math.floor(d));if(f(d-q)>.5)q=f(q+1);}else q=f(x/y)<0||Object.is(f(x/y),-0)?-0:0;
 return[new F(q),new F(m)];
}
function bits(op,a,b,small){
 if(!isNum(a)||!isNum(b)||isF(a)||isF(b))throw mixed(op,a,b);
 const x=num(a),y=num(b);if((x|0)===x&&(y|0)===y)return small(x,y);const p=BigInt(x),q=BigInt(y);return whole(Number(op==="&"?p&q:op==="|"?p|q:p^q));
}
function shift(op,a,b){if(!isNum(a)||!isNum(b)||isF(a)||isF(b))throw mixed(op,a,b);if(num(b)<0)throw new Fault("VALUE_ERROR","No se puede desplazar un número negativo de bits.");return[num(a),Math.min(num(b),2000)];}
function order(op,a,b){
 if(isNum(a)&&isNum(b)){const x=num(a),y=num(b);return x<y?-1:x>y?1:x===y?0:NaN;}
 if(typeof a==="string"&&typeof b==="string")return a<b?-1:a>b?1:0;
 if(isSeq(a)&&isSeq(b)&&a.k===b.k){for(let i=0;i<Math.min(a.a.length,b.a.length);i++)if(!equal(a.a[i],b.a[i]))return order(op,a.a[i],b.a[i]);return a.a.length-b.a.length;}
 throw new Fault("TYPE_ERROR","No se puede comparar "+kind(a)+" con "+kind(b)+" con «"+op+"».");
}
const UN={"-"(a){if(!isNum(a))throw new Fault("TYPE_ERROR","No se puede cambiar el signo de "+kind(a)+".");return isF(a)?new F(-a.v):whole(-num(a));},"+"(a){if(!isNum(a))throw new Fault("TYPE_ERROR","Aquí hace falta un número, no "+kind(a)+".");return isF(a)?a:num(a);},"~"(a){if(!isNum(a)||isF(a))throw new Fault("TYPE_ERROR","«~» necesita un número entero.");return whole(-num(a)-1);},not:a=>!truth(a)};

/* ---------- palabras ---------- */
const KEYWORDS=new Set("False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" "));
const NOT_HERE={class:"las clases",try:"try y except",except:"try y except",finally:"try y except",lambda:"lambda",with:"with",yield:"yield",async:"async",await:"await",raise:"raise",assert:"assert",del:"del",nonlocal:"nonlocal"};
const OPS=["**=","//=","<<=",">>=","**","//","<<",">>","<=",">=","==","!=","+=","-=","*=","/=","%=","&=","|=","^=","->",":="];
function lex(source){
 const out=[],rows=source.replace(/\r\n?/g,"\n").split("\n"),pad=[0],open=[];let line=0,joined=false;
 const push=(t,v,column,extra)=>out.push({t,v,line:line+1,column:column+1,...extra});
 for(;line<rows.length;line++){
  const s=rows[line];let i=0;
  if(!open.length&&!joined){
   while(s[i]===" "||s[i]==="\t")i++;
   if(i===s.length||s[i]==="#")continue;
   if(s.slice(0,i).includes("\t"))throw new Bad(line+1,1,"TAB","Usa espacios para la sangría, no el tabulador.");
   if(i>pad[pad.length-1]){pad.push(i);push("in","",0);}
   while(i<pad[pad.length-1]){pad.pop();push("de","",0);if(i>pad[pad.length-1])throw new Bad(line+1,1,"INDENT","La sangría de esta línea no coincide con ninguna de las de arriba.");}
  }
  joined=false;
  while(i<s.length){
   const c=s[i],r=s.slice(i);let m;
   if(c===" "||c==="\t"){i++;continue;}if(c==="#")break;
   if(c==="\\"&&i===s.length-1){joined=true;break;}
   if((m=/^(f|F|r|R|b|B)?("""|'''|"|')/.exec(r))){
    const at=i,from=line,prefix=(m[1]||"").toLowerCase(),q=m[2];if(prefix==="b"||prefix==="r")throw new Bad(line+1,i+1,"UNSUPPORTED","Aquí no se admiten los textos con «"+m[1]+"» delante.");
    let text="",row=s;i+=m[0].length;
    for(;;){
     if(i>=row.length){if(q.length===1)throw new Bad(from+1,at+1,"STRING","Faltan las comillas que cierran el texto.");line++;if(line>=rows.length)throw new Bad(from+1,at+1,"STRING","Faltan las tres comillas que cierran el texto.");row=rows[line];i=0;text+="\n";continue;}
     if(row.startsWith(q,i)){i+=q.length;break;}
     if(row[i]==="\\"){const e=row[i+1],x={n:"\n",t:"\t",r:"\r","\\":"\\","'":"'",'"':'"',"0":"\0"}[e];if(x===undefined){text+="\\";i++;}else{text+=x;i+=2;}continue;}
     text+=row[i++];
    }
    out.push({t:prefix==="f"?"fstr":"str",v:text,line:from+1,column:at+1});
    if(line!==from){rows[line]=" ".repeat(i)+row.slice(i);line--;joined=true;break;} // sigue en la fila donde se cerró
    continue;
   }
   if((m=/^(0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+)/.exec(r))){push("num",whole(Number(m[0].replace(/_/g,""))),i);i+=m[0].length;}
   else if((m=/^(\d[\d_]*\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(r))){
    const t=m[0].replace(/_/g,"");if(/^0\d/.test(t)&&!/[.eE]/.test(t)&&!/^0+$/.test(t))throw new Bad(line+1,i+1,"NUMBER","Un número entero no puede empezar por cero.");
    const v=/[.eE]/.test(t)?new F(Number(t)):Number(t);if(isInt(v)&&!Number.isSafeInteger(v))throw new Bad(line+1,i+1,"NUMBER","El número es demasiado grande para esta placa virtual.");
    push("num",v,i);i+=m[0].length;
   }else if((m=/^[A-Za-z_][A-Za-z0-9_]*/.exec(r))){push(KEYWORDS.has(m[0])?"kw":"name",m[0],i);i+=m[0].length;if(/^[^\x00-\x7f]/.test(s.slice(i))&&/^[\p{L}]/u.test(s.slice(i)))throw new Bad(line+1,i+1,"NAME","Los nombres no pueden llevar tildes ni ñ.");continue;}
   else{
    const op=OPS.find(o=>r.startsWith(o))||(/[-+*/%()[\]{},:.;=<>&|^~@]/.test(c)?c:null);
    if(!op)throw new Bad(line+1,i+1,"CHARACTER",/[“”‘’«»]/.test(c)?"Las comillas «"+c+"» no valen: usa las rectas \".":/\p{L}/u.test(c)?"Los nombres no pueden llevar tildes ni ñ.":c==="!"?"En Python se escribe not, no !.":"No entiendo el signo «"+c+"».");
    if("([{".includes(op))open.push({op,line:line+1,column:i+1});
    else if(")]}".includes(op)){const o=open.pop();if(!o||"([{".indexOf(o.op)!==")]}".indexOf(op))throw new Bad(line+1,i+1,"BRACKET","Sobra «"+op+"» o no corresponde con el que se abrió.");}
    push("op",op,i);i+=op.length;continue;
   }
   if(/^[A-Za-z_]/.test(s.slice(i))&&out[out.length-1].t==="num")throw new Bad(line+1,i+1,"NUMBER","Un nombre no puede empezar por un número.");
  }
  if(!open.length&&!joined&&out.length&&out[out.length-1].t!=="nl"&&!["in","de"].includes(out[out.length-1].t))push("nl","",s.length);
 }
 if(open.length){const o=open[open.length-1];throw new Bad(o.line,o.column,"BRACKET","Falta cerrar «"+o.op+"».");}
 line=rows.length-1;while(pad.pop()>0)push("de","",0);push("end","",0);return out;
}

/* ---------- lo que conoce la placa ---------- */
const PIN_CONST={IN:0,OUT:1,PULL_UP:1,PULL_DOWN:2};
const LATER={Timer:"Timer no se puede usar en esta placa virtual.",I2C:"I2C no se puede usar en esta placa virtual.",SPI:"SPI no se puede usar en esta placa virtual.",UART:"UART no se puede usar en esta placa virtual."};
const TIME_NAMES=["sleep","sleep_ms","sleep_us","ticks_ms","ticks_us","ticks_diff","ticks_add"],MODULES={machine:["Pin","ADC","PWM"],time:TIME_NAMES,utime:TIME_NAMES};
const ARDUINO={digitalWrite:"usa pin.on() y pin.off()",digitalRead:"usa pin.value()",pinMode:"escribe Pin(número, Pin.OUT)",analogRead:"usa ADC(Pin(26)).read_u16()",analogWrite:"usa PWM(Pin(13), freq=1000, duty_u16=32768)",Servo:"mueve el servo con PWM a 50 Hz",delay:"usa sleep(segundos)",Serial:"usa print()",HIGH:"usa pin.on()",LOW:"usa pin.off()"};
const METHODS={str:["upper","lower","strip","startswith","endswith","find","replace","split","join"],list:["append","pop","insert","clear","index","count","reverse"],Pin:["on","off","high","low","value","toggle"],ADC:["read_u16"],PWM:["freq","duty_u16","duty_ns","init","deinit"]};
const ATTRS=new Set([...Object.values(METHODS).flat(),...Object.keys(PIN_CONST),"Pin","ADC","PWM",...TIME_NAMES]);
const BUILTINS=["print","range","len","abs","min","max","sum","int","float","str","bool","round","list","tuple","type","sorted"];

/* ---------- árbol ---------- */
function parse(source){
 const T=lex(source);let p=0,inFunction=null,loops=0;const warnings=[];
 const cur=()=>T[p],is=(v,t=p)=>(T[t].t==="op"||T[t].t==="kw")&&T[t].v===v,next=()=>T[p++];
 const name=t=>t.t==="nl"||t.t==="end"?"el final de la línea":t.t==="in"||t.t==="de"?"la sangría":t.t==="str"||t.t==="fstr"?"un texto":"«"+(isF(t.v)?showFloat(t.v.v):t.v)+"»";
 const bad=(t,code,message)=>{throw new Bad(t.line,t.column,code,message);},eat=(v,message)=>is(v)?next():bad(cur(),"EXPECTED",message||"Falta «"+v+"» antes de "+name(cur())+".");
 const ident=what=>cur().t==="name"?next():bad(cur(),"NAME",cur().t==="kw"?"«"+cur().v+"» es una palabra de Python y no se puede usar como nombre.":"Falta "+what+" antes de "+name(cur())+".");
 const node=(k,t,o)=>({k,line:t.line,column:t.column,...o});
 // --- Expresiones
 const left=(sub,ops)=>()=>{let a=sub();while(cur().t==="op"&&ops.includes(cur().v)){const t=next();if("+-".includes(t.v)&&is(t.v)&&T[p+1].t==="nl")bad(t,"OTHER_LANGUAGE","En Python no existe "+t.v+t.v+": escribe "+(a.k==="name"?a.v:"variable")+" "+t.v+"= 1.");a=node("bin",t,{op:t.v,a,b:sub()});}return a;};
 function atom(){
  const t=cur();
  if(t.t==="num"){next();return node("const",t,{v:t.v});}
  if(t.t==="str"||t.t==="fstr"){let parts=[];while(cur().t==="str"||cur().t==="fstr"){const q=next();parts.push(...(q.t==="str"?[node("const",q,{v:q.v})]:fstring(q)));}return parts.every(x=>x.k==="const")?node("const",t,{v:parts.map(x=>x.v).join("")}):node("fstr",t,{parts});}
  if(t.t==="name"){next();return node("name",t,{v:t.v});}
  if(t.t==="kw"){if(t.v==="True"||t.v==="False"||t.v==="None"){next();return node("const",t,{v:t.v==="None"?null:t.v==="True"});}if(NOT_HERE[t.v])bad(t,"UNSUPPORTED","Aquí no se puede usar "+NOT_HERE[t.v]+".");}
  if(is("(")){next();if(is(")")){next();return node("tuple",t,{items:[]});}const e=test();if(!is(",")){eat(")","Falta cerrar un paréntesis.");return{...e,paren:true};}const items=[e];while(is(",")){next();if(is(")"))break;items.push(test());}eat(")","Falta cerrar un paréntesis.");return node("tuple",t,{items});}
  if(is("[")){next();const items=[];while(!is("]")){items.push(test());if(is("for"))bad(cur(),"UNSUPPORTED","Aquí no se pueden crear listas con «for» dentro. Usa un bucle y append().");if(!is(","))break;next();}eat("]","Falta «,» o «]» en la lista.");return node("list",t,{items});}
  if(is("{"))bad(t,"UNSUPPORTED","Aquí no se pueden usar diccionarios ni llaves. En Python, los bloques se hacen con dos puntos y sangría.");
  bad(t,"EXPRESSION",t.t==="nl"||t.t==="end"?"Falta un valor al final de la línea.":"No esperaba "+name(t)+" aquí.");
 }
 /** Partes de un texto con f delante: solo {expresión}. */
 function fstring(q){
  const parts=[];let i=0,text="";const s=q.v,flush=()=>{if(text)parts.push(node("const",q,{v:text}));text="";};
  while(i<s.length){
   if((s[i]==="{"||s[i]==="}")&&s[i+1]===s[i]){text+=s[i];i+=2;continue;}
   if(s[i]==="}")bad(q,"FSTRING","En el texto con f sobra una llave «}».");
   if(s[i]!=="{"){text+=s[i++];continue;}
   const e=s.indexOf("}",i);if(e<0)bad(q,"FSTRING","En el texto con f falta cerrar una llave.");const inside=s.slice(i+1,e);if(!inside.trim())bad(q,"FSTRING","En el texto con f, entre las llaves falta un valor.");
   if(/[:!]/.test(inside.replace(/[!=]=/g,"")))bad(q,"UNSUPPORTED","En el texto con f solo se admite {valor}, sin formato detrás de «:». Para redondear, usa round(valor, 2).");
   flush();let tree;try{tree=parseExpression(inside);}catch(x){if(x instanceof Bad)bad(q,x.code,"En el texto con f: "+x.message);throw x;}
   parts.push(relocate(tree,q));i=e+1;
  }
  flush();return parts.length?parts:[node("const",q,{v:""})];
 }
 function postfix(){
  let a=atom();
  for(;;){
   const t=cur();
   if(is("(")){next();const args=[],kw=[];while(!is(")")){if(is("*")||is("**"))bad(cur(),"UNSUPPORTED","Aquí no se pueden pasar argumentos con *.");if(cur().t==="name"&&is("=",p+1)){const n=next();next();if(kw.some(x=>x[0]===n.v))bad(n,"ARGUMENT","«"+n.v+"» está repetido.");kw.push([n.v,test()]);}else{if(kw.length)bad(cur(),"ARGUMENT","Los valores sin nombre van antes que los que lo llevan.");args.push(test());if(is("for"))bad(cur(),"UNSUPPORTED","Aquí no se puede usar «for» dentro de los paréntesis.");}if(!is(","))break;next();}eat(")","Falta «,» o «)» antes de "+name(cur())+".");a=node("call",t,{f:a,args,kw});}
   else if(is("[")){next();const i=is(":")?bad(cur(),"UNSUPPORTED","Aquí no se pueden tomar trozos con «:»."):test();if(is(":"))bad(cur(),"UNSUPPORTED","Aquí no se pueden tomar trozos con «:».");eat("]","Falta cerrar el corchete.");a=node("index",t,{a,i});}
   else if(is(".")){next();const n=ident("el nombre");a=node("attr",n,{a,v:n.v});}
   else return a;
  }
 }
 const power=()=>{const a=postfix();if(!is("**"))return a;const t=next();return node("bin",t,{op:"**",a,b:unary()});};
 function unary(){const t=cur();if(t.t==="op"&&["-","+","~"].includes(t.v)){next();const a=unary();return a.k==="const"&&isInt(a.v)&&t.v==="-"&&!a.paren?node("const",t,{v:a.v===0?0:-a.v}):node("un",t,{op:t.v,a});}return power();}
 const term=left(unary,["*","/","//","%"]),arith=left(term,["+","-"]),shifts=left(arith,["<<",">>"]),band=left(shifts,["&"]),bxor=left(band,["^"]),bor=left(bxor,["|"]);
 function comparison(){
  const a=bor(),rest=[];
  for(;;){
   const t=cur();let op=null;
   if(t.t==="op"&&["<",">","<=",">=","==","!="].includes(t.v)){next();op=t.v;}else if(is("in")&&!noIn){next();op="in";}else if(is("is")){next();op=is("not")?(next(),"is not"):"is";}else if(is("not")&&is("in",p+1)){next();next();op="not in";}
   if(!op)break;rest.push([op,bor(),t]);
  }
  return rest.length?rest.length===1?node("bin",rest[0][2],{op:rest[0][0],a,b:rest[0][1]}):node("chain",rest[0][2],{a,rest}):a;
 }
 let noIn=false;
 function negation(){const t=cur();if(is("not")){next();return node("un",t,{op:"not",a:negation()});}return comparison();}
 function both(){let a=negation();while(is("and")){const t=next();a=node("and",t,{a,b:negation()});}return a;}
 function either(){let a=both();while(is("or")){const t=next();a=node("or",t,{a,b:both()});}return a;}
 function test(){if(is("lambda"))bad(cur(),"UNSUPPORTED","Aquí no se puede usar lambda.");const a=either();if(is(":="))bad(cur(),"UNSUPPORTED","Aquí no se puede usar «:=».");if(!is("if"))return a;const t=next(),c=either();eat("else","Falta «else» en el valor con condición.");return node("cond",t,{c,a,b:test()});}
 function tests(){const t=cur(),a=test();if(!is(","))return a;const items=[a];while(is(",")){next();if(cur().t==="nl"||is("="))break;items.push(test());}return node("tuple",t,{items});}
 function condition(what){const e=test();if(is("="))bad(cur(),"ASSIGN_CONDITION","Para comparar se escriben dos iguales: ==.");if(!is(":"))bad(cur(),"COLON","Faltan los dos puntos al final de «"+what+"».");return e;}
 // --- Instrucciones
 const line=t=>{if(cur().t==="nl"||cur().t==="end"){if(cur().t==="nl")next();return;}
  if(is("="))bad(cur(),"ASSIGN","Aquí no se puede guardar un valor.");if(is(":"))bad(cur(),"EXTRA","Sobran los dos puntos.");
  bad(cur(),"EXTRA",cur().t==="str"||cur().t==="name"||cur().t==="num"?"No esperaba "+name(cur())+" aquí. ¿Falta un signo, una coma o un paréntesis?":"No esperaba "+name(cur())+" aquí.");};
 function block(t,what){
  eat(":","Faltan los dos puntos al final de «"+what+"».");
  if(cur().t!=="nl"){const out=[];simple(out);return out;}
  next();if(cur().t!=="in")bad(cur().t==="end"||cur().t==="de"?t:cur(),"INDENT","Falta lo de dentro de «"+what+"»: escríbelo en la línea siguiente, con más sangría.");
  next();const out=[];while(cur().t!=="de")statement(out);next();return out;
 }
 function simple(out){for(;;){small(out);if(is(";")){next();if(cur().t==="nl"){next();return;}continue;}line();return;}}
 function target(e){
  if(e.k==="name"){if(BUILTINS.includes(e.v))bad(e,"BUILTIN","«"+e.v+"» es una función de Python. Elige otro nombre.");return e;}
  if(e.k==="index")return e;if(e.k==="tuple"&&e.items.length)return{...e,items:e.items.map(target)};
  if(e.k==="attr")bad(e,"ASSIGN","No se puede guardar un valor en «."+e.v+"». Para cambiar un pin, usa .value(1) o .on().");
  if(e.k==="call")bad(e,"ASSIGN","No se puede guardar un valor en una llamada."+(e.f.k==="attr"&&e.f.v==="value"?" Para cambiar un pin, escribe .value(1).":""));
  bad(e,"ASSIGN","A la izquierda del = va el nombre de una variable.");
 }
 function small(out){
  const t=cur();
  if(t.t==="kw"){
   if(t.v==="pass"){next();out.push(node("pass",t,{}));return;}
   if(t.v==="break"||t.v==="continue"){next();if(!loops)bad(t,"LOOP","«"+t.v+"» solo se usa dentro de una repetición.");out.push(node(t.v,t,{}));return;}
   if(t.v==="return"){next();if(!inFunction)bad(t,"RETURN","«return» solo se usa dentro de una función.");out.push(node("return",t,{e:cur().t==="nl"||is(";")||cur().t==="end"?null:tests()}));return;}
   if(t.v==="global"){next();if(!inFunction)bad(t,"GLOBAL","«global» solo se usa dentro de una función.");do{const n=ident("el nombre de la variable");if(inFunction.params.some(q=>q.name===n.v))bad(n,"GLOBAL","«"+n.v+"» ya es un dato que recibe la función.");inFunction.globals.add(n.v);}while(is(",")&&next());return;}
   if(t.v==="import"||t.v==="from"){imports(out);return;}
   if(NOT_HERE[t.v])bad(t,"UNSUPPORTED","Aquí no se puede usar "+NOT_HERE[t.v]+".");
   if(["if","while","for","def"].includes(t.v))bad(t,"LINE","«"+t.v+"» tiene que empezar en su propia línea.");
  }
  if(is("@"))bad(t,"UNSUPPORTED","Aquí no se pueden usar decoradores.");
  if(t.t==="name"&&["int","void","let","var","const"].includes(t.v)&&T[p+1].t==="name")bad(t,"OTHER_LANGUAGE","En Python no se escribe el tipo ni «"+t.v+"»: basta con "+T[p+1].v+" = valor.");
  if(t.t==="name"&&t.v==="print"&&!is("(",p+1)&&T[p+1].t!=="nl"&&!is("=",p+1))bad(T[p+1],"PRINT","print necesita paréntesis: print(valor).");
  if(t.t==="op"&&/^(\+|-)$/.test(t.v)&&is(t.v,p+1))bad(t,"OTHER_LANGUAGE","En Python no existe "+t.v+t.v+": escribe variable "+t.v+"= 1.");
  const e=tests(),op=cur();
  if(op.t==="op"&&/^(\*\*|\/\/|<<|>>|[-+*/%&|^])=$/.test(op.v)){next();const a=target(e);if(a.k==="tuple")bad(op,"ASSIGN","«"+op.v+"» solo sirve para una variable.");out.push(node("aug",t,{a,op:op.v.slice(0,-1),e:tests()}));return;}
  if(is("=")){const list=[target(e)];let v;for(;;){next();v=tests();if(!is("="))break;list.push(target(v));}if(is(":"))bad(cur(),"EXTRA","Sobran los dos puntos.");out.push(node("set",t,{targets:list,e:v}));return;}
  if(e.k==="attr")warnings.push({line:e.line,column:e.column,code:"NOT_CALLED",severity:"warning",message:"Esta línea no hace nada: para usar «"+e.v+"» faltan los paréntesis, ."+e.v+"()."});
  else if(e.k==="bin"&&e.op==="==")warnings.push({line:e.line,column:e.column,code:"USELESS_COMPARISON",severity:"warning",message:"Esta línea solo compara. Para guardar un valor se escribe un solo =."});
  out.push(node("expr",t,{e}));
 }
 function imports(list){
  const out={push:n=>list.push({...n,more:out.some++>0}),some:0};const t=next(),unknown=n=>bad(n,"MODULE","Aquí solo se pueden importar machine y time, no «"+n.v+"»."),alias=n=>{if(is("as")){next();return ident("el nombre").v;}return n.v;};
  if(t.v==="import"){do{const n=ident("el nombre del módulo");if(!MODULES[n.v])unknown(n);const a=alias(n);out.push(node("import",t,{module:n.v,as:a}));}while(is(",")&&next());return;}
  const m=ident("el nombre del módulo");if(!MODULES[m.v])unknown(m);eat("import","Falta «import» después del nombre del módulo.");
  if(is("*")){next();for(const x of MODULES[m.v])out.push(node("import",t,{module:m.v,item:x,as:x}));return;}
  const paren=is("(")&&next();do{if(paren&&is(")"))break;const n=ident("lo que se importa");if(!MODULES[m.v].includes(n.v))bad(n,"MODULE",m.v==="machine"&&LATER[n.v]||"«"+m.v+"» no tiene «"+n.v+"» en esta placa virtual. Tiene: "+MODULES[m.v].join(", ")+".");const a=alias(n);out.push(node("import",t,{module:m.v,item:n.v,as:a}));}while(is(",")&&next());if(paren)eat(")","Falta cerrar un paréntesis.");
 }
 function statement(out){
  const t=cur();
  if(t.t==="in")bad(t,"INDENT","Esta línea tiene demasiada sangría.");
  if(is("if")){next();const c=condition("if"),s=node("if",t,{c,a:block(t,"if"),b:[]});let q=s;while(is("elif")){const e=next(),d=condition("elif"),y=node("if",e,{c:d,a:block(e,"elif"),b:[]});q.b=[y];q=y;}if(is("else")){const e=next();if(is("if"))bad(e,"ELSE_IF","En Python se escribe elif, no else if.");q.b=block(e,"else");}out.push(s);return;}
  if(is("while")){next();const c=condition("while");loops++;const a=block(t,"while");loops--;noElse();out.push(node("while",t,{c,a}));return;}
  if(is("for")){next();if(is("("))bad(cur(),"FOR","En Python se escribe así: for i in range(3):");noIn=true;const v=target(tests());noIn=false;eat("in","Escribe la repetición así: for i in range(3):");const e=tests();if(!is(":"))bad(cur(),"COLON","Faltan los dos puntos al final de «for».");loops++;const a=block(t,"for");loops--;noElse();out.push(node("for",t,{v,e,a}));return;}
  if(is("def")){
   next();if(inFunction)bad(t,"NESTED","Aquí no se puede escribir una función dentro de otra.");const n=ident("el nombre de la función");if(BUILTINS.includes(n.v))bad(n,"BUILTIN","«"+n.v+"» es una función de Python. Elige otro nombre.");eat("(","Faltan los paréntesis detrás del nombre de la función.");const params=[];
   while(!is(")")){if(is("*")||is("**"))bad(cur(),"UNSUPPORTED","Aquí no se pueden usar parámetros con *.");const q=ident("el nombre de un dato");if(params.some(x=>x.name===q.v))bad(q,"ARGUMENT","«"+q.v+"» está repetido.");let d=null;if(is("=")){next();d=test();}else if(params.some(x=>x.d))bad(q,"ARGUMENT","Los datos sin valor propio van antes que los que lo tienen.");params.push({name:q.v,d});if(!is(","))break;next();}
   eat(")","Falta cerrar el paréntesis de la función.");if(is("->"))bad(cur(),"UNSUPPORTED","Aquí no se indica el tipo con ->.");
   const before=loops;loops=0;inFunction={params,globals:new Set()};const a=block(t,"def"),info=inFunction;inFunction=null;loops=before;out.push(node("def",t,{name:n.v,params,a,globals:info.globals}));return;
  }
  if(is("else")||is("elif"))bad(t,"ELSE","Este «"+t.v+"» no tiene su «if» justo encima, con la misma sangría.");
  simple(out);
 }
 const noElse=()=>{if(is("else"))bad(cur(),"UNSUPPORTED","Aquí no se puede usar «else» detrás de una repetición.");};
 const parseExpression=s=>{const saved=[T.slice(),p];try{const sub=lex(s.trim());T.length=0;T.push(...sub);p=0;const e=test();if(cur().t!=="nl"&&cur().t!=="end")bad(cur(),"EXTRA","No esperaba "+name(cur())+".");return e;}finally{T.length=0;for(const x of saved[0])T.push(x);p=saved[1];}};
 const relocate=(e,q)=>{if(Array.isArray(e))return e.map(x=>relocate(x,q));if(e===null||typeof e!=="object"||isF(e))return e;const o={};for(const k in e)o[k]=relocate(e[k],q);if("line" in e){o.line=q.line;o.column=q.column;}return o;};
 const body=[];while(cur().t!=="end")statement(body);return{body,warnings};
}

/* ---------- instrucciones de la máquina ---------- */
const [CONST,LOADG,STOREG,LOADL,STOREL,BINARY,UNARY,JUMP,JFALSE,JFKEEP,JTKEEP,CALL,RETURN,POP,LINE,LIST,TUPLE,INDEX,SETINDEX,ATTR,ITER,NEXT,DEF,UNPACK,SWAP,DUP2,CHAIN,FSTR,IMPORT,END,DROPITER]=Array(31).keys();
function walk(list,f){for(const s of list){f(s);for(const k of ["a","b"])if(Array.isArray(s[k]))walk(s[k],f);}}
function assigned(list,out=new Set()){const add=t=>{if(t.k==="name")out.add(t.v);else if(t.k==="tuple")t.items.forEach(add);};walk(list,s=>{if(s.k==="set")s.targets.forEach(add);else if(s.k==="aug")add(s.a);else if(s.k==="for")add(s.v);else if(s.k==="import")out.add(s.as);else if(s.k==="def")out.add(s.name);});return out;}
function near(a,b){let f=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const g=[i];for(let j=1;j<=b.length;j++)g[j]=Math.min(f[j]+1,g[j-1]+1,f[j-1]+(a[i-1]!==b[j-1]));f=g;}return f[b.length];}
function compile({body,warnings}){
 const code=[],diagnostics=[...warnings],globals=assigned(body);walk(body,s=>{if(s.k==="def")for(const g of s.globals)if(assigned(s.a).has(g))globals.add(g);});
 const emit=(...i)=>code.push(i)-1,here=()=>code.length;let scope=null,loop=null;const said=new Set();
 const error=(n,c,message)=>diagnostics.push({line:n.line,column:n.column,code:c,severity:"error",message});
 function known(n){
  if(globals.has(n.v)||BUILTINS.includes(n.v)||said.has(n.v))return;said.add(n.v);
  const from=MODULES.machine.includes(n.v)?"from machine import "+n.v:TIME_NAMES.includes(n.v)?"from time import "+n.v:MODULES[n.v]?"import "+n.v:null;
  if(from){error(n,"NOT_IMPORTED","Falta importar «"+n.v+"». Escribe al principio: "+from);return;}
  if(LATER[n.v]){error(n,"UNSUPPORTED",LATER[n.v]);return;}if(Object.prototype.hasOwnProperty.call(ARDUINO,n.v)){error(n,"OTHER_LANGUAGE","«"+n.v+"» es de Arduino. En MicroPython, "+ARDUINO[n.v]+".");return;}
  if(n.v==="true"||n.v==="false"){error(n,"UNKNOWN_NAME","En Python se escribe "+(n.v==="true"?"True":"False")+", con mayúscula.");return;}if(n.v==="input"){error(n,"UNSUPPORTED","input() no se puede usar en esta placa virtual.");return;}
  const c=[...globals,...(scope?scope.names:[]),...BUILTINS].map(x=>[near(n.v.toLowerCase(),x.toLowerCase()),x]).sort((a,b)=>a[0]-b[0])[0];
  error(n,"UNKNOWN_NAME","No conozco «"+n.v+"»."+(n.v.length>2&&c&&c[0]<=Math.max(1,Math.floor(n.v.length/4))?" ¿Querías escribir «"+c[1]+"»?":" Dale un valor antes de usarlo o revisa cómo está escrito."));
 }
 const load=n=>{if(scope&&scope.slot.has(n.v))emit(LOADL,scope.slot.get(n.v),n.v);else{known(n);emit(LOADG,n.v);}},store=n=>{if(scope&&scope.slot.has(n.v))emit(STOREL,scope.slot.get(n.v));else emit(STOREG,n.v);};
 function ex(e){
  switch(e.k){
   case"const":emit(CONST,e.v);break;case"name":load(e);break;case"bin":ex(e.a);ex(e.b);emit(BINARY,BIN[e.op],e.op);break;case"un":ex(e.a);emit(UNARY,UN[e.op]);break;
   case"and":case"or":{ex(e.a);const j=emit(e.k==="and"?JFKEEP:JTKEEP,0);ex(e.b);code[j][1]=here();break;}
   case"cond":{ex(e.c);const j=emit(JFALSE,0);ex(e.a);const k=emit(JUMP,0);code[j][1]=here();ex(e.b);code[k][1]=here();break;}
   case"chain":{ex(e.a);const out=[];e.rest.forEach(([op,b],i)=>{ex(b);if(i<e.rest.length-1){emit(CHAIN,BIN[op]);out.push(emit(JFKEEP,0));}else emit(BINARY,BIN[op],op);});const k=emit(JUMP,0);for(const j of out)code[j][1]=here();emit(SWAP);emit(POP);code[k][1]=here();break;}
   case"list":e.items.forEach(ex);emit(LIST,e.items.length);break;case"tuple":e.items.forEach(ex);emit(TUPLE,e.items.length);break;case"fstr":e.parts.forEach(ex);emit(FSTR,e.parts.length);break;
   case"index":ex(e.a);ex(e.i);emit(INDEX);break;
   case"attr":if(!ATTRS.has(e.v))error(e,"UNKNOWN_ATTRIBUTE",(e.a.k==="name"&&e.a.v==="machine"&&LATER[e.v])||"No conozco «."+e.v+"». "+(()=>{const c=[...ATTRS].map(x=>[near(e.v.toLowerCase(),x.toLowerCase()),x]).sort((a,b)=>a[0]-b[0])[0];return c[0]<=Math.max(1,Math.floor(e.v.length/3))?"¿Querías escribir «."+c[1]+"»?":"Un pin tiene .on(), .off(), .toggle() y .value().";})());ex(e.a);emit(ATTR,e.v);break;
   case"call":ex(e.f);e.args.forEach(ex);e.kw.forEach(k=>ex(k[1]));emit(CALL,e.args.length,e.kw.length?e.kw.map(k=>k[0]):null);break;
  }
 }
 function assign(t){if(t.k==="name")store(t);else if(t.k==="index"){ex(t.a);ex(t.i);emit(SETINDEX);}else{emit(UNPACK,t.items.length);t.items.forEach(assign);}}
 function st(s){
  if(!s.more)emit(LINE,s.line); // «from … import a, b» es un solo paso
  switch(s.k){
   case"expr":ex(s.e);emit(POP);break;
   case"set":ex(s.e);s.targets.forEach((t,i)=>{if(i<s.targets.length-1)emit(DUP2,1);assign(t);});break;
   case"aug":if(s.a.k==="name"){load(s.a);ex(s.e);emit(BINARY,BIN[s.op],s.op);store(s.a);}else{ex(s.a.a);ex(s.a.i);emit(DUP2,2);emit(INDEX);ex(s.e);emit(BINARY,BIN[s.op],s.op);emit(SETINDEX,1);}break;
   case"if":{ex(s.c);const j=emit(JFALSE,0);s.a.forEach(st);if(s.b.length){const k=emit(JUMP,0);code[j][1]=here();s.b.forEach(st);code[k][1]=here();}else code[j][1]=here();break;}
   case"while":{const top=here()-1;ex(s.c);const j=emit(JFALSE,0),old=loop;loop={top,out:[]};s.a.forEach(st);emit(JUMP,top);code[j][1]=here();for(const b of loop.out)code[b][1]=here();loop=old;break;}
   case"for":{ex(s.e);emit(ITER);emit(JUMP,here()+2);const top=emit(LINE,s.line),j=emit(NEXT,0),old=loop;assign(s.v);loop={top,out:[],iter:true};s.a.forEach(st);emit(JUMP,top);const end=here();code[j][1]=end;if(loop.out.length){const k=emit(JUMP,0);code[j][1]=k;for(const b of loop.out)code[b][1]=here();emit(DROPITER);code[k][1]=here();}loop=old;break;}
   case"break":loop.out.push(emit(JUMP,0));break;case"continue":emit(JUMP,loop.top);break;case"pass":break;
   case"return":if(s.e)ex(s.e);else emit(CONST,null);emit(RETURN);break;
   case"import":emit(IMPORT,s.module,s.item||null);store({v:s.as});break;
   case"def":{
    s.params.forEach(q=>{if(q.d)ex(q.d);});const own=assigned(s.a);for(const g of s.globals)own.delete(g);const names=[...new Set([...s.params.map(q=>q.name),...own])],slot=new Map(names.map((n,i)=>[n,i]));
    const f={name:s.name,params:s.params.map(q=>q.name),optional:s.params.filter(q=>q.d).length,names,start:0};emit(DEF,f);store({v:s.name});const over=emit(JUMP,0);f.start=here();
    const before=[scope,loop];scope={slot,names};loop=null;s.a.forEach(st);emit(CONST,null);emit(RETURN);[scope,loop]=before;code[over][1]=here();break;}
  }
 }
 body.forEach(st);emit(END);
 return{program:{language:"micropython",code,globals:[...globals]},diagnostics:diagnostics.sort((a,b)=>a.line-b.line||a.column-b.column)};
}
/** Comprueba un programa. Con errores, `program` es null. */
function check(source){
 const fail=(line,column,code,message)=>({ok:false,program:null,diagnostics:[{line,column,code,severity:"error",message}]});
 if(typeof source!=="string")throw new TypeError("El programa debe ser un texto.");
 if(source.length>MAX_SOURCE)return fail(1,1,"TOO_LONG","El programa es demasiado largo.");
 try{const {program,diagnostics}=compile(parse(source)),ok=!diagnostics.some(d=>d.severity==="error");return{ok,program:ok?program:null,diagnostics};}
 catch(e){if(e instanceof Bad)return fail(e.line,e.column,e.code,e.message);if(e instanceof Fault)return fail(1,1,e.code,e.message);if(e instanceof RangeError)return fail(1,1,"TOO_DEEP","El programa tiene demasiados niveles, uno dentro de otro.");throw e;}
}

/* ---------- funciones ---------- */
const need=(name,args,min,max=min)=>{if(args.length<min||args.length>max)throw new Fault("ARGUMENTS","«"+name+"» "+(max===0?"no recibe ningún valor":"necesita "+(min===max?min+(min===1?" valor":" valores"):"de "+min+" a "+max+" valores"))+" y ha recibido "+args.length+".");};
const integer=(name,v)=>{if(!isNum(v)||isF(v))throw new Fault("TYPE_ERROR","«"+name+"» necesita un número entero, no "+kind(v)+"."+(isF(v)?" Usa int(valor).":""));return num(v);},number=(name,v)=>{if(!isNum(v))throw new Fault("TYPE_ERROR","«"+name+"» necesita un número, no "+kind(v)+".");return num(v);};
const items=(name,v)=>{if(isSeq(v))return v.a;if(typeof v==="string")return[...v];if(v&&v.k==="range"){const n=span(v);if(n>MAX_LIST)throw new Fault("MEMORY","La lista no cabe en la memoria de la placa.");return Array.from({length:n},(_,i)=>v.a+i*v.s);}throw new Fault("TYPE_ERROR","«"+name+"» necesita una lista o un texto, no "+kind(v)+".");};
const best=(name,sign)=>(r,args)=>{const l=args.length===1?items(name,args[0]):args;if(!l.length)throw new Fault("VALUE_ERROR","«"+name+"» ha recibido una lista vacía.");return l.reduce((m,x)=>order("<",x,m)*sign<0?x:m);};
/** Redondea al par más próximo, como Python. */
const even=x=>{const f=Math.floor(x),d=x-f;return d<.5?f:d>.5?f+1:f%2?f+1:f;};
const KW={print:["sep","end"],Pin:["mode","pull","value"],PWM:["freq","duty_u16","duty_ns"],init:["freq","duty_u16","duty_ns"]};
const FN={
 print(r,args,kw){const o=(k,d)=>kw&&k in kw?kw[k]===null?d:typeof kw[k]==="string"?kw[k]:(()=>{throw new Fault("TYPE_ERROR","En print, «"+k+"» tiene que ser un texto.");})():d;r.write(args.map(x=>str(x)).join(o("sep"," "))+o("end","\n"));return null;},
 range(r,args){need("range",args,1,3);const v=args.map(x=>integer("range",x));if(v[2]===0)throw new Fault("VALUE_ERROR","En range, el paso no puede ser 0.");return v.length===1?{k:"range",a:0,b:v[0],s:1}:{k:"range",a:v[0],b:v[1],s:v.length>2?v[2]:1};},
 len(r,args){need("len",args,1);const x=args[0];if(typeof x==="string")return[...x].length;if(isSeq(x))return x.a.length;if(x&&x.k==="range")return span(x);throw new Fault("TYPE_ERROR","len() mide un texto o una lista, no "+kind(x)+".");},
 abs(r,args){need("abs",args,1);const v=number("abs",args[0]);return isF(args[0])?new F(Math.abs(v)):Math.abs(v);},min:best("min",1),max:best("max",-1),
 sum(r,args){need("sum",args,1,2);return items("sum",args[0]).reduce((s,x)=>BIN["+"](s,x),args.length>1?args[1]:0);},
 int(r,args){need("int",args,0,2);if(!args.length)return 0;const x=args[0];if(typeof x==="string"){const base=args.length>1?integer("int",args[1]):10,t=x.trim();if(base===10&&/^[+-]?\d+$/.test(t))return whole(Number(t));if(base===2&&/^[+-]?(0[bB])?[01]+$/.test(t)||base===16&&/^[+-]?(0[xX])?[0-9a-fA-F]+$/.test(t))return whole(parseInt(t.replace(/0[bBxX]/,""),base));throw new Fault("VALUE_ERROR","int() no puede convertir "+quote(x.slice(0,20))+" en un número entero.");}
  if(!isNum(x))throw new Fault("TYPE_ERROR","int() no puede convertir "+kind(x)+".");if(!Number.isFinite(num(x)))throw new Fault("VALUE_ERROR","int() no puede convertir "+str(x)+".");return whole(Math.trunc(num(x)));},
 float(r,args){need("float",args,0,1);if(!args.length)return new F(0);const x=args[0];if(isNum(x))return new F(num(x));if(typeof x==="string"&&/^\s*[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?\s*$/.test(x))return new F(Number(x));throw new Fault("VALUE_ERROR","float() no puede convertir "+(typeof x==="string"?quote(x.slice(0,20)):kind(x))+" en un número.");},
 str(r,args){need("str",args,0,1);return args.length?str(args[0]):"";},bool(r,args){need("bool",args,0,1);return args.length?truth(args[0]):false;},
 round(r,args){need("round",args,1,2);const v=number("round",args[0]);if(!isF(args[0])&&!(typeof args[0]==="boolean"&&args.length>1))return args.length===1||num(args[1])>=0?v:(()=>{const m=10**-integer("round",args[1]);return whole(even(v/m)*m);})();if(args.length===1){if(!Number.isFinite(v))throw new Fault("VALUE_ERROR","No se puede redondear "+str(args[0])+".");return whole(even(v));}
  const n=integer("round",args[1]),f=Math.fround,m=f(10**n);return new F(f(f(even(f(v*m)))/m));},
 list(r,args){need("list",args,0,1);return{k:"list",a:args.length?[...items("list",args[0])]:[]};},tuple(r,args){need("tuple",args,0,1);return{k:"tuple",a:args.length?[...items("tuple",args[0])]:[]};},
 sorted(r,args){need("sorted",args,1);return{k:"list",a:[...items("sorted",args[0])].sort((a,b)=>order("<",a,b))};},
 type(r,args){need("type",args,1);return{k:"class",name:typeOf(args[0])};},
 sleep(r,args){need("sleep",args,1);const s=number("sleep",args[0]);if(s<0)throw new Fault("VALUE_ERROR","No se puede esperar un tiempo negativo.");r.wait(s*1e6);return null;},
 sleep_ms(r,args){need("sleep_ms",args,1);r.wait(Math.max(0,integer("sleep_ms",args[0]))*1e3);return null;},sleep_us(r,args){need("sleep_us",args,1);r.wait(Math.max(0,integer("sleep_us",args[0])));return null;},
 ticks_ms(r,args){need("ticks_ms",args,0);return Math.floor(r.now/1e3)%TICKS;},ticks_us(r,args){need("ticks_us",args,0);return Math.floor(r.now)%TICKS;},
 ticks_diff(r,args){need("ticks_diff",args,2);const d=integer("ticks_diff",args[0])-integer("ticks_diff",args[1])+TICKS/2;return(d%TICKS+TICKS)%TICKS-TICKS/2;},ticks_add(r,args){need("ticks_add",args,2);const d=integer("ticks_add",args[0])+integer("ticks_add",args[1]);return(d%TICKS+TICKS)%TICKS;},
 Pin(r,args,kw){need("Pin",args,1,3);return r.makePin(args[0],args.length>1?args[1]:kw&&"mode" in kw?kw.mode:undefined,args.length>2?args[2]:kw&&"pull" in kw?kw.pull:undefined,kw&&"value" in kw?kw.value:undefined);},
 ADC(r,args){need("ADC",args,1);return r.makeAdc(args[0]);},
 PWM(r,args,kw){need("PWM",args,1,2);return r.makePwm(args[0],settings("PWM",args.slice(1),kw));}
};
const TICKS=2**30;
/** freq, duty_u16 y duty_ns de PWM(…) e init(…). */
const settings=(name,args,kw)=>{const o={...(kw||{})};if(args.length){if("freq" in o)throw new Fault("ARGUMENTS","«"+name+"» recibe «freq» dos veces.");o.freq=args[0];}for(const k in o)o[k]=integer(k,o[k]);return o;};
const native=n=>({k:["Pin","ADC","PWM"].includes(n)?"class":"native",name:n,f:FN[n]}),GLOBAL=Object.fromEntries(BUILTINS.map(n=>[n,native(n)])),LIB=Object.fromEntries([...TIME_NAMES,...MODULES.machine].map(n=>[n,native(n)])),MODULE=Object.fromEntries(Object.keys(MODULES).map(n=>[n,{k:"module",name:n}]));
const text=(name,v)=>{if(typeof v!=="string")throw new Fault("TYPE_ERROR","«"+name+"» necesita un texto, no "+kind(v)+".");return v;};
const place=(a,i,add=0)=>{const n=integer("La posición",i),k=n<0?n+a.length:n;if(k<0||k>=a.length+add)throw new Fault("OUT_OF_RANGE",a.length?"No existe la posición "+n+": hay "+a.length+(a.length===1?" elemento, el 0.":" elementos, del 0 al "+(a.length-1)+"."):"No existe la posición "+n+": está vacío.");return k;};
/** Métodos: (r, objeto, argumentos). */
const METHOD={
 str:{upper:(r,s)=>s.replace(/[a-z]+/g,x=>x.toUpperCase()),lower:(r,s)=>s.replace(/[A-Z]+/g,x=>x.toLowerCase()),strip:(r,s)=>s.replace(/^[ \t\n\r\v\f]+|[ \t\n\r\v\f]+$/g,""),startswith(r,s,a){need("startswith",a,1);return s.startsWith(text("startswith",a[0]));},endswith(r,s,a){need("endswith",a,1);return s.endsWith(text("endswith",a[0]));},
  find(r,s,a){need("find",a,1);const i=s.indexOf(text("find",a[0]));return i<0?-1:[...s.slice(0,i)].length;},replace(r,s,a){need("replace",a,2);return s.split(text("replace",a[0])).join(text("replace",a[1]));},split(r,s,a){need("split",a,0,1);if(a.length&&a[0]==="")throw new Fault("VALUE_ERROR","split necesita un separador.");return{k:"list",a:a.length?s.split(text("split",a[0])):s.split(/[ \t\n\r\v\f]+/).filter(Boolean)};},join(r,s,a){need("join",a,1);return items("join",a[0]).map(x=>text("join",x)).join(s);}},
 list:{append(r,l,a){need("append",a,1);if(l.a.length>=MAX_LIST)throw new Fault("MEMORY","La lista no cabe en la memoria de la placa.");l.a.push(a[0]);return null;},pop(r,l,a){need("pop",a,0,1);if(!l.a.length)throw new Fault("OUT_OF_RANGE","No se puede sacar nada: la lista está vacía.");return l.a.splice(a.length?place(l.a,a[0]):l.a.length-1,1)[0];},
  insert(r,l,a){need("insert",a,2);const n=integer("insert",a[0]);l.a.splice(n<0?Math.max(0,n+l.a.length):Math.min(n,l.a.length),0,a[1]);return null;},clear(r,l,a){need("clear",a,0);l.a.length=0;return null;},reverse(r,l,a){need("reverse",a,0);l.a.reverse();return null;},
  index(r,l,a){need("index",a,1);const i=l.a.findIndex(x=>equal(x,a[0]));if(i<0)throw new Fault("VALUE_ERROR",repr(a[0])+" no está en la lista.");return i;},count(r,l,a){need("count",a,1);return l.a.filter(x=>equal(x,a[0])).length;}},
 Pin:{on(r,o,a){need("on",a,0);r.drive(o.p,1);return null;},off(r,o,a){need("off",a,0);r.drive(o.p,0);return null;},toggle(r,o,a){need("toggle",a,0);r.drive(o.p,o.p.level?0:1);return null;},value(r,o,a){need("value",a,0,1);if(!a.length)return r.digital(o.p);r.drive(o.p,truth(a[0])?1:0);return null;}},
 ADC:{read_u16(r,o,a){need("read_u16",a,0);return r.analog(o.pin);}},
 PWM:{
  freq(r,o,a){need("freq",a,0,1);if(!a.length)return o.u.slice.hz;r.pwmFreq(o,integer("freq",a[0]));return null;},
  duty_u16(r,o,a){need("duty_u16",a,0,1);if(a.length){r.pwmDuty(o,"u16",integer("duty_u16",a[0]));return null;}const s=o.u.slice;return o.u.type&&s.hz?Math.floor((o.u.cc*65535+Math.floor((s.top+1)/2))/(s.top+1)):0;},
  duty_ns(r,o,a){need("duty_ns",a,0,1);if(a.length){r.pwmDuty(o,"ns",integer("duty_ns",a[0]));return null;}const s=o.u.slice;return o.u.type&&s.hz?Math.floor((o.u.cc*1e9+Math.floor(s.tick/2))/s.tick):0;},
  init(r,o,a,kw){need("init",a,0,1);r.pwmSet(o,settings("init",a,kw));return null;},deinit(r,o,a){need("deinit",a,0);o.u.slice.on=false;r.changed=true;return null;}
 }
};
METHOD.Pin.high=METHOD.Pin.on;METHOD.Pin.low=METHOD.Pin.off;METHOD.tuple={index:METHOD.list.index,count:METHOD.list.count};

/* ---------- placa ---------- */
const CLOCK=125e6,TOP=65534,COST=.8,NATIVE=4,PRINT=90; // microsegundos, aproximados
class Runtime{
 constructor(program,board){this.program=program;this.board=board;this.inputs=new Map();this.reset();}
 /** Como desenchufar y volver a enchufar la placa. Lo conectado a los pines sigue conectado. */
 reset(){
  this.now=0;this.wake=0;this.status="ready";this.fault=null;this.line=0;this.steps=0;this.halted=false;this.changed=false;this.diagnostics=[];this.said=new Set();this.out="";
  this.G=new Map();this.S=[];this.L=null;this.pc=0;this.frames=[];
  this.pins=this.board.pins.map(p=>({name:p.name,number:p.number,adc:p.adc||null,mode:"INPUT",set:false,level:0,read:false,analog:false,last:0}));this.led={name:"LED",number:25,adc:null,mode:"INPUT",set:false,level:0,read:false,analog:false,last:0};
  this.byNumber=new Map(this.pins.map(p=>[p.number,p]));this.objects=new Map();
  this.slices=Array.from({length:8},(_,n)=>{const s={n,hz:0,top:0,tick:0,on:false};s.units=[0,1].map(k=>({slice:s,n:k,type:null,duty:0,cc:0}));return s;});return this;
 }
 wait(us){
  for(const p of [...this.pins,this.led])if(p.pwm&&p.pwm.type&&!p.pwm.slice.hz)this.warn("PWM_NO_FREQ","A "+p.name+" le falta la frecuencia: escribe por ejemplo .freq(1000). Hasta entonces no sale nada.",p.name);
  this.wake=this.now+us;
 }
 write(t){this.now+=PRINT;if(t.includes("\0")||/[^\x00-\x7f]/.test(t))t=encodeURIComponent(t.replace(/[\ud800-\udfff]/g,(c,i,s)=>/[\ud800-\udbff][\udc00-\udfff]/.test(s.slice(i,i+2))||/[\ud800-\udbff][\udc00-\udfff]/.test(s.slice(i-1,i+1))?c:"?")).replace(/%([0-9A-F]{2})/g,(_,h)=>String.fromCharCode(parseInt(h,16)));this.out+=t;if(this.out.length>200000)this.out=this.out.slice(-100000);}
 takeOutput(){const t=this.out;this.out="";return t;}
 /** La placa no lee lo que se escribe en el ordenador: input() no se admite. */
 send(){return false;}
 // --- Pines
 find(id,what){
  if(id==="LED"||id===25)return this.led;if(id&&id.k==="pin")return id.p;
  const n=typeof id==="string"?(/^GP(\d+)$/.exec(id)||[])[1]:id;if(n===undefined||n===null||!isNum(Number(n))||isF(id)||typeof id==="boolean"||typeof id==="object")throw new Fault("PIN","«"+what+"» necesita el número del pin, por ejemplo Pin(13), o \"LED\".");
  const p=this.byNumber.get(Number(n));if(!p)throw new Fault("PIN","La Raspberry Pi Pico no tiene el pin GP"+n+". Van del GP0 al GP22 y del GP26 al GP28.");return p;
 }
 object(p){let o=this.objects.get(p.number);if(!o)this.objects.set(p.number,o={k:"pin",p});return o;}
 makePin(id,mode,pull,value){
  const p=this.find(id,"Pin"),o=this.object(p);if(mode===undefined&&pull===undefined&&value===undefined)return o;
  if(mode!==undefined&&mode!==0&&mode!==1&&mode!==null)throw new Fault("PIN","El modo de un pin es Pin.IN o Pin.OUT.");if(pull!==undefined&&pull!==null&&pull!==1&&pull!==2)throw new Fault("PIN","La resistencia interna es Pin.PULL_UP o Pin.PULL_DOWN.");
  p.set=true;p.analog=false;if(p.pwm){p.pwm=null;this.changed=true;}const next=mode===1?"OUTPUT":mode===0?pull===1?"INPUT_PULLUP":pull===2?"INPUT_PULLDOWN":"INPUT":p.mode;
  if(value!==undefined&&value!==null)this.change(p,{level:truth(value)?1:0});this.change(p,{mode:next});return o;
 }
 makeAdc(id){
  let p;if(isInt(id)&&id>=0&&id<=2)p=this.byNumber.get(26+id);else if(id===3||id===4)throw new Fault("UNSUPPORTED","La entrada analógica "+id+" es interna de la placa y no se simula.");else p=this.find(id,"ADC");
  if(!p.adc)throw new Fault("PIN",p.name+" no es una entrada analógica. Usa GP26, GP27 o GP28.");p.set=true;p.analog=true;p.pwm=null;this.change(p,{mode:"INPUT"});return{k:"adc",pin:p};
 }
 // --- PWM: ocho generadores, cada uno con dos salidas (pines par e impar) que comparten frecuencia; GP0 y GP16 son la misma salida, etc.
 makePwm(id,o){
  const p=this.find(id,"PWM"),u=this.slices[(p.number>>1)&7].units[p.number&1],twin=[...this.pins,this.led].find(q=>q!==p&&q.pwm===u);
  if(twin)this.warn("PWM_TWIN",p.name+" y "+twin.name+" usan la misma salida PWM: siempre hacen lo mismo. Elige otro pin.",p.name);
  p.set=true;p.analog=false;u.type=null;const w={k:"pwm",u,p};p.pwm=u;this.change(p,{mode:"OUTPUT"});this.changed=true;this.pwmSet(w,o);return w;
 }
 pwmSet(w,o){if("freq" in o)this.pwmFreq(w,o.freq);if("duty_u16" in o)this.pwmDuty(w,"u16",o.duty_u16);if("duty_ns" in o)this.pwmDuty(w,"ns",o.duty_ns);}
 /** Divisor y tope más próximos a la frecuencia pedida, con un reloj de 125 MHz, divisor en dieciseisavos y tope de 16 bits. */
 pwmFreq(w,hz){
  if(hz<=0)throw new Fault("PWM_FREQ","La frecuencia tiene que ser mayor que 0.");const s=w.u.slice,direct=Math.floor((CLOCK+Math.floor(hz/2))/hz);let div=16,top=direct-1;
  if(direct>=TOP){div=Math.floor((16*CLOCK+TOP*hz-1)/(TOP*hz));top=Math.floor((16*CLOCK+Math.floor(div*hz/2))/(div*hz))-1;}
  if(div>=4096)throw new Fault("PWM_FREQ","La frecuencia más baja es de 8 Hz, y has pedido "+hz+".");if(top<1)throw new Fault("PWM_FREQ","La frecuencia más alta es de 62.500.000 Hz.");
  const real=Math.floor((16*CLOCK+Math.floor(div*(top+1)/2))/(div*(top+1)));const other=[...this.pins,this.led].find(q=>q.pwm&&q.pwm!==w.u&&q.pwm.slice===s);
  if(other&&other.pwm.type&&s.hz&&s.hz!==real)this.warn("PWM_SHARED",w.p.name+" y "+other.name+" comparten la frecuencia: al cambiarla en uno, cambia en los dos.",s.n);
  Object.assign(s,{hz:real,top,tick:Math.floor((16*CLOCK+Math.floor(div/2))/div)});for(const u of s.units)if(u.type)this.pwmLevel(u);this.changed=true;s.on=s.on||Boolean(w.u.type);
 }
 pwmLevel(u){const s=u.slice;u.cc=u.type==="u16"?Math.floor((u.duty*(s.top+1)+32767)/65535):Math.min(s.top+1,Math.floor((u.duty*s.tick+5e8)/1e9));}
 pwmDuty(w,type,v){
  if(v<0||type==="u16"&&v>65535){this.warn("PWM_RANGE",type==="u16"?"duty_u16 admite valores de 0 a 65535 y ha recibido "+v+".":"duty_ns no admite valores negativos.",w.p.name);v=Math.max(0,Math.min(65535,v));}
  const u=w.u;u.type=type;u.duty=v;this.pwmLevel(u);if(u.slice.hz)u.slice.on=true;this.changed=true;
 }
 /** Parte del ciclo en que el pin está a 1, o null si no lleva PWM. */
 duty(p){const u=p.pwm;return u?u.type&&u.slice.on&&u.slice.hz?Math.min(1,u.cc/(u.slice.top+1)):0:null;}
 change(p,next){for(const k in next)if(p[k]!==next[k]){p[k]=next[k];this.changed=true;}}
 drive(p,level){if(p.pwm){this.warn("PWM_BUSY",p.name+" está con PWM: cámbialo con duty_u16(), o vuelve a crearlo con Pin("+(p.name==="LED"?'"LED"':p.number)+", Pin.OUT).",p.name);return;}if(p.mode!=="OUTPUT")this.warn("NOT_OUTPUT",p.name+" no es una salida, así que no cambia. Escribe Pin("+(p.name==="LED"?'"LED"':p.number)+", Pin.OUT).",p.name);this.change(p,{level});}
 volts(p){
  const top=this.board.logicVoltage.value;if(p.pwm)return top*this.duty(p);if(p.mode==="OUTPUT")return p.level?top:0;const v=this.inputs.get(p.number);if(v!==undefined)return v;
  return p.mode==="INPUT_PULLUP"?top:p.mode==="INPUT_PULLDOWN"?0:null;
 }
 digital(p){ // hasta 0,8 V es 0; desde 2 V es 1; entre medias conserva el valor anterior
  p.read=true;if(p.pwm)return this.duty(p)>=.5?1:0;if(p===this.led)return p.level;const v=this.volts(p);
  if(v===null){this.warn("FLOATING","El pin "+p.name+" está al aire: en una placa real daría 0 o 1 al azar. Usa Pin.PULL_UP, Pin.PULL_DOWN o una resistencia.",p.name);return 0;}
  if(v>=2)p.last=1;else if(v<=.8)p.last=0;return p.last;
 }
 analog(p){
  p.read=true;p.analog=true;const v=this.volts(p);if(v===null){this.warn("FLOATING","El pin "+p.name+" está al aire: en una placa real daría valores al azar.",p.name);return 0;}
  const top=2**p.adc.resolutionBits,n=Math.max(0,Math.min(top-1,Math.floor(v*top/p.adc.defaultReferenceVoltage+1e-9)));return n*16+(n>>8); // 12 bits estirados a 16, como read_u16
 }
 setInput(pin,volts){
  const p=this.pins.find(x=>x.name===pin||x.number===pin);if(!p)throw new RangeError("No existe el pin "+pin+".");
  if(volts===null)this.inputs.delete(p.number);else if(Number.isFinite(volts))this.inputs.set(p.number,volts);else throw new TypeError("La tensión debe ser un número o null.");
 }
 warn(code,message,about=""){const key=code+":"+about;if(this.said.has(key))return;this.said.add(key);this.diagnostics.push({code,message,severity:"warning",line:this.line,column:1});}
 // --- Máquina
 attribute(o,n){
  if(o&&o.k==="module"){if(MODULES[o.name].includes(n))return LIB[n];throw new Fault("ATTRIBUTE",o.name==="machine"&&LATER[n]||"«"+o.name+"» no tiene «"+n+"» en esta placa virtual.");}
  if(o&&o.k==="class"&&o.name==="Pin"&&n in PIN_CONST)return PIN_CONST[n];if(o&&o.k==="pin"&&n in PIN_CONST)return PIN_CONST[n];
  const t=typeOf(o),m=METHOD[t];if(m&&Object.prototype.hasOwnProperty.call(m,n))return{k:"bound",o,f:m[n],name:n};
  throw new Fault("ATTRIBUTE",(o===null?"Aquí no hay nada (None)":kind(o)[0].toUpperCase()+kind(o).slice(1))+" no tiene «."+n+"»."+(METHODS[t]?" Tiene: "+METHODS[t].map(x=>"."+x).join(", ")+".":""));
 }
 call(f,args,names){
  let kw=null;if(names){kw={};for(let i=names.length-1;i>=0;i--)kw[names[i]]=args.pop();}
  if(f&&f.k==="fn"){
   const d=f.f,n=d.params.length,L=new Array(d.names.length).fill(undefined);if(args.length>n)throw new Fault("ARGUMENTS","«"+d.name+"» recibe "+n+(n===1?" dato":" datos")+" y le has pasado "+args.length+".");
   for(let i=0;i<args.length;i++)L[i]=args[i];if(kw)for(const k in kw){const i=d.params.indexOf(k);if(i<0)throw new Fault("ARGUMENTS","«"+d.name+"» no recibe ningún dato llamado «"+k+"».");if(L[i]!==undefined)throw new Fault("ARGUMENTS","«"+d.name+"» recibe «"+k+"» dos veces.");L[i]=kw[k];}
   for(let i=0;i<n;i++)if(L[i]===undefined){const j=i-(n-d.optional);if(j<0)throw new Fault("ARGUMENTS","A «"+d.name+"» le falta el dato «"+d.params[i]+"».");L[i]=f.defaults[j];}
   if(this.frames.length>=DEEP)throw new Fault("RECURSION","«"+d.name+"» se llama a sí misma demasiadas veces: no cabe en la memoria de la placa.");
   this.frames.push({pc:this.pc,L:this.L,f:d,depth:this.S.length});this.L=L;this.pc=d.start;return;
  }
  let v;this.now+=NATIVE;
  if(f&&(f.k==="native"||f.k==="class")){if(!f.f){const g=FN[f.name];if(!g)throw new Fault("TYPE_ERROR","No se puede llamar a "+kind(f)+".");v=g(this,args,kw);}else{if(kw)for(const k in kw)if(!(KW[f.name]||[]).includes(k))throw new Fault("ARGUMENTS","«"+f.name+"» no recibe «"+k+"».");v=f.f(this,args,kw);}}
  else if(f&&f.k==="bound"){if(kw&&f.o&&f.o.k==="pwm"&&f.name==="init"){for(const k in kw)if(!KW.init.includes(k))throw new Fault("ARGUMENTS","«init» no recibe «"+k+"».");}else if(kw)throw new Fault("ARGUMENTS","«"+f.name+"» no recibe datos con nombre.");v=f.f(this,f.o,args,kw);}
  else if(f&&f.k==="pin")v=METHOD.Pin.value(this,f,args);
  else throw new Fault("NOT_CALLABLE",kind(f)[0].toUpperCase()+kind(f).slice(1)+" no se puede usar con paréntesis, como una función.");
  this.S.push(v);
 }
 run(limit,steps,byLine,onChange){
  if(this.status==="error")return;if(this.status==="done"){this.now=Math.max(this.now,Number.isFinite(limit)?limit:this.now);return;}
  const code=this.program.code,S=this.S,G=this.G;let left=steps,halt=false,started=!this.halted;this.halted=false;this.status="running";this.changed=false;
  try{
   while(left>0&&!halt){
    left--;if(this.wake>this.now){if(this.wake>limit){this.now=Math.max(this.now,limit);break;}this.now=this.wake;}
    if(this.now>=limit)break;
    const i=code[this.pc++];this.now+=COST;
    switch(i[0]){
     case CONST:S.push(i[1]);break;
     case LOADG:{const v=G.get(i[1]);if(v!==undefined){S.push(v);break;}if(Object.prototype.hasOwnProperty.call(GLOBAL,i[1])){S.push(GLOBAL[i[1]]);break;}throw new Fault("NAME_ERROR","«"+i[1]+"» todavía no tiene valor.");}
     case STOREG:G.set(i[1],S.pop());break;
     case LOADL:{const v=this.L[i[1]];if(v===undefined)throw new Fault("LOCAL_ERROR","«"+i[2]+"» todavía no tiene valor dentro de esta función."+(G.has(i[2])?" Para cambiar la del programa, escribe antes: global "+i[2]:""));S.push(v);break;}
     case STOREL:this.L[i[1]]=S.pop();break;
     case BINARY:{const b=S.pop();S.push(i[1](S.pop(),b));break;}
     case UNARY:S.push(i[1](S.pop()));break;
     case JUMP:this.pc=i[1];break;
     case JFALSE:if(!truth(S.pop()))this.pc=i[1];break;
     case JFKEEP:if(!truth(S[S.length-1]))this.pc=i[1];else S.pop();break;
     case JTKEEP:if(truth(S[S.length-1]))this.pc=i[1];else S.pop();break;
     case CALL:{const n=i[1]+(i[2]?i[2].length:0),args=n?S.splice(S.length-n,n):[];this.call(S.pop(),args,i[2]);break;}
     case RETURN:{const v=S.pop(),f=this.frames.pop();this.pc=f.pc;this.L=f.L;S.length=f.depth;S.push(v);break;} // un for a medias deja su recorrido en la pila
     case POP:S.pop();break;
     case LINE:
      this.now-=COST;if(onChange&&this.changed||byLine&&started){this.pc--;this.halted=halt=true;if(byLine)this.line=i[1];break;}
      started=true;this.line=i[1];break;
     case LIST:S.push({k:"list",a:i[1]?S.splice(S.length-i[1],i[1]):[]});break;
     case TUPLE:S.push({k:"tuple",a:i[1]?S.splice(S.length-i[1],i[1]):[]});break;
     case INDEX:{const k=S.pop(),a=S.pop();if(isSeq(a))S.push(a.a[place(a.a,k)]);else if(typeof a==="string"){const c=[...a];S.push(c[place(c,k)]);}else if(a&&a.k==="range")S.push(a.a+a.s*place({length:span(a)},k));else throw new Fault("TYPE_ERROR",kind(a)[0].toUpperCase()+kind(a).slice(1)+" no tiene posiciones.");break;}
     case SETINDEX:{let v,k,a;if(i[1]){v=S.pop();k=S.pop();a=S.pop();}else{k=S.pop();a=S.pop();v=S.pop();}if(!a||a.k!=="list")throw new Fault("TYPE_ERROR",kind(a)[0].toUpperCase()+kind(a).slice(1)+" no se puede cambiar por posiciones.");a.a[place(a.a,k)]=v;break;}
     case ATTR:S.push(this.attribute(S.pop(),i[1]));break;
     case ITER:{const v=S.pop();S.push(v&&v.k==="range"?{k:"iter",r:v,i:0,n:span(v)}:{k:"iter",a:typeof v==="string"?[...v]:isSeq(v)?v.a:(()=>{throw new Fault("TYPE_ERROR","No se puede recorrer "+kind(v)+" con for."+(isInt(v)?" ¿Querías escribir range("+v+")?":""));})(),i:0});break;}
     case NEXT:{const it=S[S.length-1],n=it.r?it.n:it.a.length;if(it.i>=n){S.pop();this.pc=i[1];}else{S.push(it.r?it.r.a+it.i*it.r.s:it.a[it.i]);it.i++;}break;}
     case DEF:{const f=i[1];S.push({k:"fn",f,defaults:f.optional?S.splice(S.length-f.optional,f.optional):[]});break;}
     case UNPACK:{const v=items("=",S.pop());if(v.length!==i[1])throw new Fault("VALUE_ERROR","Hay "+i[1]+" variables a la izquierda y "+v.length+" valores a la derecha.");for(let k=v.length-1;k>=0;k--)S.push(v[k]);break;}
     case SWAP:{const b=S.pop(),a=S.pop();S.push(b,a);break;}
     case DUP2:if(i[1]===2)S.push(S[S.length-2],S[S.length-1]);else S.push(S[S.length-1]);break;
     case CHAIN:{const b=S.pop(),a=S.pop();S.push(b,i[1](a,b));break;}
     case FSTR:S.push(S.splice(S.length-i[1],i[1]).map(x=>str(x)).join(""));break;
     case IMPORT:S.push(i[2]?LIB[i[2]]:MODULE[i[1]]);break;
     case DROPITER:S.pop();break;
     case END:this.status="done";halt=true;if(Number.isFinite(limit))this.now=Math.max(this.now,limit);break;
    }
   }
  }catch(e){if(!(e instanceof Fault))throw e;this.status="error";this.fault={code:e.code,message:e.message,severity:"error",line:this.line,column:1};this.diagnostics.push(this.fault);}
  this.steps+=steps-left;
 }
 /** Avanza `micros` de tiempo virtual. `behind` es true si se agotaron las instrucciones antes de llegar. */
 advance({micros,maxSteps=2e6,stopOnPinChange=false}={}){
  if(!(micros>=0))throw new TypeError("Indica cuántos microsegundos avanzar.");
  const target=this.now+micros,before=this.steps;this.run(target,maxSteps,false,stopOnPinChange);
  return{status:this.status,micros:this.now,steps:this.steps-before,pinChange:this.changed,behind:this.status!=="error"&&this.now<target};
 }
 /** Ejecuta hasta la línea siguiente. Las esperas se saltan: el reloj virtual avanza de golpe. */
 step(){this.run(Infinity,1e6,true,false);return{status:this.status,micros:this.now,line:this.line};}
 pinStates(){return this.pins.map(p=>({name:p.name,number:p.number,mode:p.mode,used:p.set||p.read,analog:p.analog,pwm:true,level:p.pwm?this.duty(p)>0?1:0:p.mode==="OUTPUT"?p.level:p.mode==="INPUT_PULLUP"?1:0,duty:this.duty(p),freq:p.pwm&&p.pwm.slice.on?p.pwm.slice.hz:null,tone:null,pulse:null,volts:this.volts(p)}));}
 micros(){return this.now;}
 snapshot(){
  const show=(name,v)=>v===undefined||v!==null&&typeof v==="object"&&["fn","module","class","native","bound"].includes(v.k)?null:{name,type:typeOf(v),value:v!==null&&typeof v==="object"?repr(v):v,text:repr(v)},f=this.frames[this.frames.length-1];
  return{status:this.status,micros:this.now,line:this.line,function:f?f.f.name:null,fault:this.fault,waiting:this.wake>this.now,sending:false,reading:false,baud:0,led:this.led.pwm?this.duty(this.led):this.led.mode==="OUTPUT"?this.led.level:0,
   pins:this.pinStates(),globals:[...this.G].map(([n,v])=>show(n,v)).filter(Boolean),locals:f?f.f.names.map((n,k)=>show(n,this.L[k])).filter(Boolean):[],diagnostics:this.diagnostics.slice()};
 }
}
function create({program,board}={}){
 if(!program||program.language!=="micropython")throw new TypeError("Falta un programa comprobado con MicroPython.check.");
 if(!board||!Array.isArray(board.pins)||board.architecture!=="RP2040")throw new TypeError("Falta el perfil de la Raspberry Pi Pico.");
 return new Runtime(program,board);
}
const api={VERSION,check,create};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
root.MicroPython=api;
})(typeof globalThis!=="undefined"?globalThis:this);
// ---------- motor/puente/puente.js
(function(root){"use strict";
/**
 * Puente entre los dos motores: une los pines de una placa (A1) con un circuito (E1). Es lo único que conoce a los dos.
 *
 *   const union = BoardLink.create({circuit, board});   // circuit: contrato E1, con componentes `pin` y metadata.pin = "D9", "A0"…
 *   const {result, volts, servos, diagnostics} = union.solve(pines);   // pines: A1Runtime…pinStates() o MicroPython…pinStates(), o null con la placa parada
 *   const ahora = union.advance(programa, {micros});                   // ejecuta el programa y calcula el circuito a la vez
 *
 * La fuente principal del circuito es la salida de la placa: 5 V, o 3,3 V si es su tensión de trabajo.
 * Los límites salen de `board.limits`; si no los tiene, son los de Arduino Uno.
 * - PWM: el circuito se calcula en cada tramo del ciclo (los pines con PWM empiezan a la vez) y las lecturas son la media.
 *   Un condensador, la inercia de un motor o el instante exacto de una lectura analógica no intervienen.
 * - Si hay un cortocircuito no hay lecturas, y las entradas quedan a 0 V.
 * - `servos`: {id: {angle, powered}}; `angle` es null si no le llega señal de un pin.
 */
const node=typeof module!=="undefined"&&module.exports;
const contract=node?require("../e1/circuito.js"):root.E1Circuit,solver=node?require("../e1/calculo.js"):root.E1Solver;
const VERSION="1.3.0";
/** Límites de la placa que no son de un pin (A): total por los pines del ATmega328P y corriente que admite el USB. */
const TOTAL_PINS=.2,USB=.5,SERVO_MIN=544,SERVO_MAX=2400,SERVO_VOLTS=[4,6.5];
/** Lo que un servo entiende como señal de un PWM: pulsos por segundo y duración (µs). */
const SERVO_HZ=[40,330],SERVO_PULSE=[400,2600];
/** Media ponderada de dos resultados con la misma forma. Lo que no es un número se toma del primero. */
function blend(list,weights){
 const a=list[0];
 if(typeof a==="number")return list.every(x=>typeof x==="number")?list.reduce((s,x,i)=>s+x*weights[i],0):null;
 if(a===null||typeof a!=="object"||Array.isArray(a))return list.some(x=>x===null)?null:a;
 if(list.some(x=>x===null))return null;
 return Object.fromEntries(Object.keys(a).map(k=>[k,blend(list.map(x=>x[k]),weights)]));
}
function create({circuit,board}){
 const limits=board.limits||null,rail=String(board.logicVoltage?board.logicVoltage.value:5).replace(".",",")+" V",most=limits?limits.pinsTotal:TOTAL_PINS,supplied=limits?limits.supply:USB;
 if(limits)circuit={...circuit,components:circuit.components.map(c=>c.type==="pin"?{...c,metadata:{...c.metadata,pullup:limits.pullup}}:c)};
 const own=circuit.components.filter(c=>c.type==="pin").map(c=>({c,name:c.metadata.pin,limits:(board.pins.find(p=>p.name===c.metadata.pin)||{}).current||{recommended:20,absoluteMaximum:40}}));
 const netOf=contract.buildNetlist(circuit).netOf||{},cache=new Map();
 const servos=circuit.components.filter(c=>c.type==="servo").map(c=>({c,driver:own.find(p=>netOf[p.c.terminals[0].id]===netOf[c.terminals[2].id])||null}));
 /** Resultado con un estado fijo de los pines. Se recuerda: un programa repite siempre los mismos pocos estados. */
 function fixed(states){
  const key=states.join();let r=cache.get(key);
  if(!r){
   const state=new Map(own.map((p,i)=>[p.c,states[i]]));
   r=solver.solve({...circuit,components:circuit.components.map(c=>state.has(c)?{...c,properties:{state:state.get(c)}}:c)});
   if(cache.size>500)cache.clear();cache.set(key,r);
  }
  return r;
 }
 function solve(pins){
  const now=own.map(p=>pins&&pins.find(x=>x.name===p.name)||{mode:"INPUT",level:0,duty:null,tone:null});
  const duty=now.map(p=>p.mode!=="OUTPUT"?null:p.tone!==null&&p.tone!==undefined?.5:p.duty);
  const cuts=[...new Set([0,...duty.filter(d=>d!==null&&d>0&&d<1),1])].sort((a,b)=>a-b),phases=[],weights=[];
  for(let k=1;k<cuts.length;k++){
   phases.push(fixed(now.map((p,i)=>p.mode==="INPUT_PULLUP"?"pullup":p.mode==="INPUT_PULLDOWN"?"pulldown":p.mode!=="OUTPUT"?"input":(duty[i]===null?p.level:cuts[k-1]<duty[i])?"high":"low")));weights.push(cuts[k]-cuts[k-1]);
  }
  const failed=phases.find(r=>!r.ok);
  if(failed)return{result:failed,volts:Object.fromEntries(own.map(p=>[p.name,0])),servos:Object.fromEntries(servos.map(s=>[s.c.id,{angle:null,powered:false}])),diagnostics:failed.diagnostics};
  const result=phases.length===1?phases[0]:{...phases[0],source:blend(phases.map(r=>r.source),weights),components:blend(phases.map(r=>r.components),weights)};
  if(phases.length>1)for(const c of circuit.components)if(phases[0].components[c.id])for(const k of ["region","conducting"])if(k in phases[0].components[c.id])result.components[c.id][k]=phases[0].components[c.id][k];

  // Avisos: los del circuito en cualquier tramo y los límites de la placa. Sin corriente por la fuente no es un error: depende del programa
  const diagnostics=[],seen=new Set(),add=d=>{const key=d.code+d.componentIds.join();if(!seen.has(key)){seen.add(key);diagnostics.push(d);}};
  const mA=x=>String(Number((x*1000).toPrecision(3))).replace(".",",")+" mA",warn=(code,message,ids)=>add({code,message,severity:"warning",componentIds:ids});
  const peak=id=>Math.max(...phases.map(r=>{const q=r.components[id].current;return q?Math.abs(q.value):0;}));
  for(const p of own){
   const i=peak(p.c.id)*1000,{recommended,absoluteMaximum}=p.limits;
   if(i>absoluteMaximum*(1+1e-6))warn("PIN_BURNT","Por "+p.c.reference+" pasan "+mA(i/1000)+" y su máximo es "+absoluteMaximum+" mA: se estropearía. Aumenta la resistencia o usa un transistor.",[p.c.id]);
   else if(i>recommended*(1+1e-6))warn("PIN_OVERCURRENT","Por "+p.c.reference+" pasan "+mA(i/1000)+", más de los "+recommended+" mA recomendados.",[p.c.id]);
  }
  // Un ATmega328P limita la suma de todas; con `limits`, lo que se entrega y lo que se recibe van por separado
  const sum=(r,f)=>own.reduce((s,p)=>{const q=r.components[p.c.id].current;return s+(q?f(q.value):0);},0),total=Math.max(...phases.map(r=>limits?Math.max(sum(r,v=>Math.max(0,v)),sum(r,v=>Math.max(0,-v))):sum(r,Math.abs)));
  if(own.length>1&&total>most*(1+1e-6))warn("BOARD_OVERCURRENT","Entre todos los pines pasan "+mA(total)+". La placa admite "+mA(most)+" en total.",own.map(p=>p.c.id));
  const supply=Math.max(...phases.map(r=>r.source.current.value));
  if(limits)for(const p of own){
   const seenVolts=phases.map(r=>r.components[p.c.id].voltage).filter(Boolean).map(v=>v.value),v=seenVolts.find(x=>x>limits.pinVoltage.max+1e-6||x<limits.pinVoltage.min-1e-6);
   if(v!==undefined)warn("PIN_OVERVOLTAGE","A "+p.c.reference.replace(/^pin /,"")+" le llegan "+String(Number(v.toPrecision(3))).replace(".",",")+" V, y los pines de esta placa admiten de 0 a "+rail+": se estropearía."+(v>0?" Baja la tensión con un divisor de resistencias.":" Revisa la polaridad."),[p.c.id]);
  }
  if(supply>supplied)warn("BOARD_SUPPLY",limits?"El circuito pide "+mA(supply)+" a los "+rail+" de la placa, y se recomienda no pasar de "+mA(supplied)+". Usa otra fuente para los motores y une los GND.":"El circuito pide "+mA(supply)+" a los 5 V de la placa, y por USB solo hay "+mA(USB)+". Usa otra fuente para los motores y une los GND.",[]);
  for(const c of circuit.components)if(c.type==="supply"&&c.metadata.rail==="usb"){const i=Math.max(...phases.map(r=>{const q=r.components[c.id].current;return q?Math.abs(q.value):0;}));if(i>USB)warn("BOARD_SUPPLY","El circuito pide "+mA(i)+" a VBUS, y por USB solo hay "+mA(USB)+". Usa otra fuente y une los GND.",[c.id]);}
  const turning={};
  for(const s of servos){
   const r=result.components[s.c.id],v=r.voltage?r.voltage.value:0,i=s.driver?own.indexOf(s.driver):-1,wave=i>=0&&now[i].freq>0&&now[i].duty>0?{hz:now[i].freq,us:now[i].duty/now[i].freq*1e6}:null,fits=wave&&wave.hz>=SERVO_HZ[0]&&wave.hz<=SERVO_HZ[1]&&wave.us>=SERVO_PULSE[0]&&wave.us<=SERVO_PULSE[1],pulse=wave?fits?wave.us:null:i>=0&&now[i].pulse!==undefined?now[i].pulse:null,powered=v>=SERVO_VOLTS[0]&&v<=SERVO_VOLTS[1];
   turning[s.c.id]={angle:pulse===null?null:Math.max(0,Math.min(180,(pulse-SERVO_MIN)*180/(SERVO_MAX-SERVO_MIN))),powered};
   if(wave&&!fits)warn("SERVO_SIGNAL",s.c.reference+(wave.hz<SERVO_HZ[0]||wave.hz>SERVO_HZ[1]?" necesita unos 50 pulsos por segundo y recibe "+wave.hz+": usa freq(50).":" necesita pulsos de 0,5 a 2,5 ms y los recibe de "+String(Number((wave.us/1000).toPrecision(3))).replace(".",",")+" ms: cambia duty_u16()."),[s.c.id]);
   if(pulse!==null&&!powered)warn("SERVO_POWER",s.c.reference+(v>SERVO_VOLTS[1]?" recibe demasiada tensión: lo normal es de 4,8 a 6 V.":" recibe la señal, pero no está bien alimentado: une su + a "+(limits?"VBUS, que da los 5 V del USB,":"5 V")+" y su − a GND."),[s.c.id]);
  }
  for(const r of phases)for(const d of r.diagnostics)if(d.code!=="OPEN_CIRCUIT"&&(r===phases[0]||d.severity==="warning"))add(d);
  return{result:{...result,status:"solved",diagnostics},volts:Object.fromEntries(own.map(p=>{const v=result.components[p.c.id].voltage;return[p.name,v?v.value:null];})),servos:turning,diagnostics};
 }
 /**
  * Avanza el programa con el circuito: en cada cambio de una salida vuelve a calcular las entradas. Termina siempre. Devuelve lo
  * mismo que `solve` y, además, `status` y `behind` (no ha llegado al tiempo pedido).
  */
 function advance(runtime,{micros,maxSteps=2e6}={}){
  let left=micros,steps=maxSteps,r;
  const join=()=>{const o=solve(runtime.pinStates());for(const name in o.volts)runtime.setInput(name,o.volts[name]);return o;};
  for(let k=0;;k++){
   join();const before=runtime.micros();
   r=runtime.advance({micros:left,maxSteps:steps,stopOnPinChange:true});left-=r.micros-before;steps-=r.steps;
   if(!r.pinChange||r.status==="error"||left<=0||steps<=0||k>=3000)break;
  }
  return{...join(),status:r.status,behind:r.status!=="error"&&left>0};
 }
 return{solve,advance,pins:own.map(p=>p.name)};
}
const api={VERSION,create};
if(node)module.exports=api;
root.BoardLink=api;
})(typeof globalThis!=="undefined"?globalThis:this);
})(space);
const api=Object.freeze({VERSION:"1.3.0",...space});
if(node)node.exports=api;else host.EducAppMotor=api;
})(typeof globalThis!=="undefined"?globalThis:this,typeof module!=="undefined"&&module.exports?module:null);
