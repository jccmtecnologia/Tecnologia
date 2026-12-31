(()=>{"use strict";const $=id=>document.getElementById(id),svg=$("lab"),ns="http://www.w3.org/2000/svg";let components=[],wires=[],next=1,selected=null,selectedWire=null,pending=null,mode="dc",frequency=50,sourceVoltage=6,montageName="Mi montaje",lastResult=null,guidedSession=null,guidedBackup=null,arduino=null,orientation="auto",bench=null,boardStates=null,boardRunning=false,boardLed=0,boardLink=null,boardResult=null,boardShown="",boardNote,pressing=false;const FREE="FREE:";const servoAngles=new Map();const model=ElectronicsModel,scope=ElectronicsOscilloscope,layoutEngine=ElectronicsLayout;
function el(tag,attrs={},text){const n=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));if(text!==undefined)n.textContent=text;return n}
const ref=model.reference,hasBoard=()=>components.some(c=>c.type==="pin"),title=c=>c.id==="PINVBUS"?"VBUS":c.type==="pin"?"Pin "+model.pinOf(c.id):ref(c).startsWith(c.label)?ref(c):c.label+" "+ref(c);
const isMeter=c=>c.type==="voltmeter"||c.type==="ammeter";
/** Lo que se lee junto a cada pieza: su valor o, en un instrumento, su medida. `short` es para el esquema. */
function valueText(c,short=false){
 const b=model.BENCH[c.type];
 if(b.contact)return b.contact[c.enabled?0:1];
 if(isMeter(c))return meterText(c);
 if(c.type==="pin")return pinText(c);
 if(c.type==="servo")return servoAngles.has(c.id)?fmtPlain(Math.round(servoAngles.get(c.id)))+"°":"sin señal";
 if(c.type==="led")return c.color||fmtPlain(c.value)+" V";
 if(b.unit==="Ω")return eng(c.value,"Ω");
 if(c.type==="transistor")return short?"NPN":"NPN · ganancia "+fmtPlain(c.value);
 if(c.type==="potentiometer")return fmtPlain(c.value)+" %"+(short?"":" · "+eng(c.second,"Ω"));
 if(c.type==="motor")return fmtPlain(c.value)+" V"+(short?"":" · "+eng(c.second/1000,"A"));
 const own=fmtPlain(c.value)+" "+b.unit,r=short?null:model.sensorResistance(c);
 return r===null?own:own+" · "+eng(r,"Ω");
}
/** Placa del banco (model.BOARDS) o null. En la Pico, los pines se manejan a mano hasta que se inicia un programa. */
const theBoard=()=>model.boardOf(components),isPico=()=>theBoard()===model.BOARDS.pico,pinStates=()=>boardStates||(isPico()?model.handStates(components):null);
/** Lo que hace un pin ahora mismo, según el programa o, en la Pico, según lo elegido. */
function pinState(c){return pinStates()?.find(p=>p.name===model.boardPin(c.id))||null}
function pinText(c){
 if(c.id==="PINVBUS")return"5 V del USB";const p=pinState(c);if(!p||!p.used)return"sin usar";
 if(p.mode!=="OUTPUT")return p.mode==="INPUT_PULLUP"?"pull-up":p.mode==="INPUT_PULLDOWN"?"pull-down":"entrada";
 return p.pulse!==null?"servo":p.tone!==null?p.tone+" Hz":p.duty!==null?"PWM "+fmtPlain(p.freq&&p.duty<.2?Math.round(p.duty*1000)/10:Math.round(p.duty*100))+" %"+(p.freq?" · "+fmtPlain(p.freq)+" Hz":""):isPico()?"salida a "+p.level:p.level?"HIGH":"LOW";
}
function meterText(c){
 const r=model.componentReading(lastResult,c,wires),q=r&&(c.type==="voltmeter"?r.voltage:r.current);
 return r===null||q===null?"—":eng(q,c.type==="voltmeter"?"V":"A");
}
const fmtPlain=v=>Number(v).toLocaleString("es-ES",{maximumFractionDigits:4});
/** Cantidad con prefijo: 0,05 A → 50 mA. */
function eng(value,unit){
 if(value===0)return"0 "+unit;
 const p=[[1e6,"M"],[1e3,"k"],[1,""],[1e-3,"m"],[1e-6,"µ"],[1e-9,"n"]].find(q=>Math.abs(value)>=q[0]*(1-1e-9))||[1e-9,"n"];
 return Number((value/p[0]).toPrecision(3)).toLocaleString("es-ES")+" "+p[1]+unit;
}
/** Volumen de una pieza: luz arriba y sombra abajo, por encima de su color. El aspecto Plano lo oculta. */
const sheen=(x,y,width,height,rx)=>el("rect",{x,y,width,height,rx,fill:"url(#sheen)",class:"volume"}),dome=(cx,cy,r)=>el("circle",{cx,cy,r,fill:"url(#dome)",class:"volume"});
/** Resistencia con las bandas de su valor. Entre la última, la tolerancia, y las demás queda más espacio. */
function resistorDrawing(value,x,y,length,height){
 const code=model.resistorBands(value),body=length*.68,left=x-body/2,bands=code?code.bands:[],w=body*(bands.length>4?.085:.1),gap=body*(bands.length>4?.15:.185);
 return[el("path",{d:`M${x-length/2} ${y}h${length}`,class:"lead","stroke-width":height/6.5}),el("rect",{x:left,y:y-height/2,width:body,height,rx:height*.27,fill:"#ead7ae",stroke:"#7d6a45","stroke-width":height*.08,class:"sk res"}),
  ...bands.map((b,i)=>el("rect",{x:(i===bands.length-1?left+body*.87-w:left+body*.13+i*gap).toFixed(2),y:y-height*.46,width:w.toFixed(2),height:height*.92,fill:b.color,"data-band":b.name})),sheen(left,y-height/2,body,height,height*.27)];
}
/** Cómo se lee el código de colores de una resistencia. */
function bandsText(value){
 const code=model.resistorBands(value);if(!code)return"Un valor tan pequeño no tiene código de colores.";
 const names=code.bands.map(b=>b.name),last=names.pop();
 return"Colores: "+names.join(", ")+" y "+last+" ("+eng(code.ohms,"Ω")+", ±"+code.tolerance+" %)."+(Math.abs(code.ohms-value)>1e-9*value?" Es el valor con código más próximo.":"");
}
function bandsFigure(c){const s=el("svg",{viewBox:"0 0 210 52",class:"bands","aria-hidden":"true"});s.append(...resistorDrawing(c.value,105,26,200,40));return s}
function renderBands(c){const box=$("resistorBands");if(box)box.replaceChildren(bandsFigure(c),node("p","guided-hint",bandsText(c.value)))}
function benchSymbol(c,x,y){
 const g=[];
 if(c.type==="resistor")g.push(...resistorDrawing(c.value,x,y,60,26));
 else if(c.type==="capacitor")g.push(el("path",{d:`M${x-30} ${y}h24 M${x+6} ${y}h24`,class:"lead","stroke-width":4}),el("path",{d:`M${x-6} ${y-18}v36 M${x+6} ${y-18}v36`,stroke:"#3c6d9a","stroke-width":6,class:"ln"}));
 else if(c.type==="supply")g.push(el("path",{d:`M${x-30} ${y}h24 M${x+6} ${y}h24`,class:"lead","stroke-width":4}),el("path",{d:`M${x-6} ${y-18}v36 M${x+6} ${y-9}v18`,stroke:"#b5852a","stroke-width":6,class:"ln"}));
 else if(c.type==="led"){
  const state=model.ledState(lastResult,c),light=c.color?model.LED_COLORS[c.color][1]:"#d8dee3",current=model.componentReading(lastResult,c,wires)?.current||0,glow=state==="off"||state==="burnt"?0:Math.min(1,.2+.8*Math.sqrt(current/.015));
  if(glow)g.push(el("circle",{cx:x,cy:y,r:state==="weak"?20:27,fill:light,opacity:glow*.5,class:"led-glow"}));
  g.push(el("path",{d:`M${x-30} ${y}h60`,class:"lead","stroke-width":4}),el("circle",{cx:x,cy:y,r:14,fill:state==="burnt"?"#3a3330":light,"fill-opacity":state==="off"?.35:1,class:"rim","stroke-width":2.5,"data-led":state}),dome(x,y,13),
   state==="burnt"?el("path",{d:`M${x-7} ${y-7}l14 14m0 -14l-14 14`,stroke:"#ff7a5c","stroke-width":3}):el("path",{d:`M${x-6} ${y-7}v14l11 -7z M${x+6} ${y-7}v14`,fill:"#33424d",stroke:"#33424d","stroke-width":2,class:"mark"}));
 }
 else if(c.type==="servo"){
  const a=servoAngles.has(c.id)?servoAngles.get(c.id):90;
  g.push(el("path",{d:`M${x-30} ${y}h60 M${x} ${y-39}v24`,class:"lead","stroke-width":4}),el("rect",{x:x-21,y:y-14,width:42,height:28,rx:4,fill:"#2f6fb3",stroke:"#1c4470","stroke-width":3,class:"sk"}),sheen(x-21,y-14,42,28,4));
  const arm=el("g",{transform:`rotate(${(a-90).toFixed(1)} ${x} ${y})`,"data-servo":Math.round(a)});arm.append(el("rect",{x:x-3.5,y:y-24,width:7,height:28,rx:3.5,fill:"#f4f7f9",stroke:"#44525c","stroke-width":1.5,class:"light"}));g.push(arm,el("circle",{cx:x,cy:y,r:4,fill:"#44525c"}));
 }
 else if(c.type==="diode")g.push(el("path",{d:`M${x-30} ${y}h60`,class:"lead","stroke-width":4}),el("rect",{x:x-17,y:y-9,width:34,height:18,rx:3,fill:"#2b2f33",class:"sk"}),el("path",{d:`M${x+9} ${y-9}v18`,stroke:"#d9dee2","stroke-width":5}),sheen(x-17,y-9,34,18,3));
 else if(c.type==="ldr")g.push(el("path",{d:`M${x-30} ${y}h60`,class:"lead","stroke-width":4}),el("circle",{cx:x,cy:y,r:16,fill:"#e8c9a0",stroke:"#8a5a2b","stroke-width":3,class:"sk"}),el("path",{d:`M${x-9} ${y-7}h18v5h-18v5h18v5h-18`,stroke:"#b0503a","stroke-width":2.5,fill:"none"}),dome(x,y,15));
 else if(c.type==="ntc")g.push(el("path",{d:`M${x-30} ${y}h60`,class:"lead","stroke-width":4}),el("ellipse",{cx:x,cy:y,rx:13,ry:16,fill:"#3f6f4a",stroke:"#24452d","stroke-width":3,class:"sk"}),dome(x,y,12.5),el("text",{x,y:y+5,"text-anchor":"middle",fill:"#fff","font-size":13,"font-weight":700},"t°"));
 else if(isMeter(c))g.push(el("path",{d:`M${x-30} ${y}h60`,class:"lead","stroke-width":4}),el("circle",{cx:x,cy:y,r:17,fill:"#172a3d",stroke:c.type==="voltmeter"?"#63b9ff":"#73d69a","stroke-width":3}),el("text",{x,y:y+6,"text-anchor":"middle",fill:"#fff","font-size":17,"font-weight":700},c.type==="voltmeter"?"V":"A"));
 else if(c.type==="potentiometer"){
  const a=(-135+270*c.value/100)*Math.PI/180;
  g.push(el("path",{d:`M${x-30} ${y}h60 M${x} ${y-39}v24`,class:"lead","stroke-width":4}),el("circle",{cx:x,cy:y,r:18,fill:"#2f5f8f",stroke:"#1d3d5c","stroke-width":3,class:"sk"}),dome(x,y,17),el("circle",{cx:x,cy:y,r:11,fill:"#dfe6eb",class:"light"}),el("path",{d:`M${x} ${y}l${(10*Math.sin(a)).toFixed(2)} ${(-10*Math.cos(a)).toFixed(2)}`,stroke:"#c0392b","stroke-width":4,"stroke-linecap":"round"}));
 }
 else if(c.type==="transistor"){
  const on=model.componentReading(lastResult,c,wires)?.region,light={saturated:"#3fdc78",active:"#ffd23c"}[on]||"#59636b";
  g.push(el("path",{d:`M${x-30} ${y}h60 M${x} ${y-39}v24`,class:"lead","stroke-width":4}),el("path",{d:`M${x-18} ${y+9}a18 18 0 1 1 36 0z`,fill:"#23282d",stroke:"#0f1214","stroke-width":2,class:"sk"}),el("circle",{cx:x,cy:y-2,r:5,fill:light,"data-transistor":on||"none"}));
 }
 else if(c.type==="motor"){
  const m=model.motorState(lastResult,c),turning=Boolean(m&&m.turning),rotor=el("g",{class:"rotor"+(turning?" on":"")+(turning&&m.reverse?" reverse":""),"data-motor":turning?(m.reverse?"reverse":"on"):"off"});
  if(turning)rotor.style.setProperty("--turn",Math.min(4,.9/m.share).toFixed(2)+"s");
  rotor.append(el("path",{d:`M${x-11} ${y}h22 M${x} ${y-11}v22`,stroke:"#33424d","stroke-width":5,"stroke-linecap":"round"}),el("circle",{cx:x+11,cy:y,r:3.5,fill:"#d75c52"}),el("circle",{cx:x-11,cy:y,r:3.5,fill:"#33424d"}),el("path",{d:`M${x} ${y-12.5}v25`,stroke:"none"}));
  g.push(el("path",{d:`M${x-30} ${y}h60`,class:"lead","stroke-width":4}),el("circle",{cx:x,cy:y,r:20,fill:"#c3ccd3",stroke:"#5a6871","stroke-width":3,class:"light"}),dome(x,y,19),rotor);
 }
 else if(c.type==="button")g.push(el("path",{d:`M${x-30} ${y}h12 M${x+18} ${y}h12`,class:"lead","stroke-width":4}),el("rect",{x:x-18,y:y-16,width:36,height:32,rx:5,fill:"#3b4650",stroke:"#1f272e","stroke-width":2,class:"sk"}),sheen(x-18,y-16,36,32,5),el("circle",{cx:x,cy:y,r:c.enabled?8:11,fill:c.enabled?"#a83a32":"#e05a4f",stroke:"#5e1f1a","stroke-width":2}),dome(x,y,c.enabled?8:11));
 else if(c.type==="switch")g.push(el("path",{d:`M${x-30} ${y}h12 M${x+18} ${y}h12 M${x-18} ${y}l${c.enabled?36:32} ${c.enabled?0:-17}`,class:"contact","stroke-width":5,fill:"none"}));
 else g.push(el("path",{d:`M${x-30} ${y}h6 a6 6 0 0 1 12 0 a6 6 0 0 1 12 0 a6 6 0 0 1 12 0 a6 6 0 0 1 12 0 h6`,stroke:"#b27c3f","stroke-width":5,fill:"none",class:"ln"}));
 return g;
}
function drawBoard(b){
 const g=$("board"),{x,y,width:w,height:h}=b,rail=(yy,color,sign)=>g.append(el("rect",{x:x+21,y:yy-16,width:w-42,height:32,fill:"url(#holes)"}),el("path",{d:`M${x+30} ${yy}h${w-60}`,stroke:color,"stroke-width":3,opacity:.6}),el("text",{x:x+8,y:yy+5,fill:color,"font-size":14},sign));
 g.replaceChildren(el("rect",{x,y,width:w,height:h,rx:18,class:"proto"}));
 rail(y+34,"#d75c52","+");rail(y+h-34,"#498ec1","−");
 g.append(el("rect",{x:x+21,y:y+62,width:w-42,height:h-124,fill:"url(#holes)"}));
}
/** Placa Arduino Uno, con el LED del pin 13. Los pines cableables son terminales; el resto de la fila solo es dibujo. */
function drawUno(u){
 const g=$("uno");g.replaceChildren();if(!u)return;if(u.kind==="pico"){drawPico(g,u);return}
 const {x,y,width:w,height:h,sockets}=u,up=sockets.filter(s=>s.top),down=sockets.filter(s=>!s.top);
 const strip=row=>el("rect",{x:row[0].x-13,y:row[0].y-12,width:row[row.length-1].x-row[0].x+26,height:24,rx:3,class:"uno-strip"});
 g.append(el("rect",{x,y,width:w,height:h,rx:12,class:"uno-pcb"}),el("rect",{x:x-8,y:y+42,width:62,height:48,rx:3,class:"uno-metal"}),el("rect",{x:x-4,y:y+h-62,width:50,height:34,rx:3,class:"uno-chip"}),
  el("rect",{x:x+232,y:y+88,width:180,height:32,rx:3,class:"uno-chip"}),el("text",{x:x+322,y:y+108,"text-anchor":"middle",fill:"#c9d3d9","font-size":12},"ATmega328P"),el("text",{x:x+78,y:y+114,fill:"#fff","font-size":19,"font-weight":700},"UNO"),el("text",{x:x+126,y:y+113,fill:"#cfe3e7","font-size":12},"placa virtual"),
  strip(up.slice(0,6)),strip(up.slice(6)),strip(down.slice(0,7)),strip(down.slice(7)));
 const usable=n=>model.PINS.includes(n)||n==="5V"||n==="GND",pwm=["3","5","6","9","10","11"];
 for(const s of sockets){g.append(el("circle",{cx:s.x,cy:s.y,r:5,class:"uno-hole"}));
  if(s.name)g.append(el("text",{x:s.x,y:s.y+(s.top?30:-21),"text-anchor":"middle",class:"uno-label"+(usable(s.name)?"":" off")},(pwm.includes(s.name)?"~":"")+s.name))}
 const p=boardStates?.find(q=>q.name==="D13"),lit=p&&p.mode==="OUTPUT"?(p.duty??p.level):0;
 g.append(el("circle",{cx:x+84,cy:y+80,r:6,fill:"#ffc94d","fill-opacity":lit?(.3+.7*lit).toFixed(2):.15,stroke:"#0f3a43","data-uno-led":lit?"on":"off"}),el("text",{x:x+95,y:y+84,fill:"#cfe3e7","font-size":12},"L"));
}
/** Raspberry Pi Pico, con el USB a la izquierda. */
function drawPico(g,{x,y,width:w,height:h,sockets}){
 const row=top=>sockets.filter(s=>s.top===top),strip=r=>el("rect",{x:r[0].x-13,y:r[0].y-12,width:r[r.length-1].x-r[0].x+26,height:24,rx:3,class:"uno-strip"}),mid=y+h/2,short={"3V3_EN":"EN",ADC_VREF:"REF"},pins=model.BOARDS.pico.pins;
 g.append(el("rect",{x,y,width:w,height:h,rx:12,class:"uno-pcb pico-pcb"}),el("rect",{x:x-8,y:mid-24,width:50,height:48,rx:3,class:"uno-metal"}),el("rect",{x:x+118,y:mid-13,width:34,height:26,rx:4,class:"uno-metal"}),el("circle",{cx:x+135,cy:mid,r:7,fill:"#f4f7f9",stroke:"#7c878f"}),el("circle",{cx:x+66,cy:mid-16,r:6,fill:"#7dff8a","fill-opacity":(.15+.85*boardLed).toFixed(2),stroke:"#0c4a29","data-uno-led":boardLed?"on":"off"}),el("text",{x:x+77,y:mid-12,fill:"#dff3e4","font-size":11},"LED"),
  el("rect",{x:x+290,y:mid-27,width:54,height:54,rx:4,class:"uno-chip"}),el("text",{x:x+317,y:mid+4,"text-anchor":"middle",fill:"#c9d3d9","font-size":11},"RP2040"),el("text",{x:x+390,y:mid-2,fill:"#fff","font-size":17,"font-weight":700},"Raspberry Pi Pico"),el("text",{x:x+390,y:mid+17,fill:"#dff3e4","font-size":12},"placa virtual, a 3,3 V"),strip(row(true)),strip(row(false)));
 for(const s of sockets){const on=pins.includes(s.name)||s.name==="VBUS"||s.name==="3V3"||s.name==="GND";
  g.append(el("circle",{cx:s.x,cy:s.y,r:5,class:"uno-hole"}),el("text",{x:s.x,y:s.y+(s.top?28:-20),"text-anchor":"middle",class:"uno-label pico-label"+(on?"":" off"),...((short[s.name]||s.name).length>3?{textLength:27,lengthAdjust:"spacingAndGlyphs"}:{})},short[s.name]||s.name))}
}
/** Pin en uso: su número en la placa, para elegirlo, y una luz con su estado (roja, salida; azul, entrada). */
function pinMark(c,{x,y},top){
 const p=pinState(c),out=p&&p.used&&p.mode==="OUTPUT",level=out?(p.duty??p.level):0,g=el("g",{class:"component"+(selected===c.id?" selected":""),tabindex:"0",role:"button","aria-pressed":String(selected===c.id),"aria-label":title(c)+", "+valueText(c),"data-focus":"c:"+c.id}),down=top?1:-1;
 g.append(el("rect",{x:x-13,y:top?y+14:y-46,width:26,height:32,rx:4,class:"uno-tag"}),el("circle",{cx:x,cy:y+down*39,r:4.5,fill:out?"#ff5a48":"#49b4ff","fill-opacity":c.id==="PINVBUS"?0:p&&p.used?(out?(.15+.85*level).toFixed(2):1):.15,stroke:"#0a0e11","stroke-width":1.2,"data-pin-state":pinText(c)}));
 return activable(g,()=>{if(c.state&&selected===c.id&&!boardStates){setHand(c,c.state==="high"?"low":"high");return}selected=c.id;selectedWire=null;draw()});
}
/** Cambia a mano lo que hace un pin de la Pico. */
function setHand(c,state){remember();c.state=state;selected=c.id;selectedWire=null;draw({note:title(c)+": "+pinText(c)+"."})}
/** Giro de un símbolo. Los que tienen terminal de control se reflejan para dejarlo siempre a la izquierda. */
function turned(x,y,angle,c){return`rotate(${angle} ${x} ${y})`+(c.terminals.length>2&&angle===90?` translate(0 ${2*y}) scale(1 -1)`:"")}
/** Intro o Espacio equivalen a pulsar con el ratón. */
function activable(node,handler){node.addEventListener("click",handler);node.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();handler(e)}});return node}
/** Terminal: círculo visible y, encima, una zona de pulsación mayor, desplazada hacia fuera de la pieza. */
function terminalNode(id,point,label,centre){
 const socket=bench.uno&&(id.startsWith("SRC")||id.startsWith(FREE)||id.startsWith("PIN")); // en la placa, los zócalos están juntos
 const g=el("g",{class:"terminal"+(pending===id?" pending":"")+(id.startsWith(FREE)?" free":""),tabindex:"0",role:"button","aria-pressed":String(pending===id),"aria-label":label,"data-terminal":id,"data-focus":"t:"+id});
 const dx=centre?Math.sign(point.x-centre.x)*6:0,dy=centre?Math.sign(point.y-centre.y)*6:0;
 if(socket)g.append(el("circle",{cx:point.x,cy:point.y,r:id.startsWith(FREE)?5:8,class:"terminal-dot"}),el("rect",{x:point.x-13.5,y:point.y-14,width:27,height:28,class:"hit"}));
 else g.append(el("circle",{cx:point.x,cy:point.y,r:9,class:"terminal-dot"}),el("circle",{cx:point.x+dx,cy:point.y+dy,r:centre?20:18,class:"hit"}));
 return activable(g,e=>{e.stopPropagation();chooseTerminal(id)});
}
function benchState(){return{components,wires,mode,frequency,sourceVoltage,name:montageName}}
/** Redibuja banco, esquema y lecturas. `note` es un aviso; si el circuito no tiene lecturas normales, se añade el motivo salvo que
 *  el aviso sea una indicación en curso (`prompt`). `keepPanel` no reconstruye el panel de la pieza. `live`: no cambia el circuito,
 *  solo el estado de los pines de la placa. */
function draw({note,prompt=false,keepPanel=false,live=false}={}){
 const board=theBoard(),pico=isPico();
 if(board&&boardStates&&model.boardPins(components).some(n=>!boardStates.some(p=>p.name===n))){boardStates=null;boardRunning=false;boardLed=0} // eran de la otra placa
 if(!live){boardLink=null;if(board&&(mode!=="dc"||sourceVoltage!==board.voltage)){sourceVoltage=board.voltage;setMode("dc")}}
 boardResult=board?linked().solve(pinStates()):null;boardShown=boardKey(boardStates);
 for(const c of components)if(c.type==="servo"){const s=boardResult?.servos[c.id];if(s&&s.powered&&s.angle!==null)servoAngles.set(c.id,s.angle);else if(!pinStates()||!s)servoAngles.delete(c.id)}
 const focused=document.activeElement?.closest?.("[data-focus]")?.dataset.focus;
 const result=board?boardResult.result:model.solve(benchState());lastResult=result; // primero el cálculo: los LED y los instrumentos se dibujan con él
 bench=layoutEngine.layoutBench(components,wires,orientation);
 const wg=$("wires"),pg=$("parts"),tg=$("terminals");wg.replaceChildren();pg.replaceChildren();tg.replaceChildren();
 svg.setAttribute("viewBox",`0 0 ${bench.width} ${bench.height}`);svg.style.setProperty("--w",bench.width);svg.classList.toggle("with-uno",Boolean(bench.uno));drawBoard(bench.board);drawUno(bench.uno);
 bench.routes.forEach((r,i)=>{if(!r)return;
  const d="M"+r.points.map(p=>p.x+" "+p.y).join("L"),g=el("g",{class:"wire-group"+(selectedWire===wires[i]?" selected":"")});
  g.append(el("path",{d,class:"wire-aura "+r.role}),el("path",{d,class:"wire "+r.role}),el("path",{d,class:"wire-shine"}),el("path",{d,class:"wire-hit"}));g.addEventListener("click",()=>{selectWire(wires[i])});
  wg.append(g);
 });
 const chosen=wg.querySelector(".selected");if(chosen)wg.append(chosen);
 tg.append(terminalNode("SRC:0",bench.points["SRC:0"],board?board.volts+" de la placa":"Fuente principal, positivo"),terminalNode("SRC:1",bench.points["SRC:1"],board?"GND de la placa":"Fuente principal, negativo"));
 if(bench.uno)for(const s of bench.uno.sockets)if([...board.pins,...(board.rails||[])].includes(s.name)&&!components.some(c=>c.id==="PIN"+s.name))tg.append(terminalNode(FREE+s.name,s,(s.name==="VBUS"?"VBUS, los 5 V del USB":"Pin "+s.name)+" de la placa, libre"));
 components.forEach(c=>{
  if(c.type==="pin"){const at=bench.points[c.id+":0"];pg.append(pinMark(c,at,at.y<bench.uno.y+bench.uno.height/2));tg.append(terminalNode(c.terminals[0].id,at,title(c)+", terminal"));return}
  const {x,y}=bench.centres[c.id],g=el("g",{class:"component"+(selected===c.id?" selected":""),tabindex:"0",role:"button","aria-pressed":String(selected===c.id),"aria-label":title(c)+", "+valueText(c),"data-focus":"c:"+c.id});
  g.append(el("rect",{x:x-34,y:y-34,width:68,height:84,class:"hit"}));
  const symbol=el("g",bench.axis==="vertical"?{transform:turned(x,y,90,c)}:{});symbol.append(...benchSymbol(c,x,y));g.append(symbol);
  const side=bench.axis==="vertical";
  g.append(el("text",{x:side?x+26:x,y:side?y+5:y+33,"text-anchor":side?"start":"middle",class:"lbl","font-size":13,"font-weight":700},ref(c)+(side?"":" · "+valueText(c,true))));
  const marks=el("g",{"aria-hidden":"true","pointer-events":"none"}); // letras: solo dibujo, fuera del nombre del botón
  if(c.terminals.length>2)c.terminals.forEach((t,i)=>{ // letra de cada terminal, para no confundirlos al cablear
   const p=bench.points[t.id],[dx,dy]=side?[[14,-2],[14,14],[0,22]][i]:[[0,-14],[0,-14],[15,2]][i];
   marks.append(el("text",{x:p.x+dx,y:p.y+dy,"text-anchor":"middle","font-size":12,"font-weight":700,class:"lbl pin"},t.name[0]));
  });
   activable(g,()=>{if(selected===c.id&&model.BENCH[c.type].contact){toggle(c);return}selected=c.id;selectedWire=null;draw()});pg.append(g,marks);
  c.terminals.forEach((t,i)=>tg.append(terminalNode(t.id,bench.points[c.id+":"+i],title(c)+", terminal "+t.name,{x,y})));
 });
 const ac=mode==="ac",volts=fmt(sourceVoltage,2)+" V"+(ac?" RMS":"");
 renderScope(result);renderSchematic();
 $("modeAC").disabled=$("sourceVoltage").disabled=Boolean(board);$("boardBar").hidden=!board;$("bHand").hidden=!pico;
 $("sourcePosts").setAttribute("display",board?"none":"inline");$("sourceNote").setAttribute("display",board?"inline":"none");$("sourceLabel").textContent=board?(pico?"PLACA PICO":"PLACA ARDUINO"):ac?"FUENTE · CA "+Number(frequency.toPrecision(4)).toLocaleString("es-ES")+" Hz":"FUENTE · CC";
 $("sourceDisplay").textContent=Number.isFinite(sourceVoltage)?volts:"—";
 $("volts").textContent=result.ok?volts:"—";
 $("amps").textContent=result.ok?eng(result.source.current.value,"A")+(ac?" RMS":""):"—";
 $("thirdLabel").textContent=ac?"Factor de potencia":"Potencia total";
 $("thirdValue").textContent=!result.ok?"—":ac?(result.source.power.factor===null?"—":fmt(result.source.power.factor,3)):eng(result.source.power.active,"W");
 const s=result.source,z=s?.impedance,extra=result.diagnostics.map(d=>d.message).join(" ");
 const solved=board?(!result.ok||extra?"":boardRunning?"El programa de "+(pico?"la Pico":"Arduino")+" está en marcha.":pico?"Inicia el programa o maneja los pines a mano.":"Inicia el programa de Arduino para dar señal a los pines."):!result.ok||result.status==="open"?"":!ac?"Circuito resuelto: la fuente "+(s.current.value<0?"recibe ":"entrega ")+eng(Math.abs(s.current.value),"A")+(s.current.value<=0||components.some(c=>["led","diode","transistor","supply"].includes(c.type))?".":" y ve una resistencia de "+eng(z.magnitude,"Ω")+".")
  :z.phaseDeg===null?"":"Circuito resuelto, en valores eficaces: Z = "+fmt(z.magnitude,2)+" Ω, φ = "+fmt(z.phaseDeg,1)+"°, P = "+fmt(s.power.active,3)+" W, Q = "+fmt(s.power.reactive,3)+" var.";
 const summary=[solved,extra].filter(Boolean).join(" ");
 const explain=!prompt&&wires.length>0&&extra!=="";
 if(!live)boardNote=prompt?undefined:note;else{if(boardRunning)boardNote=undefined;note=boardNote} // el último aviso sigue a la vista hasta que el programa arranca
 const said=note===undefined?summary:note+(explain||(board&&!prompt&&!boardRunning)?" "+summary:"");if($("message").textContent!==said)$("message").textContent=said;
 renderPalette();if(!keepPanel)renderPanel();renderReadings();
 $("emptyCard").hidden=components.length>0||wires.length>0||Boolean(guidedSession)||pending!==null;
 $("undo").disabled=!history.past.length;$("redo").disabled=!history.future.length;
 if(focused)document.querySelector(`[data-focus="${CSS.escape(focused)}"]`)?.focus({preventScroll:true});
 if(!live)window.ElectronicsBench?.onChange?.();
}

/* ---------- Unión con la placa virtual (arduino-virtual.js) */
const boardProfile=()=>A1Boards.getBoardProfile(theBoard().profile).profile;
function linked(){return boardLink||(boardLink=model.link(benchState(),boardProfile()))}
const boardKey=states=>states?boardLed+model.boardPins(components).map(n=>{const p=states.find(x=>x.name===n);return p.mode+p.used+p.level+p.duty+p.freq+p.tone+p.pulse}).join()+boardRunning:"";
let released=0; // se suelta tras el clic, que llega después de pointerup; otra pulsación anula la espera de la anterior
svg.addEventListener("pointerdown",()=>{clearTimeout(released);pressing=true});for(const n of ["pointerup","pointercancel"])document.addEventListener(n,()=>{clearTimeout(released);released=setTimeout(()=>{pressing=false})});
window.ElectronicsBench={
 /** Placa que hay en el banco: "arduino", "pico" o null. */
 board:()=>theBoard()?.id||null,
 /** Pines que hay en el banco ("D9", "A0", "GP13"…), si es esa placa. Con otra, ninguno: su programa no los mueve. */
 pins:id=>theBoard()?.id===id?model.boardPins(components):[],
 /** Tensiones que el circuito pone en cada pin, según lo que hace el programa. */
 solve:states=>linked().solve(states),
 /** Avanza el programa con el circuito del banco. */
 advance:(runtime,options)=>linked().advance(runtime,options),
 /** Enseña en el banco el estado de los pines. Mientras se pulsa una pieza no se redibuja, para no perder la pulsación. */
 show(id,states,running,led=0){
  if(theBoard()?.id!==id){states=null;running=false;led=0}const turn=Boolean(states)!==Boolean(boardStates);boardStates=states;boardRunning=running;boardLed=led;
  if(hasBoard()&&!pressing&&boardKey(states)!==boardShown)draw({live:true,keepPanel:!turn})
 },
 has:id=>model.listPresets().some(p=>p.id===id),load:id=>loadMontage(id),onChange:null,
 /** Montaje precargado que hay en el banco, o null. */
 loaded:()=>origin,empty:()=>!components.length,
 /** Monta el circuito de un programa si no borra un circuito propio: banco vacío u otro montaje precargado. Se puede deshacer. */
 offer(id){if(guidedSession||!this.has(id)||(components.length&&!origin))return false;loadMontage(id);return true}
};
/** La paleta avisa de qué sabe calcular el banco con cada pieza. */
function renderPalette(){document.querySelectorAll("[data-modes]").forEach(n=>{const m=model.supportedModes(n.dataset.modes);n.textContent=m.length===2?"":m.length?"solo en "+(m[0]==="dc"?"continua":"alterna"):"aún sin cálculo"})}
function renderScope(result){
 const voltage=$("scopeVoltage"),current=$("scopeCurrent"),ac=mode==="ac",x=498,y=76,width=220,div=11;
 if(!result.ok){for(const n of [voltage,current])n.setAttribute("d","");for(const id of ["scopeV","scopeI","scopeT"])$(id).textContent="";$("scopeInfo").textContent="Osciloscopio: sin señal.";return}
 const rms=result.source.current.value,peak=ac?Math.SQRT2:1,f=ac?frequency:50;
 const s=scope.settings({voltagePeak:sourceVoltage*peak,currentPeak:rms*peak,frequency:f}),time=10*s.secondsPerDiv;
 const trace=(amplitudeRms,perDiv,phaseRad)=>scope.path(scope.samples({amplitudeRms,frequency:f,timeSeconds:time,phaseRad,count:241,dc:!ac}),{x,y,width,scale:div/perDiv});
 voltage.setAttribute("d",trace(sourceVoltage,s.voltsPerDiv,0));
 current.setAttribute("d",trace(Math.abs(rms),s.ampsPerDiv,result.source.current.phaseDeg*Math.PI/180));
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
 if(hasBoard())source.append(el("text",{x:sx-26,y:sy+22,"text-anchor":"end",class:"sch-value"},"placa"));
 source.append(el("text",{x:sx-26,y:sy+5,"text-anchor":"end",class:"sch-value"},Number(sourceVoltage).toLocaleString("es-ES")+" V"));pg.append(source);
 components.forEach(c=>{
  const {x,y,axis,flip}=s.symbols[c.id];
  if(axis==="port"){ // pin de la placa: etiqueta con su número
   const g=el("g");g.append(el("rect",{x:x-22,y:y-11,width:44,height:22,rx:6,class:"sch-port"}),el("path",{d:`M${x} ${y+(flip?-14:14)}v${flip?3:-3}`,class:"sch-wire"}),el("text",{x,y:y+5,"text-anchor":"middle",class:"sch-label"},model.pinOf(c.id)),el("text",{x:x+27,y:y+5,class:"sch-value"},pinText(c)));pg.append(g);return;
  }
  const vertical=axis==="vertical",angle=(vertical?90:0)+(flip?180:0),g=el("g"),symbol=el("g",angle?{transform:turned(x,y,angle,c)}:{});
  const path=(d,extra={})=>symbol.append(el("path",{d,class:"sch-part",...extra}));
  const box=()=>path(`M${x-34} ${y}h10 M${x+24} ${y}h10 M${x-24} ${y-9}h48v18h-48z`),upright=(text,size=15)=>g.append(el("text",{x,y:y+5,"text-anchor":"middle",class:"sch-label","font-size":size},text));
  if(c.type==="resistor")box();
  else if(c.type==="ldr"){box();path(`M${x-16} ${y-30}l10 14 M${x-12.5} ${y-17.5}l6.5 1.5l1 -6.5 M${x} ${y-30}l10 14 M${x+3.5} ${y-17.5}l6.5 1.5l1 -6.5`);}
  else if(c.type==="ntc"){box();path(`M${x-20} ${y+18}h8L${x+18} ${y-18}`);}
  else if(isMeter(c)){path(`M${x-34} ${y}h19 M${x+15} ${y}h19`);symbol.append(el("circle",{cx:x,cy:y,r:15,class:"sch-part"}));upright(c.type==="voltmeter"?"V":"A");}
  else if(c.type==="diode")path(`M${x-34} ${y}h24v-12l20 12l-20 12v-12 M${x+10} ${y-12}v24 M${x+10} ${y}h24`);
  else if(c.type==="potentiometer"){box();path(`M${x} ${y-34}v22 M${x-5} ${y-18}l5 8l5 -8`);}
  else if(c.type==="transistor")path(`M${x} ${y-34}v22 M${x-15} ${y-12}h30 M${x-9} ${y-12}L${x-20} ${y}H${x-34} M${x+9} ${y-12}L${x+20} ${y}H${x+34} M${x+10.5} ${y-3}l7.5 1l0 -7.5`);
  else if(c.type==="servo"){path(`M${x-34} ${y}h12 M${x+22} ${y}h12 M${x} ${y-34}v18 M${x-22} ${y-16}h44v32h-44z`);upright("SV",13);}
  else if(c.type==="motor"){path(`M${x-34} ${y}h17 M${x+17} ${y}h17`);symbol.append(el("circle",{cx:x,cy:y,r:17,class:"sch-part"}));upright("M",16);}
  else if(c.type==="button")path(`M${x-34} ${y}h16 M${x+18} ${y}h16 M${x-18} ${y-(c.enabled?0:9)}h36 M${x} ${y-(c.enabled?0:9)}v-13 M${x-7} ${y-(c.enabled?13:22)}h14`);
  else if(c.type==="capacitor")path(`M${x-34} ${y}h28 M${x-6} ${y-16}v32 M${x+6} ${y-16}v32 M${x+6} ${y}h28`);
  else if(c.type==="inductor")path(`M${x-34} ${y}h6 a7 7 0 0 1 14 0 a7 7 0 0 1 14 0 a7 7 0 0 1 14 0 a7 7 0 0 1 14 0 h6`);
  else if(c.type==="switch"){path(`M${x-34} ${y}h16 M${x+18} ${y}h16 M${x-18} ${y}l${c.enabled?36:32} ${c.enabled?0:-17}`);for(const d of [-18,18])symbol.append(el("circle",{cx:x+d,cy:y,r:3.5,class:"sch-dot"}));}
  else if(c.type==="led")path(`M${x-34} ${y}h24v-12l20 12l-20 12v-12 M${x+10} ${y-12}v24 M${x+10} ${y}h24 M${x-2} ${y-15}l7 -9m-5 1l5 -1l0 5 M${x+8} ${y-15}l7 -9m-5 1l5 -1l0 5`);
  else path(`M${x-34} ${y}h28 M${x-6} ${y-16}v32 M${x+6} ${y-8}v16 M${x+6} ${y}h28`);
  g.append(symbol);
  const side=c.type==="led"?38:24,at=vertical?[{x:x+side,y:y-3},{x:x+side,y:y+14}]:[{x,y:y+34},{x,y:y+50}],anchor=vertical?"start":"middle";
  g.append(el("text",{...at[0],"text-anchor":anchor,class:"sch-label"},ref(c)),el("text",{...at[1],"text-anchor":anchor,class:"sch-value"},valueText(c,true)));pg.append(g);
 });
}
function fmt(n,d){return Number(n).toLocaleString("es-ES",{minimumFractionDigits:d,maximumFractionDigits:d})}
function node(tag,className,text){const n=document.createElement(tag);if(className)n.className=className;if(text!==undefined)n.textContent=text;return n}
function button(label,handler,className="btn action"){const b=node("button",className,label);b.type="button";b.addEventListener("click",handler);return b}
const guidedButton=(label,handler)=>button(label,handler);

/* ---------- Deshacer y rehacer: copias del montaje antes de cada cambio */
let origin=null; // montaje precargado del que sale el circuito; null si es propio
const history={past:[],future:[],tag:null};
function snapshot(){return JSON.stringify({components,wires,next,mode,frequency,sourceVoltage,montageName,origin})}
/** Guarda el estado anterior a un cambio. Los cambios seguidos con la misma etiqueta (arrastrar un deslizador) cuentan como uno. */
function remember(tag=null){
 if(tag&&tag===history.tag)return;
 history.past.push(snapshot());if(history.past.length>100)history.past.shift();history.future=[];history.tag=tag;
}
function travel(from,to,note){
 if(!from.length)return;
 to.push(snapshot());const s=JSON.parse(from.pop());
 components=s.components;wires=s.wires;next=s.next;frequency=s.frequency;sourceVoltage=s.sourceVoltage;setOrigin(s.origin);history.tag=null;
 selected=components.some(c=>c.id===selected)?selected:null;selectedWire=null;pending=null;setName(s.montageName);setMode(s.mode);draw({note});
}
const undo=()=>travel(history.past,history.future,"Cambio deshecho."),redo=()=>travel(history.future,history.past,"Cambio rehecho.");

/** Primer número libre para una pieza nueva. */
function freeNumber(){return Math.max(0,...components.filter(c=>c.type!=="pin").map(c=>Number(c.id.replace(/^\D+/,""))||0))+1}
function setMode(value){
 mode=value;const dc=mode==="dc";
 $("modeDC").classList.toggle("primary",dc);$("modeAC").classList.toggle("primary",!dc);
 $("modeDC").setAttribute("aria-pressed",String(dc));$("modeAC").setAttribute("aria-pressed",String(!dc));
 $("frequency").disabled=dc;$("frequency").value=Number(frequency.toPrecision(6));$("sourceVoltage").value=sourceVoltage;
}

/** En un móvil, el banco se ve entero, para mirar, o ampliado y deslizable, para cablear con el dedo. */
function setWhole(on){$("stage").classList.toggle("whole",on);$("zoom").textContent=on?"Ampliar para cablear":"Ver el banco entero"}
$("zoom").addEventListener("click",()=>setWhole(!$("stage").classList.contains("whole")));

/* ---------- Aspecto del banco: solo cambia el dibujo. Sigue al estilo de EducApp, salvo que se elija otro en la lista. No se guarda. */
const LOOKS={realista:"Realista",neon:"Neón",plano:"Plano técnico"},LOOK_OF={glass:"neon",sketch:"plano",rough:"plano"}; // los demás estilos, realista
function applyLook(){
 const pick=$("benchLook"),auto=LOOK_OF[window.PLATSKIN?.style]||"realista";
 pick.options[0].textContent="Según el estilo ("+LOOKS[auto].toLowerCase()+")";$("benchPanel").dataset.look=pick.value||auto;
}
for(const [id,name] of Object.entries(LOOKS)){const o=node("option",null,name);o.value=id;$("benchLook").append(o)}
$("benchLook").addEventListener("change",applyLook);document.addEventListener("platskin",applyLook);applyLook();

/* ---------- Cables */
function terminalName(id){
 if(id.startsWith(FREE))return id===FREE+"VBUS"?"VBUS":"pin "+id.slice(FREE.length);if(id==="SRC:0")return hasBoard()?theBoard().volts:"fuente +";if(id==="SRC:1")return hasBoard()?"GND":"fuente −";
 const c=components.find(x=>x.id===id.slice(0,id.lastIndexOf(":")));return c?c.type==="pin"?ref(c):ref(c)+" "+c.terminals.find(t=>t.id===id).name:id;
}
function wireName(w){return terminalName(w.a)+" — "+terminalName(w.b)}
function selectWire(w){selectedWire=w;selected=null;draw({note:"Cable seleccionado: "+wireName(w)+".",prompt:true})}
function removeWire(w){remember();const name=wireName(w);wires=wires.filter(x=>x!==w);selectedWire=null;draw({note:"Cable quitado: "+name+"."})}
/** Un pin libre de la placa entra en el montaje al cablearlo. */
function claimPin(id){if(!id.startsWith(FREE))return id;const c=model.makeComponent("pin","PIN"+id.slice(FREE.length));components.push(c);return c.terminals[0].id}
function chooseTerminal(id){
 if(!pending){pending=id;draw({note:"Has elegido "+terminalName(id)+". Elige ahora el otro terminal.",prompt:true});return}
 if(pending===id){pending=null;draw({note:"Conexión cancelada.",prompt:true});return}
 const from=pending;pending=null;
 if(wires.some(w=>(w.a===from&&w.b===id)||(w.a===id&&w.b===from))){draw({note:"Esos terminales ya están unidos por un cable.",prompt:true});return}
 remember();wires.push({a:claimPin(from),b:claimPin(id)});draw();
}

/* ---------- Montajes */
function montageUrl(id){const u=new URL(location.href);u.search="";u.hash="";u.searchParams.set("montaje",id);return u.href}
function loadMontage(id){
 const preset=model.buildPreset(id);remember();setOrigin(id);
 components=preset.components;wires=preset.wires;boardLink=null;selected=null;selectedWire=null;pending=null;next=freeNumber();
 frequency=preset.frequency;sourceVoltage=preset.sourceVoltage;setName(preset.label);setMode(preset.mode);servoAngles.clear();setWhole(hasBoard());window.ArduinoVirtual?.openProgram(id);
 draw({note:"Montaje cargado: "+preset.label+(/[?.!]$/.test(preset.label)?"":".")+" Puedes modificarlo libremente."});
}
/* ---------- Guardar y abrir: un archivo en el equipo de quien lo usa; la página no guarda nada */
function setName(value){montageName=value.trim().slice(0,model.LIMITS.name)||"Mi montaje";$("montageName").value=montageName}
function download(text,name,type){const a=node("a");a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function saveMontage(){
 setName($("montageName").value);const r=model.save(benchState());
 if(!r.ok){draw({note:"No se puede guardar: "+r.message});return}
 const file=(montageName.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^A-Za-z0-9]+/g,"_").replace(/^_+|_+$/g,"")||"montaje")+".json";
 download(r.text,file,"application/json");draw({note:"Montaje guardado en el archivo "+file+"."});
}
async function openMontage(file){
 let text=null;try{text=file.size>model.LIMITS.bytes?"x".repeat(model.LIMITS.bytes+1):await file.text()}catch(_){}
 const r=text===null?{ok:false,message:"No se ha podido leer el archivo."}:model.open(text);
 if(!r.ok){draw({note:"No se ha abierto «"+file.name.slice(0,60)+"». "+r.message+" Tu montaje sigue como estaba.",prompt:true});return}
 remember();setOrigin(null);const s=r.state;
 components=s.components;wires=s.wires;frequency=s.frequency;sourceVoltage=s.sourceVoltage;selected=null;selectedWire=null;pending=null;next=freeNumber();
 setName(s.name);setMode(s.mode);draw({note:"Montaje abierto: "+montageName+"."});
}
async function copyText(text,source,done,hint){
 try{await navigator.clipboard.writeText(text);hint.textContent=done}
 catch(_){const r=document.createRange();r.selectNodeContents(source);const sel=getSelection();sel.removeAllRanges();sel.addRange(r);hint.textContent="Texto seleccionado: cópialo con el menú o con Ctrl+C."}
}
/** Lista de montajes, encima del banco. Al elegir uno se carga, salvo que haya un circuito propio: entonces lo decide el botón. */
function buildMontageBar(){
 const host=$("montageBar"),row=node("div","montage-row"),label=node("label",null,"Montajes"),presetSelect=node("select","guided-select");presetSelect.id="montageSelect";label.htmlFor=presetSelect.id;
 const placeholder=node("option",null,"Elige asignatura y montaje…");placeholder.value="";presetSelect.append(placeholder);
 for(const subject of new Set(model.listPresets().map(p=>p.subject))){
  const group=document.createElement("optgroup");group.label={TIN1:"Tecnología e Ingeniería I",TIN2:"Tecnología e Ingeniería II",PROR:"Proyectos de Robótica",PROG:"Banco de programación virtual",PICO:"Raspberry Pi Pico"}[subject]||subject;
  model.listPresets().filter(p=>p.subject===subject).forEach(p=>{const option=node("option",null,p.lab+" · "+p.label);option.value=p.id;group.append(option)});
  presetSelect.append(group);
 }
 const link=node("p","guided-hint");link.id="montageLink";link.hidden=true;
 const share=button("Copiar enlace",()=>{const id=presetSelect.value;if(!id)return;const text=node("span",null,montageUrl(id)),done=node("span");link.replaceChildren(text,document.createTextNode(" "),done);link.hidden=false;copyText(montageUrl(id),text,"(enlace copiado)",done)});
 share.id="montageShare";share.disabled=true;
 const loader=button("Cargar",()=>{if(presetSelect.value)loadMontage(presetSelect.value)});loader.id="montageLoad";loader.disabled=true;
 presetSelect.addEventListener("change",()=>{updateMontageLink();const id=presetSelect.value;if(!id||id===origin)return;if(window.ElectronicsBench.offer(id)){if($("lab").getBoundingClientRect().top>innerHeight*.8)$("benchPanel").scrollIntoView();return}draw({note:"En el banco hay un circuito tuyo. «Cargar» lo cambia por el montaje elegido; se puede deshacer.",prompt:true})});
 row.append(label,presetSelect,loader,share);host.append(row,link);
}
/** El enlace solo se ofrece con un montaje elegido. */
function updateMontageLink(){const share=$("montageShare");if(share){share.disabled=$("montageLoad").disabled=!$("montageSelect").value;$("montageLink").hidden=true}}
/** De qué montaje sale el circuito del banco; null si es propio. La lista de montajes lo refleja. */
function setOrigin(id){origin=id;$("montageSelect").value=id||"";updateMontageLink()}
function renderGuided(){
 const host=$("guidedPanel");if(!host||!window.GuidedExperiments)return;host.replaceChildren();$("montageBar").hidden=Boolean(guidedSession);
 const heading=document.createElement("div");heading.className="guided-heading";heading.textContent="PRÁCTICAS GUIADAS";host.append(heading);
 if(!guidedSession){
  const select=document.createElement("select");select.id="guidedSelect";select.setAttribute("aria-label","Práctica guiada");select.className="guided-select";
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
  host.append(done,answers,note,guidedButton("Copiar mis respuestas",()=>copyText(s.text,answers,"Respuestas copiadas.",note)));
  host.append(guidedButton("Salir y recuperar mi montaje libre",exitGuided));return;
 }
 const step=experiment.steps[guidedSession.currentStep];
 const instruction=document.createElement("p");instruction.className="guided-instruction";instruction.textContent=step.instruction;host.append(instruction);
 let answer=null;
 if(step.kind==="prediction"){answer=document.createElement("input");answer.type="text";answer.inputMode="decimal";answer.setAttribute("aria-label","Tu predicción en "+step.unit);answer.placeholder="Tu predicción ("+step.unit+")";answer.className="guided-input";host.append(answer)}
 else if(step.kind==="reflection"){answer=document.createElement("textarea");answer.rows=2;answer.placeholder="Escribe tu explicación…";answer.className="guided-input";host.append(answer)}
 else {const measure=document.createElement("p");measure.className="guided-hint";measure.textContent="Medida calculada actual: "+(lastResult?.ok?fmt(lastResult.source.current.value,4)+" A":"el circuito no tiene lecturas");host.append(measure)}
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
 guidedBackup={state:snapshot(),selected,past:history.past,future:history.future};history.past=[];history.future=[];history.tag=null;
 guidedSession=window.GuidedExperiments.createSession(id);
 components=experiment.circuit.components.map(c=>{const item=model.makeComponent(c.type,c.id);item.value=c.value;return item});
 wires=experiment.circuit.wires.map(w=>({a:w[0],b:w[1]}));
 next=freeNumber();selected=null;selectedWire=null;pending=null;
 frequency=experiment.circuit.frequency||50;sourceVoltage=experiment.circuit.sourceVoltageRms||experiment.circuit.sourceVoltage||6;
 setMode(experiment.mode);draw();renderGuided();
}
function exitGuided(){
 if(guidedBackup){
  const s=JSON.parse(guidedBackup.state);components=s.components;wires=s.wires;next=s.next;frequency=s.frequency;sourceVoltage=s.sourceVoltage;setOrigin(s.origin);
  selected=guidedBackup.selected;history.past=guidedBackup.past;history.future=guidedBackup.future;history.tag=null;setName(s.montageName);setMode(s.mode);
 }
 guidedBackup=null;guidedSession=null;selectedWire=null;pending=null;draw();renderGuided();
}

/* ---------- Panel de la pieza seleccionada y listas */
function setValue(c,value,key){c[key]=value;draw({keepPanel:true});if(c.type==="resistor")renderBands(c)}
function toggle(c){remember();c.enabled=!c.enabled;draw({note:title(c)+": "+valueText(c)+"."})}
function colorEditor(c){
 const row=node("div","property"),label=node("label",null,"Color"),select=node("select","guided-select");select.id="ledColor";label.htmlFor=select.id;
 for(const [k,[v]] of Object.entries(model.LED_COLORS)){const o=node("option",null,k+" ("+fmtPlain(v)+" V)");o.value=k;select.append(o)}
 if(!c.color){const o=node("option",null,"a medida ("+fmtPlain(c.value)+" V)");o.value="";select.prepend(o)}
 select.value=c.color||"";select.addEventListener("change",()=>{if(!select.value)return;remember();model.setColor(c,select.value);draw()});
 row.append(label,select);return row;
}
/** Cambia el pin de la placa al que corresponde la pieza. Sus cables la siguen. */
function pinEditor(c){
 const row=node("div","property"),label=node("label",null,"Pin de la placa"),select=node("select","guided-select");select.id="pinSelect";label.htmlFor=select.id;
 for(const n of theBoard().pins){const id="PIN"+n;if(id!==c.id&&components.some(x=>x.id===id))continue;const o=node("option",null,n);o.value=id;select.append(o)}
 select.value=c.id;select.addEventListener("change",()=>{
  remember();const old=c.id+":0",id=select.value;c.id=id;c.terminals[0].id=id+":0";wires.forEach(w=>{if(w.a===old)w.a=id+":0";if(w.b===old)w.b=id+":0"});selected=id;draw({note:"Ahora es el "+ref(c)+"."});
 });
 row.append(label,select);return row;
}
/** Lo que hace a mano un pin de la Pico: un botón para encenderlo o apagarlo y la lista completa. */
function handEditor(c){
 if(boardStates)return node("p","guided-hint","Ahora manda el programa. Para manejar el pin a mano, pulsa «Reiniciar» en la barra de la placa.");
 const box=node("div"),row=node("div","property"),label=node("label",null,"Qué hace el pin a mano"),select=node("select","guided-select"),on=c.state==="high",b=button(on?"Apagar (salida a 0)":"Encender (salida a 1)",()=>setHand(c,on?"low":"high"));
 select.id="pinHand";label.htmlFor=select.id;b.id="pinToggle";b.dataset.focus="h:"+c.id;select.dataset.focus="s:"+c.id;
 for(const [k,t] of [["high","Salida a 1 (3,3 V)"],["low","Salida a 0 (GND)"],["input","Entrada"],["pullup","Entrada con PULL_UP"],["pulldown","Entrada con PULL_DOWN"]]){const o=node("option",null,t);o.value=k;select.append(o)}
 select.value=c.state;select.addEventListener("change",()=>setHand(c,select.value));row.append(label,select);box.append(b,row);return box;
}
/** Pin para una pieza nueva: antes, los que usa el programa. */
function freePin(board){if(board===model.BOARDS.pico)return[...(window.ArduinoVirtual?.usedPins("pico")||[]),...board.first,...board.pins].find(n=>!components.some(c=>c.id==="PIN"+n));const used=(window.ArduinoVirtual?.usedPins("arduino")||[]).map(n=>n.replace(/^D/,""));return[...used,"13","12","11","10","9","8","7","6","5","4","3","2",...model.PINS].find(n=>model.PINS.includes(n)&&!components.some(c=>c.id==="PIN"+n))}
/** Valor de una pieza: número libre y deslizador por los valores habituales (en resistencias, la serie comercial E12). */
function valueEditor(c,key="value"){
 const b=key==="second"?model.BENCH[c.type].second:model.BENCH[c.type],unit=b.unit,name=b.name||"Valor",row=node("div","property"),label=node("label",null,name+(unit?" ("+unit+")":"")),number=node("input"),range=node("input");
 const nearest=v=>b.scale.reduce((m,x,i)=>Math.abs(x-v)<Math.abs(b.scale[m]-v)?i:m,0),show=v=>String(v).replace(".",",");
 number.type="text";number.inputMode="decimal";number.id=key+"Number";label.htmlFor=number.id;number.value=show(c[key]);
 range.type="range";range.min=0;range.max=b.scale.length-1;range.step=1;range.value=nearest(c[key]);range.setAttribute("aria-label",name+" de "+ref(c)+(unit?" en "+unit:""));range.setAttribute("aria-valuetext",show(c[key])+" "+unit);
 range.addEventListener("input",()=>{const v=b.scale[Number(range.value)];remember(key+":"+c.id);number.value=show(v);range.setAttribute("aria-valuetext",show(v)+" "+unit);number.removeAttribute("aria-invalid");setValue(c,v,key)});
 range.addEventListener("change",()=>{history.tag=null});
 number.addEventListener("change",()=>{
  const v=number.value.trim()?Number(number.value.trim().replace(",",".")):NaN,wrong=model.valueError(c,v,key);
  if(wrong){number.setAttribute("aria-invalid","true");draw({keepPanel:true,note:wrong,prompt:true});return}
  number.removeAttribute("aria-invalid");remember();range.value=nearest(v);setValue(c,v,key);
 });
 row.append(label,number,range);return row;
}
function wireRow(w){const item=node("div","part");item.append(node("span",null,wireName(w)),button("Quitar",()=>removeWire(w),""));item.lastChild.setAttribute("aria-label","Quitar el cable "+wireName(w));return item}
function renderPanel(){
 const p=$("properties"),list=$("partsList"),cables=$("wiresList");p.replaceChildren();list.replaceChildren();cables.replaceChildren();
 const c=components.find(x=>x.id===selected);
 if(c){
  p.append(node("b",null,title(c)));
  const b=model.BENCH[c.type];
  if(b.contact){const t=button(b.actions[c.enabled?0:1],()=>toggle(c));t.dataset.focus="k:"+c.id;p.append(t)}
  else if(b.color)p.append(colorEditor(c));
  else if(c.type==="pin"){if(c.state)p.append(handEditor(c));if(c.id!=="PINVBUS")p.append(pinEditor(c))}
  else if(b.property){p.append(valueEditor(c));if(b.second)p.append(valueEditor(c,"second"))}
  if(c.type==="resistor"){const box=node("div");box.id="resistorBands";p.append(box);renderBands(c)}
  const reading=node("p","reading");reading.id="selectedReading";p.append(reading);
  const own=wires.filter(w=>w.a.startsWith(c.id+":")||w.b.startsWith(c.id+":"));
  p.append(button("Eliminar componente",()=>{remember();components=components.filter(x=>x!==c);wires=wires.filter(w=>!own.includes(w));selected=null;draw({note:title(c)+": eliminado con sus cables."})}));
 }else if(selectedWire)p.append(node("b",null,"Cable"),node("p",null,wireName(selectedWire)),button("Quitar este cable",()=>removeWire(selectedWire)));
 else p.textContent="Pulsa una pieza o un cable del banco.";
 components.forEach(x=>{
  const item=node("div","part"),text=node("span",null,title(x)),r=node("small");r.dataset.reading=x.id;text.append(r);
  const see=button("Ver",()=>{selected=x.id;selectedWire=null;draw()},"");see.dataset.focus="v:"+x.id;see.setAttribute("aria-label","Ver "+title(x));
  item.append(text,see);list.append(item);
 });
 if(!components.length)list.append(node("p","empty","Aún no has añadido componentes."));
 $("wiresCount").textContent=wires.length;wires.forEach(w=>cables.append(wireRow(w)));
 if(!wires.length)cables.append(node("p","empty","Aún no hay cables."));
}
/** Lecturas de cada pieza, sin reconstruir el panel: así no se corta el arrastre del deslizador. */
function renderReadings(){
 const ac=mode==="ac",tail=ac?" RMS":"";
 const q=(v,unit)=>v===null?"—":eng(v,unit)+(unit==="W"?"":tail);
 const text=c=>{const r=model.componentReading(lastResult,c,wires);if(!r)return null;
  return c.type==="voltmeter"?q(r.voltage,"V"):c.type==="ammeter"?q(r.current,"A"):c.type==="pin"?pinText(c)+" · "+q(r.voltage,"V")+(r.current?(r.current>0?" · entrega ":" · recibe ")+q(Math.abs(r.current),"A"):""):c.type==="servo"?valueText(c)+" · "+q(r.voltage,"V")+" · "+q(r.current,"A"):c.type==="supply"?(r.current===0?"no entrega corriente":(r.delivers?"entrega ":"recibe ")+q(r.current,"A")+" · "+q(r.power,"W")):q(r.voltage,"V")+" · "+q(r.current,"A")+" · "+q(r.power,"W")};
 const extra=c=>{const o=model.sensorResistance(c),r=model.componentReading(lastResult,c,wires);
  if(r&&c.type==="transistor")return{off:"Cortado: no conduce, como un interruptor abierto.",active:"Conduce a medias.",saturated:"Saturado: conduce como un interruptor cerrado."}[r.region]+" Corriente de base: "+q(r.control.current,"A")+". Colector-emisor: ";
  if(r&&c.type==="potentiometer")return"Entre el cursor y B: "+q(r.control.voltage,"V")+". Entre A y B: ";
  if(r&&c.type==="motor"){const m=model.motorState(lastResult,c);return(m.turning?"Gira"+(m.reverse?" en sentido contrario":"")+": recibe el "+fmt(m.share*100,0)+" % de su tensión nominal. ":"Parado. ")}
  return o===null?"":"Resistencia ahora: "+eng(o,"Ω")+". "};
 components.forEach(c=>{const n=document.querySelector(`[data-reading="${CSS.escape(c.id)}"]`);if(n)n.textContent=text(c)??""});
 const c=components.find(x=>x.id===selected),r=c&&model.componentReading(lastResult,c,wires),box=$("selectedReading");
 if(box)box.textContent=extra(c)+(text(c)??"Sin lectura.");
 $("meterDisplay").textContent=r?(r.voltage===null?"—":fmt(r.voltage,2)+" V"+tail):lastResult.ok&&!c?fmt(sourceVoltage,2)+" V"+tail:"—";
 $("meterLabel").textContent=c?"En "+ref(c):hasBoard()?"Entre "+theBoard().volts+" y GND":"En bornes de la fuente";
}

/* ---------- Controles */
$("layoutOrientation").addEventListener("change",()=>{orientation=$("layoutOrientation").value;draw()});
for(const [id,value] of [["modeDC","dc"],["modeAC","ac"]])$(id).addEventListener("click",()=>{if(mode===value)return;remember();setMode(value);draw()});
$("frequency").addEventListener("change",()=>{remember();frequency=Number($("frequency").value);draw()});
$("sourceVoltage").addEventListener("change",()=>{remember();sourceVoltage=Number($("sourceVoltage").value);draw()});
document.querySelectorAll("[data-add]").forEach(b=>b.addEventListener("click",()=>{const adds={pin:model.BOARDS.arduino,pico:model.BOARDS.pico}[b.dataset.add],there=theBoard();
 if(adds&&there&&adds!==there){draw({note:"En el banco ya hay una placa "+there.name+". Quita antes sus pines, o vacía el banco, para poner la "+adds.name+".",prompt:true});return}
 const pin=adds?freePin(adds):null;if(pin===undefined){draw({note:"Ya están todos los pines en el banco.",prompt:true});return}
 setWhole(false);remember();const c=model.makeComponent(adds?"pin":b.dataset.add,pin?"PIN"+pin:String(next++));components.push(c);selected=c.id;selectedWire=null;draw({note:pin?(adds===model.BOARDS.pico?"Raspberry Pi Pico: en el banco, con el pin "+pin+", que empieza como entrada. ":"Placa Arduino: en el banco, con el pin "+pin+". ")+"Para cablear, pulsa cualquiera de sus pines y después otro terminal.":title(c)+": en el banco. Únela con cables pulsando sus terminales."})}));
$("montageSave").addEventListener("click",saveMontage);$("montageOpen").addEventListener("click",()=>$("montageFile").click());
$("montageFile").addEventListener("change",async()=>{const f=$("montageFile").files[0];$("montageFile").value="";if(f)await openMontage(f)});
$("montageName").addEventListener("change",()=>setName($("montageName").value));
$("emptyOhm").addEventListener("click",()=>loadMontage("tin1-ohm"));
$("undo").addEventListener("click",undo);$("redo").addEventListener("click",redo);
$("clearWires").addEventListener("click",()=>{if(!wires.length)return;remember();wires=[];selectedWire=null;pending=null;draw({note:"Cables borrados. Puedes deshacerlo."})});
$("reset").addEventListener("click",()=>{if(!components.length&&!wires.length)return;remember();setOrigin(null);components=[];wires=[];selected=null;selectedWire=null;pending=null;next=1;draw({note:"Banco vacío. Puedes deshacerlo."})});
document.addEventListener("keydown",e=>{
 const typing=/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)&&e.target.type!=="range";
 if(e.key==="Escape"&&pending){pending=null;draw({note:"Conexión cancelada.",prompt:true});return}
 if(typing||!(e.ctrlKey||e.metaKey)||e.altKey)return;
 const k=e.key.toLowerCase();
 if(k==="z"&&!e.shiftKey){e.preventDefault();undo()}else if(k==="y"||(k==="z"&&e.shiftKey)){e.preventDefault();redo()}
});

/* ---------- Placa Arduino */
let quietTimer=null;
function setArduinoStatus(text){$("arduinoStatus").textContent=text}
function setArduinoConnected(on){$("arduinoConnect").disabled=on;$("arduinoDisconnect").disabled=!on}
function expectReading(){clearTimeout(quietTimer);quietTimer=setTimeout(()=>setArduinoStatus("Placa conectada, pero no llegan lecturas. ¿Has cargado el programa en la placa?"),3000)}
$("arduinoConnect").addEventListener("click",async()=>{
 if(!arduino)arduino=new window.EducAppArduinoSerial.ArduinoSerial({
  onStatus:status=>{
   setArduinoConnected(status==="connected");clearTimeout(quietTimer);
   if(status==="connected"){setArduinoStatus("Placa conectada. Esperando lecturas…");expectReading()}
   else setArduinoStatus(status==="lost"?"Se ha perdido la conexión con la placa. Revisa el cable y vuelve a conectarla.":"Placa desconectada.");
  },
  onData:data=>{setArduinoStatus("Placa conectada: recibiendo lecturas.");expectReading();$("arduinoReading").textContent="A"+data.channel+" · "+data.raw+"/"+data.max+" · "+fmt(data.value*100,1)+" % · "+data.board},
  onError:error=>setArduinoStatus("Lectura descartada: "+error.message)
 });
 try{setArduinoStatus("Elige el puerto de la placa…");await arduino.connect()}
 catch(error){setArduinoConnected(false);setArduinoStatus(error.name==="NotFoundError"?"No has elegido ningún puerto.":error.message)}
});
$("arduinoDisconnect").addEventListener("click",()=>arduino?.disconnect());
$("sketchSource").textContent=window.ArduinoSketch.source;
$("sketchCopy").addEventListener("click",()=>copyText(window.ArduinoSketch.source,$("sketchSource"),"Programa copiado.",$("sketchHint")));
$("sketchDownload").addEventListener("click",()=>{
 download(window.ArduinoSketch.source,window.ArduinoSketch.name,"text/plain");
});

/* ---------- Arranque: ?montaje=<nombre> abre un montaje */
buildMontageBar();draw();renderGuided();
// Quien llega desde Docencia vuelve a la portada con el mismo contexto de navegación.
if(new URLSearchParams(location.search).get("educapp_context")==="f2")document.querySelector("#backLink").search="?educapp_context=f2";
const asked=new URLSearchParams(location.search).get("montaje");
if(asked!==null){
 if(model.listPresets().some(p=>p.id===asked)){loadMontage(asked);history.past=[];$("undo").disabled=true}
 else draw({note:"El enlace pide un montaje que no existe («"+asked.slice(0,40)+"»). Elige uno de la lista."});
}
})();
