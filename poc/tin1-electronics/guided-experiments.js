(function(root){"use strict";
const experiments=[
 {id:"dc-ohm-01",title:"Ley de Ohm: resistencia en corriente continua",mode:"dc",level:"Inicial",objective:"Comprobar la relación entre tensión, resistencia e intensidad.",circuit:{components:[{id:"R1",type:"resistor",value:100}],wires:[["SRC:0","R1:0"],["R1:1","SRC:1"]],sourceVoltage:6},steps:[{id:"predict-current",instruction:"Antes de medir, predice la intensidad para 6 V y 100 Ω.",kind:"prediction",quantity:"source.current.value",expected:0.06,unit:"A",tolerance:0.002},{id:"measure-current",instruction:"Monta el circuito y consulta la intensidad calculada.",kind:"measurement",quantity:"source.current.value",expected:0.06,unit:"A",tolerance:0.000001},{id:"interpret",instruction:"Explica qué ocurre con la intensidad si duplicas la tensión y mantienes la resistencia.",kind:"reflection"}]},
 {id:"ac-rlc-01",title:"Circuito RLC serie en resonancia",mode:"ac",level:"Intermedio",objective:"Identificar la resonancia y el comportamiento resistivo de un RLC serie ideal.",circuit:{components:[{id:"R1",type:"resistor",value:100},{id:"L1",type:"inductor",value:100},{id:"C1",type:"capacitor",value:100}],wires:[["SRC:0","R1:0"],["R1:1","L1:0"],["L1:1","C1:0"],["C1:1","SRC:1"]],frequency:50.32921210448704,sourceVoltageRms:6},steps:[{id:"predict-phase",instruction:"Predice el desfase de la impedancia en resonancia.",kind:"prediction",quantity:"source.impedance.phaseDeg",expected:0,unit:"°",tolerance:0.5},{id:"measure-current",instruction:"Selecciona CA y mide la corriente RMS del circuito.",kind:"measurement",quantity:"source.current.value",expected:0.06,unit:"A",tolerance:0.00001},{id:"interpret",instruction:"Explica por qué la impedancia queda aproximadamente resistiva en resonancia.",kind:"reflection"}]}
];
function list(){return experiments.map(e=>({id:e.id,title:e.title,mode:e.mode,level:e.level,objective:e.objective,stepCount:e.steps.length}));}
function get(id){const e=experiments.find(x=>x.id===id);if(!e)throw new RangeError("Ensayo guiado desconocido: "+id);return JSON.parse(JSON.stringify(e));}
function createSession(id){get(id);return{experimentId:id,currentStep:0,answers:{},status:"in_progress"};}
/** Número escrito por el alumnado: admite coma decimal y rechaza la respuesta vacía. */
function parseNumber(value){
 if(typeof value==="number")return value;
 const text=String(value??"").trim().replace(",",".");
 return text===""?NaN:Number(text);
}
/** Recuento de lo comprobado automáticamente y copia en texto de las respuestas. */
function summary(session){
 const e=get(session.experimentId),checked=e.steps.filter(s=>s.kind!=="reflection"&&session.answers[s.id]);
 const passed=checked.filter(s=>session.answers[s.id].passed).length;
 const show=v=>typeof v==="number"?String(Number(v.toPrecision(6))).replace(".",","):v;
 const lines=e.steps.filter(s=>session.answers[s.id]).map(s=>{
  const a=session.answers[s.id];
  return s.instruction+"\n→ "+show(a.value)+(s.unit?" "+s.unit:"")+(s.kind==="reflection"?"":a.passed?" (correcto)":" (revisar; valor esperado: "+show(s.expected)+" "+s.unit+")");
 });
 return{passed,total:checked.length,text:[e.title,"Comprobaciones correctas: "+passed+" de "+checked.length,...lines].join("\n\n")};
}
function submit(session,value,result){
 if(!session||session.status!=="in_progress")throw new Error("La sesión no está activa.");
 const e=get(session.experimentId),step=e.steps[session.currentStep];if(!step)throw new Error("No quedan pasos pendientes.");
 if(step.kind==="reflection"){
  if(typeof value!=="string"||!value.trim())throw new TypeError("Escribe una reflexión antes de continuar.");
  session.answers[step.id]={value:value.trim(),passed:true,feedback:"Reflexión anotada. No se corrige automáticamente ni se guarda al salir."};
 }else{
  const actual=step.kind==="prediction"?parseNumber(value):step.quantity.split(".").reduce((o,k)=>o==null?undefined:o[k],result);
  if(!Number.isFinite(actual))throw new TypeError(step.kind==="prediction"?"Escribe un número como predicción antes de continuar.":"El resultado del circuito no contiene una medida válida.");
  const error=Math.abs(actual-step.expected),passed=error<=step.tolerance;
  session.answers[step.id]={value:actual,passed,feedback:passed?"Correcto: el valor está dentro de la tolerancia.":`Revisa el cálculo. Valor esperado aproximado: ${step.expected} ${step.unit}.`,error};
 }
 session.currentStep+=1;if(session.currentStep>=e.steps.length)session.status="completed";
 return{session,step,answer:session.answers[step.id]};
}
const api={list,get,createSession,submit,summary};if(typeof module!=="undefined"&&module.exports)module.exports=api;root.GuidedExperiments=api;
})(typeof globalThis!=="undefined"?globalThis:this);
