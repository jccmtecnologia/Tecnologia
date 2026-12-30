"use strict";
/* Puente entre la placa virtual (A1) y el circuito (E1). Referencia independiente: un pin equivale a un cable a 5 V o a GND, o a
   una resistencia interna; el PWM, a la media de 255 tramos calculados uno a uno; y las prácticas, a sus fórmulas. */
const assert=require("node:assert/strict");
const M=require("../electronics-model.js"),L=require("../motor/puente/puente.js"),S=require("../motor/e1/calculo.js"),P=require("../motor/a1/programa.js"),R=require("../motor/a1/ejecucion.js"),Programs=require("../programas/programas.js");
const board=require("../motor/a1/placas.js").listBoardProfiles()[0];
const near=(a,b,t,m)=>assert.ok(Math.abs(a-b)<=t,m+": "+a+" y no "+b),w=(a,b)=>({a,b}),codes=o=>o.diagnostics.map(d=>d.code);
const part=(type,id,value)=>{const c=M.makeComponent(type,id);if(type==="led")M.setColor(c,value);else if(typeof value==="boolean")c.enabled=value;else if(value!==undefined)c.value=value;return c;};
const out=(name,level,more={})=>({name,mode:"OUTPUT",used:true,level,duty:null,tone:null,pulse:null,...more}),inp=(name,mode="INPUT")=>({...out(name,0),mode});
const join=(components,wires)=>M.link({components,wires},board);

// 1. Un pin es un cable a 5 V, un cable a GND, 35 kΩ a 5 V o nada: circuitos al azar, con y sin pines
let seed=99;const rnd=n=>{seed=(seed*1103515245+12345)%2147483648;return Math.floor(seed/2147483648*n);},pick=a=>a[rnd(a.length)];
let solved=0,shorts=0;
for(let k=0;k<3000;k++){
 const names=["PIN3","PIN5","PINA0"].slice(0,1+rnd(3)),states=names.map(()=>pick(["high","low","pullup","input"])),parts=[];
 for(let i=0;i<2+rnd(5);i++)parts.push(pick([()=>part("resistor","R"+i,pick([100,470,1000,10000])),()=>part("resistor","R"+i,pick([220,4700])),()=>part("led","D"+i,pick(["rojo","azul"])),()=>part("switch","S"+i,Boolean(rnd(2))),()=>part("voltmeter","V"+i)])());
 const pins=names.map(n=>part("pin",n)),ts=["SRC:0","SRC:1",...names.map(n=>n+":0"),...parts.flatMap(p=>p.terminals.map(t=>t.id))],wires=[];
 for(let i=parts.length*2;i>0;i--){const a=pick(ts),b=pick(ts);if(a!==b&&!wires.some(x=>(x.a===a&&x.b===b)||(x.a===b&&x.b===a)))wires.push(w(a,b));}
 if(!wires.length)continue;
 const o=join([...pins,...parts],wires).solve(names.map((n,i)=>states[i]==="high"?out(M.boardPin(n),1):states[i]==="low"?out(M.boardPin(n),0):inp(M.boardPin(n),states[i]==="pullup"?"INPUT_PULLUP":"INPUT")));
 // El mismo circuito sin pines: cada uno, sustituido por un interruptor cerrado, una resistencia o un voltímetro
 const same=names.map((n,i)=>states[i]==="pullup"?part("resistor",n,35000):states[i]==="input"?part("voltmeter",n):part("switch",n,true)),to=i=>states[i]==="high"||states[i]==="pullup"?"SRC:0":"SRC:1";
 const r=S.solve(M.toCircuit({components:[...same,...parts],wires:[...wires,...names.map((n,i)=>w(n+":1",to(i)))],sourceVoltage:5}));
 const tag="circuito "+k+" "+JSON.stringify([names,states,parts.map(p=>p.id),wires.map(x=>x.a+"-"+x.b)]);
 assert.equal(o.result.ok,r.ok,tag);
 if(!r.ok){shorts++;assert.ok(Object.values(o.volts).every(v=>v===0));continue;}
 solved++;
 for(const p of parts)for(const q of ["voltage","current"]){const a=o.result.components[p.id][q],b=r.components[p.id][q];assert.equal(a===null,b===null,tag+p.id+q);if(a)near(a.value,b.value,1e-7,tag+" "+p.id+" "+q);}
 names.forEach((n,i)=>{const a=o.result.components[n].current,b=r.components[n].current;assert.equal(a===null,b===null);if(a&&states[i]!=="input")near(a.value,-b.value,1e-7,tag+" corriente que sale de "+n);});
 near(o.result.source.current.value,r.source.current.value,1e-7,tag);
 const sum=Object.values(o.result.components).reduce((s,c)=>s+c.power.active,0);near(sum,o.result.source.power.active,1e-6,tag+" balance de potencia");
}
assert.ok(solved>1500&&shorts>200,solved+" "+shorts);

// 2. PWM: media exacta del ciclo, con varios pines a la vez
for(let k=0;k<60;k++){
 const d=[rnd(256),rnd(256),rnd(256)],names=["D3","D5","D6"],link=join([part("pin","PIN3"),part("pin","PIN5"),part("pin","PIN6"),part("resistor","R1",220),part("resistor","R2",330),part("resistor","R3",470),part("led","D1","rojo")],[w("PIN3:0","R1:0"),w("PIN5:0","R2:0"),w("PIN6:0","R3:0"),w("R1:1","D1:0"),w("R2:1","D1:0"),w("R3:1","D1:0"),w("D1:1","SRC:1")]);
 const o=link.solve(names.map((n,i)=>out(n,1,{duty:d[i]/255}))).result.components;let sum=0,volts=0;
 for(let t=0;t<255;t++){const r=link.solve(names.map((n,i)=>out(n,t<d[i]?1:0))).result.components;sum+=r.D1.current.value;volts+=r.PIN5.voltage.value;}
 near(o.D1.current.value,sum/255,1e-9,"corriente media "+d);near(o.PIN5.voltage.value,volts/255,1e-9,"tensión media "+d);
}
{
 const one=join([part("pin","PIN9"),part("resistor","R1",220),part("led","D1","rojo")],[w("PIN9:0","R1:0"),w("R1:1","D1:0"),w("D1:1","SRC:1")]);
 for(const n of [0,1,51,128,255])near(one.solve([out("D9",1,{duty:n/255})]).result.components.D1.current.value,(5-1.8)/220*n/255,1e-6,"LED con PWM "+n);
 near(one.solve([out("D9",1,{tone:440})]).result.components.D1.current.value,(5-1.8)/440,1e-6,"un tono está en HIGH la mitad del tiempo");
 assert.equal(one.solve(null).result.components.D1.current.value,0,"placa parada");
}

// 3. Entradas
{
 const c=[part("pin","PIN2"),part("button","P1",true)],ws=[w("PIN2:0","P1:0"),w("P1:1","SRC:1")];
 assert.equal(join(c,ws).solve([inp("D2","INPUT_PULLUP")]).volts.D2,0);c[1].enabled=false;assert.equal(join(c,ws).solve([inp("D2","INPUT_PULLUP")]).volts.D2,5);assert.equal(join(c,ws).solve([inp("D2")]).volts.D2,null,"al aire");
 near(join([part("pin","PINA0"),part("resistor","R1",10000)],[w("PINA0:0","R1:0"),w("R1:1","SRC:1")]).solve([inp("A0","INPUT_PULLUP")]).volts.A0,5*10/45,1e-9,"la resistencia interna forma un divisor");
}

// 4. Límites de la placa y cortocircuitos, con su explicación
{
 const on=(c,ws,...p)=>join(c,ws).solve(p),led=ohms=>on([part("pin","PIN9"),part("resistor","R1",ohms),part("led","D1","rojo")],[w("PIN9:0","R1:0"),w("R1:1","D1:0"),w("D1:1","SRC:1")],out("D9",1));
 assert.deepEqual(codes(led(220)),[]);assert.deepEqual(codes(led(120)),["PIN_OVERCURRENT","LED_OVERCURRENT"]);assert.deepEqual(codes(led(47)),["PIN_BURNT","LED_BURNT"]);
 assert.deepEqual(codes(on([part("pin","PIN9"),part("led","D1","rojo")],[w("PIN9:0","D1:0"),w("D1:1","SRC:1")],out("D9",1))),["NO_CURRENT_LIMIT"]);
 const gnd=on([part("pin","PIN9")],[w("PIN9:0","SRC:1")],out("D9",1));assert.deepEqual(codes(gnd),["PIN_SHORTED"]);assert.match(gnd.diagnostics[0].message,/pin 9 está en HIGH/);assert.equal(gnd.volts.D9,0);
 assert.deepEqual(codes(on([part("pin","PIN9")],[w("PIN9:0","SRC:1")],out("D9",0))),[]);
 const clash=on([part("pin","PIN9"),part("pin","PIN8"),part("pin","PIN7")],[w("PIN9:0","PIN8:0")],out("D9",1),out("D8",0),out("D7",1));assert.match(clash.diagnostics[0].message,/pin 9 está en HIGH y pin 8 está en LOW/);
 assert.deepEqual(codes(on([part("pin","PIN9"),part("resistor","R1",100)],[w("SRC:0","SRC:1"),w("PIN9:0","R1:0")],out("D9",1))),["SOURCE_SHORTED"],"el corto no es del pin");
 const motor=on([part("pin","PIN9"),part("motor","M1")],[w("PIN9:0","M1:0"),w("M1:1","SRC:1")],out("D9",1));assert.deepEqual(codes(motor),["PIN_BURNT","BOARD_OVERCURRENT"].slice(0,1));
 const many=["2","3","4","5","6","7","8","9","10","11","12"],rows=many.flatMap(n=>[part("pin","PIN"+n),part("resistor","R"+n,250)]);assert.deepEqual(codes(on(rows,many.flatMap(n=>[w("PIN"+n+":0","R"+n+":0"),w("R"+n+":1","SRC:1")]),...many.map(n=>out("D"+n,1)))),["BOARD_OVERCURRENT"]);
 const big=part("motor","M1",5);big.second=1000;assert.deepEqual(codes(on([part("pin","PIN9"),big],[w("SRC:0","M1:0"),w("M1:1","SRC:1")],inp("D9"))),["BOARD_SUPPLY"]);
}

// 5. Servo: necesita alimentación y señal
{
 const c=[part("pin","PIN9"),part("servo","SV1")],ws=[w("PIN9:0","SV1:2"),w("SV1:0","SRC:0"),w("SV1:1","SRC:1")],sig=us=>out("D9",0,{pulse:us,duty:us/20000});
 for(const [us,a] of [[544,0],[1472,90],[2400,180]]){const o=join(c,ws).solve([sig(us)]);assert.deepEqual(o.servos.SV1,{angle:a,powered:true});assert.deepEqual(codes(o),[]);near(o.result.components.SV1.current.value,.01,1e-9,"consumo");}
 const off=join(c,ws.slice(0,1)).solve([sig(1472)]);assert.equal(off.servos.SV1.powered,false);assert.ok(codes(off).includes("SERVO_POWER"));
 assert.equal(join(c,ws.slice(1)).solve([sig(1472)]).servos.SV1.angle,null,"sin cable de señal");
}

// 6. Guardar y abrir: los pines se conservan; su estado, no
{
 const st=M.buildPreset("arduino-servo"),r=M.open(M.save(st).text);assert.ok(r.ok,r.message);assert.deepEqual(r.state.components.map(c=>c.id),st.components.map(c=>c.id));assert.deepEqual(r.state.wires,st.wires);
 assert.equal(M.open(M.save(st).text.replaceAll("PIN9","PIN99")).ok,false);
}

// 7. Las prácticas, de principio a fin: programa y circuito juntos, frente a sus fórmulas
function lab(id){
 const st=M.buildPreset(id),c=P.check(Programs.get(id).source);assert.deepEqual(c.diagnostics,[],id);const r=R.create({program:c.program,board});let link,o;
 const l={st,r,part:n=>st.components.find(x=>x.id===n),changed(){link=M.link(st,board);},run(ms){const end=r.cycles+ms*16000;let n=0;for(;;){o=link.solve(r.pinStates());for(const k in o.volts)r.setInput(k,o.volts[k]);if(r.cycles>=end)break;r.advance({micros:(end-r.cycles)/16,stopOnPinChange:true});assert.ok(++n<5000);}assert.equal(r.status,"running");assert.deepEqual([...codes(o),...r.diagnostics.map(d=>d.code)],[],id);return o;},mA:n=>o.result.components[n].current.value*1000,out:()=>o};
 l.changed();return l;
}
assert.deepEqual(Programs.list().map(p=>p.id).sort(),M.listPresets().map(p=>p.id).filter(x=>x.startsWith("arduino-")).sort(),"cada programa tiene su montaje");
{
 let l=lab("arduino-semaforo");const on=()=>["D1","D2","D3"].map(d=>l.mA(d)>5?1:0).join("");l.run(2000);assert.equal(on(),"100");near(l.mA("D1"),(5-2.1)/.22,.01,"LED verde");l.run(2500);assert.equal(on(),"010");l.run(2000);assert.equal(on(),"001");near(l.mA("D3"),(5-1.8)/.22,.01,"LED rojo");
 l=lab("arduino-parpadeo");l.run(500);near(l.mA("D1"),3200/220,.01,"encendido");l.run(700);assert.equal(l.mA("D1"),0);
 l=lab("arduino-pulsador");l.run(50);assert.equal(l.mA("D1"),0);l.part("P1").enabled=true;l.changed();l.run(50);assert.ok(l.mA("D1")>10);l.part("P1").enabled=false;l.changed();l.run(50);assert.equal(l.mA("D1"),0);
 l=lab("arduino-potenciometro");for(const x of [0,10,50,80,100]){l.part("POT1").value=x;l.changed();l.run(450);const raw=Math.min(1023,Math.floor(1024*x/100+1e-9)),pwm=Math.trunc(raw*255/1023);near(l.mA("D1"),(5-3)/.22*pwm/255,.01,"brillo al "+x+" %");}
 l=lab("arduino-luz-nocturna");const lux=n=>{l.part("LDR1").value=n;l.changed();l.run(450);return l.mA("D1")>5;},raw=n=>1024*10/(10+10*(n/10)**-.7);
 assert.ok(raw(500)>500&&raw(8)>400&&raw(8)<500&&raw(2)<400);assert.deepEqual([500,8,2,8,500].map(lux),[false,false,true,true,false],"los dos umbrales");
 l=lab("arduino-servo");for(const x of [0,25,50,100]){l.part("POT1").value=x;l.changed();l.run(150);const want=Math.trunc(Math.min(1023,Math.floor(1024*x/100))*180/1023);near(l.out().servos.SV1.angle,want,.2,"servo al "+x+" %");}
 l=lab("arduino-ordenes");l.run(50);assert.equal(l.mA("M1"),0);for(const n of [255,120,0]){l.r.send("A"+n+";");l.run(100);near(l.mA("M1"),5800/20*n/255,.05,"motor con "+n);}
 l=lab("arduino-millis");l.run(100);for(let i=0;i<5;i++)for(const s of [true,false]){l.part("P1").enabled=s;l.changed();l.run(40);}assert.ok(l.r.takeOutput().endsWith("Pulsaciones: 5\r\n"));
}

// 8. Un pin que cambia sin parar no agota el cálculo
{
 const c=P.check("void setup(){pinMode(9,OUTPUT);}\nvoid loop(){digitalWrite(9,HIGH);digitalWrite(9,LOW);}"),r=R.create({program:c.program,board}),st=M.buildPreset("arduino-potenciometro"),link=M.link(st,board);let n=0;const t=process.hrtime.bigint();
 while(r.cycles<16e6*.1){link.solve(r.pinStates());r.advance({micros:1e5,stopOnPinChange:true});n++;}assert.ok(n>5000);const ms=Number(process.hrtime.bigint()-t)/1e6;assert.ok(ms<3000,n+" cambios en "+ms+" ms");
}
// Raspberry Pi Pico: 3,3 V, pull-up de 65 kΩ y límites propios
{
 const pico=require("../motor/a1/placas.js").getBoardProfile("raspberrypi.pico").profile,une=(c,w)=>M.link({components:c,wires:w},pico),gp=n=>part("pin","PINGP"+n),aviso=(o,c)=>o.diagnostics.find(d=>d.code===c)?.message;
 let o=une([gp(13),part("resistor","R1",220),part("led","D1","rojo")],[w("PINGP13:0","R1:0"),w("R1:1","D1:0"),w("D1:1","SRC:1")]).solve([out("GP13",1)]);near(o.result.components.D1.current.value,(3.3-1.8)/220,1e-6,"LED a 3,3 V");assert.deepEqual(codes(o),[]);
 o=une([gp(2),part("resistor","R1",10000)],[w("PINGP2:0","R1:0"),w("R1:1","SRC:1")]).solve([inp("GP2","INPUT_PULLUP")]);near(o.volts.GP2,3.3*10/75,1e-9,"pull-up de la Pico");
 o=une([gp(2),part("resistor","R1",10000)],[w("PINGP2:0","R1:0"),w("R1:1","SRC:0")]).solve([inp("GP2","INPUT_PULLDOWN")]);near(o.volts.GP2,3.3*65/75,1e-9,"pull-down de la Pico");
 const pila=v=>une([part("supply","F1",v),part("resistor","R1",1000),gp(2)],[w("F1:0","R1:0"),w("R1:1","PINGP2:0"),w("F1:1","SRC:1")]).solve([inp("GP2")]);
 assert.match(aviso(pila(5),"PIN_OVERVOLTAGE"),/A GP2 le llegan 5 V.*0 a 3,3 V/);assert.deepEqual([3.3,3.6].map(v=>aviso(pila(v),"PIN_OVERVOLTAGE")),[undefined,undefined]);assert.ok(aviso(pila(3.7),"PIN_OVERVOLTAGE"));
 const alreves=une([part("supply","F1",3),gp(2)],[w("F1:1","PINGP2:0"),w("F1:0","SRC:1")]).solve([inp("GP2")]);assert.match(aviso(alreves,"PIN_OVERVOLTAGE"),/polaridad/);
 const carga=(n,r,nivel)=>une([...Array.from({length:n},(_,i)=>gp(i)),...Array.from({length:n},(_,i)=>part("resistor","R"+i,r))],Array.from({length:n},(_,i)=>[w("PINGP"+i+":0","R"+i+":0"),w("R"+i+":1",nivel(i)?"SRC:1":"SRC:0")]).flat()).solve(Array.from({length:n},(_,i)=>out("GP"+i,nivel(i)?1:0)));
 assert.deepEqual(codes(carga(1,330,()=>1)),[]);assert.match(aviso(carga(1,220,()=>1),"PIN_OVERCURRENT"),/12 mA/);assert.match(aviso(carga(1,50,()=>1),"PIN_BURNT"),/50 mA/);
 assert.deepEqual(codes(carga(5,330,()=>1)),[]);assert.match(aviso(carga(6,330,()=>1),"BOARD_OVERCURRENT"),/60 mA.*50 mA en total/);assert.deepEqual(codes(carga(10,330,i=>i%2)),[],"lo que entrega y lo que recibe se cuentan aparte");
 o=une([gp(0),part("resistor","R1",10)],[w("SRC:0","R1:0"),w("R1:1","SRC:1")]).solve(null);assert.match(aviso(o,"BOARD_SUPPLY"),/3,3 V de la placa.*300 mA/);
 // Arduino Uno no cambia: 35 kΩ y sin aviso de tensión
 assert.deepEqual(codes(join([part("supply","F1",9),part("resistor","R1",1000),part("pin","PIN2")],[w("F1:0","R1:0"),w("R1:1","PIN2:0"),w("F1:1","SRC:1")]).solve([inp("D2")])),[]);
}
console.log("PASS: puente A1-E1: "+(solved+shorts)+" circuitos al azar iguales a su versión con cables, PWM, entradas, límites de la placa, servo y ocho prácticas completas.");
