"use strict";
const assert=require("node:assert/strict");
const{parseLine,ArduinoSerial,MAX_LINE_LENGTH}=require("../arduino-serial.js");
const good={version:1,type:"analog",board:"uno",channel:0,raw:512,max:1023,value:512/1023};
const parsed=parseLine(JSON.stringify(good));
assert.equal(parsed.board,"uno");assert.equal(parsed.channel,0);assert.equal(parsed.raw,512);assert.ok(Math.abs(parsed.value-512/1023)<1e-12);
for(const line of ["{","[]",JSON.stringify({...good,version:2}),JSON.stringify({...good,type:"digital"}),JSON.stringify({...good,board:""}),JSON.stringify({...good,channel:16}),JSON.stringify({...good,raw:1024}),JSON.stringify({...good,max:0}),JSON.stringify({...good,value:0.1}),"x".repeat(MAX_LINE_LENGTH+1)])assert.throws(()=>parseLine(line));
(async()=>{
 let finishRead,closed=false,opened=false;const statuses=[],readings=[],errors=[];
 const reader={read:()=>new Promise(resolve=>{finishRead=resolve}),cancel:async()=>{if(finishRead)finishRead({done:true})},releaseLock:()=>{}};
 const port={readable:{getReader:()=>reader},open:async()=>{opened=true},close:async()=>{closed=true}};
 Object.defineProperty(globalThis,"navigator",{configurable:true,value:{serial:{requestPort:async()=>port}}});
 const serial=new ArduinoSerial({onData:x=>readings.push(x),onStatus:x=>statuses.push(x),onError:e=>errors.push(e)});
 await serial.connect();assert.equal(opened,true);assert.deepEqual(statuses,["connected"]);
 await serial.disconnect();await new Promise(resolve=>setImmediate(resolve));
 assert.equal(closed,true);assert.equal(serial.port,null);assert.ok(statuses.includes("disconnected"));assert.equal(errors.length,0);
 // Puerto simulado que entrega lo que se le pida
 const fakePort=()=>{let push,closedPort=false;const queue=[];
  const rd={read:()=>queue.length?Promise.resolve(queue.shift()):new Promise(r=>{push=v=>{push=null;r(v)}}),cancel:async()=>{send({done:true})},releaseLock:()=>{}};
  const send=v=>{if(push)push(v);else queue.push(v)};
  return{port:{readable:{getReader:()=>rd},open:async()=>{},close:async()=>{closedPort=true}},text:t=>send({value:new TextEncoder().encode(t),done:false}),end:()=>send({done:true}),isClosed:()=>closedPort};};
 const tick=async()=>{for(let i=0;i<8;i++)await new Promise(r=>setImmediate(r))};
 const listen=()=>{const l={s:[],d:[],e:[]};l.serial=new ArduinoSerial({onData:x=>l.d.push(x),onStatus:x=>l.s.push(x),onError:x=>l.e.push(x)});return l};
 const frame=JSON.stringify(good)+"\n";
 // Primera línea cortada: no es un error. Una trama mala posterior, sí, y no impide las siguientes
 let f=fakePort(),l=listen();navigator.serial.requestPort=async()=>f.port;
 await l.serial.connect();f.text(frame.slice(20));f.text(frame);await tick();
 assert.equal(l.e.length,0,"la primera línea cortada no es un error");assert.equal(l.d.length,1);
 f.text("basura\n"+frame);await tick();assert.equal(l.e.length,1);assert.equal(l.d.length,2);
 // La placa cierra el flujo: se avisa, se libera el puerto y se puede volver a conectar
 f.end();await tick();assert.deepEqual(l.s,["connected","lost"]);assert.equal(f.isClosed(),true);assert.equal(l.serial.port,null);
 f=fakePort();await l.serial.connect();f.text(frame);await tick();assert.equal(l.d.length,3);
 // Desconectar a petición no es una pérdida, y al terminar el puerto ya está cerrado
 await l.serial.disconnect();assert.equal(f.isClosed(),true);assert.deepEqual(l.s.slice(2),["connected","disconnected"]);
 f=fakePort();await l.serial.connect();await l.serial.disconnect();assert.equal(l.s.at(-1),"disconnected","reconexión inmediata");
 // El programa que ofrece la página es el del archivo .ino
 const sketch=require("../arduino-sketch.js");
 assert.equal(sketch.source,require("node:fs").readFileSync(require("node:path").join(__dirname,"../arduino",sketch.name),"utf8"));
 console.log("PASS: protocolo Arduino JSON v1, validación de tramas, conexión simulada y desconexión segura");
})().catch(error=>{console.error(error);process.exitCode=1});
