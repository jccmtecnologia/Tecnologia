(()=>{"use strict";
/**
 * Panel de la placa virtual: editor, placa, entradas, monitor serie y variables. Interpreta y ejecuta con el motor A1; aquí no
 * se calcula nada. En cada fotograma se pide al motor que avance un poco, así que un programa sin fin no bloquea la página.
 */
const $=id=>document.getElementById(id),NS="http://www.w3.org/2000/svg",{A1Program,A1Runtime,A1Boards,ArduinoPrograms,ElectronicsBench:bench}=window;
const board=A1Boards.listBoardProfiles()[0],editor=$("vCode"),ROW=20,MAX_TEXT=20000;
let program=null,runtime=null,running=false,last=null,frame=0,timer=0,current=null,kept=null,changed=true,monitor="",decoder=null,drawn=0;
const inputs=new Map(); // tensión elegida para cada pin de entrada; null, al aire
const num=(v,d=2)=>Number(v.toFixed(d)).toLocaleString("es-ES",{maximumFractionDigits:d});
const make=(tag,className,text)=>{const n=document.createElement(tag);if(className)n.className=className;if(text!==undefined)n.textContent=text;return n;};
const svg=(tag,at,text)=>{const n=document.createElementNS(NS,tag);for(const k in at)n.setAttribute(k,at[k]);if(text!==undefined)n.textContent=text;return n;};
const say=t=>{$("vStatus").textContent=t;$("bStatus").textContent=t;};

// ---------- Editor ----------
function gutter(){
 const n=editor.value.split("\n").length,g=$("vLines");
 if(g.childElementCount!==n)g.replaceChildren(...Array.from({length:n},(_,i)=>make("span","",String(i+1))));
 scroll();
}
function scroll(){$("vLines").style.transform=$("vMarks").style.transform="translateY("+-editor.scrollTop+"px)";}
function marks(diagnostics){
 const list=diagnostics.map(d=>[d.line,d.severity]);if(runtime&&!changed&&runtime.line)list.push([runtime.line,"current"]);
 const en=k=>list.filter(x=>x[1]===k).map(x=>x[0]);editor.dispatchEvent(new CustomEvent("editor:lineas",{detail:{mal:en("error"),avi:en("warning"),aho:en("current")}})); // las mismas, en el cuadro de CodeMirror
 $("vMarks").replaceChildren(...list.map(([line,kind])=>{const m=make("i",kind);m.style.top=(line-1)*ROW+"px";return m;}));
}
function reveal(line){
 const top=(line-1)*ROW,h=editor.clientHeight;if(top<editor.scrollTop||top>editor.scrollTop+h-2*ROW)editor.scrollTop=Math.max(0,top-h/2);scroll();
}
function goTo(d){
 const rows=editor.value.split("\n"),at=rows.slice(0,d.line-1).reduce((n,r)=>n+r.length+1,0)+Math.max(0,(d.column||1)-1);
 editor.focus();editor.setSelectionRange(at,at);reveal(d.line);
}
function showDiagnostics(list){
 const box=$("vProblems");
 box.replaceChildren(...list.map(d=>{const b=make("button","problem "+d.severity);b.type="button";b.append(make("b","",(d.severity==="error"?"Error":"Aviso")+" · línea "+d.line),make("span","",d.message));b.addEventListener("click",()=>goTo(d));return b;}));
 marks(list);
}
let found=[];
function check(){
 clearTimeout(timer);timer=0;
 const r=A1Program.check(editor.value);program=r.program;found=r.diagnostics;showDiagnostics(found);
 const errors=found.filter(d=>d.severity==="error").length;
 for(const id of ["vRun","vStep","bRun"])$(id).disabled=!r.ok;
 if(!r.ok)say(errors===1?"Hay un error en el programa. Corrígelo para poder iniciarlo.":"Hay "+errors+" errores en el programa. Corrígelos para poder iniciarlo.");
 else say("Programa correcto. Pulsa Iniciar.");
 if(r.ok)preview();else{runtime=null;draw();}
 return r.ok;
}
function edited(){
 gutter();pause();changed=true;$("vBack").hidden=true;kept=null;current=null;link();marks([]);
 clearTimeout(timer);timer=setTimeout(check,350);say("Comprobando el programa…");
}
/** Ejecuta unos instantes una copia para saber qué pines usa el programa antes de iniciarlo. */
function preview(){
 const trial=A1Runtime.create({program,board});feed(trial);
 for(let i=0;i<4;i++){trial.advance({micros:15000,maxSteps:20000});feed(trial);}
 runtime=A1Runtime.create({program,board});runtime.hintPins=trial.snapshot().pins.filter(p=>p.used);changed=false;draw();
}
/**
 * Pone la tensión de cada entrada. Si el pin está en el banco, la da el circuito; si no, los mandos del panel: un pin de entrada
 * nuevo empieza a 0 V, y uno analógico, a media escala.
 */
function feed(r){
 const wired=bench.pins(),states=r.pinStates();
 for(const p of states){
  if(wired.includes(p.name))continue;
  if(p.mode==="INPUT"&&p.used&&!inputs.has(p.name))inputs.set(p.name,p.analog?2.5:0);
  r.setInput(p.name,inputs.has(p.name)?inputs.get(p.name):null);
 }
 if(wired.length)join(r,states);
}
function join(r,states=r.pinStates()){const {volts}=bench.solve(states);for(const name in volts)r.setInput(name,volts[name]);}
/** Avanza el programa; con pines en el banco, a la vez que su circuito. */
function advance(micros){feed(runtime);return bench.pins().length?bench.advance(runtime,{micros,maxSteps:1.2e6}):runtime.advance({micros,maxSteps:1.2e6});}

// ---------- Ejecución ----------
function start(){
 if(timer&&!check())return;if(!program)return;
 if(changed||!runtime||runtime.status==="error")restart();
 running=true;last=null;buttons();say(current&&bench.empty()&&bench.has(current.id)?"En marcha, solo la placa. «Montar su circuito» la une a sus componentes.":"En marcha.");frame=requestAnimationFrame(tick);
}
function pause(text){if(running&&text)say(text);running=false;cancelAnimationFrame(frame);buttons();}
function restart(){
 if(!program)return;
 const pins=runtime&&runtime.hintPins;runtime=A1Runtime.create({program,board});runtime.hintPins=pins;feed(runtime);changed=false;monitor="";decoder=new TextDecoder();showDiagnostics(found);
}
function tick(now){
 if(!running)return;
 const speed=Number($("vSpeed").value),micros=last===null?0:Math.max(0,Math.min(100,now-last))*1000*speed;last=now; // el primer fotograma solo pone el reloj en hora
 const r=advance(micros);receive();
 if(r.status==="error"){failed();return;}
 $("vSlow").hidden=!r.behind;
 if(now-drawn>40){drawn=now;draw();}
 frame=requestAnimationFrame(tick);
}
function failed(){const f=runtime.fault;pause();draw();reveal(f.line);say("El programa se ha parado en la línea "+f.line+": "+f.message);}
function step(){
 if(timer&&!check())return;if(!program)return;
 if(changed||!runtime||runtime.status==="error")restart();
 pause();feed(runtime);const r=runtime.step();receive();feed(runtime);
 if(r.status==="error"){failed();return;}
 draw();reveal(r.line);say("Parado antes de la línea "+r.line+".");
}
function buttons(){
 $("vRun").textContent=running?"Pausar":runtime&&runtime.status==="running"&&!changed?"Seguir":"Iniciar";$("vRun").setAttribute("aria-pressed",String(running));
 $("bRun").textContent=$("vRun").textContent;$("bRun").setAttribute("aria-pressed",String(running));$("bReset").disabled=!runtime;
}

// ---------- Monitor serie ----------
function receive(){
 const t=runtime.takeOutput();if(!t)return;
 monitor+=(decoder||(decoder=new TextDecoder())).decode(Uint8Array.from(t,c=>c.charCodeAt(0)),{stream:true}).replace(/\r/g,"").replace(/[\0-\x08\x0b-\x1f\x7f]/g,"·");
 if(monitor.length>MAX_TEXT)monitor=monitor.slice(-MAX_TEXT);
}
function showMonitor(){
 const box=$("vSerial");if(box.textContent===monitor)return;
 const end=box.scrollHeight-box.scrollTop-box.clientHeight<30;box.textContent=monitor;if(end)box.scrollTop=box.scrollHeight;
}
$("vSendForm").addEventListener("submit",e=>{
 e.preventDefault();const box=$("vSend");
 if(!runtime||runtime.status!=="running"||changed){say("Inicia el programa antes de enviarle texto.");return;}
 if(!runtime.send(box.value+($("vEnding").value==="line"?"\n":""))){say("El programa no ha abierto el puerto serie: falta Serial.begin(9600); en setup().");return;}
 box.value="";
});
$("vClear").addEventListener("click",()=>{monitor="";showMonitor();});

// ---------- Placa, entradas y variables ----------
const pinNodes=new Map();
(function drawBoard(){
 const g=$("vBoard");
 g.append(svg("rect",{x:6,y:6,width:668,height:208,rx:14,class:"v-pcb"}),svg("rect",{x:6,y:70,width:54,height:52,rx:4,class:"v-metal"}),svg("rect",{x:250,y:118,width:190,height:34,rx:4,class:"v-chip"}),svg("text",{x:345,y:140,class:"v-chiptext","text-anchor":"middle"},"ATmega328P"),svg("text",{x:120,y:132,class:"v-name"},"UNO"),svg("text",{x:120,y:150,class:"v-small"},"placa virtual"));
 const place=(p,x,y,up)=>{
  const box=svg("rect",{x:x-12,y:y-12,width:24,height:24,rx:4,class:"v-pin"}),fill=svg("rect",{x:x-9,y:y-9,width:18,height:18,rx:3,class:"v-fill"}),tip=svg("title",{});
  const n=svg("g",{"data-pin":p.name});n.append(box,fill,svg("text",{x,y:up?y+29:y-18,class:"v-label","text-anchor":"middle"},(p.capabilities.includes("pwm-output")?"~":"")+p.name.replace(/^D/,"")),tip);g.append(n);pinNodes.set(p.name,{n,fill,tip});
 };
 board.pins.filter(p=>p.number<=13).forEach(p=>place(p,650-p.number*42,28,true));board.pins.filter(p=>p.number>13).forEach(p=>place(p,440+(p.number-14)*42,192,false));
 g.append(svg("circle",{id:"vLed",cx:104,cy:86,r:8,class:"v-led"}),svg("text",{x:118,y:91,class:"v-small"},"L"),svg("circle",{id:"vTx",cx:150,cy:86,r:5,class:"v-tx"}),svg("text",{x:160,y:91,class:"v-small"},"TX"));
})();
const pinText=p=>{
 if(p.mode==="OUTPUT")return p.pulse!==null?"salida, servo a "+num((p.pulse-544)*180/1856,0)+"°":p.tone!==null?"salida, tono de "+p.tone+" Hz":p.duty!==null?"salida, PWM al "+num(p.duty*100,0)+" %":"salida, "+(p.level?"HIGH, 5 V":"LOW, 0 V");
 return(p.mode==="INPUT_PULLUP"?"entrada con INPUT_PULLUP":p.analog?"entrada analógica":"entrada")+", "+(p.volts===null?"al aire":num(p.volts)+" V");
};
function shownPins(s){const by=new Map((runtime.hintPins||[]).map(p=>[p.name,p]));for(const p of s.pins)if(p.used)by.set(p.name,p);return s.pins.filter(p=>by.has(p.name)).map(p=>by.get(p.name));}
let layoutKey="";
function drawInputs(pins){
 const wired=bench.pins(),list=pins.filter(p=>p.mode!=="OUTPUT"),key=list.map(p=>p.name+p.mode+p.analog+wired.includes(p.name)).join();
 const value=p=>inputs.has(p.name)?inputs.get(p.name):null;
 if(key!==layoutKey){ // solo se rehace si cambian los pines: un deslizador en uso no se suelta
  layoutKey=key;
  $("vInputs").replaceChildren(...list.map(p=>{
   const row=make("div","v-input");row.dataset.input=p.name;
   if(wired.includes(p.name)){row.append(make("span","","Entrada "+p.name+", del circuito"),make("output"));return row;}
   if(p.analog){
    const l=make("label","","Tensión en "+p.name),r=make("input"),o=make("output");r.type="range";r.min=0;r.max=5;r.step=.01;r.value=value(p)??2.5;r.id="vIn"+p.name;l.htmlFor=r.id;o.htmlFor=r.id;
    r.addEventListener("input",()=>{inputs.set(p.name,Number(r.value));refresh();});row.append(l,r,o);
   }else if(p.mode==="INPUT_PULLUP"){
    const b=make("button","btn action","");b.type="button";b.addEventListener("click",()=>{if(value(p)===0)inputs.set(p.name,null);else inputs.set(p.name,0);refresh();});row.append(make("span","","Pulsador en "+p.name+", a GND"),b);
   }else{
    const l=make("label","","Entrada "+p.name),s=make("select","guided-select");s.id="vIn"+p.name;l.htmlFor=s.id;for(const [v,t] of [["0","0 V · LOW"],["5","5 V · HIGH"],["","Al aire"]]){const o=make("option","",t);o.value=v;s.append(o);}
    s.addEventListener("change",()=>{inputs.set(p.name,s.value===""?null:Number(s.value));refresh();});row.append(l,s);
   }
   return row;
  }));
  if(!list.length)$("vInputs").append(make("p","guided-hint","Este programa no lee ningún pin."));
 }
 for(const p of list){
  const row=$("vInputs").querySelector("[data-input="+p.name+"]"),v=value(p);if(!row)continue;
  if(wired.includes(p.name)){const now=runtime.pinStates().find(x=>x.name===p.name).volts;row.querySelector("output").textContent=now===null?"al aire":num(now)+" V"+(p.analog?" · analogRead: "+Math.max(0,Math.min(1023,Math.floor(now*1024/5+1e-9))):now>=3?" · HIGH":now<=1.5?" · LOW":"");continue;}
  const b=row.querySelector("button"),o=row.querySelector("output"),s=row.querySelector("select");
  if(b){b.textContent=v===0?"Pulsado: soltar":"Suelto: pulsar";b.setAttribute("aria-pressed",String(v===0));}
  if(o)o.textContent=num(v??2.5)+" V · analogRead: "+Math.min(1023,Math.floor((v??2.5)*1024/5+1e-9));
  if(s)s.value=v===null?"":String(v);
 }
}
function refresh(){if(runtime){feed(runtime);if(!running)draw();}}
const showValue=(t,v)=>t==="bool"?(v?"true":"false"):t==="char"?v+(v>31&&v<127?" '"+String.fromCharCode(v)+"'":""):t==="float"?num(v,4):typeof v==="string"?"\""+new TextDecoder().decode(Uint8Array.from(v,c=>c.charCodeAt(0)))+"\"":String(v);
function drawVariables(s){
 const rows=[...s.globals.map(v=>["",v]),...s.locals.map(v=>[s.function+"()",v])];
 $("vVars").replaceChildren(...rows.map(([where,v])=>{const tr=make("tr"),t=v.type.array||v.type;tr.append(make("td","",v.name+(where?" · "+where:"")),make("td","",A1Program.typeName(v.type)),make("td","",Array.isArray(v.value)?v.value.slice(0,12).map(x=>showValue(t,x)).join(", ")+(v.value.length>12?"…":""):showValue(t,v.value)));return tr;}));
 $("vVarsEmpty").hidden=rows.length>0;$("vVarsEmpty").textContent=runtime.status==="ready"?"Aparecen al iniciar el programa.":"Ahora mismo no hay ninguna variable en uso.";
}
let shown="";
function draw(){
 buttons();$("vReset").disabled=!runtime;
 if(!runtime){bench.show(null,false);for(const {n,fill,tip} of pinNodes.values()){n.setAttribute("class","");fill.setAttribute("opacity",0);tip.textContent="";}$("vLed").setAttribute("opacity",.15);$("vTime").textContent="—";$("vPins").replaceChildren();$("vInputs").replaceChildren();layoutKey="";marks(found);return;}
 const s=runtime.snapshot(),used=shownPins(s);
 for(const p of s.pins){
  const {n,fill,tip}=pinNodes.get(p.name),out=p.mode==="OUTPUT",on=out?(p.duty??p.level):(p.volts||0)/5;
  n.setAttribute("class",p.used?(out?"out":"in"):"");fill.setAttribute("opacity",p.used?(.12+.88*on).toFixed(2):0);tip.textContent=p.name+(p.used?": "+pinText(p):"");
 }
 const led=s.pins[13],light=led.mode==="OUTPUT"?(led.duty??led.level):0;$("vLed").setAttribute("opacity",light?.3+.7*light:.15);$("vLed").dataset.on=light?"true":"false";
 $("vTx").setAttribute("opacity",s.sending?1:.2);
 $("vTime").textContent=num(s.micros/1e6,s.micros<1e7?3:1)+" s"+(s.reading?" · esperando datos del puerto serie":s.waiting?" · en un delay":"");
 const wired=bench.pins(),pinsHtml=used.map(p=>p.name+" · "+pinText(p)+(wired.length&&!wired.includes(p.name)?" · no está en el banco":""));
 if(shown!==pinsHtml.join()){shown=pinsHtml.join();$("vPins").replaceChildren(...used.map((p,i)=>{const li=make("li","",pinsHtml[i]);li.dataset.state=p.name;return li;}));}
 drawInputs(used);drawVariables(s);showMonitor();bench.show(s.pins,running);
 const all=[...found,...s.diagnostics];if($("vProblems").childElementCount!==all.length)showDiagnostics(all);else marks(all);
}

// ---------- Programas, archivos y enlaces ----------
const picker=$("vProgram");
for(const p of ArduinoPrograms.list()){const o=make("option","",p.label);o.value=p.id;picker.append(o);}
/** Montar el circuito del programa o, si ya está en el banco, ir a verlo. */
function mountButton(){const b=$("vMount"),there=Boolean(current)&&bench.loaded()===current.id;b.hidden=!(current&&bench.has(current.id));b.textContent=there?"Ver su circuito":"Montar su circuito";b.classList.toggle("primary",!there);const e=$("emptyProgram");e.hidden=b.hidden;e.textContent=current?"Arduino: "+current.label:"";}
function link(){$("vLink").disabled=!current;$("vHint").textContent=current?current.hint:"";picker.value=current?current.id:"";mountButton();$("bProgram").textContent=current?"«"+current.label+"»":"tu programa";}
function open(text,from,keep=true){
 pause();const mine=!current&&editor.value.trim()&&keep?editor.value:null;
 editor.value=text;editor.scrollTop=0;current=from;inputs.clear();monitor="";showMonitor();link();gutter();layoutKey="";check();
 if(mine&&mine!==text){kept=mine;$("vBack").hidden=false;}else{kept=null;$("vBack").hidden=true;}
}
picker.addEventListener("change",()=>{const p=ArduinoPrograms.get(picker.value);if(!p)return;
 if(bench.offer(p.id))say("Su circuito ya está montado en el banco. Pulsa Iniciar."); // montar también abre el programa
 else{open(p.source,p);if(bench.has(p.id)&&program)say("Programa correcto. En el banco sigue tu circuito: «Montar su circuito» lo cambia por el del programa.");}
});
$("vBack").addEventListener("click",()=>{if(kept!==null)open(kept,null,false);});
$("vSave").addEventListener("click",()=>{
 const a=make("a");a.href=URL.createObjectURL(new Blob([editor.value],{type:"text/plain;charset=utf-8"}));a.download=(current?current.id.replace(/-/g,"_"):"mi_programa")+".ino";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
});
$("vOpen").addEventListener("click",()=>$("vFile").click());
$("vFile").addEventListener("change",async()=>{
 const f=$("vFile").files[0];$("vFile").value="";if(!f)return;
 if(f.size>60000){say("El archivo es demasiado grande para ser un programa de Arduino.");return;}
 open((await f.text()).replace(/^\ufeff/,"").replace(/\r\n?/g,"\n"),null);
});
$("vLink").addEventListener("click",async()=>{
 const url=location.origin+location.pathname+"?programa="+current.id;
 try{await navigator.clipboard.writeText(url);say("Enlace copiado: "+url);}catch(_){say("Enlace: "+url);}
});
editor.addEventListener("editor:listo",()=>{editor.closest(".v-editor").classList.add("cm");marks(found);}); // desde aquí, el cuadro es el de estilos/editor.js
editor.addEventListener("input",edited);editor.addEventListener("scroll",scroll,{passive:true});
editor.addEventListener("keydown",e=>{ // Intro conserva la sangría. El tabulador no se captura: sirve para salir del editor
 if(e.key!=="Enter"||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
 const at=editor.selectionStart,line=editor.value.slice(editor.value.lastIndexOf("\n",at-1)+1,at),pad=/^\s*/.exec(line)[0]+(/\{\s*$/.test(line)?"  ":"");if(!pad)return;
 e.preventDefault();editor.setRangeText("\n"+pad,at,editor.selectionEnd,"end");editor.dispatchEvent(new Event("input"));
});
for(const id of ["vRun","bRun"])$(id).addEventListener("click",()=>running?pause("En pausa."):start());
$("vStep").addEventListener("click",step);
for(const id of ["vReset","bReset"])$(id).addEventListener("click",()=>{pause();if(timer&&!check())return;if(program){restart();draw();say("Placa reiniciada. Pulsa Iniciar.");}});

$("bCode").addEventListener("click",()=>{$("virtualPanel").scrollIntoView();editor.focus({preventScroll:true});});
for(const id of ["vMount","emptyProgram"])$(id).addEventListener("click",()=>{if(bench.loaded()!==current.id)bench.load(current.id);$("benchPanel").scrollIntoView();$("bRun").focus({preventScroll:true});});
window.ArduinoVirtual={
 /** Abre el programa de ejemplo de un montaje, si lo tiene. El que hubiera escrito se puede recuperar. */
 openProgram(id){const p=ArduinoPrograms.get(id);if(p)open(p.source,p);},
 usedPins:()=>runtime?shownPins(runtime.snapshot()).map(p=>p.name):[]
};
bench.onChange=()=>{mountButton();refresh();}; // al cambiar el circuito cambian las entradas

const params=new URLSearchParams(location.search),asked=params.get("programa"),first=ArduinoPrograms.get(params.get("montaje"))||ArduinoPrograms.get(asked)||ArduinoPrograms.get("arduino-parpadeo");
open(first.source,first);
/** Programa que llega en el enlace, detrás de #codigo= (texto UTF-8 en base64url). Es solo texto: pasa por la misma comprobación que lo escrito a mano. */
function received(){
 const h=/^#codigo=([\w-]{1,40000})$/.exec(location.hash);if(!h)return null;
 try{const t=new TextDecoder("utf-8",{fatal:true}).decode(Uint8Array.from(atob(h[1].replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0)));return t.trim()?t.replace(/\r\n?/g,"\n"):null;}catch(_){return null;}
}
const sent=received();
if(sent!==null){open(sent,null,false);$("bProgram").textContent="el programa del enlace";if(program)say("Programa recibido del enlace. Pulsa Iniciar.");}
else if(location.hash.startsWith("#codigo="))say("El programa del enlace está dañado. Se ha abierto uno de ejemplo.");
else if(asked){$("virtualPanel").scrollIntoView();if(!ArduinoPrograms.get(asked))say("No existe el programa «"+asked+"». Se ha abierto uno de ejemplo.");}
})();
