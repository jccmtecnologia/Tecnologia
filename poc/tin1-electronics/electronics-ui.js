(()=>{"use strict";const $=id=>document.getElementById(id),svg=$("lab"),ns="http://www.w3.org/2000/svg";let components=[],wires=[],next=1,selected=null,pending=null,mode="dc",frequency=50,sourceVoltage=6,lastResult=null,guidedSession=null,guidedBackup=null,arduino=null,orientation="auto",layoutCache={positions:{},orientation:"horizontal"};const model=ElectronicsModel,scope=ElectronicsOscilloscope,layoutEngine=ElectronicsLayout;
function el(tag,attrs={},text){const n=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));if(text!==undefined)n.textContent=text;return n}
function refreshLayout(){layoutCache=layoutEngine.layoutComponents(components,wires,orientation)}
function position(index){const c=components[index];return c?(layoutCache.positions[c.id]||{x:245,y:360}):{x:245,y:360}}
function componentAxis(c){return layoutCache.componentOrientations?.[c.id]||"horizontal"}
function terminals(c){const p=position(components.indexOf(c));return componentAxis(c)==="vertical"?[{x:p.x,y:p.y-7},{x:p.x,y:p.y+53}]:[{x:p.x-30,y:p.y+23},{x:p.x+30,y:p.y+23}]}
function draw(){refreshLayout();const wg=$("wires"),pg=$("parts"),tg=$("terminals");wg.replaceChildren();pg.replaceChildren();tg.replaceChildren();
wires.forEach(w=>{const a=terminalPoint(w.a),b=terminalPoint(w.b);if(!a||!b)return;const mid=layoutCache.orientation==="vertical"?(a.y+b.y)/2:(a.x+b.x)/2;const d=layoutCache.orientation==="vertical"?`M${a.x} ${a.y} V${mid} H${b.x} V${b.y}`:`M${a.x} ${a.y} H${mid} V${b.y} H${b.x}`;wg.append(el("path",{d,class:"wire "+w.color}))});
const fixed=[{id:"SRC:0",x:55,y:119},{id:"SRC:1",x:91,y:119}];fixed.forEach(t=>{const circle=el("circle",{cx:t.x,cy:t.y,r:9,class:"terminal"+(pending===t.id?" pending":""),tabindex:"0",role:"button","aria-label":t.id==="SRC:0"?"Fuente principal positivo":"Fuente principal negativo"});circle.addEventListener("click",e=>{e.stopPropagation();chooseTerminal(t.id)});tg.append(circle)});
components.forEach(c=>{const p=position(components.indexOf(c)),g=el("g",{class:"component"+(selected===c.id?" selected":""),tabindex:"0",role:"button","aria-label":c.label+" "+c.id}),axis=componentAxis(c),cx=p.x,cy=p.y+23,symbol=el("g",{transform:axis==="vertical"?`rotate(90 ${cx} ${cy})`:""});if(c.type==="resistor"){symbol.append(el("rect",{x:cx-31,y:cy-15,width:62,height:30,rx:7,fill:"#d6a64a",stroke:"#805d2b","stroke-width":3}));[ -17,-5,12,23].forEach((x,i)=>symbol.append(el("path",{d:`M${cx+x} ${cy-14}v28`,stroke:["#80502d","#b14d36","#80502d","#76502c"][i],"stroke-width":5})));}else if(c.type==="capacitor"){symbol.append(el("path",{d:`M${cx-8} ${cy-20}v40 M${cx+8} ${cy-20}v40`,stroke:"#3c6d9a","stroke-width":6}));}else if(c.type==="supply"){symbol.append(el("path",{d:`M${cx-10} ${cy-18}h20 M${cx-6} ${cy+4}h12`,stroke:"#d9a94c","stroke-width":5}));}else if(c.type==="led"){symbol.append(el("circle",{cx,cy,r:14,fill:"#b7e7ce",stroke:"#36875d","stroke-width":3}));}else if(c.type==="switch"){symbol.append(el("path",{d:`M${cx-25} ${cy}h20 M${cx-5} ${cy}l30 ${c.enabled?0:-17}`,stroke:"#30485d","stroke-width":5,fill:"none"}));}else{symbol.append(el("path",{d:`M${cx-25} ${cy}q8 -28 16 0t16 0t16 0`,stroke:"#b27c3f","stroke-width":5,fill:"none"}));}g.append(symbol);g.append(el("text",{x:p.x,y:p.y+75,"text-anchor":"middle",fill:"#273b4d","font-size":13,"font-weight":700},c.label+" "+c.id));g.addEventListener("click",()=>{selected=c.id;render();draw()});pg.append(g);
terminals(c).forEach((t,i)=>{const tid=c.terminals[i].id;const circle=el("circle",{cx:t.x,cy:t.y,r:9,class:"terminal"+(pending===tid?" pending":"") ,tabindex:"0",role:"button","aria-label":c.label+" terminal "+c.terminals[i].name});circle.addEventListener("click",e=>{e.stopPropagation();chooseTerminal(tid)});tg.append(circle)});});
const result=mode==="dc"?model.calculateCircuit(components,wires,sourceVoltage):model.calculateACCircuit(components,wires,sourceVoltage,frequency);lastResult=result;renderScope(result);renderSchematic();$("sourceDisplay").textContent=fmt(sourceVoltage,2)+" V";$("amps").textContent=result.valid?fmt(mode==="dc"?result.current:result.currentRms,3)+" A":"—";$("volts").textContent=result.valid?fmt(sourceVoltage,2)+" V RMS":"—";$("thirdLabel").textContent=mode==="dc"?"Potencia":"Factor de potencia";$("thirdValue").textContent=result.valid?(mode==="dc"?fmt(result.power,3)+" W":fmt(result.power.powerFactor,3)):"—";$("message").textContent=result.valid&&mode==="ac"?result.reason+" · Z="+fmt(result.impedance.magnitude,2)+" Ω · φ="+fmt(result.impedance.phaseDeg,1)+"° · P="+fmt(result.power.active,3)+" W · Q="+fmt(result.power.reactive,3)+" var":result.reason;render();}
function renderScope(result){const voltage=$("scopeVoltage"),current=$("scopeCurrent");if(!voltage||!current)return;if(!result.valid){voltage.setAttribute("d","M650 87H846");current.setAttribute("d","M650 87H846");voltage.setAttribute("opacity","0.25");current.setAttribute("opacity","0.25");return;}voltage.setAttribute("opacity","1");current.setAttribute("opacity","1");const duration=mode==="ac"?2/frequency:0.04;const v=scope.samples({amplitudeRms:mode==="ac"?sourceVoltage:sourceVoltage,frequency:mode==="ac"?frequency:1,timeSeconds:duration,count:96,dc:mode==="dc"});const i=scope.samples({amplitudeRms:mode==="ac"?result.currentRms:result.current,frequency:mode==="ac"?frequency:1,timeSeconds:duration,phaseRad:mode==="ac"?result.current.phaseDeg*Math.PI/180:0,count:96,dc:mode==="dc"});voltage.setAttribute("d",scope.path(v,{x:650,y:87,width:196,height:20}));current.setAttribute("d",scope.path(i,{x:650,y:87,width:196,height:20}));}
function schematicPoint(id){const [cid,index]=id.split(":");if(cid==="SRC")return Number(index)===0?{x:48,y:200}:{x:112,y:200};const c=components.find(x=>x.id===cid);if(!c)return null;const p=layoutCache.positions[cid];if(!p)return null;const x=220+(p.x-245)*.82,y=200+(p.y-360)*.9,side=Number(index)===0?-34:34;return componentAxis(c)==="vertical"?{x,y:y+side}:{x:x+side,y}}
function renderSchematic(){const wg=$("schematicWires"),pg=$("schematicParts");if(!wg||!pg)return;wg.replaceChildren();pg.replaceChildren();wires.forEach(w=>{const a=schematicPoint(w.a),b=schematicPoint(w.b);if(a&&b){const mid=layoutCache.orientation==="vertical"?(a.y+b.y)/2:(a.x+b.x)/2;const d=layoutCache.orientation==="vertical"?`M${a.x} ${a.y} V${mid} H${b.x} V${b.y}`:`M${a.x} ${a.y} H${mid} V${b.y} H${b.x}`;wg.append(el("path",{d,class:"sch-wire"}));}});const source=el("g");source.append(el("circle",{cx:48,cy:200,r:6,class:"sch-node"}),el("circle",{cx:112,cy:200,r:6,class:"sch-node"}),el("path",{d:"M48 200H65 M95 200H112 M65 188V212 M95 193V207",class:"sch-part"}),el("text",{x:80,y:168,"text-anchor":"middle",class:"sch-label"},"Fuente"));pg.append(source);components.forEach(c=>{const p=layoutCache.positions[c.id];if(!p)return;const x=220+(p.x-245)*.82,y=200+(p.y-360)*.9,axis=componentAxis(c),side0=axis==="vertical"?{x,y:y-34}:{x:x-34,y},side1=axis==="vertical"?{x,y:y+34}:{x:x+34,y},g=el("g"),symbol=el("g",{transform:axis==="vertical"?`rotate(90 ${x} ${y})`:""});g.append(el("circle",{cx:side0.x,cy:side0.y,r:5,class:"sch-node"}),el("circle",{cx:side1.x,cy:side1.y,r:5,class:"sch-node"}));if(c.type==="resistor")symbol.append(el("path",{d:`M${x-34} ${y}h9l6 -10 12 20 12 -20 12 20 6 -10h11`,class:"sch-part"}));else if(c.type==="capacitor")symbol.append(el("path",{d:`M${x-34} ${y}h24m0 -16v32m20 -32v32m0 -16h24`,class:"sch-part"}));else if(c.type==="inductor")symbol.append(el("path",{d:`M${x-34} ${y}h5q0 -18 12 -18t12 18t12 18t12 -18t12 18h5`,class:"sch-part"}));else if(c.type==="switch")symbol.append(el("path",{d:`M${x-34} ${y}h17m0 0l${c.enabled?34:27} ${c.enabled?0:-17}m0 ${c.enabled?0:-17}h17`,class:"sch-part"}));else if(c.type==="led")symbol.append(el("path",{d:`M${x-34} ${y}h14l20 -14v28l-20 -14m20 -14v28h20`,class:"sch-part"}));else symbol.append(el("path",{d:`M${x-34} ${y}h17m0 -10v20m17 -10h17`,class:"sch-part"}));g.append(symbol);g.append(el("text",{x,y:y+32,"text-anchor":"middle",class:"sch-label"},c.label+" "+c.id));pg.append(g);});}
function terminalPoint(id){const [cid,index]=id.split(":");if(cid==="SRC")return Number(index)===0?{x:55,y:119}:{x:91,y:119};const c=components.find(x=>x.id===cid);if(!c)return null;return terminals(c)[Number(index)]}
function fmt(n,d){return Number(n).toLocaleString("es-ES",{minimumFractionDigits:d,maximumFractionDigits:d})}
function chooseTerminal(id){if(!pending){pending=id;$("message").textContent="Terminal inicial seleccionado. Ahora elige el terminal de destino.";draw();return}if(pending===id){pending=null;draw();return}if(wires.some(w=>(w.a===pending&&w.b===id)||(w.a===id&&w.b===pending))){pending=null;$("message").textContent="Esos terminales ya están conectados.";draw();return}wires.push({a:pending,b:id,color:["red","black","blue","green"][wires.length%4]});pending=null;$("message").textContent="Conexión añadida. Elige otros dos terminales para continuar.";draw();}

function guidedButton(label,handler){const b=document.createElement("button");b.className="action";b.textContent=label;b.addEventListener("click",handler);return b}
function loadMontage(id){
 const preset=model.buildPreset(id);
 components=preset.components;wires=preset.wires;selected=null;pending=null;next=components.length+1;
 mode=preset.mode;frequency=preset.frequency;sourceVoltage=preset.sourceVoltage;
 $("modeDC").classList.toggle("primary",mode==="dc");$("modeAC").classList.toggle("primary",mode==="ac");
 $("modeDC").setAttribute("aria-pressed",String(mode==="dc"));$("modeAC").setAttribute("aria-pressed",String(mode==="ac"));
 $("frequency").disabled=mode!=="ac";$("frequency").value=frequency;$("sourceVoltage").value=sourceVoltage;
 draw();$("message").textContent="Montaje cargado: "+preset.subject+" · "+preset.label+". Puedes modificarlo libremente.";
}
function renderGuided(){
 const host=$("guidedPanel");if(!host||!window.GuidedExperiments)return;host.replaceChildren();
 if(!guidedSession){
  const montageHeading=document.createElement("div");montageHeading.className="guided-heading";montageHeading.textContent="MONTAJES PRECARGADOS · TIN1 / TIN2";host.append(montageHeading);
  const presetSelect=document.createElement("select");presetSelect.id="montageSelect";presetSelect.className="guided-select";
  const placeholder=document.createElement("option");placeholder.value="";placeholder.textContent="Selecciona asignatura y montaje…";presetSelect.append(placeholder);
  for(const subject of ["TIN1","TIN2"]){
   const group=document.createElement("optgroup");group.label=subject;
   model.listPresets().filter(p=>p.subject===subject).forEach(p=>{const option=document.createElement("option");option.value=p.id;option.textContent=p.lab+" · "+p.label;group.append(option)});
   presetSelect.append(group);
  }
  const load=guidedButton("Cargar montaje",()=>{if(presetSelect.value)loadMontage(presetSelect.value)});
  host.append(presetSelect,load);
  const montageHint=document.createElement("p");montageHint.className="guided-hint";montageHint.textContent="Los montajes se cargan en el banco editable. Puedes cambiar componentes, conexiones, tensión y frecuencia después de cargarlos.";host.append(montageHint);
 }
 const heading=document.createElement("div");heading.className="guided-heading";heading.textContent="PRÁCTICAS GUIADAS";host.append(heading);
 if(!guidedSession){
  const select=document.createElement("select");select.id="guidedSelect";select.className="guided-select";
  window.GuidedExperiments.list().forEach(e=>{const o=document.createElement("option");o.value=e.id;o.textContent=e.title+" · "+e.level;select.append(o)});
  const start=guidedButton("Iniciar práctica",()=>startGuided(select.value));host.append(select,start);
  const hint=document.createElement("p");hint.className="guided-hint";hint.textContent="El modo guiado carga un montaje de práctica y conserva temporalmente tu montaje libre para restaurarlo al salir.";host.append(hint);return;
 }
 const experiment=window.GuidedExperiments.get(guidedSession.experimentId);
 const title=document.createElement("strong");title.textContent=experiment.title;host.append(title);
 const progress=document.createElement("p");progress.className="guided-hint";progress.textContent="Paso "+Math.min(guidedSession.currentStep+1,experiment.steps.length)+" de "+experiment.steps.length;host.append(progress);
 if(guidedSession.status==="completed"){
  const done=document.createElement("p");done.className="guided-feedback";done.textContent="Práctica completada. Las reflexiones quedan registradas y requieren valoración docente.";host.append(done);
  host.append(guidedButton("Salir y recuperar mi montaje libre",exitGuided));return;
 }
 const step=experiment.steps[guidedSession.currentStep];
 const instruction=document.createElement("p");instruction.className="guided-instruction";instruction.textContent=step.instruction;host.append(instruction);
 let answer=null;
 if(step.kind==="prediction"){answer=document.createElement("input");answer.type="number";answer.step="any";answer.placeholder="Tu predicción ("+step.unit+")";answer.className="guided-input";host.append(answer)}
 else if(step.kind==="reflection"){answer=document.createElement("textarea");answer.rows=2;answer.placeholder="Escribe tu explicación…";answer.className="guided-input";host.append(answer)}
 else {const measure=document.createElement("p");measure.className="guided-hint";measure.textContent="Medida calculada actual: "+(lastResult&&lastResult.valid?(step.quantity==="currentRms"?fmt(lastResult.currentRms,4)+" A":fmt(lastResult.current,4)+" A"):"circuito no válido");host.append(measure)}
 const submit=guidedButton(step.kind==="measurement"?"Comprobar medida":"Enviar respuesta",()=>{
  try{
   const value=answer?answer.value:null;
   const result=window.GuidedExperiments.submit(guidedSession,value,lastResult);
   const feedback=document.createElement("p");feedback.className="guided-feedback";feedback.textContent=result.answer.feedback;
   const old=host.querySelector(".guided-feedback");if(old)old.remove();
   host.insertBefore(feedback,submit);
   submit.remove();
   const next=guidedButton(guidedSession.status==="completed"?"Finalizar práctica":"Continuar",()=>renderGuided());
   host.append(next);
   if(guidedSession.status==="completed")renderGuided();
  }catch(error){const msg=document.createElement("p");msg.className="guided-feedback";msg.textContent=error.message;host.append(msg)}
 });
 host.append(submit,guidedButton("Salir de la práctica",exitGuided));
}
function startGuided(id){
 const experiment=window.GuidedExperiments.get(id);
 guidedBackup={components:JSON.parse(JSON.stringify(components)),wires:JSON.parse(JSON.stringify(wires)),next,selected,mode,frequency,sourceVoltage};
 guidedSession=window.GuidedExperiments.createSession(id);
 components=experiment.circuit.components.map(c=>{const item=model.makeComponent(c.type,c.id);item.value=c.value;return item});
 wires=experiment.circuit.wires.map((w,i)=>({a:w[0],b:w[1],color:["red","black","blue","green"][i%4]}));
 next=Math.max(1,...components.map(c=>Number(c.id.replace(/^\\D+/,""))+1||1));selected=null;pending=null;
 mode=experiment.mode;frequency=experiment.circuit.frequency||50;sourceVoltage=experiment.circuit.sourceVoltageRms||experiment.circuit.sourceVoltage||6;
 $("modeDC").classList.toggle("primary",mode==="dc");$("modeAC").classList.toggle("primary",mode==="ac");
 $("modeDC").setAttribute("aria-pressed",String(mode==="dc"));$("modeAC").setAttribute("aria-pressed",String(mode==="ac"));
 $("frequency").disabled=mode!=="ac";$("frequency").value=frequency;$("sourceVoltage").value=sourceVoltage;
 draw();renderGuided();
}
function exitGuided(){
 if(guidedBackup){components=guidedBackup.components;wires=guidedBackup.wires;next=guidedBackup.next;selected=guidedBackup.selected;mode=guidedBackup.mode;frequency=guidedBackup.frequency;sourceVoltage=guidedBackup.sourceVoltage;}
 guidedBackup=null;guidedSession=null;pending=null;
 $("modeDC").classList.toggle("primary",mode==="dc");$("modeAC").classList.toggle("primary",mode==="ac");
 $("modeDC").setAttribute("aria-pressed",String(mode==="dc"));$("modeAC").setAttribute("aria-pressed",String(mode==="ac"));
 $("frequency").disabled=mode!=="ac";$("frequency").value=frequency;$("sourceVoltage").value=sourceVoltage;draw();renderGuided();
}

function render(){const p=$("properties"),list=$("partsList");p.replaceChildren();list.replaceChildren();if(selected){const c=components.find(x=>x.id===selected);if(c){const title=document.createElement("b");title.textContent=c.label+" · "+c.id;p.append(title);const row=document.createElement("div");row.className="property";const label=document.createElement("label");label.textContent="Valor";const out=document.createElement("output");out.textContent=c.value+" "+model.TYPES[c.type].unit;label.append(out);row.append(label);if(c.type!=="switch"){const input=document.createElement("input");input.type="range";input.min=c.type==="resistor"?10:1;input.max=c.type==="resistor"?1000: c.type==="supply"?12:1000;input.step=c.type==="resistor"?10:1;input.value=c.value;input.addEventListener("input",()=>{c.value=Number(input.value);out.textContent=c.value+" "+model.TYPES[c.type].unit;draw()});row.append(input)}else{const b=document.createElement("button");b.className="action";b.textContent=c.enabled?"Abrir":"Cerrar";b.addEventListener("click",()=>{c.enabled=!c.enabled;render();draw()});row.append(b)}p.append(row);const del=document.createElement("button");del.className="action";del.textContent="Eliminar componente";del.addEventListener("click",()=>{components=components.filter(x=>x.id!==c.id);wires=wires.filter(w=>!w.a.startsWith(c.id+":")&&!w.b.startsWith(c.id+":"));selected=null;draw()});p.append(del)}}else p.textContent="Selecciona un componente de la placa para editar sus propiedades.";
components.forEach(c=>{const item=document.createElement("div");item.className="part";const name=document.createElement("span");name.textContent=c.label+" "+c.id;const b=document.createElement("button");b.textContent="Ver";b.addEventListener("click",()=>{selected=c.id;render();draw()});item.append(name,b);list.append(item)});if(!components.length)list.textContent="Aún no has añadido componentes."}
$("layoutOrientation").addEventListener("change",()=>{orientation=$("layoutOrientation").value;draw()});$("modeDC").addEventListener("click",()=>{mode="dc";$("modeDC").classList.add("primary");$("modeAC").classList.remove("primary");$("modeDC").setAttribute("aria-pressed","true");$("modeAC").setAttribute("aria-pressed","false");$("frequency").disabled=true;draw()});$("modeAC").addEventListener("click",()=>{mode="ac";$("modeAC").classList.add("primary");$("modeDC").classList.remove("primary");$("modeAC").setAttribute("aria-pressed","true");$("modeDC").setAttribute("aria-pressed","false");$("frequency").disabled=false;draw()});$("frequency").addEventListener("change",()=>{frequency=Number($("frequency").value);draw()});$("sourceVoltage").addEventListener("change",()=>{sourceVoltage=Number($("sourceVoltage").value);draw()});
document.querySelectorAll("[data-add]").forEach(b=>b.addEventListener("click",()=>{const c=model.makeComponent(b.dataset.add,String(next++));components.push(c);selected=c.id;draw()}));
$("wireMode").addEventListener("click",()=>{$("message").textContent="Pulsa un terminal de componente y después el terminal con el que quieres conectarlo.";pending=null});
$("clearWires").addEventListener("click",()=>{wires=[];pending=null;draw()});$("reset").addEventListener("click",()=>{components=[];wires=[];selected=null;pending=null;next=1;draw()});
function setArduinoStatus(text){const node=$("arduinoStatus");if(node)node.textContent=text}
$("arduinoConnect").addEventListener("click",async()=>{
 if(!window.EducAppArduinoSerial){setArduinoStatus("Adaptador serie no disponible.");return}
 if(!arduino)arduino=new window.EducAppArduinoSerial.ArduinoSerial({
  onStatus:status=>{setArduinoStatus(status==="connected"?"Placa conectada · 115200 baudios":"Placa desconectada");$("arduinoConnect").disabled=status==="connected";$("arduinoDisconnect").disabled=status!=="connected"},
  onData:data=>{$("arduinoReading").textContent="A"+data.channel+" · "+data.raw+"/"+data.max+" · "+(data.value*100).toFixed(1)+" % · "+data.board},
  onError:error=>setArduinoStatus("Trama/serie: "+error.message)
 });
 try{setArduinoStatus("Solicitando permiso de puerto…");await arduino.connect()}catch(error){setArduinoStatus(error.message);$("arduinoConnect").disabled=false;$("arduinoDisconnect").disabled=true}
});
$("arduinoDisconnect").addEventListener("click",async()=>{if(arduino)await arduino.disconnect()});
draw();renderGuided();
})();

[executed on device: vmi3738578 (89dbc021-a73e-472c-bdaf-0b113b03a0bd)]