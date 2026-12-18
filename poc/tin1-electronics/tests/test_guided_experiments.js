"use strict";
const assert=require("node:assert/strict");
const G=require("../guided-experiments.js");
const catalog=G.list();
assert.equal(catalog.length,2);
assert.ok(catalog.some(x=>x.mode==="dc"));
assert.ok(catalog.some(x=>x.mode==="ac"));
assert.throws(()=>G.get("missing"),RangeError);
let s=G.createSession("dc-ohm-01");
let r=G.submit(s,0.06);assert.equal(r.answer.passed,true);assert.equal(s.currentStep,1);
r=G.submit(s,null,{source:{current:{value:.06}}});assert.equal(r.answer.passed,true);assert.equal(s.status,"in_progress");
r=G.submit(s,"La intensidad se duplica.");assert.equal(s.status,"completed");
assert.throws(()=>G.submit(s,"otra"),/no está activa/);
s=G.createSession("ac-rlc-01");
r=G.submit(s,0.2);assert.equal(r.answer.passed,true);
r=G.submit(s,null,{source:{current:{value:.06}}});assert.equal(r.answer.passed,true);
r=G.submit(s,"En resonancia XL y XC se compensan.");assert.equal(s.status,"completed");
s=G.createSession("dc-ohm-01");assert.throws(()=>G.submit(s,"no-numérico"),TypeError);G.submit(s,0.06);assert.throws(()=>G.submit(s,null,{}),TypeError);
// Una predicción vacía no es un cero
for(const empty of ["","   ",null,undefined]){s=G.createSession("ac-rlc-01");assert.throws(()=>G.submit(s,empty),TypeError);assert.equal(s.currentStep,0);}
s=G.createSession("ac-rlc-01");assert.equal(G.submit(s,"0").answer.passed,true);
s=G.createSession("dc-ohm-01");assert.equal(G.submit(s,"0,06").answer.passed,true,"coma decimal");
// El final no oculta los fallos
G.submit(s,null,{source:{current:{value:5}}});G.submit(s,"Se duplica");
let z=G.summary(s);assert.equal(z.passed,1);assert.equal(z.total,2);assert.match(z.text,/1 de 2/);assert.match(z.text,/Se duplica/);assert.match(z.text,/revisar/);
console.log("PASS: catálogo DC/CA, sesiones, predicción, medidas, tolerancias, reflexión y estados");
