"use strict";
const assert=require("node:assert/strict");
const O=require("../oscilloscope.js");
const ac=O.samples({amplitudeRms:10,frequency:50,timeSeconds:1/50,count:5});
assert.equal(ac.length,5);
assert.ok(Math.abs(ac[1]-Math.SQRT2*10)<1e-10);
assert.ok(Math.abs(ac[3]+Math.SQRT2*10)<1e-10);
const dc=O.samples({amplitudeRms:3,frequency:50,timeSeconds:.04,dc:true,count:8});
assert.ok(dc.every(v=>v===3));
const shifted=O.samples({amplitudeRms:2,frequency:50,timeSeconds:.04,phaseRad:Math.PI/2,count:2});
assert.ok(Math.abs(shifted[0]-Math.SQRT2*2)<1e-10);
assert.match(O.path([0,1,0,-1,0]),/^M/);
assert.throws(()=>O.samples({amplitudeRms:-1,frequency:50,timeSeconds:.04}),RangeError);
assert.throws(()=>O.samples({amplitudeRms:1,frequency:0,timeSeconds:.04}),RangeError);
assert.deepEqual([.9,1,1.1,2,3,5.1,.0012,70].map(O.scale125),[1,1,2,2,5,10,.002,100]);
// Escala visible: amplitud y frecuencia cambian el dibujo o la escala, y las trazas no se tapan
for(let v=.1;v<=24;v+=.1)for(const z of [.5,7,100,1000,33333])for(const f of [1,50,400,99999]){
  const s=O.settings({voltagePeak:v,currentPeak:v/z,frequency:f}),dv=v/s.voltsPerDiv,di=v/z/s.ampsPerDiv,t=10*s.secondsPerDiv*f;
  assert.ok(dv>=1.43&&dv<=3.61&&di>=.55&&di<=1.41&&dv-di>.02,"divisiones "+dv+" "+di);
  assert.ok(t>=1.99&&t<=5.01,"periodos en pantalla "+t);
}
const a6=O.settings({voltagePeak:6,currentPeak:.06,frequency:50}),a24=O.settings({voltagePeak:24,currentPeak:.24,frequency:400});
assert.notDeepEqual(a6,a24,"6 V a 50 Hz y 24 V a 400 Hz no pueden verse igual");
console.log("PASS: muestras RMS/pico, fase, señal DC, trazado y validaciones del osciloscopio");
