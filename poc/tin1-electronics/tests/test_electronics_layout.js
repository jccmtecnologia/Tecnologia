"use strict";
/* Geometría del banco y del esquema. La comprobación central es independiente del trazado: reconstruye la conectividad
   a partir de lo dibujado (trazos, puntos de unión y terminales) y la compara con la de los cables. */
const assert=require("node:assert/strict");
const {connectivity,layoutBench,layoutSchematic}=require("../electronics-layout.js");
const M=require("../electronics-model.js");
const EPS=0.01,near=(a,b)=>Math.abs(a-b)<EPS;

function segments(lines){
  const out=[];
  for(const l of lines)for(let i=1;i<l.points.length;i++){
    const a=l.points[i-1],b=l.points[i];
    if(near(a.x,b.x)&&near(a.y,b.y))continue;
    assert.ok(near(a.x,b.x)||near(a.y,b.y),"los trazos son horizontales o verticales");
    out.push({x1:Math.min(a.x,b.x),x2:Math.max(a.x,b.x),y1:Math.min(a.y,b.y),y2:Math.max(a.y,b.y),net:l.net});
  }
  return out;
}
const on=(s,p)=>p.x>=s.x1-EPS&&p.x<=s.x2+EPS&&p.y>=s.y1-EPS&&p.y<=s.y2+EPS;
const isEnd=(s,p)=>(near(p.x,s.x1)&&near(p.y,s.y1))||(near(p.x,s.x2)&&near(p.y,s.y2));
const overlap=(s,t)=>{ // superposición de longitud apreciable
  const w=Math.min(s.x2,t.x2)-Math.max(s.x1,t.x1),h=Math.min(s.y2,t.y2)-Math.max(s.y1,t.y1);
  return w>-EPS&&h>-EPS&&Math.max(w,h)>EPS&&Math.min(w,h)<EPS&&near(s.x2-s.x1,0)===near(t.x2-t.x1,0);
};
const key=(terminals,groupOf)=>{const g=new Map();for(const t of terminals){const k=groupOf(t);if(!g.has(k))g.set(k,[]);g.get(k).push(t);}return[...g.values()].map(v=>v.sort().join(" ")).sort().join(" | ");};

/** Nodos que ve quien mira el dibujo: se unen los trazos que comparten extremo, se superponen o llevan un punto. */
function drawnNets(segs,dots,points){
  const par=segs.map((_,i)=>i),f=i=>par[i]===i?i:(par[i]=f(par[i])),u=(i,j)=>{par[f(i)]=f(j);};
  const ends=s=>[{x:s.x1,y:s.y1},{x:s.x2,y:s.y2}];
  for(let i=0;i<segs.length;i++)for(let j=0;j<i;j++){
    if(overlap(segs[i],segs[j])){u(i,j);continue;}
    // Un extremo que cae sobre otro trazo se lee como unión.
    if(ends(segs[i]).some(p=>on(segs[j],p))||ends(segs[j]).some(p=>on(segs[i],p)))u(i,j);
  }
  for(const d of dots){const t=segs.map((s,i)=>on(s,d)?i:-1).filter(i=>i>=0);t.slice(1).forEach(i=>u(t[0],i));}
  return t=>{const i=segs.findIndex(s=>on(s,points[t]));return i<0?"suelto "+t:f(i);};
}
/** Ningún trazo atraviesa el cuerpo de un componente. */
function noBodyCrossed(segs,bodies,label){
  for(const b of bodies)for(const s of segs)
    assert.ok(!(s.x1<b.x2-1&&s.x2>b.x1+1&&s.y1<b.y2-1&&s.y2>b.y1+1),label+": un cable atraviesa "+b.id);
}
const box=(id,a,b,half)=>a.x===b.x?{id,x1:a.x-half,x2:a.x+half,y1:Math.min(a.y,b.y),y2:Math.max(a.y,b.y)}:{id,x1:Math.min(a.x,b.x),x2:Math.max(a.x,b.x),y1:a.y-half,y2:a.y+half};

function check(components,wires,label){
  const {find,terminals}=connectivity(components,wires);
  const expected=key(terminals,find);
  // Esquema
  const s=layoutSchematic(components,wires),sp={"SRC:0":s.source.terminals[0],"SRC:1":s.source.terminals[1]};
  assert.equal(Object.keys(s.symbols).length,components.length,label+": faltan símbolos en el esquema");
  for(const c of components)s.symbols[c.id].terminals.forEach((p,i)=>{sp[c.id+":"+i]=p;});
  const ss=segments(s.lines);
  assert.equal(key(terminals,drawnNets(ss,s.dots,sp)),expected,label+": el esquema dibuja otro circuito");
  noBodyCrossed(ss,[...components.map(c=>{const q=s.symbols[c.id];return q.axis==="port"?{id:c.id,x1:q.x-22,x2:q.x+22,y1:q.y-11,y2:q.y+11}:box(c.id,sp[c.id+":0"],sp[c.id+":1"],12);}),box("la fuente",sp["SRC:0"],sp["SRC:1"],12)],label+" (esquema)");
  for(const p of Object.values(sp))assert.ok(p.x>0&&p.x<s.width&&p.y>0&&p.y<s.height,label+": fuera del esquema");
  // Cruces sin punto: solo en perpendicular y por el interior de los dos trazos
  for(const d of s.dots)assert.ok(ss.filter(q=>on(q,d)).every(q=>q.net===d.net),label+": un punto une nodos distintos");
  // Toda derivación en T lleva su punto: sin él, se leería como un cruce
  for(const q of ss)for(const e of [{x:q.x1,y:q.y1},{x:q.x2,y:q.y2}])
    if(ss.some(t=>t!==q&&on(t,e)&&!isEnd(t,e)&&!overlap(t,q)))assert.ok(s.dots.some(d=>near(d.x,e.x)&&near(d.y,e.y)),label+": derivación sin punto de unión");
  // Banco
  for(const orientation of ["auto","vertical"]){
    const b=layoutBench(components,wires,orientation),bs=segments(b.routes.filter(Boolean)),tag=label+" (banco "+orientation+")";
    const seenBy=drawnNets(bs,[],b.points);
    assert.equal(key(terminals,seenBy),expected,tag+": el banco dibuja otro circuito");
    const isPin=c=>c.id.startsWith("PIN"),pieces=components.filter(c=>!isPin(c));
    noBodyCrossed(bs,pieces.map(c=>box(c.id,b.points[c.id+":0"],b.points[c.id+":1"],15)),tag);
    for(const c of pieces){const p=b.centres[c.id],q=b.board;
      assert.ok(p.x>q.x&&p.x<q.x+q.width&&p.y>q.y&&p.y<q.y+q.height,tag+": "+c.id+" queda fuera de la protoboard");}
    // Placa Arduino: solo si hay pines; a la izquierda de la protoboard, con cada pin en su zócalo y ningún cable por encima
    assert.equal(Boolean(b.uno),components.some(isPin),tag+": placa Arduino");
    if(b.uno){const u=b.uno;
      assert.ok(u.x+u.width<b.board.x&&u.y+u.height<b.height&&u.y>136,tag+": la placa Arduino pisa otra cosa");
      noBodyCrossed(bs,[{id:"la placa Arduino",x1:u.x,x2:u.x+u.width,y1:u.y+u.edge+1,y2:u.y+u.height-u.edge-1}],tag);
      const named=t=>u.sockets.find(q=>near(q.x,b.points[t].x)&&near(q.y,b.points[t].y))?.name;
      assert.deepEqual([named("SRC:0"),named("SRC:1")],[u.kind==="pico"?"3V3":"5V","GND"],tag);for(const c of components.filter(isPin))assert.equal("PIN"+named(c.id+":0"),c.id,tag);
      for(const q of u.sockets)for(const g of bs)if(g.x1<q.x+9&&g.x2>q.x-9&&g.y1<q.y+9&&g.y2>q.y-9)assert.ok(terminals.some(t=>b.points[t].x===q.x&&b.points[t].y===q.y&&find(t)===g.net),tag+": un cable toca el zócalo "+q.name);
    }
    for(const g of bs)assert.ok(g.x1>0&&g.x2<b.width&&g.y1>0&&g.y2<b.height,tag+": cable fuera del dibujo");
    const keys=Object.values(b.centres).map(p=>p.x+","+p.y);
    assert.equal(new Set(keys).size,keys.length,tag+": componentes superpuestos");
  }
  return s;
}

// 1. Los montajes precargados
for(const {id} of M.listPresets()){const p=M.buildPreset(id);check(p.components,p.wires,id);}

// 2. Reglas de lectura del esquema: en serie con la fuente, horizontal; ramas entre nodos, vertical
const axes=id=>{const p=M.buildPreset(id),s=layoutSchematic(p.components,p.wires).symbols;return Object.fromEntries(Object.entries(s).map(([k,v])=>[k,v.axis]));};
assert.deepEqual(axes("tin1-mixed-a"),{R1:"horizontal",R2:"vertical",R3:"vertical"});
assert.deepEqual(axes("tin1-mixed-b"),{R3:"horizontal",R1:"vertical",R2:"vertical"});
assert.deepEqual(axes("tin1-series"),{R1:"horizontal",R2:"horizontal"});
assert.deepEqual(axes("tin1-parallel"),{R1:"vertical",R2:"vertical"});
assert.deepEqual(axes("tin2-rlc-parallel"),{R1:"vertical",L1:"vertical",C1:"vertical"});

// 3. Banco: la serie avanza por columnas y las ramas en paralelo comparten columna en filas distintas
const bench=id=>{const p=M.buildPreset(id);return layoutBench(p.components,p.wires).centres;};
let c=bench("tin1-series");assert.ok(c.R1.x<c.R2.x);assert.equal(c.R1.y,c.R2.y);
c=bench("tin1-parallel");assert.equal(c.R1.x,c.R2.x);assert.notEqual(c.R1.y,c.R2.y);
c=bench("tin1-mixed-a");assert.ok(c.R1.x<c.R2.x);assert.equal(c.R2.x,c.R3.x);
const ohm=M.buildPreset("tin1-ohm"),ro=layoutBench(ohm.components,ohm.wires).routes.map(r=>r.role);
assert.deepEqual(ro,["plus","minus"],"el color depende del nodo, no del orden");
const rev=layoutBench(ohm.components,[...ohm.wires].reverse()).routes.map(r=>r.role);
assert.deepEqual(rev,["minus","plus"]);

// 4. Casos de construcción y topologías difíciles
const parts=n=>Array.from({length:n},(_,i)=>({id:"X"+i}));
const w=(a,b)=>({a,b});
check([],[],"vacío");
check([],[w("SRC:0","SRC:1")],"fuente en cortocircuito");
check(parts(1),[],"componente suelto");
check(parts(12),[],"doce componentes sueltos");
check(parts(1),[w("SRC:0","X0:0")],"un solo cable");
check(parts(1),[w("X0:0","X0:1")],"componente puenteado y suelto");
check(parts(2),[w("SRC:0","X0:0"),w("X0:1","SRC:1"),w("X0:1","X1:0")],"rama colgante");
check(parts(2),[w("SRC:0","X0:0"),w("X0:1","SRC:1"),w("X1:0","X1:1"),w("X1:0","X0:1")],"componente puenteado en el negativo");
check(parts(3),[w("X0:1","X1:0"),w("X1:1","X2:0"),w("X2:1","X0:0")],"anillo sin fuente");
check(parts(5),[w("SRC:0","X0:0"),w("SRC:0","X1:0"),w("X0:1","X2:0"),w("X1:1","X3:0"),w("X2:1","SRC:1"),w("X3:1","SRC:1"),w("X0:1","X4:0"),w("X1:1","X4:1")],"puente de Wheatstone");
check(parts(4),[w("SRC:0","X0:0"),w("X0:1","X1:0"),w("X1:1","SRC:1"),w("SRC:0","X2:0"),w("X2:1","X3:0"),w("X3:1","SRC:1")],"dos ramas en serie en paralelo");

// 5. Circuitos al azar, conexos o no, con cables redundantes
let seed=20261218;const rnd=n=>{seed=(seed*1103515245+12345)%2147483648;return Math.floor(seed/2147483648*n);};
const N=4000;
for(let k=0;k<N;k++){
  const ps=parts(1+rnd(8)),ts=["SRC:0","SRC:1",...ps.flatMap(p=>[p.id+":0",p.id+":1"])],ws=[];
  for(let i=rnd(2*ps.length+3);i>0;i--){const a=ts[rnd(ts.length)],b=ts[rnd(ts.length)];if(a!==b)ws.push(w(a,b));}
  check(ps,ws,"azar "+k+" "+JSON.stringify(ws.map(q=>q.a+"-"+q.b)));
}
// 6. Piezas con terminal de control (potenciómetro, transistor)
const three=id=>({id,terminals:[0,1,2].map(i=>({id:id+":"+i}))});
check([three("Q1")],[],"transistor suelto");
check([three("Q1")],[w("SRC:0","Q1:2"),w("Q1:1","SRC:1")],"colector al aire");
check([three("Q1")],[w("SRC:0","Q1:0"),w("Q1:0","Q1:2"),w("Q1:1","SRC:1")],"base unida al colector");
check([three("Q1"),three("Q2")],[w("Q1:2","Q2:2")],"dos controles unidos");
for(let k=0;k<N;k++){
  const ps=Array.from({length:1+rnd(7)},(_,i)=>rnd(5)<2?three("X"+i):{id:"X"+i}),ts=["SRC:0","SRC:1",...ps.flatMap(p=>[p.id+":0",p.id+":1",...(p.terminals?[p.id+":2"]:[])])],ws=[];
  for(let i=rnd(2*ps.length+4);i>0;i--){const a=ts[rnd(ts.length)],b=ts[rnd(ts.length)];if(a!==b)ws.push(w(a,b));}
  check(ps,ws,"azar con control "+k+" "+JSON.stringify(ps.map(p=>p.terminals?3:2))+JSON.stringify(ws.map(q=>q.a+"-"+q.b)));
}
// 7. Pines de la placa: un solo terminal, en el zócalo de la placa Arduino
const port=id=>({id,terminals:[{id:id+":0"}]});
check([port("PIN9")],[],"pin suelto");
check([port("PIN9")],[w("PIN9:0","SRC:0")],"pin en el positivo");
check([port("PIN9"),port("PINA0")],[w("PIN9:0","PINA0:0")],"dos pines unidos");
check([port("PIN9"),{id:"X0"}],[w("PIN9:0","X0:0")],"pin con una pieza al aire");
check([port("PIN9"),{id:"X0"}],[w("PIN9:0","X0:0"),w("X0:1","SRC:0")],"pin y pieza al positivo");
check([port("PIN9"),{id:"X0"},{id:"X1"}],[w("PIN9:0","X0:0"),w("X0:1","X1:0"),w("X1:1","SRC:1")],"pin con resistencia y LED");
check([port("PIN9"),port("PINA0"),{id:"X0"}],[w("PIN9:0","X0:0"),w("X0:1","PINA0:0")],"una pieza entre dos pines");
check([port("PIN9"),{id:"X0"}],[w("PIN9:0","X0:0"),w("PIN9:0","X0:1")],"pieza puenteada en un pin");
check([port("PIN9"),{id:"X0"},three("Q1")],[w("PIN9:0","X0:0"),w("X0:1","Q1:2"),w("Q1:1","SRC:1"),w("Q1:0","SRC:0")],"pin a la base por una resistencia");
check([port("PIN9"),three("Q1")],[w("PIN9:0","Q1:2"),w("Q1:0","SRC:0"),w("Q1:1","SRC:1")],"pin a un terminal de control");
for(let k=0;k<N;k++){
  const free=[...M.PINS],ps=Array.from({length:2+rnd(8)},(_,i)=>{const r=rnd(6);return r<2?port("PIN"+free.splice(rnd(free.length),1)[0]):r<3?three("X"+i):{id:"X"+i};}),ts=["SRC:0","SRC:1",...ps.flatMap(p=>p.terminals?p.terminals.map(t=>t.id):[p.id+":0",p.id+":1"])],ws=[];
  for(let i=rnd(2*ps.length+3);i>0;i--){const a=ts[rnd(ts.length)],b=ts[rnd(ts.length)];if(a!==b)ws.push(w(a,b));}
  check(ps,ws,"azar con pines "+k+" "+JSON.stringify(ps.map(p=>p.terminals?p.terminals.length:2))+JSON.stringify(ws.map(q=>q.a+"-"+q.b)));
}
// Raspberry Pi Pico: las mismas reglas con sus 40 patillas
for(let k=0;k<N;k++){
  const free=[...M.BOARDS.pico.pins],ps=[port("PIN"+free.splice(rnd(free.length),1)[0]),...Array.from({length:2+rnd(8)},(_,i)=>{const r=rnd(6);return r<2?port("PIN"+free.splice(rnd(free.length),1)[0]):r<3?three("X"+i):{id:"X"+i};})],ts=["SRC:0","SRC:1",...ps.flatMap(p=>p.terminals?p.terminals.map(t=>t.id):[p.id+":0",p.id+":1"])],ws=[];
  for(let i=rnd(2*ps.length+3);i>0;i--){const a=ts[rnd(ts.length)],b=ts[rnd(ts.length)];if(a!==b)ws.push(w(a,b));}
  check(ps,ws,"azar con la Pico "+k+" "+JSON.stringify(ps.map(p=>p.id))+JSON.stringify(ws.map(q=>q.a+"-"+q.b)));
}
{const s=layoutBench([port("PINGP2")],[]).uno.sockets,fila=top=>s.filter(q=>q.top===top).sort((a,b)=>a.x-b.x).map(q=>q.name).join(" ");
 // Patillas 1 a 20 y 40 a 21 de la hoja de datos; GND en la 3, 8, 13, 18, 23, 28 y 38, y AGND en la 33
 assert.equal(fila(false),"GP0 GP1 GND GP2 GP3 GP4 GP5 GND GP6 GP7 GP8 GP9 GND GP10 GP11 GP12 GP13 GND GP14 GP15");assert.equal(fila(true),"VBUS VSYS GND 3V3_EN 3V3 ADC_VREF GP28 AGND GP27 GP26 RUN GP22 GND GP21 GP20 GP19 GP18 GND GP17 GP16");}
// Los zócalos, en el orden de una placa Uno real
const row=top=>layoutBench([port("PIN9")],[]).uno.sockets.filter(q=>q.top===top&&q.name).sort((a,b)=>a.x-b.x).map(q=>q.name).join(" ");
assert.equal(row(true),"13 12 11 10 9 8 7 6 5 4 3 2 1 0");assert.equal(row(false),"3V3 5V GND VIN A0 A1 A2 A3 A4 A5");
console.log("PASS: esquema y banco dibujan el mismo circuito que los cables en "+M.listPresets().length+" montajes, 25 casos límite y "+4*N+" circuitos al azar.");
