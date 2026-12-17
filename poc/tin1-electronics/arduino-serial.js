(function(root){
"use strict";
const MAX_LINE_LENGTH=512;
function parseLine(line){
 if(typeof line!=="string"||line.length>MAX_LINE_LENGTH)throw new TypeError("Trama serie no válida o demasiado larga.");
 let data;try{data=JSON.parse(line)}catch(_){throw new SyntaxError("La trama serie no contiene JSON válido.")}
 if(!data||typeof data!=="object"||Array.isArray(data))throw new TypeError("La trama debe ser un objeto JSON.");
 if(data.version!==1||data.type!=="analog")throw new RangeError("Versión o tipo de mensaje serie no compatible.");
 if(typeof data.board!=="string"||!data.board.trim()||data.board.length>40)throw new TypeError("Identificador de placa no válido.");
 if(!Number.isInteger(data.channel)||data.channel<0||data.channel>15)throw new RangeError("Canal analógico fuera de rango.");
 if(!Number.isInteger(data.raw)||!Number.isInteger(data.max)||data.max<1||data.max>65535||data.raw<0||data.raw>data.max)throw new RangeError("Lectura ADC fuera de rango.");
 if(!Number.isFinite(data.value)||data.value<0||data.value>1||Math.abs(data.value-data.raw/data.max)>1/data.max+1e-6)throw new RangeError("Valor normalizado incoherente con la lectura ADC.");
 return{version:1,type:"analog",board:data.board.trim(),channel:data.channel,raw:data.raw,max:data.max,value:data.raw/data.max,receivedAt:Date.now()};
}
class ArduinoSerial{
 constructor({onData=()=>{},onStatus=()=>{},onError=()=>{}}={}){this.onData=onData;this.onStatus=onStatus;this.onError=onError;this.port=null;this.reader=null;this.stopping=false;this.buffer="";}
 async connect(){
  if(this.port)throw new Error("Ya existe una conexión serie activa.");
  if(!root.navigator||!root.navigator.serial||typeof root.navigator.serial.requestPort!=="function")throw new Error("Web Serial no está disponible. Usa Chrome o Edge compatible y un contexto seguro (HTTPS).");
  this.stopping=false;this.buffer="";
  const port=await root.navigator.serial.requestPort();
  await port.open({baudRate:115200});
  this.port=port;this.onStatus("connected");
  this.readLoop(port).catch(error=>{if(!this.stopping)this.onError(error);this.onStatus("disconnected");});
 }
 async readLoop(port){
  const reader=port.readable.getReader();this.reader=reader;const decoder=new TextDecoder();
  try{
   while(!this.stopping){
    const{value,done}=await reader.read();if(done)break;
    this.buffer+=decoder.decode(value,{stream:true});
    if(this.buffer.length>MAX_LINE_LENGTH&&!this.buffer.includes("\n")){this.buffer="";this.onError(new RangeError("Línea serie descartada por superar 512 caracteres."));continue;}
    let index;while((index=this.buffer.indexOf("\n"))>=0){
     const line=this.buffer.slice(0,index).trim();this.buffer=this.buffer.slice(index+1);
     if(!line)continue;
     try{this.onData(parseLine(line))}catch(error){this.onError(error)}
    }
   }
  }finally{
   try{reader.releaseLock()}catch(_){}
   if(this.reader===reader)this.reader=null;
   if(this.port===port){this.port=null;try{await port.close()}catch(_){}}
  }
 }
 async disconnect(){
  this.stopping=true;const reader=this.reader,port=this.port;
  if(reader){try{await reader.cancel()}catch(_){}}
  if(port&&!reader){this.port=null;try{await port.close()}catch(_){}}
  this.onStatus("disconnected");
 }
}
const api={parseLine,ArduinoSerial,MAX_LINE_LENGTH};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
root.EducAppArduinoSerial=api;
})(typeof globalThis!=="undefined"?globalThis:this);
