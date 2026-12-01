/* ===== Simulador de circuitos neumáticos y catálogo de esquemas característicos =====
   Motor genérico: componentes con vías, cables entre vías (redes), propagación de la presión,
   pilotajes, finales de carrera y estranguladoras. Lo usan el catálogo animado, el simulacro
   de la opción a y, más adelante, el editor libre de circuitos. */
const NCIRC=(function(){
const N=NSYM,K=N.K;
/* ---------- geometría de las vías ---------- */
function portXY(c,p){
 if(c.k==='valve'){const v=N.VALVES[c.type],S=c.S||50;
  if(p==='L')return [c.x-30,c.y+S/2];if(p==='R')return [c.x+v.n*S+30,c.y+S/2];
  const top=p in v.top;return [c.x+v.rest*S+(top?v.top[p]:v.bot[p])*S,top?c.y-14:c.y+S+14]}
 if(c.k==='cyl'){const st=c.stub==null?18:c.stub;return p==='A'?[c.x+16,c.y+c.h+st]:[c.x+c.w-16,c.y+c.h+st]}
 if(c.k==='or'||c.k==='and')return p==='S'?[c.x,c.y-16]:p==='X'?[c.x-52,c.y+15]:[c.x+52,c.y+15];
 if(c.k==='thr')return p==='t'?[c.x,c.y-4]:[c.x,c.y+40];
 return [c.x,c.y]}
const ACT={pulsador:'pulsador',palanca:'palanca',pedal:'pedal',rodillo:'rodillo',neumatico:'pilotaje neumático',electro:'electroimán'};
function nameOf(c){
 if(c.k==='cyl')return c.de?'Cilindro de doble efecto':'Cilindro de simple efecto con retorno por muelle';
 if(c.k==='valve'){let n=N.valveName(c.type,c.act,c.both?c.act:c.ret);if(c.act==='rodillo'&&c.label)n+=' · '+c.label;return n}
 if(c.k==='or')return 'Válvula selectora (función O)';
 if(c.k==='and')return 'Válvula de simultaneidad (función Y)';
 if(c.k==='thr')return 'Válvula estranguladora unidireccional (reguladora de caudal)';
 return c.k}
/* ---------- instancia de simulación ---------- */
function make(def){
 const C={};def.comps.forEach(c=>C[c.id]=Object.assign({S:50},c));
 const par={},f=k=>{if(par[k]===undefined)par[k]=k;while(par[k]!==k){par[k]=par[par[k]];k=par[k]}return k};
 const union=(a,b)=>{const x=f(a),y=f(b);if(x!==y)par[x]=y};
 const wired=new Set();def.wires.forEach(w=>{union(w.a,w.b);wired.add(w.a);wired.add(w.b)});
 const st={pos:{},from:{},t:{},press:{},cyl:{},P:new Set(),slow:def.slow?def.slow.k||.35:1};
 Object.values(C).forEach(c=>{if(c.k==='valve'){const r=N.VALVES[c.type].rest;st.pos[c.id]=st.from[c.id]=r;st.t[c.id]=1}if(c.k==='cyl')st.cyl[c.id]=c.pos0||0});
 const key=(id,p)=>id+':'+p,has=(id,p)=>st.P.has(f(key(id,p)));
 const sources=Object.values(C).filter(c=>c.k==='valve'&&'1' in Object.assign({},N.VALVES[c.type].bot,N.VALVES[c.type].top)&&!wired.has(key(c.id,'1'))).map(c=>key(c.id,'1'));
 function pressure(){
  st.P=new Set(sources.map(f));let ch=true,guard=0;
  const add=k=>{const r=f(k);if(!st.P.has(r)){st.P.add(r);ch=true}};
  while(ch&&guard++<50){ch=false;
   Object.values(C).forEach(c=>{
    if(c.k==='valve')N.VALVES[c.type].sq[st.pos[c.id]].forEach(it=>{if(it[0]!=='a')return;const a=key(c.id,it[1]),b=key(c.id,it[2]);if(st.P.has(f(a)))add(b);if(st.P.has(f(b)))add(a)});
    else if(c.k==='or'){if(has(c.id,'X')||has(c.id,'Y'))add(key(c.id,'S'))}
    else if(c.k==='and'){if(has(c.id,'X')&&has(c.id,'Y'))add(key(c.id,'S'))}
    else if(c.k==='thr'){if(has(c.id,'t'))add(key(c.id,'b'));if(has(c.id,'b'))add(key(c.id,'t'))}
   })}
 }
 function actuated(c,side){
  const a=side==='L'||c.both?c.act:c.ret;
  if(!a||a==='muelle')return false;
  if(a==='neumatico')return has(c.id,side);
  if(a==='rodillo'){const s=c.sensor;if(!s||st.cyl[s.cyl]==null)return false;const p=st.cyl[s.cyl];return s.at>=1?p>=.999:s.at<=0?p<=.001:Math.abs(p-s.at)<.01}
  return !!st.press[c.id+side]}
 function settle(){
  for(let it=0;it<12;it++){pressure();let ch=false;
   Object.values(C).forEach(c=>{if(c.k!=='valve')return;const v=N.VALVES[c.type],Lo=actuated(c,'L'),Ro=actuated(c,'R');let np=st.pos[c.id];
    if(v.n===3)np=Lo&&!Ro?0:Ro&&!Lo?2:1;
    else if(c.ret==='muelle')np=Lo?0:v.rest;
    else if(Lo&&!Ro)np=0;else if(Ro&&!Lo)np=1;
    if(np!==st.pos[c.id]){st.from[c.id]=st.pos[c.id];st.pos[c.id]=np;st.t[c.id]=0;ch=true}});
   if(!ch)break}
  pressure()}
 function dirOf(c){const A=has(c.id,'A'),B=c.de&&has(c.id,'B');return c.de?(A&&!B?1:B&&!A?-1:0):(A?1:-1)}
 /* avanza dt segundos; devuelve true mientras algo se mueve */
 /* estranguladoras unidireccionales: la vía t va hacia el cilindro (antirretorno libre de b a t).
    Si t está en la red de una cámara, frena su escape; si es b, frena su llenado. */
 const slowMap={};
 if(!def.slow)Object.values(C).forEach(c=>{if(c.k!=='cyl')return;(c.de?['A','B']:['A']).forEach(P=>{
  Object.values(C).forEach(T=>{if(T.k!=='thr')return;const k=(T.open||35)/100;
   const fill=P==='A'?1:-1;
   if(f(key(T.id,'t'))===f(key(c.id,P)))slowMap[c.id+(-fill)]=Math.min(slowMap[c.id+(-fill)]||1,k);
   if(f(key(T.id,'b'))===f(key(c.id,P)))slowMap[c.id+fill]=Math.min(slowMap[c.id+fill]||1,k)})})});
 function step(dt){let busy=false;
  Object.keys(st.t).forEach(id=>{if(st.t[id]<1){st.t[id]=Math.min(1,st.t[id]+dt/.2);busy=true}});
  Object.values(C).forEach(c=>{if(c.k!=='cyl')return;const d=dirOf(c);let sp=1/(c.T||1.6);
   if(def.slow&&def.slow.cyl===c.id&&def.slow.dir===d)sp*=st.slow;else if(slowMap[c.id+d])sp*=slowMap[c.id+d];
   const p0=st.cyl[c.id],p1=Math.max(0,Math.min(1,p0+d*sp*dt));if(p1!==p0){st.cyl[c.id]=p1;busy=true}});
  settle();return busy}
 function stateText(){return Object.values(C).filter(c=>c.k==='cyl').map(c=>{const p=st.cyl[c.id],d=dirOf(c);
  return `<b>${c.label||c.id}</b>: ${d>0&&p<1?'avanzando':d<0&&p>0?'retrocediendo':p>=1?'vástago fuera':p<=0?'vástago dentro':'parado a mitad de carrera'}`}).join(' · ')}
 /* ---------- dibujo ---------- */
 function svg(o={}){
  let s='';const W=def.w||600,H=def.h||370;
  def.wires.forEach(w=>{const [ia,pa]=w.a.split(':'),[ib,pb]=w.b.split(':'),a=portXY(C[ia],pa),b=portXY(C[ib],pb),pts=[a,...(w.via||[]),b];
   const on=!o.static&&st.P.has(f(w.a));
   s+=`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${on?K.p:K.ln}" stroke-width="${on?2.6:2}"${w.pilot?' stroke-dasharray="6 4"':''}/>`;
  });
  Object.values(C).forEach(c=>{
   if(c.k==='cyl'){const p=o.static?(c.pos0||0):st.cyl[c.id];s+=N.cylinder({x:c.x,y:c.y,w:c.w,h:c.h,pos:p,spring:!c.de,de:c.de,pBack:!o.static&&has(c.id,'A'),pFront:!o.static&&c.de&&has(c.id,'B'),stub:c.stub==null?18:c.stub})+tag(c.x-8,c.y+c.h/2+4,c.label||c.id,'end',o)}
   else if(c.k==='valve'){const v=N.VALVES[c.type],S=c.S,pos=o.static?v.rest:st.pos[c.id],t=o.static?1:st.t[c.id],from=o.static?v.rest:st.from[c.id],cur=from+(pos-from)*t,dx=(v.rest-cur)*S;
    const lab=(side)=>c.act==='neumatico'||c.ret==='neumatico'?(c.type.startsWith('3/2')?'12':side==='L'?'14':'12'):'';
    s+=N.valve(c.type,{x:c.x,y:c.y,S,pos,from,t,act:c.act,ret:c.both?c.act:c.ret,both:c.both,src:!wired.has(key(c.id,'1')),flow:!o.static,actLab:c.act==='neumatico'?lab('L'):'',retLab:c.ret==='neumatico'?lab('R'):''});
    /* el cable de pilotaje está fijo y el símbolo se desplaza: se une con un tramo elástico */
    ['L','R'].forEach(sd=>{if(dx&&wired.has(key(c.id,sd))){const [px,py]=portXY(c,sd);s+=`<line x1="${px}" y1="${py}" x2="${px+dx}" y2="${py}" stroke="${has(c.id,sd)?K.p:K.ln}" stroke-width="1.8" stroke-dasharray="3 3"/>`}});
    const tg=c.tag||[c.x-36,c.y+12,'end'];s+=tag(tg[0],tg[1],c.label?c.label:c.id,tg[2],o);
    if(c.role&&!o.static)s+=N.TX(c.x+v.n*S/2,c.y+S+38,c.role,{s:11})}
   else if(c.k==='or'||c.k==='and'){const X=!o.static&&has(c.id,'X'),Y=!o.static&&has(c.id,'Y');s+=N.shuttle(c.x,c.y,c.k,{on:{l:X,r:Y},ball:X&&!Y?'r':Y&&!X?'l':'c',out:!o.static&&has(c.id,'S')})+tag(c.x+46,c.y-4,c.label||c.id,'start',o)}
   else if(c.k==='thr'){s+=N.throttle(c.x,c.y,{oneway:true})+tag(c.x+48,c.y+18,c.label||c.id,'start',o)}
  });
  /* marcas de los finales de carrera sobre el cilindro */
  Object.values(C).forEach(c=>{if(c.k==='valve'&&c.sensor){const cy=C[c.sensor.cyl],x=cy.x+cy.w+cy.w*.55*c.sensor.at+8,y=cy.y+cy.h/2,on=!o.static&&actuated(c,'L');
   s+=`<line x1="${x}" y1="${y-16}" x2="${x}" y2="${y-30}" stroke="${on?K.acc:K.mu}" stroke-width="2.2"/><circle cx="${x}" cy="${y-34}" r="4" fill="none" stroke="${on?K.acc:K.mu}" stroke-width="2"/>`+N.TX(x,y-43,c.label,{s:11.5,b:1,c:on?K.acc:K.mu})}});
  return N.svg(W,H,s,def.title)}
 function tag(x,y,t,a,o){return N.TX(x,y,t,{a,s:12.5,b:1,c:o&&o.hide?'transparent':K.acc})}
 settle();
 return {def,C,st,step,settle,svg,stateText,press(id,side,v){st.press[id+side]=v;settle()},
  get manual(){return Object.values(C).filter(c=>c.k==='valve'&&['pulsador','palanca','pedal','electro'].includes(c.act))},
  names:()=>Object.values(C).map(c=>[c.label||c.id,nameOf(c)]),slowMap};
}
/* ---------- catálogo ---------- */
const cylSE=(x=150)=>({id:'1.0',k:'cyl',x,y:30,w:240,h:46,de:false});
const cylDE=(x=150,stub)=>({id:'1.0',k:'cyl',x,y:30,w:240,h:46,de:true,stub});
const V=(id,type,x,y,act,ret,o={})=>Object.assign({id,k:'valve',type,x,y,act,ret},o);
const CATALOG=[
{id:'directoSE',title:'1 · Mando directo de un cilindro de simple efecto',
 comps:[cylSE(),V('1.1','3/2NC',120,210,'pulsador','muelle')],
 wires:[{a:'1.1:2',b:'1.0:A',via:[[195,150],[166,150]]}],
 steps:['En reposo, la válvula 1.1 comunica la vía 2 con el escape 3: la cámara del cilindro no tiene presión y el muelle lo mantiene dentro.','Al pulsar 1.1, la válvula cambia de posición y comunica 1 con 2: el aire entra en la cámara trasera y el cilindro avanza.','Mientras se mantiene pulsado, el vástago se queda fuera.','Al soltar, el muelle de la válvula la devuelve al reposo: 2 se comunica con 3, la cámara se descarga y el muelle del cilindro lo hace retroceder.']},
{id:'directoDE',title:'2 · Mando directo de un cilindro de doble efecto',
 comps:[cylDE(),V('1.1','5/2',210,210,'pulsador','muelle')],
 wires:[{a:'1.1:4',b:'1.0:A',via:[[275,150],[166,150]]},{a:'1.1:2',b:'1.0:B',via:[[295,136],[374,136]]}],
 steps:['En reposo, 1.1 comunica 1 con 2 y 4 con 5: la cámara delantera tiene presión, la trasera escapa y el cilindro está dentro.','Al pulsar 1.1, comunica 1 con 4 y 2 con 3: entra aire por detrás, escapa el de delante y el cilindro avanza.','Al soltar, el muelle devuelve la válvula al reposo y el cilindro retrocede empujado por el aire.']},
{id:'indirectoSE',title:'3 · Mando indirecto de un cilindro de simple efecto',
 comps:[cylSE(),V('1.1','3/2NC',200,180,'neumatico','muelle'),V('1.2','3/2NC',40,280,'pulsador','muelle',{tag:[30,272,'end']})],
 wires:[{a:'1.1:2',b:'1.0:A',via:[[275,140],[166,140]]},{a:'1.2:2',b:'1.1:L',via:[[115,205]],pilot:true}],
 steps:['En reposo, 1.2 no da señal y 1.1 comunica 2 con 3: el cilindro está dentro.','Al pulsar 1.2, su salida 2 pilota la válvula 1.1 (señal 12), que comunica 1 con 2: el cilindro avanza.','Al soltar 1.2 desaparece la señal de pilotaje, el muelle devuelve 1.1 al reposo y el cilindro retrocede.','La válvula 1.1 puede ser grande y estar junto al cilindro; el operario solo maneja la pequeña 1.2.']},
{id:'indirectoDE',title:'4 · Mando indirecto con válvula 5/2 biestable (memoria)',
 comps:[cylDE(),V('1.1','5/2',220,170,'neumatico','neumatico',{tag:[338,166,'start']}),V('1.2','3/2NC',40,280,'pulsador','muelle',{role:'avance',tag:[30,272,'end']}),V('1.3','3/2NC',400,280,'pulsador','muelle',{role:'retroceso',tag:[512,272,'start']})],
 wires:[{a:'1.1:4',b:'1.0:A',via:[[285,140],[166,140]]},{a:'1.1:2',b:'1.0:B',via:[[305,128],[374,128]]},{a:'1.2:2',b:'1.1:L',via:[[115,195]],pilot:true},{a:'1.3:2',b:'1.1:R',via:[[475,195]],pilot:true}],
 steps:['En reposo, 1.1 comunica 1 con 2: la cámara delantera tiene presión y el cilindro está dentro.','Un pulso en 1.2 pilota la entrada 14 de 1.1, que comunica 1 con 4: el cilindro avanza.','Al soltar 1.2 el cilindro sigue fuera: 1.1 es biestable y recuerda la última señal.','Un pulso en 1.3 pilota la entrada 12: 1.1 vuelve a comunicar 1 con 2 y el cilindro retrocede.']},
{id:'dosPuntos',title:'5 · Mando desde dos puntos (función O)',
 comps:[cylSE(151),{id:'1.6',k:'or',x:167,y:150},V('1.2','3/2NC',40,250,'pulsador','muelle',{tag:[30,242,'end']}),V('1.4','3/2NC',250,250,'pulsador','muelle',{tag:[362,242,'start']})],
 wires:[{a:'1.6:S',b:'1.0:A'},{a:'1.2:2',b:'1.6:X',via:[[115,165]]},{a:'1.4:2',b:'1.6:Y',via:[[325,165]]}],
 steps:['En reposo no llega aire a la selectora 1.6 y el cilindro está dentro.','Si se pulsa 1.2, el aire entra por la izquierda de 1.6, la bola tapa la entrada derecha y el aire pasa al cilindro, que avanza.','Si se pulsa 1.4 ocurre lo mismo por la otra entrada.','Al soltar, la cámara se descarga a través de la selectora y del escape de la válvula soltada, y el muelle hace retroceder el cilindro.']},
{id:'dosManos',title:'6 · Mando de seguridad a dos manos (función Y)',
 comps:[cylSE(151),{id:'1.6',k:'and',x:167,y:150},V('1.2','3/2NC',40,250,'pulsador','muelle',{tag:[30,242,'end']}),V('1.4','3/2NC',250,250,'pulsador','muelle',{tag:[362,242,'start']})],
 wires:[{a:'1.6:S',b:'1.0:A'},{a:'1.2:2',b:'1.6:X',via:[[115,165]]},{a:'1.4:2',b:'1.6:Y',via:[[325,165]]}],
 steps:['En reposo, ni 1.2 ni 1.4 dan señal y el cilindro está dentro.','Si se pulsa solo una de las dos, llega aire a una entrada de 1.6, pero no hay salida: el cilindro no se mueve.','Solo si se pulsan 1.2 y 1.4 a la vez, 1.6 da salida y el cilindro avanza.','Al soltar cualquiera de los dos, se corta la salida, la cámara se descarga y el muelle hace retroceder el cilindro.']},
{id:'velocidad',title:'7 · Regulación de la velocidad de avance',
 comps:[{id:'1.0',k:'cyl',x:170,y:30,w:220,h:46,de:true,stub:4},{id:'1.01',k:'thr',x:374,y:96},V('1.1','5/2',220,196,'palanca','muelle')],
 wires:[{a:'1.1:4',b:'1.0:A',via:[[285,132],[186,132]]},{a:'1.01:t',b:'1.0:B'},{a:'1.1:2',b:'1.01:b',via:[[305,150],[374,150]]}],
 slow:{cyl:'1.0',dir:1,k:.35},
 steps:['En reposo, 1.1 comunica 1 con 2: el aire entra libre por el antirretorno de 1.01 en la cámara delantera y el cilindro está dentro.','Al accionar la palanca, 1.1 comunica 1 con 4: el aire entra por detrás y el cilindro avanza.','El aire de la cámara delantera tiene que salir por 1.01: el antirretorno se cierra y pasa por la estrangulación, así que el avance es lento. Cuanto más cerrada, más lento.','Al soltar, el cilindro retrocede a velocidad normal: el aire entra libre por el antirretorno.']},
{id:'retornoAuto',title:'8 · Avance por pulsador y retroceso automático',
 comps:[cylDE(),V('1.1','5/2',220,170,'neumatico','neumatico',{tag:[338,166,'start']}),V('1.2','3/2NC',40,280,'pulsador','muelle',{role:'marcha',tag:[30,272,'end']}),V('1.3','3/2NC',400,280,'rodillo','muelle',{label:'a1',sensor:{cyl:'1.0',at:1},tag:[512,272,'start']})],
 wires:[{a:'1.1:4',b:'1.0:A',via:[[285,140],[166,140]]},{a:'1.1:2',b:'1.0:B',via:[[305,128],[374,128]]},{a:'1.2:2',b:'1.1:L',via:[[115,195]],pilot:true},{a:'1.3:2',b:'1.1:R',via:[[475,195]],pilot:true}],
 steps:['En reposo el cilindro está dentro y la válvula 1.1 comunica 1 con 2.','Al pulsar 1.2 se pilota la entrada 14 de 1.1: el cilindro avanza (A+).','Al llegar al final de su carrera, el vástago pisa el final de carrera a1, que pilota la entrada 12 de 1.1.','1.1 cambia y el cilindro retrocede solo (A−).','Si 1.2 sigue pulsado cuando el vástago llega a a1, la válvula recibe dos señales contrarias y no cambia: el cilindro se queda fuera hasta soltar 1.2. Es el problema de las señales permanentes.']},
{id:'cicloContinuo',title:'9 · Ciclo automático continuo A+ A−',h:395,
 comps:[cylDE(),V('1.1','5/2',240,160,'neumatico','neumatico',{tag:[358,156,'start']}),{id:'1.8',k:'and',x:130,y:220},V('1.2','3/2NC',40,290,'palanca','muelle',{role:'marcha / paro',tag:[30,282,'end']}),V('1.4','3/2NC',200,290,'rodillo','muelle',{label:'a0',sensor:{cyl:'1.0',at:0},tag:[168,282,'end']}),V('1.3','3/2NC',430,290,'rodillo','muelle',{label:'a1',sensor:{cyl:'1.0',at:1},tag:[542,282,'start']})],
 wires:[{a:'1.1:4',b:'1.0:A',via:[[305,130],[166,130]]},{a:'1.1:2',b:'1.0:B',via:[[325,118],[374,118]]},{a:'1.8:S',b:'1.1:L',via:[[130,185]],pilot:true},{a:'1.2:2',b:'1.8:X',via:[[115,250],[78,250]],pilot:true},{a:'1.4:2',b:'1.8:Y',via:[[275,250],[182,250]],pilot:true},{a:'1.3:2',b:'1.1:R',via:[[505,185]],pilot:true}],
 steps:['Con el cilindro dentro, el final de carrera a0 está pisado.','Al poner la palanca 1.2 en marcha, la válvula de simultaneidad 1.8 recibe las dos señales (marcha y a0) y pilota la entrada 14 de 1.1: el cilindro sale (A+).','Al llegar fuera pisa a1, que pilota la entrada 12: el cilindro vuelve (A−).','Al llegar dentro pisa otra vez a0: si la marcha sigue puesta, empieza otro ciclo. Al quitar la marcha, el cilindro termina el ciclo y se para dentro.']},
{id:'parada',title:'10 · Parada intermedia con válvula 5/3',
 comps:[cylDE(),V('1.1','5/3CC',200,200,'palanca','muelle',{both:true,tag:[184,196,'end']})],
 wires:[{a:'1.1:4',b:'1.0:A',via:[[265,150],[166,150]]},{a:'1.1:2',b:'1.0:B',via:[[285,136],[374,136]]}],
 steps:['Sin accionar, los muelles centran la válvula 1.1: todas las vías están cerradas y el cilindro está parado.','Accionando la palanca hacia el lado 14, 1.1 comunica 1 con 4: el cilindro avanza mientras se mantenga accionada.','Al soltarla a mitad de carrera, la válvula vuelve al centro, el aire queda encerrado en las dos cámaras y el cilindro se para donde está.','Accionando hacia el lado 12 comunica 1 con 2 y el cilindro retrocede.']}
];
return {make,CATALOG,nameOf,portXY};
})();
