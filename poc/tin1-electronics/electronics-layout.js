(function(root){"use strict";
/**
 * Geometría del banco y del esquema. Las dos vistas salen de la misma conectividad y no comparten coordenadas.
 * Regla común: un trazo solo toca los terminales de su propio nodo eléctrico. Dos trazos de nodos distintos
 * pueden cruzarse en perpendicular, pero nunca se superponen ni pasan por encima de un componente.
 * El pin de una placa tiene un solo terminal (:0) y su id es "PIN9" o "PINA0". En el banco es un zócalo de la placa Arduino, que se
 * (o de la Raspberry Pi Pico, si es "PINGP13") que se
 * dibuja junto a la protoboard en cuanto hay un pin; los bornes de la fuente pasan a ser sus 5 V y GND. En el esquema, una etiqueta.
 * Una pieza puede tener un tercer terminal, de control (:2): el cursor de un potenciómetro o la base de un transistor.
 */
const SRC=["SRC:0","SRC:1"];

const isPort=c=>Boolean(c.terminals)&&c.terminals.length===1;
const terminalsOf=c=>isPort(c)?[c.id+":0"]:[c.id+":0",c.id+":1",...(c.terminals&&c.terminals.length>2?[c.id+":2"]:[])];
const isControl=t=>t.endsWith(":2");
/** Nodos eléctricos (cables unidos). Un interruptor es siempre un componente, esté abierto o cerrado. */
function connectivity(components,wires){
  const parent=new Map();
  const find=t=>{if(!parent.has(t))parent.set(t,t);let r=t;while(parent.get(r)!==r)r=parent.get(r);parent.set(t,r);return r;};
  const terminals=[...SRC,...components.flatMap(terminalsOf)];
  const known=new Set(terminals);
  terminals.forEach(find);
  for(const w of wires){const a=String(w.a),b=String(w.b);if(known.has(a)&&known.has(b)){const x=find(a),y=find(b);if(x!==y)parent.set(x,y);}}
  const members=new Map();
  for(const t of terminals){const n=find(t);if(!members.has(n))members.set(n,[]);members.get(n).push(t);}
  return{find,members,terminals};
}
const idOf=t=>t.slice(0,t.lastIndexOf(":"));
const otherEnd=t=>idOf(t)+(t.endsWith(":0")?":1":":0");

/* ---------------------------------------------------------------- banco */
const BENCH={pitchU:160,pitchV:104,half:30,control:39,srcX:[55,91],srcY:119};
/** Arduino Uno visto desde arriba, con sus dos filas de zócalos en el orden real: la digital, arriba; alimentación y analógica, abajo. */
const UNO={x:18,width:462,height:196,pitch:27,edge:17};
const DIGITAL=["13","12","11","10","9","8","7","6","5","4","3","2","1","0"],POWER=["","","3V3","5V","GND","","VIN"],ANALOG=["A0","A1","A2","A3","A4","A5"];
/** Zócalos de la placa: {name, x, y, top}. Sin nombre, solo son dibujo. */
function unoSockets(y){
  const right=UNO.x+UNO.width-22,p=UNO.pitch,bottom=y+UNO.height-UNO.edge;
  return[...DIGITAL.map((name,i)=>({name,x:right-(13-i)*p-(i<6?12:0),y:y+UNO.edge,top:true})),
    ...POWER.map((name,i)=>({name,x:right-5*p-20-(7-i)*p,y:bottom,top:false})),...ANALOG.map((name,i)=>({name,x:right-(5-i)*p,y:bottom,top:false}))];
}

/** Raspberry Pi Pico con el USB a la izquierda y los componentes a la vista: patillas 40 a 21 arriba y 1 a 20 abajo. */
const PICO={x:18,width:655,height:196,pitch:31,edge:17};
const PICO_TOP=["VBUS","VSYS","GND","3V3_EN","3V3","ADC_VREF","GP28","AGND","GP27","GP26","RUN","GP22","GND","GP21","GP20","GP19","GP18","GND","GP17","GP16"];
const PICO_BOTTOM=["GP0","GP1","GND","GP2","GP3","GP4","GP5","GND","GP6","GP7","GP8","GP9","GND","GP10","GP11","GP12","GP13","GND","GP14","GP15"];
function picoSockets(y){
  const at=i=>PICO.x+42+i*PICO.pitch;
  return[...PICO_TOP.map((name,i)=>({name,x:at(i),y:y+PICO.edge,top:true})),...PICO_BOTTOM.map((name,i)=>({name,x:at(i),y:y+PICO.height-PICO.edge,top:false}))];
}
const isPicoPort=id=>/^PINGP/.test(id);

function layoutBench(components,wires,orientation="auto"){
  const vertical=orientation==="vertical";
  const {find,members}=connectivity(components,wires);
  const plus=find("SRC:0"),minus=find("SRC:1");
  const wired=new Set(),ports=new Set(components.filter(isPort).map(c=>c.id)),pieces=components.filter(c=>!ports.has(c.id)),terminalsById=new Map(components.map(c=>[c.id,terminalsOf(c)]));
  for(const w of wires){wired.add(idOf(String(w.a)));wired.add(idOf(String(w.b)));}

  const onBoard=t=>SRC.includes(t)||ports.has(idOf(t)); // terminal de la fuente o de la placa, no de una pieza de la protoboard
  const toRight=t=>t.endsWith(":1");

  // Columnas: distancia al positivo de la fuente a través de los nodos intermedios; lo que no llega a él, distancia a un pin de la placa.
  const depth=new Map();
  for(const start of [[plus],[...ports].map(id=>find(id+":0")).filter(n=>n!==minus)]){
    let front=[];
    const reach=(n,k)=>{for(const m of members.get(n)){const id=idOf(m);if(!onBoard(m)&&!depth.has(id)){depth.set(id,k);front.push(id);}}};
    for(const n of start)reach(n,0);
    while(front.length){const now=front;front=[];for(const id of now)for(const t of terminalsById.get(id)){const n=find(t);if(n!==plus&&n!==minus)reach(n,depth.get(id)+1);}}
  }
  let extra=depth.size?Math.max(...depth.values())+1:0,count=0;
  for(const c of pieces)if(!depth.has(c.id)){
    if(wired.has(c.id)&&count){extra++;count=0;}
    depth.set(c.id,extra);count++;
    if(wired.has(c.id)||count===4){extra++;count=0;}
  }
  const layers=[];
  for(const c of pieces)(layers[depth.get(c.id)]??=[]).push(c.id);
  for(let i=0;i<layers.length;i++)layers[i]??=[];
  const maxBranches=Math.max(1,...layers.map(l=>l.length));

  // Un carril por nodo: los cables del mismo nodo pueden compartirlo; los de nodos distintos, nunca.
  const nets=[minus,...(plus!==minus?[plus]:[])];
  for(const w of wires)for(const t of [String(w.a),String(w.b)]){const n=find(t);if(!nets.includes(n))nets.push(n);}
  const lane=new Map(nets.map((n,i)=>[n,i]));
  // Con placa Arduino, la protoboard se desplaza a su derecha. Los cables de la fila de abajo la rodean: un nivel y un canal por nodo.
  const topStep=9,level=n=>152+lane.get(n)*topStep,levels=152+nets.length*topStep;
  const pico=[...ports].some(isPicoPort); // `uno` es la placa que haya; `kind` dice cuál
  const uno=ports.size?{...(pico?PICO:UNO),kind:pico?"pico":"arduino",y:levels+14,sockets:(pico?picoSockets:unoSockets)(levels+14)}:null,socket=name=>uno.sockets.find(q=>q.name===name);
  const socketOf=t=>t==="SRC:0"?socket(pico?"3V3":"5V"):t==="SRC:1"?socket("GND"):socket(idOf(t).slice(3));
  const below=[];if(uno)for(const t of [...SRC,...components.filter(c=>ports.has(c.id)).map(c=>c.id+":0")].map(t=>({n:find(t),q:socketOf(t)})).filter(t=>!t.q.top).sort((a,b)=>b.q.x-a.q.x))if(nets.includes(t.n)&&!below.includes(t.n))below.push(t.n);
  const left=uno?uno.x+uno.width+22+below.length*topStep:105,channel=n=>uno.x+uno.width+12+below.indexOf(n)*topStep,under=n=>uno.y+uno.height+12+below.indexOf(n)*topStep;
  const top0=vertical?left+13:152,step=Math.min(9,(BENCH.pitchU-2*BENCH.half-24)/nets.length);
  const boardY=Math.max(180,(vertical&&!uno?0:levels)+6);
  const row0=vertical?top0+nets.length*topStep+62:boardY+92;
  const u0=vertical?boardY+120:left+145;
  const uOf=k=>u0+k*BENCH.pitchU;

  const centres={},place={};let shifted=false;
  layers.forEach((ids,k)=>{
    const v=slot=>row0+(slot+(maxBranches-ids.length)/2)*BENCH.pitchV;
    // Si un terminal queda a la misma altura que otro de distinto nodo en la columna anterior, se desplaza la columna.
    const clash=k>0&&!shifted&&ids.some((id,s)=>layers[k-1].some(p=>Math.abs(place[p].v-v(s))<1&&find(p+":1")!==find(id+":0")));
    shifted=clash;
    ids.forEach((id,s)=>{place[id]={u:uOf(k),v:v(s)+(clash?BENCH.pitchV/4:0),k};});
  });
  const xy=(u,v)=>vertical?{x:v,y:u}:{x:u,y:v};
  const points={"SRC:0":{x:BENCH.srcX[0],y:BENCH.srcY},"SRC:1":{x:BENCH.srcX[1],y:BENCH.srcY}};
  if(uno)for(const t of [...SRC,...[...ports].map(id=>id+":0")]){const q=socketOf(t);points[t]={x:q.x,y:q.y};if(!SRC.includes(t))centres[idOf(t)]={x:q.x,y:q.y};}
  for(const c of pieces){const p=place[c.id];centres[c.id]=xy(p.u,p.v);points[c.id+":0"]=xy(p.u-BENCH.half,p.v);points[c.id+":1"]=xy(p.u+BENCH.half,p.v);if(terminalsOf(c).length>2)points[c.id+":2"]=xy(p.u,p.v-BENCH.control);}
  const vAt=t=>place[idOf(t)].v-(isControl(t)?BENCH.control:0); // el de control sale por encima de la pieza, a una altura propia

  const laneU=(corridor,n)=>uOf(corridor)-BENCH.half-12-lane.get(n)*step;
  const laneV=n=>top0+lane.get(n)*topStep;
  const toTop=(t,n)=>{ // del terminal al carril general del nodo
    if(uno&&onBoard(t)){ // de la fila de arriba sale hacia arriba; de la de abajo, rodeando la placa. Nunca pasa por encima de ella
      const s=points[t],out=socketOf(t).top?[s,{x:s.x,y:level(n)}]:[s,{x:s.x,y:under(n)},{x:channel(n),y:under(n)},{x:channel(n),y:level(n)}];
      return vertical?[...out,{x:laneV(n),y:level(n)}]:out;
    }
    if(SRC.includes(t)){const s=points[t];if(!vertical)return[s,{x:s.x,y:laneV(n)}];const y=n===minus?146:155;return[s,{x:s.x,y},{x:laneV(n),y}];}
    const p=place[idOf(t)],k=p.k+(toRight(t)?1:0),u=laneU(k,n);
    return[points[t],xy(u,vAt(t)),xy(u,laneV(n))];
  };
  const routes=wires.map(w=>{
    const a=String(w.a),b=String(w.b);if(!points[a]||!points[b])return null;
    const n=find(a);
    if(!onBoard(a)&&!onBoard(b)){
      const pa=place[idOf(a)],pb=place[idOf(b)],ka=pa.k+(toRight(a)?1:0),kb=pb.k+(toRight(b)?1:0);
      if(ka===kb){const u=laneU(ka,n);return{net:n,points:[points[a],xy(u,vAt(a)),xy(u,vAt(b)),points[b]]};}
    }
    return{net:n,points:[...toTop(a,n),...toTop(b,n).reverse()]};
  });
  const role=n=>n===plus?"plus":n===minus?"minus":"mid"+((lane.get(n)-2)%3);
  routes.forEach(r=>{if(r)r.role=role(r.net);});

  const uEnd=uOf(Math.max(1,layers.length))-10,vEnd=row0+(maxBranches-1)*BENCH.pitchV+(shifted?26:0)+78,least=uno?400:690;
  const board=vertical?{x:left,y:boardY,width:Math.max(least,vEnd-left),height:Math.max(370,uEnd+30-boardY)}
    :{x:left,y:boardY,width:Math.max(least,uEnd+20-left),height:Math.max(330,vEnd-boardY)};
  return{centres,points,routes,axis:vertical?"vertical":"horizontal",board,uno,
    layers:layers.length,maxBranches,layerOf:Object.fromEntries(depth),
    width:Math.max(900,board.x+board.width+(uno?20:105)),height:Math.max(board.y+board.height,uno?under(below[below.length-1])||uno.y+uno.height:0)+30};
}

/* ---------------------------------------------------------------- esquema */
const SCH={x0:70,top:60,half:34,pitchX:120,column:130,pitchY:98,body:190};

/**
 * Esquema de mallas: la fuente a la izquierda; lo que está en serie con ella, en horizontal;
 * cada rama entre dos nodos, en su propia columna vertical. Los puntos marcan las uniones.
 * Un pin de la placa es una etiqueta: encima de su rama o, si su nodo tiene más uniones, colgada de la fila.
 * Una pieza con terminal de control va siempre en vertical, con el control a la izquierda.
 */
function layoutSchematic(components,wires){
  const {find,members}=connectivity(components,wires);
  const deg=n=>members.get(n).length;
  const symbols={},lines=[],dots=[],opens=[],seen=new Set();
  const ports=new Set(components.filter(isPort).map(c=>c.id)),isPortT=t=>ports.has(idOf(t));
  const controlled=new Set(components.filter(c=>terminalsOf(c).length>2).map(c=>c.id)),forced=new Set();
  /** Nodo que se dibuja como una fila: tres o más terminales, uno de control, o el final de lo que va en serie con la fuente. */
  const isJoint=n=>deg(n)>=3||(deg(n)===2&&(forced.has(n)||members.get(n).some(m=>isControl(m)||isPortT(m))));
  const line=(net,...points)=>{if(points.length>1)lines.push({net,points});};
  const put=(id,x,y,axis,firstTerminal)=>{
    const d=SCH.half,ends=axis==="vertical"?[{x,y:y-d},{x,y:y+d}]:[{x:x-d,y},{x:x+d,y}];
    const flip=firstTerminal.endsWith(":1");
    symbols[id]={x,y,axis,flip,terminals:[...(flip?[ends[1],ends[0]]:ends),...(controlled.has(id)?[{x:x-d,y}]:[])]};return ends;
  };
  // Recorre componentes en serie desde un terminal hasta una unión, un extremo libre o la fuente.
  const walk=(from,row=false)=>{
    const items=[];let t=from;
    for(;;){
      const n=find(t);if(deg(n)!==2||isJoint(n))return{items,net:n};
      const other=members.get(n).find(m=>m!==t);
      if(SRC.includes(other))return{items,net:n,source:true};
      const id=idOf(other);if(row&&controlled.has(id)){forced.add(n);return{items,net:n};}
      if(seen.has(id))return{items,net:n,closed:true};
      seen.add(id);items.push({id,first:other});t=otherEnd(other);
    }
  };

  /** Etiqueta de un pin. `up`: queda por encima de su terminal. */
  const label=(id,x,y,up)=>{symbols[id]={x,y:up?y-14:y+14,axis:"port",flip:!up,terminals:[{x,y}]};seen.add(id);};
  const VIRTUAL={}; // fila sin dibujo: deja sitio encima del negativo cuando el positivo de la fuente no reparte

  let right=SCH.x0,bottom=SCH.top;
  /** Dibuja uniones (filas) y ramas (columnas) a partir de x. `fixed` trae las filas que ya toca la fuente. */
  function drawBranches(chains,xStart,start,last,yStart,reach,portIds=[]){
    const portNet=id=>find(id+":0");
    // Un pin con una sola rama se pone en el extremo de ella
    const capped=new Map();
    for(const id of portIds){const n=portNet(id);if(deg(n)!==2)continue;const ch=chains.find(c=>(c.a===n)!==(c.b===n)&&!capped.has(c));if(ch)capped.set(ch,{id,net:n});}
    const controlNet=it=>controlled.has(it.id)?find(it.id+":2"):null;
    // Control unido a una sola rama: se lleva directamente hasta la pieza, sin fila propia, si la rama baja desde la misma altura o más arriba
    const direct=new Map(),rowed=new Set();
    for(const q of chains)for(const it of q.items){
      const n=controlNet(it);if(n===null||deg(n)!==2||direct.has(q))continue;
      const r=chains.find(c=>c!==q&&(c.a===n)!==(c.b===n)&&!c.items.some(x=>controlled.has(x.id))&&![...direct.values()].some(d=>d.rama===c));
      if(r)direct.set(q,{rama:r,id:it.id,net:n});
    }
    let joints,order,level;
    for(;;){
    joints=new Set();order=[];
    const plain=n=>[...direct.values(),...capped.values()].some(d=>d.net===n);
    for(const ch of chains){
      for(const n of [ch.a,ch.b])if((isJoint(n)||ch.ring)&&!plain(n))joints.add(n);
      for(const it of ch.items){const n=controlNet(it);if(n!==null&&deg(n)>=2&&!plain(n))joints.add(n);}
    }
    for(const n of [start,last])if(n===VIRTUAL||(n!==null&&isJoint(n)))joints.add(n);
    for(const id of portIds){const n=portNet(id);if(deg(n)>=2&&!plain(n))joints.add(n);}
    const visit=n=>{if(n===null||!joints.has(n)||order.includes(n))return;order.push(n);};
    visit(start);
    for(let i=0;i<=order.length;i++){
      if(i===order.length){const rest=[...joints].find(n=>!order.includes(n)&&n!==last);if(rest===undefined)break;visit(rest);}
      const n=order[i];
      for(const ch of chains){if(ch.a===n&&ch.b!==last)visit(ch.b);if(ch.b===n&&ch.a!==last)visit(ch.a);}
    }
    if(last!==null&&last!==start)visit(last);
    level=new Map(order.map((n,i)=>[n,i]));
    // Cada rama se orienta desde su unión superior; los extremos libres quedan abajo.
    for(const ch of chains){
      const la=level.has(ch.a)?level.get(ch.a):Infinity,lb=level.has(ch.b)?level.get(ch.b):Infinity;
      if(lb<la){[ch.a,ch.b]=[ch.b,ch.a];ch.items=ch.items.map(it=>({id:it.id,first:otherEnd(it.first)})).reverse();}
      ch.upper=Math.min(la,lb);
    }
    const turn=ch=>{[ch.a,ch.b]=[ch.b,ch.a];ch.items=ch.items.map(it=>({id:it.id,first:otherEnd(it.first)})).reverse();};
    for(const [ch,cap] of capped){ // el pin, arriba si hay una fila por encima; si no, abajo
      cap.top=false;if(ch.upper!==Infinity&&ch.upper>0){if(ch.a!==cap.net)turn(ch);ch.upper--;cap.top=true;}
    }
    for(const [q,d] of direct)if(capped.has(d.rama)&&q.upper!==Infinity){const ch=d.rama;if(ch.a!==capped.get(ch).net)turn(ch);ch.upper=q.upper;capped.get(ch).top=true;}
    const loose=[...capped].find(([ch])=>ch.upper===Infinity&&![...direct.values()].some(d=>d.rama===ch));
    if(loose){capped.delete(loose[0]);continue;}
    const wrong=[...direct].find(([q,d])=>q.upper===Infinity||d.rama.upper>q.upper);
    if(!wrong)break;
    direct.delete(wrong[0]);
    }
    chains.sort((p,q)=>p.upper-q.upper);
    // Lo que se une a un control, a la izquierda de su pieza: así el hilo no cruza la columna
    for(const q of [...chains]){
      const nets=q.items.map(controlNet).filter(n=>n!==null&&deg(n)>=2);if(!nets.length)continue;
      const near=chains.filter(c=>c!==q&&!c.items.some(x=>controlled.has(x.id))&&nets.some(n=>c.a===n||c.b===n)&&(chains.indexOf(c)>chains.indexOf(q)||direct.get(q)?.rama===c));
      near.sort((c,d)=>(direct.get(q)?.rama===c)-(direct.get(q)?.rama===d));
      for(const c of near){chains.splice(chains.indexOf(c),1);chains.splice(chains.indexOf(q),0,c);}
    }
    const tail=new Map(); // extremo inferior de las ramas que van directas a un control
    const lift=ch=>capped.has(ch)&&capped.get(ch).top?32:0,need=ch=>ch.items.length*SCH.pitchY+34+(capped.has(ch)?32:0);
    const y=[yStart];
    order.forEach((n,i)=>{
      let gap=Math.max(70,...chains.filter(c=>c.upper===i||(i===0&&c.upper===Infinity)).map(need));
      if(i===order.length-2&&n!==last&&last!==null&&start!==null&&start!==last)gap=Math.max(gap,SCH.top+SCH.body-y[i]);
      y[i+1]=y[i]+gap;
    });
    const yOf=n=>y[level.get(n)];
    const touch=new Map(order.map(n=>[n,[...(reach.get(n)||[])]]));
    let x=xStart;
    for(const ch of chains){
      const hanging=ch.upper===Infinity,y0=hanging?yStart:y[ch.upper],gapTop=order.length?14:6,extra=ch.items.filter(it=>controlled.has(it.id)).length;
      if(extra)x+=30+10*extra;
      let net=ch.a,prev=hanging?null:{x,y:y0},yc=y0;
      if(lift(ch)){prev={x,y:y0+36};label(capped.get(ch).id,x,y0+36,true);}
      else if(hanging){opens.push({x,y:y0+gapTop});prev={x,y:y0+gapTop};}
      else touch.get(ch.a).push(x);
      ch.items.forEach((it,i)=>{
        yc=y0+20+lift(ch)+SCH.half+i*SCH.pitchY;
        const ends=put(it.id,x,yc,"vertical",it.first);
        line(net,prev,ends[0]);prev=ends[1];net=find(otherEnd(it.first));
        const cn=controlNet(it);if(cn===null)return;
        const from={x:x-SCH.half,y:yc},lane=x-SCH.half-6-10*ch.items.slice(0,i+1).filter(q=>controlled.has(q.id)).length,d=direct.get(ch);
        if(deg(cn)<2){const e={x:from.x-14,y:yc};line(cn,from,e);opens.push(e);}
        else if(d&&d.id===it.id){const r=tail.get(d.rama),yl=d.rama.upper<ch.upper?yc:Math.max(r.end,yc);line(cn,r.prev,{x:r.x,y:yl},...(yl===yc?[]:[{x:lane,y:yl},{x:lane,y:yc}]),from);bottom=Math.max(bottom,yl);}
        else{line(cn,from,{x:lane,y:yc},{x:lane,y:yOf(cn)});touch.get(cn).push(lane);}
      });
      const end=yc+SCH.half+14;
      if(capped.has(ch)&&!capped.get(ch).top){line(net,prev,{x,y:end});label(capped.get(ch).id,x,end,false);bottom=Math.max(bottom,end+28);}
      else if(ch.a===ch.b&&level.has(ch.a)){ // los dos extremos en la misma unión
        line(net,prev,{x,y:end},{x:x+90,y:end},{x:x+90,y:y0});touch.get(ch.a).push(x+90);x+=SCH.column;
      }else if(level.has(ch.b)){line(net,prev,{x,y:yOf(ch.b)});touch.get(ch.b).push(x);}
      else if([...direct.values()].some(d=>d.rama===ch))tail.set(ch,{x,prev,end});
      else{line(net,prev,{x,y:end});opens.push({x,y:end});}
      bottom=Math.max(bottom,end,level.has(ch.b)?yOf(ch.b):0);right=Math.max(right,x);
      x+=SCH.column;
    }
    const caps=new Set([...capped.values()].map(c=>c.id));
    for(const id of portIds){
      const n=portNet(id);if(caps.has(id)||!level.has(n))continue;
      line(n,{x,y:yOf(n)},{x,y:yOf(n)+22});label(id,x,yOf(n)+22,false);touch.get(n).push(x);bottom=Math.max(bottom,yOf(n)+50);right=Math.max(right,x);x+=80;
    }
    for(const n of order){
      const xs=[...new Set(touch.get(n))].sort((p,q)=>p-q);
      if(xs.length>1)line(n,{x:xs[0],y:yOf(n)},{x:xs[xs.length-1],y:yOf(n)});
      xs.slice(1,-1).forEach(px=>dots.push({x:px,y:yOf(n),net:n}));
      bottom=Math.max(bottom,yOf(n));right=Math.max(right,xs[xs.length-1]??0);
    }
    return{yOf:n=>level.has(n)?yOf(n):undefined};
  }
  function chainsOf(ids){
    const out=[];
    for(const id of ids){
      if(seen.has(id))continue;seen.add(id);
      const fwd=walk(id+":1"),back=walk(id+":0");
      out.push({items:[...back.items.map(it=>({id:it.id,first:otherEnd(it.first)})).reverse(),{id,first:id+":0"},...fwd.items],
        a:fwd.closed?fwd.net:back.net,b:fwd.net,ring:Boolean(fwd.closed)});
    }
    return out;
  }
  // Islas: conjuntos de componentes unidos entre sí.
  const islandOf=startTerms=>{
    const ids=new Set(),q=[...startTerms],done=new Set();
    while(q.length){const n=find(q.pop());if(done.has(n))continue;done.add(n);
      for(const t of members.get(n)){const id=idOf(t);if(id==="SRC"){q.push(...SRC);continue;}if(!ids.has(id)){ids.add(id);q.push(id+":0",...(ports.has(id)?[]:[id+":1"]),...(controlled.has(id)?[id+":2"]:[]));}}}
    return ids;
  };

  // --- malla de la fuente
  const {x0,top,half}=SCH;
  const row=(items,y,net)=>{ // componentes en horizontal desde la fuente; devuelve dónde sigue el hilo
    let prev={x:x0,y},n=net;
    items.forEach((it,i)=>{const e=put(it.id,x0+70+half+i*SCH.pitchX,y,"horizontal",it.first);line(n,prev,e[0]);prev=e[1];n=find(otherEnd(it.first));});
    return{prev,net:n};
  };
  const main=islandOf(SRC),up=walk("SRC:0",true);
  let low=top+SCH.body;
  if(up.source){ // una sola malla: todo en serie con la fuente
    const r=row(up.items,top,find("SRC:0")),xe=Math.max(r.prev.x+50,x0+150);
    line(r.net,r.prev,{x:xe,y:top},{x:xe,y:low},{x:x0,y:low});right=xe;
  }else{
    const down=walk("SRC:1",true),T=up.net,B=down.net;
    const chains=chainsOf([...components.map(c=>c.id)].filter(id=>main.has(id)&&!ports.has(id))),mainPorts=[...ports].filter(id=>main.has(id));
    const xj=x0+70+Math.max(up.items.length,down.items.length)*SCH.pitchX+20;
    const upper=isJoint(T)&&T!==B,reach=new Map();
    const xEnd=n=>n?x0+70+2*half+(n-1)*SCH.pitchX:x0;
    if(upper)reach.set(T,[xEnd(up.items.length)]);
    if(isJoint(B))reach.set(B,[xEnd(down.items.length),...(T===B?[xj]:[])]);
    const spare=!upper&&T!==B&&isJoint(B)&&mainPorts.length>0;
    const start=upper?T:spare?VIRTUAL:(isJoint(B)?B:null),last=(upper||spare)&&isJoint(B)?B:null;
    const drawn=drawBranches(chains,T===B?xj+SCH.column:xj,start,last,upper||spare?top:low,reach,mainPorts);
    if(isJoint(B))low=drawn.yOf(B);
    const r=row(up.items,top,find("SRC:0")),s=row(down.items,low,find("SRC:1"));
    if(T===B)line(r.net,r.prev,{x:xj,y:top},{x:xj,y:low});
    else if(deg(T)===1){const e={x:r.prev.x+24,y:top};line(r.net,r.prev,e);opens.push(e);}
    if(deg(B)===1){const e={x:s.prev.x+24,y:low};line(s.net,s.prev,e);opens.push(e);}
    right=Math.max(right,r.prev.x+24,s.prev.x+24);
  }
  const ys=(top+low)/2;
  const source={x:x0,y:ys,terminals:[{x:x0,y:ys-half},{x:x0,y:ys+half}]};
  line(find("SRC:0"),source.terminals[0],{x:x0,y:top});
  line(find("SRC:1"),source.terminals[1],{x:x0,y:low});
  bottom=Math.max(bottom,low);

  // --- componentes que todavía no llegan a la fuente
  for(const c of components){
    if(seen.has(c.id))continue;
    const ids=[...islandOf([c.id+":0"])],own=ids.filter(id=>ports.has(id)),alone=own.length===1&&ids.length===1;
    if(alone){const x=right+SCH.column,e={x,y:top+62};label(c.id,x,top+36,true);line(find(c.id+":0"),{x,y:top+36},e);opens.push(e);right=x;bottom=Math.max(bottom,e.y);continue;}
    drawBranches(chainsOf(ids.filter(id=>!ports.has(id))),right+SCH.column,null,null,top,new Map(),own);
  }
  return{symbols,lines,dots,opens,source,width:right+110,height:bottom+60};
}

const api={PICO_TOP,PICO_BOTTOM,connectivity,layoutBench,layoutSchematic};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
root.ElectronicsLayout=api;
})(typeof globalThis!=="undefined"?globalThis:this);
