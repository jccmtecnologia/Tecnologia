(function(root){"use strict";
/**
 * Puente entre los dos motores: une los pines de una placa (A1) con un circuito (E1). Es lo único que conoce a los dos.
 *
 *   const union = BoardLink.create({circuit, board});   // circuit: contrato E1, con componentes `pin` y metadata.pin = "D9", "A0"…
 *   const {result, volts, servos, diagnostics} = union.solve(pines);   // pines: A1Runtime…pinStates() o MicroPython…pinStates(), o null con la placa parada
 *   const ahora = union.advance(programa, {micros});                   // ejecuta el programa y calcula el circuito a la vez
 *
 * La fuente principal del circuito es la salida de la placa: 5 V, o 3,3 V si es su tensión de trabajo.
 * Los límites salen de `board.limits`; si no los tiene, son los de Arduino Uno.
 * - PWM: el circuito se calcula en cada tramo del ciclo (los pines con PWM empiezan a la vez) y las lecturas son la media.
 *   Un condensador, la inercia de un motor o el instante exacto de una lectura analógica no intervienen.
 * - Si hay un cortocircuito no hay lecturas, y las entradas quedan a 0 V.
 * - `servos`: {id: {angle, powered}}; `angle` es null si no le llega señal de un pin.
 */
const node=typeof module!=="undefined"&&module.exports;
const contract=node?require("../e1/circuito.js"):root.E1Circuit,solver=node?require("../e1/calculo.js"):root.E1Solver;
const VERSION="1.3.0";
/** Límites de la placa que no son de un pin (A): total por los pines del ATmega328P y corriente que admite el USB. */
const TOTAL_PINS=.2,USB=.5,SERVO_MIN=544,SERVO_MAX=2400,SERVO_VOLTS=[4,6.5];
/** Lo que un servo entiende como señal de un PWM: pulsos por segundo y duración (µs). */
const SERVO_HZ=[40,330],SERVO_PULSE=[400,2600];
/** Media ponderada de dos resultados con la misma forma. Lo que no es un número se toma del primero. */
function blend(list,weights){
 const a=list[0];
 if(typeof a==="number")return list.every(x=>typeof x==="number")?list.reduce((s,x,i)=>s+x*weights[i],0):null;
 if(a===null||typeof a!=="object"||Array.isArray(a))return list.some(x=>x===null)?null:a;
 if(list.some(x=>x===null))return null;
 return Object.fromEntries(Object.keys(a).map(k=>[k,blend(list.map(x=>x[k]),weights)]));
}
function create({circuit,board}){
 const limits=board.limits||null,rail=String(board.logicVoltage?board.logicVoltage.value:5).replace(".",",")+" V",most=limits?limits.pinsTotal:TOTAL_PINS,supplied=limits?limits.supply:USB;
 if(limits)circuit={...circuit,components:circuit.components.map(c=>c.type==="pin"?{...c,metadata:{...c.metadata,pullup:limits.pullup}}:c)};
 const own=circuit.components.filter(c=>c.type==="pin").map(c=>({c,name:c.metadata.pin,limits:(board.pins.find(p=>p.name===c.metadata.pin)||{}).current||{recommended:20,absoluteMaximum:40}}));
 const netOf=contract.buildNetlist(circuit).netOf||{},cache=new Map();
 const servos=circuit.components.filter(c=>c.type==="servo").map(c=>({c,driver:own.find(p=>netOf[p.c.terminals[0].id]===netOf[c.terminals[2].id])||null}));
 /** Resultado con un estado fijo de los pines. Se recuerda: un programa repite siempre los mismos pocos estados. */
 function fixed(states){
  const key=states.join();let r=cache.get(key);
  if(!r){
   const state=new Map(own.map((p,i)=>[p.c,states[i]]));
   r=solver.solve({...circuit,components:circuit.components.map(c=>state.has(c)?{...c,properties:{state:state.get(c)}}:c)});
   if(cache.size>500)cache.clear();cache.set(key,r);
  }
  return r;
 }
 function solve(pins){
  const now=own.map(p=>pins&&pins.find(x=>x.name===p.name)||{mode:"INPUT",level:0,duty:null,tone:null});
  const duty=now.map(p=>p.mode!=="OUTPUT"?null:p.tone!==null&&p.tone!==undefined?.5:p.duty);
  const cuts=[...new Set([0,...duty.filter(d=>d!==null&&d>0&&d<1),1])].sort((a,b)=>a-b),phases=[],weights=[];
  for(let k=1;k<cuts.length;k++){
   phases.push(fixed(now.map((p,i)=>p.mode==="INPUT_PULLUP"?"pullup":p.mode==="INPUT_PULLDOWN"?"pulldown":p.mode!=="OUTPUT"?"input":(duty[i]===null?p.level:cuts[k-1]<duty[i])?"high":"low")));weights.push(cuts[k]-cuts[k-1]);
  }
  const failed=phases.find(r=>!r.ok);
  if(failed)return{result:failed,volts:Object.fromEntries(own.map(p=>[p.name,0])),servos:Object.fromEntries(servos.map(s=>[s.c.id,{angle:null,powered:false}])),diagnostics:failed.diagnostics};
  const result=phases.length===1?phases[0]:{...phases[0],source:blend(phases.map(r=>r.source),weights),components:blend(phases.map(r=>r.components),weights)};
  if(phases.length>1)for(const c of circuit.components)if(phases[0].components[c.id])for(const k of ["region","conducting"])if(k in phases[0].components[c.id])result.components[c.id][k]=phases[0].components[c.id][k];

  // Avisos: los del circuito en cualquier tramo y los límites de la placa. Sin corriente por la fuente no es un error: depende del programa
  const diagnostics=[],seen=new Set(),add=d=>{const key=d.code+d.componentIds.join();if(!seen.has(key)){seen.add(key);diagnostics.push(d);}};
  const mA=x=>String(Number((x*1000).toPrecision(3))).replace(".",",")+" mA",warn=(code,message,ids)=>add({code,message,severity:"warning",componentIds:ids});
  const peak=id=>Math.max(...phases.map(r=>{const q=r.components[id].current;return q?Math.abs(q.value):0;}));
  for(const p of own){
   const i=peak(p.c.id)*1000,{recommended,absoluteMaximum}=p.limits;
   if(i>absoluteMaximum*(1+1e-6))warn("PIN_BURNT","Por "+p.c.reference+" pasan "+mA(i/1000)+" y su máximo es "+absoluteMaximum+" mA: se estropearía. Aumenta la resistencia o usa un transistor.",[p.c.id]);
   else if(i>recommended*(1+1e-6))warn("PIN_OVERCURRENT","Por "+p.c.reference+" pasan "+mA(i/1000)+", más de los "+recommended+" mA recomendados.",[p.c.id]);
  }
  // Un ATmega328P limita la suma de todas; con `limits`, lo que se entrega y lo que se recibe van por separado
  const sum=(r,f)=>own.reduce((s,p)=>{const q=r.components[p.c.id].current;return s+(q?f(q.value):0);},0),total=Math.max(...phases.map(r=>limits?Math.max(sum(r,v=>Math.max(0,v)),sum(r,v=>Math.max(0,-v))):sum(r,Math.abs)));
  if(own.length>1&&total>most*(1+1e-6))warn("BOARD_OVERCURRENT","Entre todos los pines pasan "+mA(total)+". La placa admite "+mA(most)+" en total.",own.map(p=>p.c.id));
  const supply=Math.max(...phases.map(r=>r.source.current.value));
  if(limits)for(const p of own){
   const seenVolts=phases.map(r=>r.components[p.c.id].voltage).filter(Boolean).map(v=>v.value),v=seenVolts.find(x=>x>limits.pinVoltage.max+1e-6||x<limits.pinVoltage.min-1e-6);
   if(v!==undefined)warn("PIN_OVERVOLTAGE","A "+p.c.reference.replace(/^pin /,"")+" le llegan "+String(Number(v.toPrecision(3))).replace(".",",")+" V, y los pines de esta placa admiten de 0 a "+rail+": se estropearía."+(v>0?" Baja la tensión con un divisor de resistencias.":" Revisa la polaridad."),[p.c.id]);
  }
  if(supply>supplied)warn("BOARD_SUPPLY",limits?"El circuito pide "+mA(supply)+" a los "+rail+" de la placa, y se recomienda no pasar de "+mA(supplied)+". Usa otra fuente para los motores y une los GND.":"El circuito pide "+mA(supply)+" a los 5 V de la placa, y por USB solo hay "+mA(USB)+". Usa otra fuente para los motores y une los GND.",[]);
  for(const c of circuit.components)if(c.type==="supply"&&c.metadata.rail==="usb"){const i=Math.max(...phases.map(r=>{const q=r.components[c.id].current;return q?Math.abs(q.value):0;}));if(i>USB)warn("BOARD_SUPPLY","El circuito pide "+mA(i)+" a VBUS, y por USB solo hay "+mA(USB)+". Usa otra fuente y une los GND.",[c.id]);}
  const turning={};
  for(const s of servos){
   const r=result.components[s.c.id],v=r.voltage?r.voltage.value:0,i=s.driver?own.indexOf(s.driver):-1,wave=i>=0&&now[i].freq>0&&now[i].duty>0?{hz:now[i].freq,us:now[i].duty/now[i].freq*1e6}:null,fits=wave&&wave.hz>=SERVO_HZ[0]&&wave.hz<=SERVO_HZ[1]&&wave.us>=SERVO_PULSE[0]&&wave.us<=SERVO_PULSE[1],pulse=wave?fits?wave.us:null:i>=0&&now[i].pulse!==undefined?now[i].pulse:null,powered=v>=SERVO_VOLTS[0]&&v<=SERVO_VOLTS[1];
   turning[s.c.id]={angle:pulse===null?null:Math.max(0,Math.min(180,(pulse-SERVO_MIN)*180/(SERVO_MAX-SERVO_MIN))),powered};
   if(wave&&!fits)warn("SERVO_SIGNAL",s.c.reference+(wave.hz<SERVO_HZ[0]||wave.hz>SERVO_HZ[1]?" necesita unos 50 pulsos por segundo y recibe "+wave.hz+": usa freq(50).":" necesita pulsos de 0,5 a 2,5 ms y los recibe de "+String(Number((wave.us/1000).toPrecision(3))).replace(".",",")+" ms: cambia duty_u16()."),[s.c.id]);
   if(pulse!==null&&!powered)warn("SERVO_POWER",s.c.reference+(v>SERVO_VOLTS[1]?" recibe demasiada tensión: lo normal es de 4,8 a 6 V.":" recibe la señal, pero no está bien alimentado: une su + a "+(limits?"VBUS, que da los 5 V del USB,":"5 V")+" y su − a GND."),[s.c.id]);
  }
  for(const r of phases)for(const d of r.diagnostics)if(d.code!=="OPEN_CIRCUIT"&&(r===phases[0]||d.severity==="warning"))add(d);
  return{result:{...result,status:"solved",diagnostics},volts:Object.fromEntries(own.map(p=>{const v=result.components[p.c.id].voltage;return[p.name,v?v.value:null];})),servos:turning,diagnostics};
 }
 /**
  * Avanza el programa con el circuito: en cada cambio de una salida vuelve a calcular las entradas. Termina siempre. Devuelve lo
  * mismo que `solve` y, además, `status` y `behind` (no ha llegado al tiempo pedido).
  */
 function advance(runtime,{micros,maxSteps=2e6}={}){
  let left=micros,steps=maxSteps,r;
  const join=()=>{const o=solve(runtime.pinStates());for(const name in o.volts)runtime.setInput(name,o.volts[name]);return o;};
  for(let k=0;;k++){
   join();const before=runtime.micros();
   r=runtime.advance({micros:left,maxSteps:steps,stopOnPinChange:true});left-=r.micros-before;steps-=r.steps;
   if(!r.pinChange||r.status==="error"||left<=0||steps<=0||k>=3000)break;
  }
  return{...join(),status:r.status,behind:r.status!=="error"&&left>0};
 }
 return{solve,advance,pins:own.map(p=>p.name)};
}
const api={VERSION,create};
if(node)module.exports=api;
root.BoardLink=api;
})(typeof globalThis!=="undefined"?globalThis:this);
