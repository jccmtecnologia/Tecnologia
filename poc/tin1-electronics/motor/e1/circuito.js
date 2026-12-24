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
