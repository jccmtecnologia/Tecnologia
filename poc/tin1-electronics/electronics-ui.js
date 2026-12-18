(()=>{"use strict";const $=id=>document.getElementById(id),svg=$("lab"),ns="http://www.w3.org/2000/svg";let components=[],wires=[],next=1,selected=null,pending=null,mode="dc",frequency=50,sourceVoltage=6,lastResult=null,guidedSession=null,guidedBackup=null,arduino=null,orientation="auto",bench=null;const model=ElectronicsModel,scope=ElectronicsOscilloscope,layoutEngine=ElectronicsLayout;
function el(tag,attrs={},text){const n=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));if(text!==undefined)n.textContent=text;return n}
const ref=model.reference;
function valueText(c){return c.type==="switch"?(c.enabled?"cerrado":"abierto"):Number(c.value).toLocaleString("es-ES")+" "+model.TYPES[c.type].unit}
/** Cantidad con prefijo: 0,05 A → 50 mA. */
function eng(value,unit){
 if(value===0)return"0 "+unit;
 const p=[[1,""],[1e-3,"m"],[1e-6,"µ"],[1e-9,"n"]].find(q=>Math.abs(value)>=q[0]*(1-1e-9))||[1e-9,"n"];
 return Number((value/p[0]).toPrecision(3)).toLocaleString("es-ES")+" "+p[1]+unit;
}
function benchSymbol(c,x,y){
 const g=[];
 if(c.type==="resistor"){g.push(el("rect",{x:x-23,y:y-13,width:46,height:26,rx:7,fill:"#d6a64a",stroke:"#805d2b","stroke-width":3}));[-13,-4,9,16].forEach((dx,i)=>g.push(el("path",{d:`M${x+dx} ${y-12}v24`,stroke:["#80502d","#b14d36","#80502d","#76502c"][i],"stroke-width":4})));}
 else if(c.type==="capacitor")g.push(el("path",{d:`M${x-30} ${y}h24 M${x+6} ${y}h24`,stroke:"#8996a0","stroke-width":4}),el("path",{d:`M${x-6} ${y-18}v36 M${x+6} ${y-18}v36`,stroke:"#3c6d9a","stroke-width":6}));
 else if(c.type==="supply")g.push(el("path",{d:`M${x-30} ${y}h24 M${x+6} ${y}h24`,stroke:"#8996a0","stroke-width":4}),el("path",{d:`M${x-6} ${y-18}v36 M${x+6} ${y-9}v18`,stroke:"#b5852a","stroke-width":6}));
 else if(c.type==="led")g.push(el("path",{d:`M${x-30} ${y}h60`,stroke:"#8996a0","stroke-width":4}),el("circle",{cx:x,cy:y,r:14,fill:"#b7e7ce",stroke:"#36875d","stroke-width":3}),el("path",{d:`M${x-6} ${y-7}v14l11 -7z M${x+6} ${y-7}v14`,fill:"#36875d",stroke:"#36875d","stroke-width":2}));
 else if(c.type==="switch")g.push(el("path",{d:`M${x-30} ${y}h12 M${x+18} ${y}h12 M${x-18} ${y}l${c.enabled?36:32} ${c.enabled?0:-17}`,stroke:"#30485d","stroke-width":5,fill:"none"}));
 else g.push(el("path",{d:`M${x-30} ${y}h6 a6 6 0 0 1 12 0 a6 6 0 0 1 12 0 a6 6 0 0 1 12 0 a6 6 0 0 1 12 0 h6`,stroke:"#b27c3f","stroke-width":5,fill:"none"}));
 return g;
}
function drawBoard(b){
 const g=$("board"),{x,y,width:w,height:h}=b,rail=(yy,color,sign)=>g.append(el("rect",{x:x+21,y:yy-16,width:w-42,height:32,fill:"url(#holes)"}),el("path",{d:`M${x+30} ${yy}h${w-60}`,stroke:color,"stroke-width":3,opacity:.45}),el("text",{x:x+8,y:yy+5,fill:color,"font-size":14},sign));
 g.replaceChildren(el("rect",{x,y,width:w,height:h,rx:18,fill:"url(#wood)",stroke:"#89969b","stroke-width":5}));
 rail(y+34,"#d75c52","+");rail(y+h-34,"#498ec1","−");
 g.append(el("rect",{x:x+21,y:y+62,width:w-42,height:h-124,fill:"url(#holes)"}));
}
/** Intro o Espacio equivalen a pulsar con el ratón. */
function activable(node,handler){node.addEventListener("click",handler);node.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();handler(e)}});return node}
function terminalNode(id,point,label){
 const circle=el("circle",{cx:point.x,cy:point.y,r:9,class:"terminal"+(pending===id?" pending":""),tabindex:"0",role:"button","aria-label":label,"data-terminal":id});
 return activable(circle,e=>{e.stopPropagation();chooseTerminal(id);document.querySelector(`[data-terminal="${CSS.escape(id)}"]`)?.focus({preventScroll:true})});
}
function draw(){
 bench=layoutEngine.layoutBench(components,wires,orientation);
 const wg=$("wires"),pg=$("parts"),tg=$("terminals");wg.replaceChildren();pg.replaceChildren();tg.replaceChildren();
 svg.setAttribute("viewBox",`0 0 ${bench.width} ${bench.height}`);drawBoard(bench.board);
 bench.routes.forEach(r=>{if(r)wg.append(el("path",{d:"M"+r.points.map(p=>p.x+" "+p.y).join("L"),class:"wire "+r.role}))});
 tg.append(terminalNode("SRC:0",bench.points["SRC:0"],"Fuente principal, positivo"),terminalNode("SRC:1",bench.points["SRC:1"],"Fuente principal, negativo"));
 components.forEach(c=>{
  const {x,y}=bench.centres[c.id],g=el("g",{class:"component"+(selected===c.id?" selected":""),tabindex:"0",role:"button","aria-label":c.label+" "+ref(c)+", "+valueText(c)});
  const symbol=el("g",bench.axis==="vertical"?{transform:`rotate(90 ${x} ${y})`}:{});symbol.append(...benchSymbol(c,x,y));g.append(symbol);
  const side=bench.axis==="vertical";
  g.append(el("text",{x:side?x+20:x,y:side?y+5:y+33,"text-anchor":side?"start":"middle",fill:"#273b4d","font-size":13,"font-weight":700},ref(c)+(side?"":" · "+valueText(c))));
  activable(g,()=>{selected=c.id;draw()});pg.append(g);
  c.terminals.forEach((t,i)=>tg.append(terminalNode(t.id,bench.points[c.id+":"+i],c.label+" "+ref(c)+", terminal "+t.name)));
 });
 const result=mode==="dc"?model.calculateCircuit(components,wires,sourceVoltage):model.calculateACCircuit(components,wires,sourceVoltage,frequency),ac=mode==="ac",volts=fmt(sourceVoltage,2)+" V"+(ac?" RMS":"");
 lastResult=result;renderScope(result);renderSchematic();
 $("sourceLabel").textContent=ac?"FUENTE · CA "+Number(frequency.toPrecision(4)).toLocaleString("es-ES")+" Hz":"FUENTE · CC";
 $("sourceDisplay").textContent=Number.isFinite(sourceVoltage)?volts:"—";
 $("meterDisplay").textContent=$("volts").textContent=result.valid?volts:"—";
 $("amps").textContent=result.valid?fmt(ac?result.currentRms:result.current,3)+" A"+(ac?" RMS":""):"—";
 $("thirdLabel").textContent=ac?"Factor de potencia":"Potencia";
 $("thirdValue").textContent=!result.valid?"—":ac?(result.power.powerFactor===null?"—":fmt(result.power.powerFactor,3)):fmt(result.power,3)+" W";
 const z=result.impedance;
 $("message").textContent=result.valid&&ac&&z.phaseDeg!==null?result.reason+" · Z="+fmt(z.magnitude,2)+" Ω · φ="+fmt(z.phaseDeg,1)+"° · P="+fmt(result.power.active,3)+" W · Q="+fmt(result.power.reactive,3)+" var":result.reason;
 renderPalette();render();
}
/** La paleta avisa de qué sabe calcular el banco con cada pieza. */
function renderPalette(){document.querySelectorAll("[data-modes]").forEach(n=>{const m=model.supportedModes(n.dataset.modes);n.textContent=m.length===2?"":m.length?"solo en corriente "+(m[0]==="dc"?"continua":"alterna"):"aún sin cálculo"})}
function renderScope(result){
 const voltage=$("scopeVoltage"),current=$("scopeCurrent"),ac=mode==="ac",x=498,y=76,width=220,div=11;
 if(!result.valid){for(const n of [voltage,current])n.setAttribute("d","");for(const id of ["scopeV","scopeI","scopeT"])$(id).textContent="";$("scopeInfo").textContent="Osciloscopio: sin señal.";return}
 const rms=ac?result.currentRms:result.current,peak=ac?Math.SQRT2:1,f=ac?frequency:50;
 const s=scope.settings({voltagePeak:sourceVoltage*peak,currentPeak:rms*peak,frequency:f}),time=10*s.secondsPerDiv;
 const trace=(amplitudeRms,perDiv,phaseRad)=>scope.path(scope.samples({amplitudeRms,frequency:f,timeSeconds:time,phaseRad,count:241,dc:!ac}),{x,y,width,scale:div/perDiv});
 voltage.setAttribute("d",trace(sourceVoltage,s.voltsPerDiv,0));
 current.setAttribute("d",trace(Math.abs(rms),s.ampsPerDiv,ac?result.current.phaseDeg*Math.PI/180:0));
 const v=eng(s.voltsPerDiv,"V")+"/div",i=eng(s.ampsPerDiv,"A")+"/div",t=eng(s.secondsPerDiv,"s")+"/div";
 $("scopeV").textContent="Tensión "+v;$("scopeI").textContent="Corriente "+i;$("scopeT").textContent=ac?"Tiempo "+t:"Señal continua";
 $("scopeInfo").textContent="Osciloscopio: tensión de la fuente, "+v+" (verde); corriente total, "+i+" (amarillo, a trazos)"+(ac?"; tiempo, "+t:"")+".";
}
function renderSchematic(){
 const wg=$("schematicWires"),pg=$("schematicParts"),s=layoutEngine.layoutSchematic(components,wires);wg.replaceChildren();pg.replaceChildren();
 $("schematic").setAttribute("viewBox",`0 0 ${Math.max(620,s.width)} ${s.height}`);
 s.lines.forEach(l=>wg.append(el("path",{d:"M"+l.points.map(p=>p.x+" "+p.y).join("L"),class:"sch-wire"})));
 s.dots.forEach(d=>wg.append(el("circle",{cx:d.x,cy:d.y,r:5,class:"sch-dot"})));
 s.opens.forEach(d=>wg.append(el("circle",{cx:d.x,cy:d.y,r:5,class:"sch-node"})));
 const {x:sx,y:sy}=s.source,source=el("g");
 if(mode==="ac")source.append(el("circle",{cx:sx,cy:sy,r:20,class:"sch-part"}),el("path",{d:`M${sx} ${sy-34}v14 M${sx} ${sy+20}v14 M${sx-11} ${sy}q5.5 -12 11 0t11 0`,class:"sch-part"}));
 else source.append(el("path",{d:`M${sx} ${sy-34}v28 M${sx-18} ${sy-6}h36 M${sx-9} ${sy+6}h18 M${sx} ${sy+6}v28`,class:"sch-part"}),el("text",{x:sx-22,y:sy-14,"text-anchor":"middle",class:"sch-label"},"+"));
 source.append(el("text",{x:sx-26,y:sy+5,"text-anchor":"end",class:"sch-value"},Number(sourceVoltage).toLocaleString("es-ES")+" V"));pg.append(source);
 components.forEach(c=>{
  const {x,y,axis,flip}=s.symbols[c.id],vertical=axis==="vertical",angle=(vertical?90:0)+(flip?180:0),g=el("g"),symbol=el("g",angle?{transform:`rotate(${angle} ${x} ${y})`}:{});
  const path=(d,extra={})=>symbol.append(el("path",{d,class:"sch-part",...extra}));
  if(c.type==="resistor")path(`M${x-34} ${y}h9l6 -10 12 20 12 -20 12 20 6 -10h11`);
  else if(c.type==="capacitor")path(`M${x-34} ${y}h28 M${x-6} ${y-16}v32 M${x+6} ${y-16}v32 M${x+6} ${y}h28`);
  else if(c.type==="inductor")path(`M${x-34} ${y}h6 a7 7 0 0 1 14 0 a7 7 0 0 1 14 0 a7 7 0 0 1 14 0 a7 7 0 0 1 14 0 h6`);
  else if(c.type==="switch")path(`M${x-34} ${y}h16 M${x+18} ${y}h16 M${x-18} ${y}l${c.enabled?36:32} ${c.enabled?0:-17}`);
  else if(c.type==="led")path(`M${x-34} ${y}h24v-12l20 12l-20 12v-12 M${x+10} ${y-12}v24 M${x+10} ${y}h24 M${x-2} ${y-15}l7 -9m-5 1l5 -1l0 5 M${x+8} ${y-15}l7 -9m-5 1l5 -1l0 5`);
  else path(`M${x-34} ${y}h28 M${x-6} ${y-16}v32 M${x+6} ${y-8}v16 M${x+6} ${y}h28`);
  g.append(symbol);
  const at=vertical?[{x:x+22,y:y-3},{x:x+22,y:y+14}]:[{x,y:y+34},{x,y:y+50}],anchor=vertical?"start":"middle";
  g.append(el("text",{...at[0],"text-anchor":anchor,class:"sch-label"},ref(c)),el("text",{...at[1],"text-anchor":anchor,class:"sch-value"},valueText(c)));pg.append(g);
 });
}
function fmt(n,d){return Number(n).toLocaleString("es-ES",{minimumFractionDigits:d,maximumFractionDigits:d})}
function chooseTerminal(id){if(!pending){pending=id;$("message").textContent="Terminal inicial seleccionado. Ahora elige el terminal de destino.";draw();return}if(pending===id){pending=null;draw();return}if(wires.some(w=>(w.a===pending&&w.b===id)||(w.a===id&&w.b===pending))){pending=null;$("message").textContent="Esos terminales ya están conectados.";draw();return}wires.push({a:pending,b:id});pending=null;draw();}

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
  const s=window.GuidedExperiments.summary(guidedSession),done=document.createElement("p"),answers=document.createElement("pre"),note=document.createElement("p");
  done.className="guided-feedback";done.textContent="Has terminado la práctica: "+s.passed+" de "+s.total+" comprobaciones correctas."+(s.passed<s.total?" Revisa las que faltan.":"");
  answers.className="guided-answers";answers.textContent=s.text;
  note.className="guided-hint";note.textContent="Tus respuestas no se guardan al salir. Cópialas si tienes que entregarlas.";
  host.append(done,answers,note,guidedButton("Copiar mis respuestas",async()=>{
   try{await navigator.clipboard.writeText(s.text);note.textContent="Respuestas copiadas."}
   catch(_){const r=document.createRange();r.selectNodeContents(answers);const sel=getSelection();sel.removeAllRanges();sel.addRange(r);note.textContent="Texto seleccionado: cópialo con el menú o con Ctrl+C."}
  }));
  host.append(guidedButton("Salir y recuperar mi montaje libre",exitGuided));return;
 }
 const step=experiment.steps[guidedSession.currentStep];
 const instruction=document.createElement("p");instruction.className="guided-instruction";instruction.textContent=step.instruction;host.append(instruction);
 let answer=null;
 if(step.kind==="prediction"){answer=document.createElement("input");answer.type="text";answer.inputMode="decimal";answer.setAttribute("aria-label","Tu predicción en "+step.unit);answer.placeholder="Tu predicción ("+step.unit+")";answer.className="guided-input";host.append(answer)}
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
  }catch(error){host.querySelector(".guided-feedback")?.remove();const msg=document.createElement("p");msg.className="guided-feedback";msg.textContent=error.message;host.insertBefore(msg,submit)}
 });
 host.append(submit,guidedButton("Salir de la práctica",exitGuided));
}
function startGuided(id){
 const experiment=window.GuidedExperiments.get(id);
 guidedBackup={components:JSON.parse(JSON.stringify(components)),wires:JSON.parse(JSON.stringify(wires)),next,selected,mode,frequency,sourceVoltage};
 guidedSession=window.GuidedExperiments.createSession(id);
 components=experiment.circuit.components.map(c=>{const item=model.makeComponent(c.type,c.id);item.value=c.value;return item});
 wires=experiment.circuit.wires.map(w=>({a:w[0],b:w[1]}));
 next=Math.max(1,...components.map(c=>Number(c.id.replace(/^\D+/,""))+1||1));selected=null;pending=null;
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

function render(){const p=$("properties"),list=$("partsList");p.replaceChildren();list.replaceChildren();if(selected){const c=components.find(x=>x.id===selected);if(c){const title=document.createElement("b");title.textContent=c.label+" · "+ref(c);p.append(title);const row=document.createElement("div");row.className="property";const label=document.createElement("label");label.textContent="Valor";const out=document.createElement("output");out.textContent=c.value+" "+model.TYPES[c.type].unit;label.append(out);row.append(label);if(c.type!=="switch"){const input=document.createElement("input");input.type="range";input.min=c.type==="resistor"?10:1;input.max=c.type==="resistor"?1000: c.type==="supply"?12:1000;input.step=c.type==="resistor"?10:1;input.value=c.value;input.addEventListener("input",()=>{c.value=Number(input.value);out.textContent=c.value+" "+model.TYPES[c.type].unit;draw()});row.append(input)}else{const b=document.createElement("button");b.className="action";b.textContent=c.enabled?"Abrir":"Cerrar";b.addEventListener("click",()=>{c.enabled=!c.enabled;render();draw()});row.append(b)}p.append(row);const del=document.createElement("button");del.className="action";del.textContent="Eliminar componente";del.addEventListener("click",()=>{components=components.filter(x=>x.id!==c.id);wires=wires.filter(w=>!w.a.startsWith(c.id+":")&&!w.b.startsWith(c.id+":"));selected=null;draw()});p.append(del)}}else p.textContent="Selecciona un componente de la placa para editar sus propiedades.";
components.forEach(c=>{const item=document.createElement("div");item.className="part";const name=document.createElement("span");name.textContent=c.label+" "+ref(c);const b=document.createElement("button");b.textContent="Ver";b.addEventListener("click",()=>{selected=c.id;render();draw()});item.append(name,b);list.append(item)});if(!components.length)list.textContent="Aún no has añadido componentes."}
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
