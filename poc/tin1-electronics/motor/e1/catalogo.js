(function(root){"use strict";
/**
 * Motor E1 · catálogo de componentes. Dice qué es válido (terminales y propiedades, siempre en unidades del SI)
 * y qué sabe calcular el motor con cada tipo (`modes`). Colocar un componente no implica que tenga cálculo.
 */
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
 led:{label:"LED",terminals:two("Ánodo","Cátodo","positive","negative"),modelId:null,modes:[],properties:{forwardVoltage:{...positive("la tensión directa"),unit:"V"}}},
 supply:{label:"Segunda fuente",terminals:two("+","−","positive","negative"),modelId:null,modes:[],properties:{voltage:{...positive("la tensión"),unit:"V"}}}
};
const freeze=o=>{Object.values(o).forEach(v=>{if(v&&typeof v==="object")freeze(v)});return Object.freeze(o)};
freeze(CATALOG);
function typeOf(type){return Object.prototype.hasOwnProperty.call(CATALOG,type)?CATALOG[type]:null}
/** Comprueba un valor contra la definición de su propiedad. Devuelve un mensaje o null. */
function propertyError(value,spec){
 const name=spec.label;
 if(spec.type==="number"){
  if(typeof value!=="number"||!Number.isFinite(value))return name+" debe ser un número.";
  if(spec.exclusiveMin?value<=spec.min:value<spec.min)return name+" debe ser mayor que "+spec.min+".";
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
