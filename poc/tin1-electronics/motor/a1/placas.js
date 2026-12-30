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
 * Raspberry Pi Pico (RP2040). Solo su perfil: el motor A1 ejecuta programas de Arduino Uno, no los de esta placa.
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
