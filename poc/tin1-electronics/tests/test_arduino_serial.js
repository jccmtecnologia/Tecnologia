"use strict";
const assert=require("node:assert/strict");
const{parseLine,MAX_LINE_LENGTH}=require("../arduino-serial.js");
const good={version:1,type:"analog",board:"uno",channel:0,raw:512,max:1023,value:512/1023};
const parsed=parseLine(JSON.stringify(good));
assert.equal(parsed.board,"uno");assert.equal(parsed.channel,0);assert.equal(parsed.raw,512);assert.ok(Math.abs(parsed.value-512/1023)<1e-12);
for(const line of ["{","[]",JSON.stringify({...good,version:2}),JSON.stringify({...good,type:"digital"}),JSON.stringify({...good,board:""}),JSON.stringify({...good,channel:16}),JSON.stringify({...good,raw:1024}),JSON.stringify({...good,max:0}),JSON.stringify({...good,value:0.1}),"x".repeat(MAX_LINE_LENGTH+1)])assert.throws(()=>parseLine(line));
console.log("PASS: protocolo Arduino JSON v1, normalización, rangos, formato y rechazo de tramas inválidas");
