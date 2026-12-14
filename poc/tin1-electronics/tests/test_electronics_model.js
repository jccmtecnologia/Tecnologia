"use strict";const assert=require("node:assert/strict");const M=require("../electronics-model.js");
const r=M.makeComponent("resistor","R1");assert.equal(r.value,100);assert.equal(r.terminals.length,2);
let x=M.calculateSeries([r],6);assert.equal(x.valid,true);assert.equal(x.current,0.06);assert.equal(x.power,0.36);
const r2=M.makeComponent("resistor","R2");r2.value=200;x=M.calculateSeries([r,r2],6);assert.equal(x.current,0.02);assert.equal(x.resistance,300);
const sw=M.makeComponent("switch","S1");sw.enabled=false;x=M.calculateSeries([r,sw],6);assert.equal(x.current,0);
const cap=M.makeComponent("capacitor","C1");x=M.calculateSeries([r,cap],6);assert.equal(x.valid,false);assert.match(x.reason,/dinámico/);
assert.throws(()=>M.makeComponent("unknown","X"),RangeError);console.log("PASS: modelo de componentes y serie resistiva");