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
