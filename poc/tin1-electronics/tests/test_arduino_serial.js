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
 console.log("PASS: protocolo Arduino JSON v1, validación de tramas, conexión simulada y desconexión segura");
})().catch(error=>{console.error(error);process.exitCode=1});
