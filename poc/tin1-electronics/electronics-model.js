(function(root){"use strict";
/**
 * Adaptador del banco: traduce el estado de la página (piezas, cables y mandos, en Ω, µF, mH y V) al circuito del motor E1
 * (contrato 1.1.0, en unidades del SI), y al revés. No calcula nada: eso lo hace motor/e1/calculo.js.
 *
 * Estado del banco: {components, wires, mode, frequency, sourceVoltage, name}.
 *   component: {id, type, label, terminals:[{id,name}], value, second?, enabled}    wire: {a, b}
 *   Un pin de la placa se identifica por su nombre: id "PIN9" o "PINA0". Con algún pin, el circuito es de continua y la fuente
 *   principal son los 5 V de la placa. Lo que hace cada pin en cada momento no se guarda: lo decide el programa.
 *   Los de una Raspberry Pi Pico son "PINGP0" a "PINGP28", a 3,3 V. Sin programa en marcha, lo que hace cada pin se elige a mano y
 *   va en `state` ("input", "pullup", "pulldown", "high" o "low"), que sí se guarda. En el banco solo cabe una placa.
 *   `second` es la segunda propiedad ajustable de algunas piezas (la corriente nominal de un motor, por ejemplo).
 */
const node=typeof module!=="undefined"&&module.exports;
const catalog=node?require("./motor/e1/catalogo.js"):root.E1Catalog,contract=node?require("./motor/e1/circuito.js"):root.E1Circuit;
const solver=node?require("./motor/e1/calculo.js"):root.E1Solver,bridge=node?require("./motor/puente/puente.js"):root.BoardLink,montages=node?require("./montajes/montajes.js"):root.ElectronicsMontages;

/** Valores comerciales de la serie E12, de 10 Ω a 1 MΩ. */
const E12=[10,12,15,18,22,27,33,39,47,56,68,82],RESISTORS=[0,1,2,3,4].flatMap(k=>E12.map(v=>v*10**k)).concat(1e6);
const range=(min,max,step)=>Array.from({length:Math.round((max-min)/step)+1},(_,i)=>Number((min+i*step).toFixed(6)));
/**
 * Cómo maneja el banco cada tipo: propiedad que edita, valor inicial, unidad visible, factor a unidades del SI,
 * valores del deslizador (`scale`) y límites al escribir. Sin `property` no hay nada que ajustar; `second` describe igual la
 * segunda propiedad.
 */
const BENCH={
 resistor:{prefix:"R",property:"resistance",value:100,unit:"Ω",divisor:1,scale:RESISTORS,max:1e7},
 led:{prefix:"D",property:"forwardVoltage",value:1.8,unit:"V",divisor:1,max:5,color:"rojo"},
 diode:{prefix:"D",property:"forwardVoltage",value:.7,unit:"V",divisor:1,scale:range(.2,1.2,.05),max:5},
 button:{prefix:"P",property:"closed",value:1,unit:"estado",divisor:1,contact:["pulsado","sin pulsar"],actions:["Soltar","Pulsar"]},
 switch:{prefix:"S",property:"closed",value:1,unit:"estado",divisor:1,contact:["cerrado","abierto"],actions:["Abrir","Cerrar"]},
 ldr:{prefix:"LDR",property:"illuminance",value:500,unit:"lx",divisor:1,scale:[1,2,5,10,20,50,100,200,500,1000,2000,5000,10000],max:1e5},
 ntc:{prefix:"NTC",property:"temperature",value:25,unit:"°C",divisor:1,scale:range(-10,100,1),min:-40,max:125},
 capacitor:{prefix:"C",property:"capacitance",value:100,unit:"µF",divisor:1e6,scale:range(1,1000,1),max:1e6},
 inductor:{prefix:"L",property:"inductance",value:10,unit:"mH",divisor:1e3,scale:range(1,1000,1),max:1e6},
 voltmeter:{prefix:"V",property:null,value:0,unit:"",divisor:1},
 ammeter:{prefix:"A",property:null,value:0,unit:"",divisor:1},
 pin:{prefix:"PIN",property:null,value:0,unit:"",divisor:1},
 servo:{prefix:"SV",property:null,value:0,unit:"",divisor:1},
 supply:{prefix:"F",property:"voltage",value:3,unit:"V",divisor:1,scale:range(1,12,1),max:1000},
 potentiometer:{prefix:"POT",property:"position",name:"Posición del cursor",value:50,unit:"%",divisor:100,scale:range(0,100,1),max:100,
  second:{property:"resistance",name:"Resistencia total",value:10000,unit:"Ω",divisor:1,scale:[100,1000,4700,10000,47000,100000,1000000],max:1e7}},
 transistor:{prefix:"Q",property:"gain",name:"Ganancia",value:100,unit:"",divisor:1,scale:range(20,500,10),max:1e4},
 motor:{prefix:"M",property:"ratedVoltage",name:"Tensión nominal",value:6,unit:"V",divisor:1,scale:range(1,24,.5),max:1000,
  second:{property:"ratedCurrent",name:"Corriente nominal",value:300,unit:"mA",divisor:1000,scale:range(50,2000,50),max:1e5}}
};
/** Colores de LED: tensión directa (la misma que en el laboratorio de electrónica para robots) y color de la luz. */
const LED_COLORS={rojo:[1.8,"#ff4d4d"],amarillo:[2,"#ffd23c"],verde:[2.1,"#3fdc78"],azul:[3,"#4f9dff"],blanco:[3,"#f6faff"]};
const TYPES=Object.fromEntries(Object.entries(BENCH).map(([type,b])=>{const t=catalog.typeOf(type);return[type,{label:t.label,terminals:t.terminals.map(x=>x.name),value:b.value,unit:b.unit}];}));
const isPicoPin=id=>/^PIN(GP\d|VBUS$)/.test(id),isRail=c=>c.id==="PINVBUS"; // VBUS: los 5 V del USB. En el banco es una patilla más; en el circuito, una segunda fuente con su negativo a GND
function makeComponent(type,id){
 if(!Object.prototype.hasOwnProperty.call(TYPES,type))throw new RangeError("Componente no admitido");
 const t=TYPES[type];return{id,type,label:t.label,terminals:t.terminals.map((name,i)=>({id:id+":"+i,name})),value:t.value,enabled:type!=="button",...(type==="pin"&&isPicoPin(id)&&!isRail({id})?{state:"input"}:{}),...(BENCH[type].color?{color:BENCH[type].color}:{}),...(BENCH[type].second?{second:BENCH[type].second.value}:{})};
}
function setColor(c,color){c.color=color;c.value=LED_COLORS[color][0];return c;}
/** Pines que se pueden llevar al banco. El 0 y el 1 son del puerto serie. */
const PINS=["2","3","4","5","6","7","8","9","10","11","12","13","A0","A1","A2","A3","A4","A5"],BOARD_VOLTAGE=5;
/** Placas del banco. `profile` es su perfil en el motor A1, y `first`, los pines que se proponen antes. */
const BOARDS={
 arduino:{id:"arduino",name:"Arduino Uno",profile:"arduino.uno.rev3",voltage:BOARD_VOLTAGE,volts:"5 V",pins:PINS},
 pico:{id:"pico",name:"Raspberry Pi Pico",profile:"raspberrypi.pico",voltage:3.3,volts:"3,3 V",pins:[...Array(23).keys(),26,27,28].map(n=>"GP"+n),first:["GP13","GP14","GP15","GP2"],rails:["VBUS"]}
};
const PIN_STATES={input:["INPUT",0],pullup:["INPUT_PULLUP",0],high:["OUTPUT",1],low:["OUTPUT",0],pulldown:["INPUT_PULLDOWN",0]};
/** Placa que hay en el banco, o null. */
const boardOf=components=>{const p=components.find(c=>c.type==="pin");return p?isPicoPin(p.id)?BOARDS.pico:BOARDS.arduino:null;};
/** Estado de los pines elegidos a mano, como el de A1Runtime…pinStates(). */
const handStates=components=>components.filter(c=>c.type==="pin"&&!isRail(c)).map(c=>({name:boardPin(c.id),mode:PIN_STATES[c.state][0],used:true,level:PIN_STATES[c.state][1],duty:null,tone:null,pulse:null}));
/** "PIN9" → "9". */
const pinOf=id=>id.slice(3);
/** Nombre del pin en el motor A1: "D9", "A0". */
const boardPin=id=>/^\d/.test(pinOf(id))?"D"+pinOf(id):pinOf(id);
const boardPins=components=>components.filter(c=>c.type==="pin"&&!isRail(c)).map(c=>boardPin(c.id));
/** Referencia visible: los componentes añadidos a mano tienen identificador numérico (R1, C2, D3…). */
function reference(c){return isRail(c)?"VBUS":c.type==="pin"?"pin "+pinOf(c.id):/^\d+$/.test(c.id)?BENCH[c.type].prefix+c.id:c.id;}
/** Tipos que el motor sabe calcular en cada modo. La interfaz lo avisa en la paleta. */
function supportedModes(type){return TYPES[type]?[...catalog.typeOf(type).modes]:[];}

/** Circuito del motor a partir del estado del banco. No valida: lo hace el contrato al calcular o guardar. */
function toCircuit({components,wires,mode="dc",frequency=50,sourceVoltage=6,name="Montaje"}){
 if(mode==="dc"&&!(frequency>0))frequency=50; // en continua no interviene: un valor sin completar no bloquea el cálculo
 const board=boardOf(components);if(board){mode="dc";sourceVoltage=board.voltage;}
 const source=catalog.build("source","SRC","Fuente",{voltage:sourceVoltage,waveform:mode,frequency});
 const parts=components.map(c=>{if(isRail(c)){const rail=catalog.build("supply",c.id,"VBUS",{voltage:5});rail.metadata={rail:"usb"};return rail;}const b=BENCH[c.type];const item=catalog.build(c.type,c.id,reference(c),{...(c.type==="pin"?{state:c.state||"input"}:{}),...(b.property?{[b.property]:b.contact?c.enabled:c.value/b.divisor}:{}),...(b.second?{[b.second.property]:c.second/b.second.divisor}:{})});
  if(c.color)item.metadata={color:c.color};if(c.type==="pin")item.metadata={pin:boardPin(c.id)};return item;});
 return{id:"banco",schemaVersion:contract.SCHEMA_VERSION,name,components:[source,...parts],nets:[],wires:[...wires.map((w,i)=>({id:"w"+(i+1),from:String(w?.a),to:String(w?.b)})),...(components.some(isRail)?[{id:"usb",from:"PINVBUS:1",to:"SRC:1"}]:[])],boards:[],views:[],metadata:{app:"educapp-banco-electronico"}};
}
const LIMITS={components:60,wires:200,bytes:200000,name:80};
/** Estado del banco a partir de un circuito válido. Devuelve {ok, state, message}. */
function fromCircuit(circuit){
 const fail=message=>({ok:false,state:null,message});
 const checked=contract.validateCircuit(circuit);if(!checked.valid)return fail(checked.diagnostics[0].message);
 const rail=circuit.components.find(c=>c.type==="supply"&&isRail(c));if(rail)circuit={...circuit,components:circuit.components.map(c=>c===rail?{...c,type:"pin",properties:{}}:c),wires:circuit.wires.filter(w=>w.id!=="usb")};
 const sources=circuit.components.filter(c=>c.type==="source"),parts=circuit.components.filter(c=>c.type!=="source");
 if(sources.length!==1)return fail("El banco necesita un circuito con una sola fuente principal.");
 if(parts.length>LIMITS.components||circuit.wires.length>LIMITS.wires)return fail("El montaje es demasiado grande para el banco (máximo, "+LIMITS.components+" piezas y "+LIMITS.wires+" cables).");
 const odd=parts.find(c=>!/^[A-Za-z0-9_-]{1,20}$/.test(c.id)||c.id==="SRC");if(odd)return fail("El banco no admite el identificador de pieza «"+odd.id.slice(0,20)+"».");
 const board=boardOf(parts);if(board&&parts.some(c=>c.type==="pin"&&!(c.id.startsWith("PIN")&&(board.pins.includes(pinOf(c.id))||(board.rails||[]).includes(pinOf(c.id))))))return fail("El montaje usa un pin que esta placa no tiene.");
 const terminal=new Map();sources[0].terminals.forEach((t,i)=>terminal.set(t.id,"SRC:"+i));parts.forEach(c=>c.terminals.forEach((t,i)=>terminal.set(t.id,isRail(c)&&i===1?"SRC:1":c.id+":"+i)));
 const p=sources[0].properties;
 return{ok:true,message:null,state:{
  name:circuit.name.slice(0,LIMITS.name),mode:p.waveform,frequency:p.frequency,sourceVoltage:p.voltage,
  components:parts.map(c=>{const b=BENCH[c.type],item=makeComponent(c.type,c.id);
   if(item.state)item.state=c.properties.state;if(b.contact)item.enabled=c.properties.closed;else if(b.property)item.value=Number((c.properties[b.property]*b.divisor).toPrecision(12));
   if(b.second)item.second=Number((c.properties[b.second.property]*b.second.divisor).toPrecision(12));
   // El color solo vale si corresponde a la tensión; un LED con otra tensión queda «a medida»
   if(b.color){const k=c.metadata.color;item.color=typeof k==="string"&&Object.prototype.hasOwnProperty.call(LED_COLORS,k)&&LED_COLORS[k][0]===item.value?k:null;}
   return item;}),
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
/** Unión del circuito con la placa virtual. Hay que crear otra si cambia el circuito. */
function link(state,board){return bridge.create({circuit:toCircuit(state),board});}
/** Problema de un valor escrito en el banco, o null. `key` es "value" o "second". */
function valueError(c,value,key="value"){
 const b=key==="second"?BENCH[c.type].second:BENCH[c.type],top="El valor máximo es "+b.max.toLocaleString("es-ES")+" "+b.unit+".";
 if(!Number.isFinite(value))return"Escribe un número.";
 if(value>b.max&&b.divisor!==1)return top; // el motor lo diría en sus unidades, no en las del banco
 const wrong=catalog.propertyError(value/b.divisor,catalog.typeOf(c.type).properties[b.property]);
 if(wrong)return wrong[0].toUpperCase()+wrong.slice(1);
 return value>b.max?top:null;
}
/** Código de colores: cifra o número de ceros → [nombre, color]. Los mismos colores que el laboratorio de electrónica de PROR. */
const BAND_COLORS=[["negro","#1b1b1b"],["marrón","#7a4a21"],["rojo","#d83a3a"],["naranja","#f08a24"],["amarillo","#f2d024"],["verde","#2f9e57"],["azul","#2f6fd6"],["violeta","#8a4fc9"],["gris","#8d939b"],["blanco","#f4f4f4"]];
const GOLD=["dorado","#b8892b"],SILVER=["plateado","#b9bec4"];
/**
 * Bandas de una resistencia: cuatro (dos cifras, ceros y tolerancia del 5 %) o, si hacen falta tres cifras, cinco (1 %).
 * Devuelve {bands: [{name, color}], ohms, tolerance}; `ohms` es el valor que se lee en ellas, el más próximo con tres cifras.
 * null si el valor no tiene código: menos de 0,1 Ω.
 */
function resistorBands(value){
 if(!(value>=.0995)||!(value<1e11))return null;
 const read=n=>{const [m,e]=value.toExponential(n-1).split("e");return{digits:m.replace(".",""),zeros:Number(e)-n+1,ohms:Number(m+"e"+e)};};
 const two=read(2),three=read(3),use=two.ohms===three.ohms||three.zeros<-2?two:three,five=use===three;
 const colors=[...[...use.digits].map(d=>BAND_COLORS[d]),use.zeros===-1?GOLD:use.zeros===-2?SILVER:BAND_COLORS[use.zeros],five?BAND_COLORS[1]:GOLD];
 return{bands:colors.map(([name,color])=>({name,color})),ohms:use.ohms,tolerance:five?1:5};
}
/** Resistencia actual de un sensor, en ohmios, o null. */
function sensorResistance(c){return c.type==="ldr"||c.type==="ntc"?solver.resistanceOf(toCircuit({components:[c],wires:[]}).components[1]):null;}
/** Cómo luce un LED: apagado, débil, normal, en riesgo o quemado. */
function ledState(result,c){
 const r=c.type==="led"&&result&&result.ok?result.components[c.id]:null,limits=catalog.typeOf("led").limits,i=r?r.current.value:0;
 return i<5e-4?"off":i<.005?"weak":i<=limits.recommended*(1+1e-6)?"on":i<=limits.absolute*(1+1e-6)?"risk":"burnt";
}
/** Cómo está un motor: {turning, reverse, share}; `share` es la parte de su tensión nominal que recibe. null si no hay lectura. */
function motorState(result,c){
 const r=c.type==="motor"&&result&&result.ok?result.components[c.id]:null;if(!r)return null;
 const share=r.voltage.value/c.value;return{turning:Math.abs(share)>=.1,reverse:share<0,share:Math.abs(share)};
}
/**
 * Tensión, corriente y potencia de una pieza en valor absoluto (eficaces en alterna), o null si no hay lectura:
 * circuito sin resolver o pieza sin cables. Un voltímetro y un amperímetro conservan el signo en continua. Una magnitud que el
 * motor no puede determinar es null. `delivers` (segunda fuente) dice si entrega o recibe energía. `control` es la tensión y la
 * corriente del tercer terminal, y `region`, el estado de un transistor: "off", "active" o "saturated".
 */
function componentReading(result,component,wires){
 const r=result&&result.ok?result.components[component.id]:null;
 if(!r||!wires.some(w=>component.terminals.some(t=>t.id===w.a||t.id===w.b)))return null;
 const flip=isRail(component)?-1:1,signed=component.type==="pin"||component.type==="voltmeter"||component.type==="ammeter",size=q=>q===null?null:signed?q.value*(q===r.current?flip:1):Math.abs(q.value);
 return{voltage:size(r.voltage),current:size(r.current),power:component.type==="supply"?Math.abs(r.power.active):r.power.active,
  ...(component.type==="supply"?{delivers:r.power.active<=0}:{}),...(r.control?{control:{voltage:size(r.control.voltage),current:size(r.control.current)}}:{}),...(r.region?{region:r.region}:{})};
}
function listPresets(){return montages.map(({id,subject,lab,label,mode,frequency,sourceVoltage})=>({id,subject,lab,label,mode,frequency,sourceVoltage}));}
function buildPreset(id){
 const p=montages.find(x=>x.id===id);if(!p)throw new RangeError("Montaje precargado desconocido: "+id);
 return{...listPresets().find(x=>x.id===id),components:p.parts.map(([type,cid,value])=>{ // pin de la Pico: su estado; LED: color; contacto: cerrado o no; dos ajustes: [valor, segundo]; lo demás: valor
  const c=makeComponent(type,cid);if(type==="pin"){if(value)c.state=value;}else if(type==="led")setColor(c,value);else if(Array.isArray(value))[c.value,c.second]=value;else if(typeof value==="boolean")c.enabled=value;else if(value!==undefined)c.value=value;return c;}),wires:p.wires.map(([a,b])=>({a,b}))};
}
const api={TYPES,BENCH,PINS,BOARD_VOLTAGE,BOARDS,PIN_STATES,boardOf,handStates,pinOf,boardPin,boardPins,link,LED_COLORS,LIMITS,makeComponent,setColor,valueError,resistorBands,sensorResistance,ledState,motorState,reference,supportedModes,toCircuit,fromCircuit,save,open,solve,componentReading,listPresets,buildPreset};
if(node)module.exports=api;
root.ElectronicsModel=api;
})(typeof globalThis!=="undefined"?globalThis:this);
